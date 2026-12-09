#!/usr/bin/env node
/**
 * Automated Wire-Artifact & Spec Regression Verifier
 * Parses js/data-scenarios.js, js/data-networks.js, and js/data-patient-lenses.js
 * and mechanically validates every wire snippet and failure-mode error artifact:
 *   1. Zero unresolved {{...}} template tokens
 *   2. Strict JSON.parse + FHIR R4 / US Core mandatory-element structural rules
 *   3. HL7 FAST UDAP Dynamic Client Registration outer/inner claim rules
 *   4. Strict XML well-formedness & namespace resolution (Python ElementTree) + IHE/SAML/Direct XDR rules
 *   5. Direct RFC 3798 MDN, RFC 5751 S/MIME, and RFC 4398 DNS CERT / MX rules
 *   6. Operational failure-mode coverage & 4x3 maturity matrix assertions
 *
 * Optional: pass `--export <dir>` to dump extracted FHIR JSON & IHE XML payloads
 * for downstream `validator_cli.jar` and `xmllint --schema` validation in CI.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const exportIdx = args.indexOf("--export");
const exportDir = exportIdx !== -1 ? path.resolve(args[exportIdx + 1] || "tmp-wire-export") : null;
if (exportDir) {
  fs.mkdirSync(path.join(exportDir, "fhir"), { recursive: true });
  fs.mkdirSync(path.join(exportDir, "xml"), { recursive: true });
}

/* ---------- Load Data Files in Browser-Like Sandbox ---------- */
const sandbox = { window: {} };
vm.createContext(sandbox);

for (const rel of ["js/data-scenarios.js", "js/data-networks.js", "js/data-patient-lenses.js"]) {
  const full = path.join(REPO_ROOT, rel);
  const src = fs.readFileSync(full, "utf8");
  vm.runInContext(src, sandbox, { filename: rel });
}

const { CARE_SETTINGS, getScenario } = sandbox.window.INTEROP_SCENARIOS;
const { NETWORKS, COMPARISON } = sandbox.window.INTEROP_NETWORKS;

function interpolate(text, ctx) {
  if (!text) return "";
  return text.replace(/\{\{([\w.]+)\}\}/g, (_, keyPath) => {
    const parts = keyPath.split(".");
    let cur = ctx;
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
      else return `{{UNRESOLVED:${keyPath}}}`;
    }
    return cur != null ? String(cur) : "";
  });
}

const orgCtx = {
  sender: CARE_SETTINGS.health_system,
  receiver: CARE_SETTINGS.ltpac,
  careOrg: CARE_SETTINGS.ltpac,
  scenario: getScenario("health_system", "ltpac")
};

const patientCtx = {
  sender: CARE_SETTINGS.patient,
  receiver: CARE_SETTINGS.health_system,
  careOrg: CARE_SETTINGS.health_system,
  scenario: getScenario("patient", "health_system")
};

const payerPatientCtx = {
  sender: CARE_SETTINGS.patient,
  receiver: CARE_SETTINGS.payer,
  careOrg: CARE_SETTINGS.payer,
  scenario: getScenario("patient", "payer")
};

const errors = [];
const stats = {
  stepsChecked: 0,
  jsonBlocksValid: 0,
  fhirResourcesValid: 0,
  udapBlocksValid: 0,
  xmlBlocksValid: 0,
  mimeMdnValid: 0,
  dnsBlocksValid: 0,
  failureModesChecked: 0
};

function fail(id, msg) {
  errors.push(`[FAIL] ${id}: ${msg}`);
}

/* ---------- FHIR R4 / US Core Structural Validator ---------- */
const ALLOWED_FHIR_TYPES = new Set([
  "MedicationRequest",
  "CapabilityStatement",
  "Endpoint",
  "Organization",
  "Bundle",
  "Observation",
  "Parameters",
  "AuditEvent",
  "Consent",
  "OperationOutcome",
  "DocumentReference",
  "Patient",
  "ExplanationOfBenefit",
  "Coverage"
]);

function validateFhirResource(id, res, depth = 0) {
  if (!res || typeof res !== "object" || !res.resourceType) return;
  if (!ALLOWED_FHIR_TYPES.has(res.resourceType)) {
    fail(id, `Unexpected FHIR resourceType '${res.resourceType}'`);
    return;
  }
  if (res.id !== undefined && !/^[A-Za-z0-9\-\.]{1,64}$/.test(String(res.id))) {
    fail(id, `FHIR R4 resource.id '${res.id}' violates [A-Za-z0-9\\-\\.]{1,64}`);
  }
  stats.fhirResourcesValid += 1;

  switch (res.resourceType) {
    case "MedicationRequest": {
      if (!res.status) fail(id, "MedicationRequest missing mandatory 'status'");
      if (!res.intent) fail(id, "MedicationRequest missing mandatory 'intent'");
      if (!res.medicationCodeableConcept && !res.medicationReference) {
        fail(id, "MedicationRequest missing mandatory 'medication[x]'");
      }
      if (!res.subject || !res.subject.reference) {
        fail(id, "MedicationRequest missing mandatory 'subject.reference'");
      }
      const profiles = res.meta?.profile || [];
      if (profiles.some((p) => p.includes("us-core-medicationrequest"))) {
        if (!res.authoredOn) fail(id, "US Core MedicationRequest missing 'authoredOn'");
        if (!res.requester?.reference) fail(id, "US Core MedicationRequest missing 'requester.reference'");
      }
      break;
    }
    case "CapabilityStatement": {
      if (!res.status) fail(id, "CapabilityStatement missing mandatory 'status'");
      if (!res.date) fail(id, "CapabilityStatement missing mandatory 'date'");
      if (!res.kind) fail(id, "CapabilityStatement missing mandatory 'kind'");
      if (res.kind === "instance" && !res.implementation?.description) {
        fail(id, "CapabilityStatement with kind='instance' violates cpb-14: missing 'implementation.description'");
      }
      if (res.fhirVersion !== "4.0.1") fail(id, `CapabilityStatement fhirVersion expected '4.0.1', got '${res.fhirVersion}'`);
      if (!Array.isArray(res.format) || res.format.length === 0) {
        fail(id, "CapabilityStatement missing mandatory non-empty 'format[]'");
      }
      if (!Array.isArray(res.rest) || res.rest.length === 0) {
        fail(id, "CapabilityStatement missing 'rest[]'");
      } else {
        for (const r of res.rest) {
          if (!r.mode) fail(id, "CapabilityStatement.rest[] missing mandatory 'mode'");
          if (Array.isArray(r.resource)) {
            for (const item of r.resource) {
              if (typeof item !== "object" || !item.type) {
                fail(id, "CapabilityStatement.rest[].resource[] must contain objects with '.type' (not raw strings)");
              }
            }
          }
        }
      }
      break;
    }
    case "Endpoint": {
      if (!res.status) fail(id, "Endpoint missing mandatory 'status'");
      if (!res.connectionType?.code) fail(id, "Endpoint missing mandatory 'connectionType.code'");
      if (!Array.isArray(res.payloadType) || res.payloadType.length === 0) {
        fail(id, "Endpoint missing mandatory non-empty 'payloadType[]'");
      }
      if (!res.address) fail(id, "Endpoint missing mandatory 'address'");
      break;
    }
    case "Organization": {
      for (const badKey of ["tefcaRole", "authorizedExchangePurposes", "directAddress"]) {
        if (Object.prototype.hasOwnProperty.call(res, badKey)) {
          fail(id, `Organization contains non-FHIR custom top-level key '${badKey}'`);
        }
      }
      if (Array.isArray(res.endpoint)) {
        for (const ep of res.endpoint) {
          if (typeof ep !== "object" || !ep.reference) {
            fail(id, "Organization.endpoint[] must contain Reference objects ({ reference: 'Endpoint/...' }), not raw strings");
          }
        }
      }
      break;
    }
    case "Bundle": {
      if (!res.type) fail(id, "Bundle missing mandatory 'type'");
      if (Array.isArray(res.entry)) {
        res.entry.forEach((e, i) => {
          if (e.resource) validateFhirResource(`${id}.entry[${i}]`, e.resource, depth + 1);
        });
      }
      break;
    }
    case "Observation": {
      if (!res.status) fail(id, "Observation missing mandatory 'status'");
      if (!res.code) fail(id, "Observation missing mandatory 'code'");
      if (!res.subject?.reference) fail(id, "Observation missing 'subject.reference'");
      break;
    }
    case "Parameters": {
      if (!Array.isArray(res.parameter) || res.parameter.length === 0) {
        fail(id, "Parameters missing 'parameter[]'");
      } else {
        res.parameter.forEach((p, i) => {
          if (p.resource) validateFhirResource(`${id}.parameter[${i}]`, p.resource, depth + 1);
        });
      }
      break;
    }
    case "AuditEvent": {
      if (!res.type) fail(id, "AuditEvent missing mandatory 'type'");
      if (!res.recorded) fail(id, "AuditEvent missing mandatory 'recorded'");
      if (!Array.isArray(res.agent) || res.agent.length === 0) fail(id, "AuditEvent missing mandatory 'agent[]'");
      if (!res.source?.observer) fail(id, "AuditEvent missing mandatory 'source.observer'");
      break;
    }
    case "Consent": {
      if (!res.status) fail(id, "Consent missing mandatory 'status'");
      if (!res.scope) fail(id, "Consent missing mandatory 'scope'");
      if (!Array.isArray(res.category) || res.category.length === 0) fail(id, "Consent missing mandatory 'category[]'");
      break;
    }
    case "OperationOutcome": {
      if (!Array.isArray(res.issue) || res.issue.length === 0) {
        fail(id, "OperationOutcome missing mandatory 'issue[]'");
      } else {
        for (const iss of res.issue) {
          if (!iss.severity || !iss.code) fail(id, "OperationOutcome.issue[] requires 'severity' and 'code'");
        }
      }
      break;
    }
    case "DocumentReference": {
      if (!res.status) fail(id, "DocumentReference missing mandatory 'status'");
      if (!Array.isArray(res.content) || res.content.length === 0) {
        fail(id, "DocumentReference missing mandatory 'content[]'");
      }
      break;
    }
    case "Patient": {
      break;
    }
    case "ExplanationOfBenefit": {
      for (const req of ["status", "type", "use", "patient", "created", "insurer", "provider", "outcome", "insurance"]) {
        if (!res[req]) fail(id, `ExplanationOfBenefit missing mandatory '${req}'`);
      }
      if (!Array.isArray(res.insurance) || res.insurance.length === 0) {
        fail(id, "ExplanationOfBenefit missing non-empty 'insurance[]'");
      }
      break;
    }
    case "Coverage": {
      if (!res.status) fail(id, "Coverage missing mandatory 'status'");
      if (!res.beneficiary?.reference) fail(id, "Coverage missing mandatory 'beneficiary.reference'");
      if (!Array.isArray(res.payor) || res.payor.length === 0) {
        fail(id, "Coverage missing mandatory non-empty 'payor[]'");
      }
      break;
    }
  }

  if (exportDir && depth === 0) {
    const safeName = id.replace(/[^a-zA-Z0-9_-]/g, "_");
    fs.writeFileSync(path.join(exportDir, "fhir", `${safeName}.json`), JSON.stringify(res, null, 2));
  }
}

/* ---------- Extract Balanced JSON Objects From Mixed Payloads ---------- */
function extractJsonObjects(text) {
  const results = [];
  let i = 0;
  while (i < text.length) {
    if (text[i] === "{") {
      // Only treat '{' at start of line (or start of string) as a top-level JSON block
      const prevChar = i === 0 ? "\n" : text[i - 1];
      if (prevChar === "\n" || prevChar === "\r") {
        let depth = 0;
        let inStr = false;
        let esc = false;
        let j = i;
        for (; j < text.length; j += 1) {
          const ch = text[j];
          if (inStr) {
            if (esc) esc = false;
            else if (ch === "\\") esc = true;
            else if (ch === '"') inStr = false;
          } else {
            if (ch === '"') inStr = true;
            else if (ch === "{") depth += 1;
            else if (ch === "}") {
              depth -= 1;
              if (depth === 0) {
                results.push(text.slice(i, j + 1));
                i = j;
                break;
              }
            }
          }
        }
      }
    }
    i += 1;
  }
  return results;
}

/* ---------- Strict XML Validator via Python ElementTree ---------- */
function validateXml(id, xmlText) {
  const py = spawnSync(
    "python3",
    [
      "-c",
      `import sys, xml.etree.ElementTree as ET
data = sys.stdin.read()
root = ET.fromstring(data)
print(root.tag)`
    ],
    { input: xmlText, encoding: "utf8" }
  );
  if (py.status !== 0) {
    fail(id, `XML parse failure: ${(py.stderr || "").trim()}`);
    return;
  }
  stats.xmlBlocksValid += 1;

  // Domain-specific normative XML assertions
  if (xmlText.includes("DirectFrom") || xmlText.includes("DirectTo")) {
    fail(id, "Contains non-normative <DirectFrom>/<DirectTo> tags instead of urn:direct:addressing <direct:addressBlock>");
  }
  if (xmlText.includes("ProvideAndRegisterDocumentSetRequest") && !xmlText.includes("urn:direct:addressing")) {
    fail(id, "Direct XDR ProvideAndRegisterDocumentSetRequest missing urn:direct:addressing namespace");
  }
  if (xmlText.includes("PurposeOfUse")) {
    if (!xmlText.includes('xsi:type="hl7:CE"')) {
      fail(id, 'SAML PurposeOfUse missing required xsi:type="hl7:CE" attribute');
    }
    if (!xmlText.includes("2.16.840.1.113883.3.7204.1.5.2.1")) {
      fail(id, "TEFCA PurposeOfUse missing normative TEFCA XP OID 2.16.840.1.113883.3.7204.1.5.2.1");
    }
  }

  if (exportDir) {
    const safeName = id.replace(/[^a-zA-Z0-9_-]/g, "_");
    fs.writeFileSync(path.join(exportDir, "xml", `${safeName}.xml`), xmlText);
  }
}

/* ---------- Validate Individual Payload String ---------- */
function validatePayload(id, text, metaFormat = "") {
  if (!text) return;
  if (/\{\{UNRESOLVED:/.test(text) || /\{\{[\w.]+\}\}/.test(text)) {
    fail(id, `Unresolved template placeholder detected in payload`);
  }

  // 1. XML validation
  if (text.trimStart().startsWith("<?xml")) {
    validateXml(id, text.trim());
    return;
  }

  // 2. JSON extraction & validation
  const jsonBlocks = extractJsonObjects(text);
  if (jsonBlocks.length > 0) {
    const parsedList = [];
    jsonBlocks.forEach((raw, idx) => {
      try {
        const obj = JSON.parse(raw);
        stats.jsonBlocksValid += 1;
        parsedList.push(obj);
        if (obj.resourceType) {
          validateFhirResource(`${id}[json#${idx}]`, obj);
        }
      } catch (err) {
        fail(`${id}[json#${idx}]`, `Invalid JSON: ${err.message}`);
      }
    });

    // Special HL7 FAST UDAP DCR check
    if (metaFormat.includes("UDAP") && parsedList.length === 2 && parsedList[0].software_statement) {
      const outer = parsedList[0];
      const inner = parsedList[1];
      const allowedOuter = new Set(["software_statement", "certifications", "udap"]);
      for (const k of Object.keys(outer)) {
        if (!allowedOuter.has(k)) fail(id, `UDAP outer POST /register body has forbidden unsigned key '${k}'`);
      }
      const requiredInner = [
        "iss",
        "sub",
        "aud",
        "exp",
        "iat",
        "jti",
        "client_name",
        "contacts",
        "grant_types",
        "token_endpoint_auth_method",
        "scope"
      ];
      for (const req of requiredInner) {
        if (!(req in inner)) fail(id, `UDAP software_statement JWT missing required claim '${req}'`);
      }
      if (inner.iss !== inner.sub) {
        fail(id, `UDAP software_statement requires iss === sub (got '${inner.iss}' vs '${inner.sub}')`);
      }
      stats.udapBlocksValid += 1;
    }
  }

  // 3. Direct MDN (RFC 3798) validation
  if (text.includes("message/disposition-notification") || text.includes("Disposition: automatic-action")) {
    for (const hdr of ["Reporting-UA:", "Final-Recipient:", "Original-Message-ID:", "Disposition:"]) {
      if (!text.includes(hdr)) fail(id, `RFC 3798 MDN missing required field '${hdr}'`);
    }
    stats.mimeMdnValid += 1;
  }

  // 4. Direct DNS CERT (RFC 4398) & MX validation
  if (text.includes("<<>> DiG")) {
    if (text.includes("_cert.")) {
      fail(id, "DNS CERT query must NOT use legacy/invalid '_cert.' prefix (RFC 4398 / Direct AS)");
    }
    if (text.includes("TYPE37") && text.includes("ANSWER SECTION")) {
      if (!text.includes("CERT") || !text.includes("PKIX 0 0")) {
        fail(id, "DNS CERT ANSWER should use RFC 4398 'CERT PKIX 0 0' (not deprecated algorithm 5)");
      }
    }
    stats.dnsBlocksValid += 1;
  }
}

/* ---------- Walk All Networks, Lenses, and Patient Lenses ---------- */
const failureCoverage = {};

for (const [netId, net] of Object.entries(NETWORKS)) {
  failureCoverage[netId] = { data: 0, trust: 0, directory: 0 };

  for (const [groupName, lensMap, ctx] of [
    ["org", net.lenses, orgCtx],
    ["patient", net.patientLenses || {}, patientCtx],
    ["payerPatient", net.payerPatientLenses || {}, payerPatientCtx]
  ]) {
    for (const [lensId, steps] of Object.entries(lensMap)) {
      steps.forEach((step, idx) => {
        stats.stepsChecked += 1;
        const stepId = `${netId}.${groupName}.${lensId}[${idx}:${step.shortLabel}]`;
        if (step.wire && step.wire.code) {
          validatePayload(`${stepId}.wire`, interpolate(step.wire.code, ctx), step.wire.format || "");
        }
        if (step.failureMode) {
          stats.failureModesChecked += 1;
          if (groupName === "org" && lensId in failureCoverage[netId]) {
            failureCoverage[netId][lensId] += 1;
          }
          if (!step.failureMode.owner) fail(stepId, "failureMode missing remediation 'owner'");
          if (!step.failureMode.artifact) fail(stepId, "failureMode missing wire 'artifact'");
          validatePayload(
            `${stepId}.failureMode`,
            interpolate(step.failureMode.artifact, ctx),
            step.failureMode.format || ""
          );
        }
      });
    }
  }
}

/* ---------- Operational Completeness Assertions ---------- */
for (const [netId, counts] of Object.entries(failureCoverage)) {
  for (const lensId of ["data", "trust", "directory"]) {
    if (counts[lensId] < 1) {
      fail(`coverage.${netId}.${lensId}`, "Expected at least 1 real-world failureMode in this network x lens");
    }
  }
}

const VALID_MATURITY = new Set(["Ubiquitous", "Vendor-Gated", "Emerging / Rare"]);
if (!Array.isArray(COMPARISON.maturityMatrix) || COMPARISON.maturityMatrix.length !== 6) {
  fail("COMPARISON.maturityMatrix", "Expected exactly 6 actor rows in 6x3 production maturity matrix");
} else {
  for (const row of COMPARISON.maturityMatrix) {
    for (const netId of ["tefca", "fhir", "direct"]) {
      if (!row[netId] || !VALID_MATURITY.has(row[netId].level)) {
        fail(`COMPARISON.maturityMatrix.${row.actor}.${netId}`, `Invalid maturity level '${row[netId]?.level}'`);
      }
    }
  }
}

/* ---------- Report Results ---------- */
console.log("=== Healthcare Interop Explorer — Automated Wire Verification ===");
console.log(`Steps scanned:          ${stats.stepsChecked}`);
console.log(`JSON blocks parsed:     ${stats.jsonBlocksValid}`);
console.log(`FHIR R4 resources ok:   ${stats.fhirResourcesValid}`);
console.log(`UDAP DCR blocks ok:     ${stats.udapBlocksValid}`);
console.log(`XML/IHE/SAML blocks ok: ${stats.xmlBlocksValid}`);
console.log(`RFC 3798 MDN blocks ok: ${stats.mimeMdnValid}`);
console.log(`DNS dig blocks ok:      ${stats.dnsBlocksValid}`);
console.log(`Failure modes verified: ${stats.failureModesChecked}`);
if (exportDir) {
  console.log(`Exported artifacts to:  ${exportDir}`);
}

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}

console.log("\nALL WIRE ARTIFACTS & OPERATIONAL ASSERTIONS PASSED (0 errors).");
