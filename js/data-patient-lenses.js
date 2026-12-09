/* ==========================================================================
   Patient-Involved 3-Lens Walkthroughs
   - Direct / DirectTrust: Production ATAB + ONC VDT (legacy NATE NBB4C retired)
   - TEFCA / QHIN: Contractual T-IAS + CSPAO-accredited CSP proofing (illustrative OIDC/JWKS flow)
   - FHIR APIs: ONC §170.315(g)(10) SMART App Launch v2 + PKCE + qualified >=3-mo refresh
   Note: Wire traces and named products/orgs are illustrative, not normative specs.
   ========================================================================== */

(function () {
  const { NETWORKS } = window.INTEROP_NETWORKS;

  /* ---------------- DIRECT / DIRECTTRUST — PATIENT LENSES ---------------- */
  NETWORKS.direct.patientLenses = {
    data: [
      {
        shortLabel: "Portal VDT",
        title: "Patient Triggers View/Download/Transmit (VDT) in Portal",
        protocol: "Portal Auth + ONC §170.315(e)(1) VDT",
        description:
          "Where supported, the patient signs into {{careOrg.patientPortalName}} and uses ONC View, Download, and Transmit (VDT, `45 CFR §170.315(e)(1)`) to send a C-CDA Visit or Discharge Summary to an accredited personal Direct address (`eleanor.doe@phr-accredited.direct.org`).",
        facts: [
          { label: "Identity Mechanism", value: "Provider Patient Portal Authentication" },
          { label: "Portal System", value: "{{careOrg.patientPortalName}}" },
          { label: "Program Driver", value: "ONC §170.315(e)(1) VDT" },
          { label: "Payload", value: "{{scenario.payloads}}" }
        ],
        activeNodes: ["sender_org", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Login + VDT Request", packetType: "token" }
        ],
        wire: {
          label: "FHIR R4 AuditEvent for Portal VDT Transmit Action",
          format: "application/fhir+json (AuditEvent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "AuditEvent",\n  "id": "vdt-tx-8841",\n  "type": { "system": "http://dicom.nema.org/resources/ontology/DCM", "code": "110106", "display": "Export" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:00Z",\n  "outcome": "0",\n  "outcomeDesc": "Patient initiated §170.315(e)(1) VDT Direct transmit to eleanor.doe@phr-accredited.direct.org",\n  "agent": [{ "who": { "reference": "Patient/pat-8841", "display": "Eleanor Doe" }, "requestor": true }],\n  "source": { "observer": { "display": "{{careOrg.patientPortalName}}" } }\n}`,
          caption: "Under ONC §170.315(e)(1) VDT, certified EHR portals let patients transmit a C-CDA summary to a trusted Direct address, though real-world consumer Direct adoption is near zero."
        }
      },
      {
        shortLabel: "Key & ATAB",
        title: "Provider HISP Resolves Certificate & Checks Accredited Bundle (ATAB)",
        protocol: "DNS CERT / LDAP + DirectTrust ATAB",
        description:
          "The {{careOrg.label}}'s HISP obtains the recipient's X.509 public encryption certificate (via DNS CERT or LDAP, depending on the Direct profile) and validates its trust chain against the DirectTrust Accredited Trust Anchor Bundle (ATAB) (historical separate consumer bundles like NATE's NBB4C were retired as consumer pull shifted to FHIR and TEFCA).",
        facts: [
          { label: "Trust Anchor", value: "DirectTrust Accredited Bundle (ATAB)" },
          { label: "Cert Discovery", value: "DNS CERT or LDAP (profile-dependent)" },
          { label: "Signing", value: "Provider Accredited X.509 Certificate" },
          { label: "Encryption", value: "Symmetric S/MIME key wrapped w/ RSA pubkey" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert", "dt_ca"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Recipient Cert", packetType: "search" },
          { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Verify ATAB Anchor", packetType: "cert" }
        ],
        wire: {
          label: "OpenSSL PKIX Chain Verification Against DirectTrust ATAB",
          format: "openssl verify (RFC 5280)",
          badge: "Illustrative (Abbreviated)",
          code: `$ openssl verify -CAfile accredited-atab.pem -untrusted consumer-ca-sub.pem consumer-hisp.pem\nconsumer-hisp.pem: OK\n\n$ openssl x509 -in consumer-hisp.pem -noout -ext subjectAltName\nX509v3 Subject Alternative Name:\n    DNS:phr-accredited.direct.org`,
          caption: "Consumer HISPs that maintain DirectTrust accreditation participate in the production ATAB alongside provider HISPs."
        },
        failureMode: {
          title: "Unaccredited Consumer Address / Missing ATAB Trust Chain",
          symptom: "A patient enters a normal consumer email (`@gmail.com`) or a legacy NATE NBB4C address whose anchor is no longer in the production ATAB. The Provider STA fails closed and refuses to transmit PHI.",
          owner: "Patient / Consumer PHR Vendor (must hold an ATAB-accredited Direct inbox)",
          format: "RFC 3464 Delivery Status Notification (5.7.1 Fail-Closed)",
          artifact: `Final-Recipient: rfc822;eleanor.doe@unaccredited-phr.example\nAction: failed\nStatus: 5.7.1\nDiagnostic-Code: X-Direct; No trusted X.509 certificate chaining to DirectTrust ATAB found`,
          remediation: "Use an ATAB-accredited consumer Direct address, or switch to ONC §170.315(g)(10) SMART on FHIR patient apps (the primary consumer channel today)."
        }
      },
      {
        shortLabel: "S/MIME Push",
        title: "Wrapped, Encrypted Summary Pushed to Consumer HISP",
        protocol: "SMTP + STARTTLS (Port 25) + S/MIME",
        description:
          "The Provider HISP wraps the inner `message/rfc822` payload (protecting `Subject` and inner headers per Direct AS v1.2+), signs and encrypts it with S/MIME, and relays it server-to-server over SMTP + STARTTLS (Port 25) to the Consumer HISP.",
        facts: [
          { label: "Hop", value: "Provider HISP → Consumer HISP" },
          { label: "MX Transport", value: "SMTP + STARTTLS (Port 25 server relay)" },
          { label: "Protection", value: "RFC 5751 message wrapping + S/MIME" },
          { label: "Delivery Model", value: "Asynchronous Store & Forward" }
        ],
        activeNodes: ["receiver_org", "receiver_hisp", "sender_hisp"],
        activeEdges: [
          { from: "receiver_org", to: "receiver_hisp", flowType: "data", label: "Portal VDT C-CDA", packetType: "envelope" },
          { from: "receiver_hisp", to: "sender_hisp", flowType: "data", label: "Encrypted S/MIME Push", packetType: "lock" }
        ],
        wire: {
          label: "RFC 5751 Wrapped VDT Outbound Direct Envelope",
          format: "RFC 5322 + RFC 5751 S/MIME",
          badge: "Illustrative (Abbreviated)",
          code: `MIME-Version: 1.0\nDate: Fri, 27 Nov 2026 22:45:10 +0000\nMessage-ID: <vdt-20261127.8841@{{careOrg.slug}}.direct.org>\nFrom: portal-vdt@{{careOrg.slug}}.direct.org\nTo: eleanor.doe@phr-accredited.direct.org\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data; name="smime.p7m"\nContent-Transfer-Encoding: base64\n\nMIAGCSqGSIb3DQEHA6CAMIACAQAxggGQMIIBjAIBADCB... [Abbreviated CMS EnvelopedData]\n# Inner wrapped message/rfc822 carries:\n# Disposition-Notification-Options: X-DIRECT-FINAL-DESTINATION-DELIVERY=optional,true`,
          caption: "Under Delivery Notification in Direct v1.0 (§170.315(h)(2)), the final-destination delivery request rides inside `Disposition-Notification-Options` within the wrapped, signed message."
        }
      },
      {
        shortLabel: "PHR & MDN",
        title: "Consumer HISP Decrypts into PHR & Returns `processed`/`dispatched` MDNs",
        protocol: "PHR Inbox + RFC 3798 MDN",
        description:
          "The Consumer HISP validates the sender's signature, emits a `processed` MDN upon accepting custody, decrypts the C-CDA into the patient's PHR inbox, and—where supported and requested—returns a `dispatched` MDN confirming downstream mailbox delivery.",
        facts: [
          { label: "Destination", value: "Patient PHR App / Webmail Inbox" },
          { label: "MDN Processed", value: "Consumer HISP accepted custody" },
          { label: "MDN Dispatched", value: "Delivered to downstream PHR mailbox" },
          { label: "Real-World Note", value: "Consumer Direct adoption is near zero; FHIR/TEFCA lead" }
        ],
        activeNodes: ["sender_hisp", "sender_org", "receiver_hisp"],
        activeEdges: [
          { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Deliver to Patient PHR", packetType: "check" },
          { from: "sender_hisp", to: "receiver_hisp", flowType: "ack", label: "MDN Processed / Dispatched", packetType: "check" }
        ],
        wire: {
          label: "RFC 3798 Dispatched MDN from Consumer HISP",
          format: "multipart/report; report-type=disposition-notification",
          badge: "Schema-Valid (Redacted)",
          code: `MIME-Version: 1.0\nDate: Fri, 27 Nov 2026 22:45:16 +0000\nMessage-ID: <mdn-vdt-8841@phr-accredited.direct.org>\nFrom: eleanor.doe@phr-accredited.direct.org\nTo: portal-vdt@{{careOrg.slug}}.direct.org\nContent-Type: multipart/report; report-type=disposition-notification; boundary="mdn-vdt-8841"\n\n--mdn-vdt-8841\nContent-Type: message/disposition-notification\n\nReporting-UA: sta.phr-accredited.direct.org; DirectSTA 4.2\nFinal-Recipient: rfc822;eleanor.doe@phr-accredited.direct.org\nOriginal-Message-ID: <vdt-20261127.8841@{{careOrg.slug}}.direct.org>\nDisposition: automatic-action/MDN-sent-automatically; dispatched\nX-DIRECT-FINAL-DESTINATION-DELIVERY:\n--mdn-vdt-8841--`,
          caption: "MDNs provide technical transport/disposition evidence—they do not prove the patient opened, read, or acted on the summary."
        }
      },
      {
        shortLabel: "Patient Share",
        title: "Patient Can Forward Records to Another Care Team",
        protocol: "Consumer → Provider Direct Push",
        description:
          "From an accredited personal Direct address, a patient (or family caregiver) can also forward a C-CDA or Advance Directive to {{careOrg.label}} over the ATAB trust community—though in practice most patients use portals, FHIR apps, or TEFCA IAS.",
        facts: [
          { label: "Direction", value: "Patient PHR → {{careOrg.label}} Intake" },
          { label: "Trust Community", value: "DirectTrust Accredited Bundle (ATAB)" },
          { label: "Limitation", value: "Push-only (patient cannot query EHRs)" },
          { label: "Adoption Reality", value: "Near-zero consumer Direct usage today" }
        ],
        activeNodes: ["sender_org", "sender_hisp", "receiver_hisp", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Patient Sends Packet", packetType: "envelope" },
          { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "ATAB S/MIME Push", packetType: "lock" },
          { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Deliver to Intake Queue", packetType: "check" }
        ],
        wire: {
          label: "Patient-Originated Inbound Direct S/MIME Header",
          format: "RFC 5322 + RFC 5751 S/MIME",
          badge: "Illustrative (Abbreviated)",
          code: `MIME-Version: 1.0\nDate: Fri, 27 Nov 2026 22:47:01 +0000\nMessage-ID: <pat-fwd-9102@phr-accredited.direct.org>\nFrom: eleanor.doe@phr-accredited.direct.org\nTo: {{careOrg.directAddress}}\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data; name="smime.p7m"\nContent-Transfer-Encoding: base64\n\nMIAGCSqGSIb3DQEHA6CAMIACAQAxggGQMIIBjAIBADCB... [Abbreviated CMS EnvelopedData]`,
          caption: "Direct supports targeted push when the recipient address is known; FHIR §170.315(g)(10) and TEFCA IAS handle patient-initiated pull."
        }
      }
    ],
    trust: [
      {
        shortLabel: "Portal Auth",
        title: "Identity via Provider's Patient-Facing Authentication",
        protocol: "Portal Auth (MFA where enabled)",
        description:
          "For VDT pushes out of {{careOrg.label}}, no external CSP proofing is required—the organization vetted the patient when provisioning {{careOrg.patientPortalName}}. Portal login (with MFA where configured) authorizes the outbound transmission.",
        facts: [
          { label: "Identity Mechanism", value: "Provider Patient Portal Authentication" },
          { label: "Identity Proofing", value: "Handled at clinic/hospital registration" },
          { label: "Proxy Support", value: "Supports authorized caregiver proxies" },
          { label: "Scope Control", value: "Portal scopes export to patient's record" }
        ],
        activeNodes: ["sender_org", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Login + Auth", packetType: "token" }
        ],
        wire: {
          label: "FHIR R4 AuditEvent for Authenticated Portal Session",
          format: "application/fhir+json (AuditEvent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "AuditEvent",\n  "id": "portal-auth-8841",\n  "type": { "system": "http://dicom.nema.org/resources/ontology/DCM", "code": "110114", "display": "User Authentication" },\n  "action": "E",\n  "recorded": "2026-11-27T22:44:50Z",\n  "outcome": "0",\n  "agent": [{ "who": { "reference": "Patient/pat-8841", "display": "Eleanor Doe" }, "requestor": true }],\n  "source": { "observer": { "display": "{{careOrg.patientPortalName}}" } }\n}`,
          caption: "Portal credentials bind the outbound transmission directly to a verified local patient record."
        }
      },
      {
        shortLabel: "ATAB Trust",
        title: "DirectTrust Accredited Trust Anchor Bundle (ATAB)",
        protocol: "PKCS#7 ATAB (Legacy NBB4C Retired)",
        description:
          "DirectTrust maintains one primary production trust bundle—the Accredited Trust Anchor Bundle (ATAB)—covering accredited HISPs, CAs, and RAs (including accredited consumer-facing HISPs). Legacy consumer bundles like NATE's NBB4C were retired as consumer access moved toward FHIR and TEFCA.",
        facts: [
          { label: "Production Bundle", value: "Accredited Trust Anchor Bundle (ATAB)" },
          { label: "Legacy Note", value: "NATE NBB4C consumer bundle retired" },
          { label: "Consumer Proofing", value: "Identity-proofed by Accredited HISP/RA" },
          { label: "Trust Scope", value: "Shared trust among ATAB-accredited HISPs" }
        ],
        activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
        activeEdges: [
          { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Accredited X.509 Anchor", packetType: "cert" },
          { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Sync Production ATAB", packetType: "cert" }
        ],
        wire: {
          label: "OpenSSL Verification of Production ATAB Signed Bundle",
          format: "OpenSSL CMS/PKCS#7 Verification",
          badge: "Illustrative (Abbreviated)",
          code: `$ openssl cms -verify -inform DER -in accredited.p7m \\\n    -CAfile directtrust-bundle-signer-root.pem -out accredited.p7b\nVerification successful\n# Note: Legacy NATE Blue Button for Consumers (NBB4C) bundle is retired;\n# accredited consumer HISPs chain directly into production ATAB.`,
          caption: "DirectTrust does not maintain a separate permanent 'Patients Bundle'—NATE operated NBB4C historically before FHIR and TEFCA became primary consumer pull channels."
        }
      },
      {
        shortLabel: "HISP Key Mgmt",
        title: "HISP STA Manages X.509 Keys, S/MIME & Revocation Checks",
        protocol: "HISP STA + S/MIME + OCSP/CRL",
        description:
          "Patients do not manage raw X.509 certificates or private keys. Their accredited Consumer HISP's Security and Trust Agent (STA) manages keys, applies RFC 5751 message wrapping and Sign-then-Encrypt S/MIME, and checks certificate revocation via OCSP/CRL.",
        facts: [
          { label: "Key Custody", value: "Managed by Accredited HISP STA" },
          { label: "Encryption", value: "S/MIME AES-CBC + RSA key wrap" },
          { label: "Revocation", value: "OCSP / CRL certificate status checks" },
          { label: "Fail-Closed", value: "Rejects messages with untrusted cert chains" }
        ],
        activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
        activeEdges: [
          { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Peer Public Cert", packetType: "cert" },
          { from: "sender_hisp", to: "dt_ca", flowType: "trust", label: "OCSP / CRL Check", packetType: "lock" }
        ],
        wire: {
          label: "OpenSSL OCSP Revocation Check for Provider Direct Cert",
          format: "openssl ocsp (RFC 6960)",
          badge: "Illustrative (Abbreviated)",
          code: `$ openssl ocsp -issuer provider-subca.pem -cert provider-leaf.pem \\\n    -url http://ocsp.accredited-ca.example -resp_text -noverify\nResponse verify OK\nprovider-leaf.pem: good`,
          caption: "Every Direct message receives end-to-end S/MIME protection between accredited Security and Trust Agents."
        }
      },
      {
        shortLabel: "MDN Evidence",
        title: "Two-Stage MDN Transport Notices (`processed` & `dispatched`)",
        protocol: "Direct Delivery Notification IG v1.0",
        description:
          "Where supported and requested via `Disposition-Notification-Options: X-DIRECT-FINAL-DESTINATION-DELIVERY=optional,true`, the Receiving HISP emits a `processed` MDN upon accepting custody and a `dispatched` MDN upon downstream mailbox delivery—providing transport-level evidence (not proof a clinician read or acted on the message).",
        facts: [
          { label: "Processed MDN", value: "Custody accepted by Receiver HISP" },
          { label: "Dispatched MDN", value: "Delivered to downstream EHR/PHR inbox" },
          { label: "Assurance", value: "Sender auth, integrity & disposition audit" },
          { label: "Trust Boundary", value: "Controlled ATAB community (not open email)" }
        ],
        activeNodes: ["sender_hisp", "receiver_hisp", "receiver_org"],
        activeEdges: [
          { from: "sender_hisp", to: "receiver_hisp", flowType: "trust", label: "Signed & Encrypted", packetType: "lock" },
          { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Dispatched to Inbox", packetType: "check" }
        ],
        wire: {
          label: "RFC 3798 MDN Disposition Payload",
          format: "message/disposition-notification",
          badge: "Schema-Valid (Redacted)",
          code: `Reporting-UA: sta.{{careOrg.slug}}.direct.org; DirectSTA 4.2\nFinal-Recipient: rfc822;{{careOrg.directAddress}}\nOriginal-Message-ID: <pat-fwd-9102@phr-accredited.direct.org>\nDisposition: automatic-action/MDN-sent-automatically; dispatched\nX-DIRECT-FINAL-DESTINATION-DELIVERY:`,
          caption: "Signed S/MIME and transport-level MDNs provide auditable disposition evidence compared to ordinary consumer email or analog fax."
        }
      }
    ],
    directory: [
      {
        shortLabel: "Provision PHR",
        title: "Accredited Consumer HISP Provisions Personal Direct Address",
        protocol: "Consumer HISP + Cert Publication",
        description:
          "An accredited Consumer HISP provisions an identity-proofed Direct address (`eleanor.doe@phr-accredited.direct.org`) and makes its X.509 public certificate discoverable via DNS CERT or LDAP according to its Direct profile.",
        facts: [
          { label: "Provisioning", value: "Consumer HISP manages its Direct domain" },
          { label: "Privacy", value: "Personal addresses kept off public listings" },
          { label: "Cert Discovery", value: "DNS CERT (RFC 4398) or LDAP" },
          { label: "Portability", value: "Usable across ONC VDT-capable portals" }
        ],
        activeNodes: ["sender_org", "sender_hisp", "dns_cert"],
        activeEdges: [
          { from: "sender_org", to: "sender_hisp", flowType: "dir", label: "Provision Personal Addr", packetType: "search" },
          { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Publish Public X.509", packetType: "cert" }
        ],
        wire: {
          label: "FHIR R4 Endpoint Resource (Private Consumer Direct Inbox)",
          format: "application/fhir+json (Endpoint)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Endpoint",\n  "id": "phr-direct-8841",\n  "status": "active",\n  "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n  "name": "Accredited Personal Direct Inbox (Private)",\n  "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n  "address": "mailto:eleanor.doe@phr-accredited.direct.org"\n}`,
          caption: "Address discovery, certificate discovery, and SMTP mail routing are distinct layers in Direct."
        }
      },
      {
        shortLabel: "Address Discovery",
        title: "Address Discovery: Portal Entry vs. DirectTrust Aggregated Directory",
        protocol: "Portal VDT / Aggregated Directory",
        description:
          "Because personal addresses stay private, the patient enters their Direct address inside {{careOrg.patientPortalName}}. When forwarding records to a provider, they can look up {{careOrg.label}} in the DirectTrust Aggregated Directory (~1.2M published provider/org addresses as of FY 2025, plus public NPI verification at `directorysearch.directtrust.org`). On the consumer side, DirectTrust reported 643,424 patients/consumers enabled at the end of 2025—a small fraction compared to FHIR patient portals and apps.",
        facts: [
          { label: "To Patient", value: "Patient enters own Direct address in portal" },
          { label: "To Provider", value: "~1.2M published entries (Aggregated Dir, FY 2025)" },
          { label: "Consumer Scale", value: "643,424 consumers enabled (DirectTrust Q4 2025)" },
          { label: "No Patient MPI", value: "Routes to an address, not a national MPI" }
        ],
        activeNodes: ["sender_org", "dt_dir", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "dt_dir", flowType: "dir", label: "Find Provider Address", packetType: "search" },
          { from: "sender_org", to: "receiver_org", flowType: "dir", label: "Supply Personal Addr", packetType: "envelope" }
        ],
        wire: {
          label: "FHIR R4 Endpoint Lookup Result for Provider Direct Address",
          format: "application/fhir+json (Endpoint)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Endpoint",\n  "id": "provider-direct-{{careOrg.slug}}",\n  "status": "active",\n  "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n  "name": "{{careOrg.label}} Direct Intake",\n  "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n  "address": "mailto:{{careOrg.directAddress}}"\n}`,
          caption: "The DirectTrust Aggregated Directory is a national aggregated source for published Direct addresses contributed by accredited HISPs."
        }
      },
      {
        shortLabel: "Cert Discovery",
        title: "Certificate Discovery via DNS CERT or LDAP",
        protocol: "RFC 4398 DNS CERT (TYPE37) / LDAP",
        description:
          "Before encrypting PHI, the sending HISP obtains the recipient's X.509 public certificate using DNS CERT (TYPE37) and/or LDAP (per the Direct implementation profile), checking address-bound (`local.domain`) then domain-bound (`domain`) certificates—with no `_cert.` prefix.",
        facts: [
          { label: "Lookup Order", value: "Address-bound cert → Domain-bound fallback" },
          { label: "RFC 4398 Fields", value: "TYPE37, PKIX 0 0 (no _cert. prefix)" },
          { label: "Validation", value: "Checked against DirectTrust ATAB" },
          { label: "Mechanism", value: "DNS CERT and/or LDAP" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "DNS CERT / LDAP Lookup", packetType: "cert" }
        ],
        wire: {
          label: "Real-Format `dig` DNS CERT (TYPE37) Query for Consumer HISP",
          format: "dig TYPE37 (RFC 4398)",
          badge: "Illustrative (Abbreviated)",
          code: `; <<>> DiG 9.18.28 <<>> phr-accredited.direct.org TYPE37\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 27411\n;; flags: qr rd ra ad; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1\n\n;; QUESTION SECTION:\n;phr-accredited.direct.org.     IN      CERT\n\n;; ANSWER SECTION:\nphr-accredited.direct.org. 3600 IN      CERT    PKIX 0 0 (\n    MIIG2DCCBcCgAwIBAgIQD9f2... [Abbreviated DER-encoded X.509 Cert]\n    )`,
          caption: "Decentralized DNS CERT / LDAP lookup lets accredited HISPs discover encryption certificates without bilateral setup."
        }
      },
      {
        shortLabel: "MX Route",
        title: "Transport Routing: DNS MX Resolves Destination HISP",
        protocol: "DNS MX → SMTP Port 25",
        description:
          "Separately from address and certificate discovery, standard DNS MX records resolve the destination HISP's SMTP mail exchanger so the encrypted message routes peer-to-peer over Port 25 + STARTTLS.",
        facts: [
          { label: "Routing Record", value: "DNS MX (Mail Exchanger)" },
          { label: "Intermediaries", value: "No central message-routing broker" },
          { label: "Cross-Vendor", value: "Works across accredited EHR & PHR HISPs" },
          { label: "MDN Return", value: "Routed back via sender domain DNS MX" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert", "sender_hisp"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "DNS MX Lookup", packetType: "search" },
          { from: "receiver_hisp", to: "sender_hisp", flowType: "data", label: "Route to Consumer MX", packetType: "envelope" }
        ],
        wire: {
          label: "Real-Format `dig` DNS MX Resolution for Consumer HISP",
          format: "dig MX (RFC 5321)",
          badge: "Schema-Valid (Redacted)",
          code: `; <<>> DiG 9.18.28 <<>> phr-accredited.direct.org MX\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 60192\n;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1\n\n;; QUESTION SECTION:\n;phr-accredited.direct.org.     IN      MX\n\n;; ANSWER SECTION:\nphr-accredited.direct.org. 300  IN      MX      10 mx1.consumer-hisp.example.`,
          caption: "Separating address discovery, certificate lookup, and DNS MX routing keeps Direct messaging decentralized at runtime."
        }
      }
    ]
  };

  /* ---------------- TEFCA / QHIN — PATIENT (IAS) LENSES ---------------- */
  NETWORKS.tefca.patientLenses = {
    data: [
      {
        shortLabel: "IAL2 Proof",
        title: "Patient Verifies Identity Under TEFCA IAS Requirements",
        protocol: "IAS XP SOP v3.0 (NIST IAL2 / AAL2)",
        description:
          "Inside a TEFCA Individual Access Services (IAS) app, the IAS Provider verifies the individual's identity under IAS XP SOP v3.0—using a Credential Service Provider (CSP) accredited by an RCE-designated CSP Approval Organization (CSPAO, e.g., Kantara or DirectTrust) at NIST SP 800-63-3 IAL2 + AAL2 (with NIST SP 800-63-4 modernizing remote IAL2 & syncable passkeys). The ecosystem goal is a reusable federated credential across TEFCA IAS, CMS Patient Access APIs, and clinic check-in.",
        facts: [
          { label: "Identity Standard", value: "NIST SP 800-63-3 IAL2 (800-63-4 emerging)" },
          { label: "Session Auth", value: "NIST SP 800-63-3 AAL2 (MFA / Passkey)" },
          { label: "CSP Oversight", value: "Accredited via RCE-designated CSPAOs" },
          { label: "Reusable Goal", value: "Verify once across TEFCA, CMS & check-in" }
        ],
        activeNodes: ["sender_org", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "rce_gov", flowType: "trust", label: "IAL2 Identity Proofing", packetType: "cert", curve: -125, labelDy: -34 },
          { from: "rce_gov", to: "sender_org", flowType: "ack", label: "Illustrative IAL2 Token", packetType: "token", curve: 45, labelDy: 24 }
        ],
        wire: {
          label: "Illustrative CSP OIDC IAL2 Claims Payload (Non-Normative)",
          format: "application/json (OIDC JWT Claims)",
          badge: "Illustrative (Abbreviated)",
          code: `{\n  "iss": "https://idp.accredited-csp.example",\n  "sub": "urn:uuid:550e8400-e29b-41d4-a716-446655441102",\n  "aud": "https://ias-app.example/callback",\n  "iat": 1795837700,\n  "exp": 1795838600,\n  "acr": "http://idmanagement.gov/ns/assurance/ial/2 http://idmanagement.gov/ns/assurance/aal/2",\n  "given_name": "Eleanor",\n  "family_name": "Doe",\n  "birthdate": "1948-06-14",\n  "address": { "postal_code": "44106", "country": "US" }\n}`,
          caption: "Illustrative OIDC claims example: in common IAS implementations, a CSPAO-accredited CSP mints a signed identity assertion bound to the verified individual."
        }
      },
      {
        shortLabel: "T-IAS Query",
        title: "IAS App Submits `T-IAS` Request to Its Initiating QHIN",
        protocol: "IHE ITI-40 SAML XP=T-IAS",
        description:
          "The IAS Provider constructs a `T-IAS` request (TEFCA XP OID `2.16.840.1.113883.3.7204.1.5.2.1`) carrying verified patient demographics and identity-proofing evidence, then sends it to its Initiating QHIN, which consults RCE Directory routing information.",
        facts: [
          { label: "Exchange Purpose", value: "T-IAS (Fee-Free for Qualifying Requests)" },
          { label: "XP Code OID", value: "2.16.840.1.113883.3.7204.1.5.2.1" },
          { label: "Identity Evidence", value: "Verified IAL2 assertion (impl-specific)" },
          { label: "Patient Benefit", value: "Can reduce portal-by-portal logins" }
        ],
        activeNodes: ["sender_org", "init_qhin", "rce_dir"],
        activeEdges: [
          { from: "sender_org", to: "init_qhin", flowType: "data", label: "T-IAS Query + Assertion", packetType: "token" },
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Target QHINs", packetType: "search" }
        ],
        wire: {
          label: "IHE ITI-40 SAML 2.0 Assertion w/ TEFCA `T-IAS` PurposeOfUse",
          format: "OASIS SAML 2.0 XML (urn:oasis:names:tc:SAML:2.0:assertion)",
          badge: "Schema-Valid (Redacted)",
          code: `<?xml version="1.0" encoding="UTF-8"?>\n<saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"\n                xmlns:hl7="urn:hl7-org:v3"\n                xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n                ID="_saml-ias-8841" IssueInstant="2026-11-27T22:45:00Z" Version="2.0">\n  <saml:Issuer>urn:oid:2.16.840.1.113883.3.9910</saml:Issuer>\n  <saml:Subject>\n    <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified">eleanor.doe@ias-app.example</saml:NameID>\n  </saml:Subject>\n  <saml:AttributeStatement>\n    <saml:Attribute Name="urn:oasis:names:tc:xspa:1.0:subject:purposeofuse">\n      <saml:AttributeValue>\n        <hl7:PurposeOfUse xsi:type="hl7:CE" code="T-IAS" codeSystem="2.16.840.1.113883.3.7204.1.5.2.1" displayName="Individual Access Services"/>\n      </saml:AttributeValue>\n    </saml:Attribute>\n    <saml:Attribute Name="urn:ihe:iti:xca:2010:homeCommunityId">\n      <saml:AttributeValue>urn:oid:2.16.840.1.113883.3.9910</saml:AttributeValue>\n    </saml:Attribute>\n  </saml:AttributeStatement>\n</saml:Assertion>`,
          caption: "Under Common Agreement v2.1 and Exchange Purposes SOP v5.1 Table 1, TEFCA-participating nodes must respond fee-free to qualifying `T-IAS` requests (subject to §4.5 exceptions)."
        }
      },
      {
        shortLabel: "Verify & Gate",
        title: "Responding Node Validates IAS Listing & Identity Evidence",
        protocol: "TEFCA mTLS + Policy & CSP Proof Check",
        description:
          "Over mutual TLS, the Responding QHIN/Node verifies the IAS Provider's authorized entry in the RCE Directory and validates the accompanying identity-proofing evidence. Real-world friction: some major EHR responders have resisted purely CSP-verified federated identity and pushed patients back into local portal re-authentication—a live policy debate across TEFCA and CARIN.",
        facts: [
          { label: "Transport", value: "QHIN-to-QHIN Mutual TLS (TEFCA PKI)" },
          { label: "Identity Check", value: "Validate CSP token / IAS proof (JWKS)" },
          { label: "Live Friction", value: "Some responders still force portal re-auth" },
          { label: "Contractual Duty", value: "Respond to qualifying requests w/ exceptions" }
        ],
        activeNodes: ["init_qhin", "resp_qhin", "rce_dir", "rce_gov"],
        activeEdges: [
          { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "XCPD + T-IAS Assertion", packetType: "lock" },
          { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Entry", packetType: "search" },
          { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "Verify CSP Signature", packetType: "cert" }
        ],
        wire: {
          label: "FHIR R4 AuditEvent Recording T-IAS Policy Gate Verification",
          format: "application/fhir+json (AuditEvent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "AuditEvent",\n  "id": "tefca-ias-gate-8841",\n  "type": { "system": "http://terminology.hl7.org/CodeSystem/audit-event-type", "code": "rest", "display": "RESTful Operation" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:01Z",\n  "outcome": "0",\n  "outcomeDesc": "RCE Directory verified T-IAS Provider; CSP IAL2 proof & demographics validated",\n  "purposeOfEvent": [{ "coding": [{ "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-IAS" }] }],\n  "agent": [{ "who": { "display": "Consumer Health Wallet (IAS)" }, "requestor": true }],\n  "source": { "observer": { "display": "{{careOrg.label}} Responding Node" } }\n}`,
          caption: "TEFCA obligations are contractual under the Common Agreement and IAS XP SOP v3.0—they never override federal or state privacy laws."
        },
        failureMode: {
          title: "Portal Re-Auth Friction, CSP JWKS Mismatch, or Uneven IAS Readiness",
          symptom: "Responding QHIN rejects a CSP-only federated identity query and demands local EHR portal re-authentication (undermining verify-once UX), rejects a rotated CSP JWKS key, or the target organization is not yet responding to `T-IAS` in production.",
          owner: "IAS Provider App, Responding QHIN / EHR Vendor & RCE Governance",
          format: "IHE XCA ebXML RegistryError (Failure)",
          artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<rs:RegistryResponse xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0"\n                     status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Failure">\n  <rs:RegistryErrorList highestSeverity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error">\n    <rs:RegistryError errorCode="XDSRegistryError" codeContext="T-IAS identity verification rejected: CSP federated proof refused or responder requires local portal re-auth" severity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error"/>\n  </rs:RegistryErrorList>\n</rs:RegistryResponse>`,
          remediation: "Align responders on CSPAO-accredited federated identity under IAS SOP v3.0, keep CSP JWKS caches synchronized, and provide fallback to §170.315(g)(10) portal OAuth where T-IAS coverage is incomplete."
        }
      },
      {
        shortLabel: "MPI & Fetch",
        title: "Local MPI Matches Demographics & Retrieves Clinical Records",
        protocol: "IHE ITI-55 -> ITI-38/39 or Facilitated FHIR",
        description:
          "The Responding QHIN or participating organization queries its local MPI/RLS using verified demographics to locate {{careOrg.label}}'s patient record. Where match confidence satisfies local policy and no §4.5 legal exception applies, it releases C-CDA documents or Facilitated FHIR resources.",
        facts: [
          { label: "Source Org", value: "{{careOrg.label}} (if TEFCA-connected)" },
          { label: "Matching", value: "Local MPI policy (false negatives still occur)" },
          { label: "Payloads", value: "{{scenario.payloads}}" },
          { label: "Exceptions", value: "SOP §4.5: 42 CFR Part 2, state laws, psych notes" }
        ],
        activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
        activeEdges: [
          { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Match Patient Demographics", packetType: "search" },
          { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Retrieve Patient Records", packetType: "bundle" }
        ],
        wire: {
          label: "IHE ITI-39 RetrieveDocumentSetResponse for T-IAS",
          format: "urn:ihe:iti:xds-b:2007 XML",
          badge: "Schema-Valid (Redacted)",
          code: `<?xml version="1.0" encoding="UTF-8"?>\n<xdsb:RetrieveDocumentSetResponse xmlns:xdsb="urn:ihe:iti:xds-b:2007"\n                                    xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0">\n  <rs:RegistryResponse status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Success"/>\n  <xdsb:DocumentResponse>\n    <xdsb:HomeCommunityId>urn:oid:{{careOrg.oid}}</xdsb:HomeCommunityId>\n    <xdsb:RepositoryUniqueId>{{careOrg.oid}}.1</xdsb:RepositoryUniqueId>\n    <xdsb:DocumentUniqueId>1.2.840.114350.1.13.9901</xdsb:DocumentUniqueId>\n    <xdsb:mimeType>text/xml</xdsb:mimeType>\n    <xdsb:Document>PD94bWwgdmVyc2lvbj0iMS4wIj8+... [Base64 C-CDA R2.1]</xdsb:Document>\n  </xdsb:DocumentResponse>\n</xdsb:RetrieveDocumentSetResponse>`,
          caption: "Even if the patient never activated a portal at this facility, TEFCA IAS can locate records—subject to demographic matching accuracy and legal exceptions."
        },
        failureMode: {
          title: "Patient `T-IAS` Demographic Mismatch / Failed Patient Match (`NF`)",
          symptom: "The patient's CSP-verified government ID carries a current legal name or new residential address, while {{careOrg.label}}'s legacy EHR still lists a maiden name, nickname, typo, or prior address—causing the responding MPI to return `NF` (zero records found) even though the patient's chart exists.",
          owner: "IAS Provider App UX & Responding Organization HIM / Registration",
          format: "HL7 v3 PRPA_IN201306UV02 (XCPD `NF` Zero-Match on T-IAS)",
          artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<PRPA_IN201306UV02 xmlns="urn:hl7-org:v3" ITSVersion="XML_1.0">\n  <id root="2.16.840.1.113883.3.1001.88" extension="tias-mpi-nf-20261127"/>\n  <acknowledgement>\n    <typeCode code="AA"/>\n    <acknowledgementDetail typeCode="I">\n      <code code="NO_MATCH_BELOW_THRESHOLD"/>\n      <text>Zero high-confidence match at {{careOrg.label}} (verified legal surname/address differs from historical EHR registration)</text>\n    </acknowledgementDetail>\n  </acknowledgement>\n  <controlActProcess classCode="CACT" moodCode="EVN">\n    <queryAck>\n      <queryResponseCode code="NF"/>\n      <resultTotalQuantity value="0"/>\n    </queryAck>\n  </controlActProcess>\n</PRPA_IN201306UV02>`,
          remediation: "Allow IAS apps to supply verified prior names/addresses where permitted by IAS SOP v3.0, guide patients to connect via the provider's `§170.315(g)(10)` FHIR portal OAuth fallback when TEFCA matching returns `NF`, and update registration demographics at the source clinic."
        }
      },
      {
        shortLabel: "App Delivery",
        title: "Records Delivered & Parsed in Patient's IAS App",
        protocol: "Encrypted Return to IAS App",
        description:
          "Clinical documents and FHIR bundles return through the QHIN chain into the patient's IAS app, where the app parses, deduplicates, and organizes records from participating Acute, Ambulatory, and LTPAC organizations.",
        facts: [
          { label: "Return Path", value: "{{careOrg.shortLabel}} → QHINs → IAS App" },
          { label: "Patient Rights", value: "View, export, or request app data deletion" },
          { label: "Usability Step", value: "App must parse & deduplicate C-CDA / FHIR" },
          { label: "Audit Trail", value: "ATNA / AuditEvent records maintained" }
        ],
        activeNodes: ["receiver_org", "resp_qhin", "init_qhin", "sender_org"],
        activeEdges: [
          { from: "receiver_org", to: "resp_qhin", flowType: "ack", label: "Clinical Bundle", packetType: "envelope" },
          { from: "resp_qhin", to: "init_qhin", flowType: "ack", label: "Return IAS Payload", packetType: "bundle" },
          { from: "init_qhin", to: "sender_org", flowType: "ack", label: "Display in Health App", packetType: "check" }
        ],
        wire: {
          label: "FHIR R4 Bundle Parsed by Consumer IAS Wallet",
          format: "application/fhir+json (Bundle)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Bundle",\n  "id": "ias-timeline-8841",\n  "type": "collection",\n  "entry": [\n    {\n      "fullUrl": "urn:uuid:550e8400-e29b-41d4-a716-446655449901",\n      "resource": {\n        "resourceType": "DocumentReference",\n        "id": "docref-9901",\n        "status": "current",\n        "type": { "coding": [{ "system": "http://loinc.org", "code": "34133-9", "display": "Summarization of Episode Note" }] },\n        "subject": { "reference": "Patient/pat-8841" },\n        "content": [{ "attachment": { "contentType": "application/xml", "title": "Discharge Summary — {{careOrg.label}}" } }]\n      }\n    }\n  ]\n}`,
          caption: "Transporting documents is step one—turning multi-org C-CDAs and FHIR payloads into a clean patient timeline still requires parsing and deduplication."
        }
      }
    ],
    trust: [
      {
        shortLabel: "IAL2 Proofing",
        title: "Identity Proofing Under TEFCA IAS SOP via Accredited CSP",
        protocol: "NIST SP 800-63-3 IAL2 (CSPAO)",
        description:
          "Under IAS XP SOP v3.0, IAS Providers must verify individual identity at NIST SP 800-63-3 IAL2—via a Credential Service Provider (CSP) accredited through an RCE-designated CSP Approval Organization (CSPAO, e.g., Kantara or DirectTrust).",
        facts: [
          { label: "Assurance Level", value: "NIST SP 800-63-3 IAL2 (IAS SOP v3.0)" },
          { label: "Accreditation", value: "CSPs vetted by RCE-designated CSPAOs" },
          { label: "Illustrative Proof", value: "Signed CSP identity assertion / JWT" },
          { label: "Risk Reduction", value: "Helps mitigate impersonation requests" }
        ],
        activeNodes: ["sender_org", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "rce_gov", flowType: "trust", label: "IAL2 Identity Proofing", packetType: "cert", curve: -125, labelDy: -34 },
          { from: "rce_gov", to: "sender_org", flowType: "ack", label: "Illustrative IAL2 Proof", packetType: "token", curve: 45, labelDy: 24 }
        ],
        wire: {
          label: "Illustrative CSP JWKS Public Key Verification Metadata",
          format: "RFC 7517 JWKS (application/json)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "keys": [\n    {\n      "kty": "RSA",\n      "use": "sig",\n      "alg": "RS256",\n      "kid": "csp-ial2-2026-q4",\n      "n": "0vx7agoebGcQSuuPiLJXZptN9nndrQmbXEps2aiAFbWhM78LhWx4cbbfAAtVT86zwu1RK7aPFFxuhDR1L6tSoc_BJECPebWKRXjBZCiFV4n3oknjhMstn64tZ_2W-5JsGY4Hc5n9yBXArwl93lqt7_RN5w6Cf0h4QyQ5v-65YGjQR0_FDW2QvzqY368QQMicAtaSqzs8KJZgnYb9c7d0zgdAZHzu6qMQvRL5hajrn1n91CbOpbISD08qNLyrdkt-bFTWhAI4vMQFh6WeZu0fM4lFd2NcRwr3XPksINHaQ-G_xBniIqbw0Ls1jF44-csFCur-kEgU8awapJzKnqDKgw",\n      "e": "AQAB"\n    }\n  ]\n}`,
          caption: "Standardized IAL2 proofing backed by verifiable CSP signing keys helps mitigate unauthorized impersonation queries across participating networks."
        }
      },
      {
        shortLabel: "AAL2 & Privacy",
        title: "NIST AAL2 MFA & TEFCA IAS SOP Consumer Privacy Duties",
        protocol: "NIST 800-63-3 AAL2 + IAS Provider SOP v2.1",
        description:
          "Ongoing logins require NIST AAL2 authentication. Even when a consumer IAS app is not a HIPAA Covered Entity, the IAS Provider Requirements SOP v2.1 contractually binds the IAS Provider to plain-language privacy disclosures, explicit individual consent, security safeguards, and individual deletion rights.",
        facts: [
          { label: "Session Auth", value: "NIST SP 800-63-3 AAL2 (MFA / Passkey)" },
          { label: "Non-HIPAA Guard", value: "IAS SOP enforces contractual privacy duties" },
          { label: "Secondary Use", value: "Requires explicit individual consent" },
          { label: "Deletion Right", value: "Individual may request app data deletion" }
        ],
        activeNodes: ["sender_org", "init_qhin", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "init_qhin", flowType: "trust", label: "AAL2 Session + Consent", packetType: "lock" },
          { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "IAS SOP Flow-Down", packetType: "cert" }
        ],
        wire: {
          label: "FHIR R4 Consent Resource for IAS Privacy & Deletion Attestation",
          format: "application/fhir+json (Consent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Consent",\n  "id": "ias-consent-8841",\n  "status": "active",\n  "scope": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/consentscope", "code": "patient-privacy" }] },\n  "category": [{ "coding": [{ "system": "http://loinc.org", "code": "59284-0", "display": "Consent Document" }] }],\n  "patient": { "reference": "Patient/pat-8841" },\n  "dateTime": "2026-11-27T22:44:00Z",\n  "policyRule": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/v3-ActCode", "code": "OPTIN" }] }\n}`,
          caption: "Contractual flow-downs under Common Agreement v2.1 extend baseline consumer privacy duties to participating non-HIPAA IAS apps."
        }
      },
      {
        shortLabel: "mTLS & Verify",
        title: "TEFCA PKI Mutual TLS & Responding Node Verification",
        protocol: "RCE PKI mTLS + Identity Verification",
        description:
          "Between QHINs, TEFCA enforces Mutual TLS (mTLS) using the TEFCA PKI plus `T-IAS` exchange purpose assertions. Responding Nodes verify the IAS Provider's directory authorization and validate the accompanying identity-proofing evidence.",
        facts: [
          { label: "Transport", value: "Mutual TLS (TEFCA PKI)" },
          { label: "XP Code", value: "T-IAS (OID 2.16.840.1.113883.3.7204.1.5.2.1)" },
          { label: "Verification", value: "Directory authorization + CSP proof check" },
          { label: "Binding", value: "Demographics checked against verified proof" }
        ],
        activeNodes: ["init_qhin", "resp_qhin", "rce_gov"],
        activeEdges: [
          { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "mTLS + T-IAS Assertion", packetType: "lock" },
          { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "Verify CSP Proof", packetType: "cert" }
        ],
        wire: {
          label: "OpenSSL Mutual TLS Verification Between IAS & Responding QHINs",
          format: "openssl s_client mTLS",
          badge: "Illustrative (Abbreviated)",
          code: `$ openssl s_client -connect qhin-resp.tefca.example:443 \\\n    -cert ias-qhin-client.pem -key ias-qhin-client.key -CAfile tefca-rce-root.pem\nSSL-Session:\n    Protocol  : TLSv1.3\n    Verify return code: 0 (ok)`,
          caption: "Cryptographic verification lets responding nodes validate trust without trusting an unknown app at face value."
        }
      },
      {
        shortLabel: "Duty & Audit",
        title: "Contractual T-IAS Response Duty & Audit Records",
        protocol: "Common Agreement v2.1 + FHIR AuditEvent",
        description:
          "Once directory status and identity evidence pass validation, a TEFCA-connected {{careOrg.label}} is contractually required under Common Agreement v2.1 to respond fee-free to qualifying requests—subject to SOP §4.5 legal exceptions—while maintaining ATNA / FHIR `AuditEvent` records.",
        facts: [
          { label: "Policy Gate", value: "RCE Directory confirms IAS authorization" },
          { label: "Contractual Duty", value: "Fee-free response to qualifying T-IAS" },
          { label: "Exceptions", value: "SOP §4.5 federal/state law & consent rules" },
          { label: "Audit Records", value: "IHE ATNA / FHIR AuditEvent accountability" }
        ],
        activeNodes: ["resp_qhin", "rce_dir", "receiver_org", "rce_gov"],
        activeEdges: [
          { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Entry", packetType: "search" },
          { from: "resp_qhin", to: "receiver_org", flowType: "ack", label: "Authorized T-IAS Release", packetType: "check" }
        ],
        wire: {
          label: "FHIR R4 AuditEvent for Completed T-IAS Disclosure",
          format: "application/fhir+json (AuditEvent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "AuditEvent",\n  "id": "tefca-ias-export-8841",\n  "type": { "system": "http://dicom.nema.org/resources/ontology/DCM", "code": "110106", "display": "Export" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:02Z",\n  "outcome": "0",\n  "purposeOfEvent": [{ "coding": [{ "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-IAS" }] }],\n  "agent": [{ "who": { "display": "Eleanor Doe via Consumer Health Wallet (IAS)" }, "requestor": true }],\n  "source": { "observer": { "display": "{{careOrg.label}} ({{careOrg.oid}})" } }\n}`,
          caption: "Consistent audit records support monitoring, investigation, and accountability across participating nodes."
        }
      }
    ],
    directory: [
      {
        shortLabel: "IAS Entry",
        title: "RCE Directory Lists Authorized IAS Provider Nodes",
        protocol: "RCE Directory Service (FHIR R4)",
        description:
          "Before a consumer app submits `T-IAS` queries, its QHIN verifies IAS SOP compliance and publishes the required FHIR `Organization` and `Endpoint` Node entry into the RCE Directory Service with `T-IAS` authorization encoded as a standard FHIR extension.",
        facts: [
          { label: "Directory Scope", value: "Required TEFCA Node & endpoint entries" },
          { label: "Entry Type", value: "FHIR Organization (IAS Provider Node)" },
          { label: "Authorized XP", value: "T-IAS (encoded via FHIR extension)" },
          { label: "Governance", value: "Suspension removes active directory listing" }
        ],
        activeNodes: ["rce_gov", "rce_dir", "init_qhin"],
        activeEdges: [
          { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Authorize IAS Entry", packetType: "cert" },
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Publish IAS Node Entry", packetType: "bundle" }
        ],
        wire: {
          label: "Validator-Grade FHIR R4 `Organization` (RCE Directory IAS Node)",
          format: "application/fhir+json (Organization)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Organization",\n  "id": "ias-provider-wallet-01",\n  "active": true,\n  "extension": [\n    {\n      "url": "https://rce.sequoiaproject.org/fhir/StructureDefinition/tefca-exchange-purpose",\n      "valueCodeableConcept": {\n        "coding": [{ "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-IAS", "display": "Individual Access Services" }]\n      }\n    }\n  ],\n  "identifier": [{ "system": "urn:ietf:rfc:3986", "value": "urn:oid:2.16.840.1.113883.3.9910" }],\n  "type": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/organization-type", "code": "bus", "display": "Non-Healthcare Business or Corporation" }], "text": "TEFCA IAS Provider" }],\n  "name": "Consumer Health Wallet (IAS)"\n}`,
          caption: "Responding QHINs check RCE Directory `Organization` entries (using valid FHIR extensions rather than custom top-level JSON keys) to confirm `T-IAS` authorization."
        }
      },
      {
        shortLabel: "QHIN Routing",
        title: "Initiating QHIN Routes Across Participating Designated QHINs",
        protocol: "RCE Directory Routing Info",
        description:
          "Using RCE Directory Service entries distributed across 11 Designated QHINs (24,500+ live organizations and 107,000+ unique connections as of Nov 2026, tracked monthly on ONC's TEFCA by the Numbers), the Initiating QHIN routes the request to participating Acute, Ambulatory, and LTPAC organizations without requiring the patient to log into every separate portal.",
        facts: [
          { label: "Live Scale (Nov 2026)", value: "11 QHINs · 24,500+ orgs · 107,000+ connections" },
          { label: "LTPAC & Amb.", value: "Reachable when onboarded as Subparticipants" },
          { label: "Directory Sync", value: "Distributed per RCE Directory Policy SOP" },
          { label: "IAS Caveat", value: "T-IAS responder readiness still varies by site" }
        ],
        activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
        activeEdges: [
          { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "Peer QHIN Endpoints", packetType: "bundle" },
          { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Route to Target QHINs", packetType: "search" }
        ],
        wire: {
          label: "FHIR R4 Bundle of Target Responding QHIN Endpoints",
          format: "application/fhir+json (Bundle)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Bundle",\n  "id": "ias-qhin-targets-01",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "https://directory.rce.sequoiaproject.org/fhir/Endpoint/qhin-target-iti55",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "qhin-target-iti55",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "ihe-xcpd" },\n        "name": "Responding Designated QHIN Gateway ({{careOrg.shortLabel}})",\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "https://qhin-resp.tefca.example/iti55"\n      }\n    }\n  ]\n}`,
          caption: "Participating QHIN membership evolves over time—not every customer of a given EHR vendor participates in TEFCA or responds to `T-IAS` yet."
        }
      },
      {
        shortLabel: "MPI Match",
        title: "Local MPI / RLS Correlates Patient Demographics",
        protocol: "IHE ITI-55 XCPD / Local MPI",
        description:
          "TEFCA does not build a centralized patient database. Each Responding QHIN or participating organization runs its own MPI / RLS to match demographics against local MRNs—though incomplete records, name changes, and false positives/negatives remain real-world challenges.",
        facts: [
          { label: "Patient Index", value: "Distributed local MPI / RLS (no central DB)" },
          { label: "Demographics", value: "Name, DOB, address, administrative sex, etc." },
          { label: "Returned Key", value: "Local Patient ID + Community ID" },
          { label: "Known Challenge", value: "Demographic drift & matching trade-offs" }
        ],
        activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
        activeEdges: [
          { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Match Demographics", packetType: "search" },
          { from: "mpi_rls", to: "receiver_org", flowType: "ack", label: "Locate Local MRN", packetType: "check" }
        ],
        wire: {
          label: "IHE ITI-55 XCPD Patient Match Response (`PRPA_IN201306UV02`)",
          format: "HL7 v3 XML (PRPA_IN201306UV02)",
          badge: "Schema-Valid (Redacted)",
          code: `<?xml version="1.0" encoding="UTF-8"?>\n<hl7:PRPA_IN201306UV02 xmlns:hl7="urn:hl7-org:v3" ITSVersion="XML_1.0">\n  <hl7:acknowledgement><hl7:typeCode code="AA"/></hl7:acknowledgement>\n  <hl7:controlActProcess classCode="CACT" moodCode="EVN">\n    <hl7:subject typeCode="SUBJ">\n      <hl7:registrationEvent classCode="REG" moodCode="EVN">\n        <hl7:subject1 typeCode="SBJ">\n          <hl7:patient classCode="PAT"><hl7:id root="{{careOrg.oid}}" extension="MRN-8841209"/></hl7:patient>\n        </hl7:subject1>\n      </hl7:registrationEvent>\n    </hl7:subject>\n    <hl7:queryAck><hl7:queryResponseCode code="OK"/><hl7:resultTotalQuantity value="1"/></hl7:queryAck>\n  </hl7:controlActProcess>\n</hl7:PRPA_IN201306UV02>`,
          caption: "Verified IAL2 demographics can improve match accuracy, but demographic drift between government IDs and older EHR charts still causes zero-match (`NF`) results."
        }
      },
      {
        shortLabel: "Facilitated FHIR",
        title: "RCE Directory Also Lists Facilitated FHIR Service Base URLs",
        protocol: "TEFCA QTF v2.1 Facilitated FHIR SOP v2.0",
        description:
          "Under QTF v2.1 / Facilitated FHIR SOP v2.0 (mandating HL7 FAST Security / SSRAA IG 1.1.0 by Q1 2027), the RCE Directory lists participating FHIR R4 `Endpoint` service base URLs (`{{careOrg.fhirEndpoint}}`) so IAS apps can transition from C-CDA document exchange to discrete US Core FHIR queries where supported.",
        facts: [
          { label: "Document Path", value: "QHIN-brokered IHE XCPD / XCA" },
          { label: "API Path", value: "Facilitated FHIR via RCE Dir base URL" },
          { label: "Service Base URL", value: "{{careOrg.fhirEndpoint}}" },
          { label: "Trust Profile", value: "HL7 FAST Security / SSRAA IG 1.1.0" }
        ],
        activeNodes: ["rce_dir", "init_qhin", "receiver_org"],
        activeEdges: [
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Facilitated FHIR URL", packetType: "json" }
        ],
        wire: {
          label: "FHIR R4 Endpoint Resource (RCE Facilitated FHIR Base URL)",
          format: "application/fhir+json (Endpoint)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Endpoint",\n  "id": "rce-ffhir-{{careOrg.slug}}",\n  "status": "active",\n  "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "hl7-fhir-rest" },\n  "name": "{{careOrg.label}} Facilitated FHIR R4 Endpoint",\n  "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n  "payloadMimeType": ["application/fhir+json"],\n  "address": "{{careOrg.fhirEndpoint}}"\n}`,
          caption: "QTF v2.1 supports both established XCPD/XCA document gateways and emerging Facilitated FHIR APIs under one governance framework."
        }
      }
    ]
  };

  /* ---------------- FHIR APIs — PATIENT (ONC g(10) SMART) LENSES ---------------- */
  NETWORKS.fhir.patientLenses = {
    data: [
      {
        shortLabel: "Pick Provider",
        title: "Patient Selects {{careOrg.label}} & App Discovers Auth Metadata",
        protocol: "Service Base URL + .well-known",
        description:
          "Inside a consumer app (illustrative examples: Apple Health Records, CommonHealth), the patient selects {{careOrg.label}}. Where the organization uses ONC `45 CFR §170.315(g)(10)` certified API technology, the app resolves its published FHIR R4 service base URL and calls `/.well-known/smart-configuration`.",
        facts: [
          { label: "Consumer App", value: "SMART Standalone Patient App (illustrative)" },
          { label: "Service Base URL", value: "{{careOrg.fhirEndpoint}}" },
          { label: "Certification", value: "ONC §170.315(g)(10) (acute/ambulatory EHRs)" },
          { label: "Discovery", value: "GET /.well-known/smart-configuration" }
        ],
        activeNodes: ["sender_org", "fhir_client", "fhir_dir", "fhir_server"],
        activeEdges: [
          { from: "sender_org", to: "fhir_client", flowType: "data", label: "Select Care Org", packetType: "search" },
          { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Resolve Base URL", packetType: "search" },
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: ".well-known/smart-config", packetType: "json" }
        ],
        wire: {
          label: "SMART App Launch v2 `.well-known/smart-configuration`",
          format: "HTTP 200 application/json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "issuer": "{{careOrg.fhirEndpoint}}",\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "grant_types_supported": ["authorization_code"],\n  "code_challenge_methods_supported": ["S256"],\n  "scopes_supported": ["openid", "fhirUser", "launch/patient", "offline_access", "patient/*.rs"],\n  "capabilities": ["launch-standalone", "client-public", "permission-v2", "permission-patient", "sso-openid-connect"]\n}`,
          caption: "Developers of §170.315(g)(10) certified APIs must publish service base URLs under 45 CFR §170.404(b)(2) (note: LTPAC has no g(10) mandate)."
        },
        failureMode: {
          title: "Uncertified LTPAC / Missing `g(10)` Patient Endpoint",
          symptom: "A patient or caregiver tries to connect an LTPAC facility (SNF, home health, or assisted living) in Apple Health or CommonHealth, only to find the facility absent from provider pickers because LTPAC EHRs have no federal `§170.315(g)(10)` mandate.",
          owner: "LTPAC EHR Vendor (voluntary FHIR adoption) & Facility Leadership",
          format: "FHIR R4 OperationOutcome (Endpoint Unavailable)",
          artifact: `{\n  "resourceType": "OperationOutcome",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "not-found",\n      "diagnostics": "No ONC §170.315(g)(10) public FHIR R4 service base URL published for this LTPAC organization."\n    }\n  ]\n}`,
          remediation: "Request records via the LTPAC portal download, HIPAA Right of Access (45 CFR §164.524), or a TEFCA T-IAS app if the facility is a TEFCA Subparticipant."
        }
      },
      {
        shortLabel: "Portal Login",
        title: "OAuth 2.0 + PKCE Redirect to Patient-Facing Authentication",
        protocol: "OAuth 2.0 Auth Code + PKCE (RFC 7636)",
        description:
          "The app opens a system browser redirected to {{careOrg.patientPortalName}} with a PKCE `code_challenge`. The patient signs in through the provider's patient-facing authentication experience (or delegates login via an optional `idp` hint under emerging UDAP Tiered OAuth)—so the app never sees the password.",
        facts: [
          { label: "Authentication", value: "{{careOrg.patientPortalName}} Login" },
          { label: "Why No External IAL2", value: "Portal account already linked to local MRN" },
          { label: "Tiered OAuth", value: "Emerging optional `idp` hint to external IdP" },
          { label: "PKCE Protection", value: "S256 challenge mitigates auth-code theft" }
        ],
        activeNodes: ["sender_org", "fhir_client", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Redirect + PKCE Challenge", packetType: "lock" },
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Authentication", packetType: "token", curve: 54 }
        ],
        wire: {
          label: "SMART App Launch v2 Authorization Request (RFC 6749 + RFC 7636)",
          format: "HTTP GET /oauth2/authorize",
          badge: "Schema-Valid (Redacted)",
          code: `GET /oauth2/authorize?response_type=code&client_id=consumer-health-app&redirect_uri=https%3A%2F%2Fapp.example%2Fcb&aud={{careOrg.fhirEndpoint}}&scope=launch%2Fpatient%20openid%20fhirUser%20offline_access%20patient%2FPatient.rs%20patient%2FMedicationRequest.rs%20patient%2FObservation.rs&state=st-8841-a9f2&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256 HTTP/1.1\nHost: auth.careorg.example`,
          caption: "Includes required SMART App Launch v2 parameters (`aud`, `state`, `redirect_uri`, `code_challenge`, `code_challenge_method=S256`)."
        }
      },
      {
        shortLabel: "Grant Scopes",
        title: "Patient Authorizes Supported Scopes & Receives Tokens",
        protocol: "SMART App Launch v2",
        description:
          "The authorization server presents an authorization experience and grants supported scopes (such as `patient/*.rs` read/search scopes) according to its policy and the patient's consent. Under ONC `45 CFR §170.315(g)(10)`, certified servers issue refresh tokens valid for at least 3 months to confidential apps and native apps capable of securing one.",
        facts: [
          { label: "Scope Syntax", value: "patient/<Resource>.rs (read & search)" },
          { label: "Authorization", value: "Subject to server policy & patient consent" },
          { label: "Patient Context", value: "Scoped to authorized patient compartment" },
          { label: "Refresh Rule", value: ">=3-mo refresh (ONC g(10) confidential/native)" }
        ],
        activeNodes: ["auth_server", "fhir_client"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Code + PKCE Verifier", packetType: "token" },
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Patient-Scoped Token", packetType: "token" }
        ],
        wire: {
          label: "SMART App Launch v2 Patient-Scoped Token Response",
          format: "HTTP 200 application/json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "access_token": "tok_example_patient_scoped_8841",\n  "token_type": "Bearer",\n  "expires_in": 3600,\n  "refresh_token": "rt_9a81f2c0b4e7",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/Observation.rs offline_access"\n}`,
          caption: "The `patient` launch parameter tells the app which Patient ID is in context, while server-side enforcement restricts API calls to that patient."
        }
      },
      {
        shortLabel: "Direct Pull",
        title: "Consumer App Pulls Discrete US Core / USCDI Clinical Resources",
        protocol: "HTTPS (Modern TLS) + FHIR R4",
        description:
          "With the patient-scoped Bearer token, the app calls {{careOrg.label}}'s FHIR R4 service base URL over HTTPS to retrieve discrete clinical resources profiled by US Core for USCDI data classes (note: Claims / EOBs via CARIN Blue Button come separately from health plan payer APIs under CMS rules, not provider EHRs).",
        facts: [
          { label: "Transport", value: "RESTful HTTPS (no HISP mail relay)" },
          { label: "Compartment Guard", value: "Server enforces single-patient access (403)" },
          { label: "Payloads", value: "{{scenario.payloads}}" },
          { label: "Payer Note", value: "Claims/EOBs come from Payer APIs (CMS)" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "GET /Observation?patient=pat-8841", packetType: "json" },
          { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Query Patient Compartment", packetType: "search" }
        ],
        wire: {
          label: "FHIR R4 Patient Compartment Clinical Query",
          format: "HTTPS GET application/fhir+json",
          badge: "Schema-Valid (Redacted)",
          code: `GET {{careOrg.fhirEndpoint}}/Observation?patient=pat-8841&category=laboratory HTTP/1.1\nAuthorization: Bearer tok_example_patient_scoped_8841\nAccept: application/fhir+json; fhirVersion=4.0`,
          caption: "Direct RESTful APIs support interactive queries; actual latency depends on the server, network, authorization state, and payload size."
        }
      },
      {
        shortLabel: "App Sync",
        title: "Structured Clinical Data Synced & Shareable via SMART Health Links",
        protocol: "200 OK US Core Bundle / SMART Health Links",
        description:
          "The FHIR R4 server returns standardized JSON resources (medications, coded labs, allergies, clinical notes). Because `§170.315(g)(10)` is read-only pull (`.rs`), patients who want to share aggregated history back to a new clinic at check-in ('Kill the Clipboard') can generate an encrypted **SMART Health Link (QR code)** alongside a **CARIN Digital Insurance Card**.",
        facts: [
          { label: "Payload", value: "Discrete FHIR R4 / US Core JSON" },
          { label: "Share-Back", value: "SMART Health Links (QR) & Digital Ins. Card" },
          { label: "Revocation", value: "Manageable in provider's Connected Apps" },
          { label: "Tradeoff vs TEFCA", value: "Connect each provider portal 1-by-1" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_client", "sender_org"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "US Core Resources", packetType: "json" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "200 OK FHIR Bundle", packetType: "json" },
          { from: "fhir_client", to: "sender_org", flowType: "ack", label: "Render Health Record", packetType: "check" }
        ],
        wire: {
          label: "Validator-Grade US Core Lab Observation `Bundle` (`searchset`)",
          format: "HTTP 200 application/fhir+json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Bundle",\n  "id": "pat-labs-8841",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "{{careOrg.fhirEndpoint}}/Observation/obs-hba1c-8841",\n      "resource": {\n        "resourceType": "Observation",\n        "id": "obs-hba1c-8841",\n        "meta": { "profile": ["http://hl7.org/fhir/us/core/StructureDefinition/us-core-observation-lab"] },\n        "status": "final",\n        "category": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/observation-category", "code": "laboratory" }] }],\n        "code": { "coding": [{ "system": "http://loinc.org", "code": "4548-4", "display": "Hemoglobin A1c/Hemoglobin.total in Blood" }] },\n        "subject": { "reference": "Patient/pat-8841" },\n        "effectiveDateTime": "2026-11-18T09:15:00Z",\n        "valueQuantity": { "value": 6.8, "unit": "%", "system": "http://unitsofmeasure.org", "code": "%" }\n      },\n      "search": { "mode": "match" }\n    }\n  ]\n}`,
          caption: "FHIR §170.315(g)(10) delivers rich discrete US Core clinical data where certified APIs are deployed; SMART Health Links let patients share those records back to clinics at check-in without paper clipboards."
        }
      }
    ],
    trust: [
      {
        shortLabel: "Portal vs UDAP",
        title: "Identity & Registration: Portal Auth vs. UDAP DCR / Tiered OAuth",
        protocol: "Portal Auth / UDAP DCR + Tiered OAuth",
        description:
          "Most ONC `§170.315(g)(10)` patient flows rely on the provider's patient portal ({{careOrg.patientPortalName}}), while consumer apps still face an N×M registration tax—manually registering across hundreds of EHR and payer developer portals. Emerging **HL7 FAST UDAP** Dynamic Client Registration (SSRAA) and Tiered OAuth (`idp` hint) enable scalable app onboarding and reusable external identity providers.",
        facts: [
          { label: "Common Today", value: "Provider Portal Auth + Manual App Reg." },
          { label: "N×M Bottleneck", value: "Apps register across 100s of EHR/payer portals" },
          { label: "UDAP Fix", value: "Dynamic Client Reg. + Tiered OAuth `idp` hint" },
          { label: "Proxy Support", value: "Supports portal-vetted caregiver proxies" }
        ],
        activeNodes: ["sender_org", "auth_server", "ca_udap"],
        activeEdges: [
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Authentication", packetType: "token", curve: 54 },
          { from: "ca_udap", to: "auth_server", flowType: "trust", label: "UDAP Tiered IdP Verify", packetType: "cert" }
        ],
        wire: {
          label: "UDAP Tiered OAuth Authorization Request w/ `idp` Hint",
          format: "HTTP GET /oauth2/authorize (HL7 FAST UDAP)",
          badge: "Schema-Valid (Redacted)",
          code: `GET /oauth2/authorize?response_type=code&client_id=consumer-health-app&redirect_uri=https%3A%2F%2Fapp.example%2Fcb&aud={{careOrg.fhirEndpoint}}&scope=openid%20udap%20launch%2Fpatient%20patient%2F*.rs&idp=https%3A%2F%2Fidp.trusted-provider.example&state=st-8841&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256 HTTP/1.1\nHost: auth.careorg.example`,
          caption: "UDAP Tiered OAuth + Dynamic Client Registration offer a standards-based bridge between SMART on FHIR, reusable digital identities, and automated app registration."
        }
      },
      {
        shortLabel: "PKCE Security",
        title: "OAuth 2.0 Authorization Code + PKCE (`S256`) Protection",
        protocol: "RFC 7636 PKCE + Modern TLS",
        description:
          "Because public mobile apps cannot safely store static client secrets, SMART App Launch v2 mandates PKCE (`S256`) over HTTPS using a modern TLS configuration: the app commits to a SHA-256 hash up front and proves possession of the verifier at the token endpoint.",
        facts: [
          { label: "Flow", value: "Authorization Code + PKCE (S256)" },
          { label: "Threat Mitigated", value: "Auth-code interception on mobile OS" },
          { label: "Transport", value: "HTTPS (modern TLS) + exact Redirect URI" },
          { label: "Regulatory Note", value: "45 CFR Part 171 Info Blocking is separate" }
        ],
        activeNodes: ["fhir_client", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "code_challenge (SHA-256)", packetType: "lock" },
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "One-Time Auth Code", packetType: "token" }
        ],
        wire: {
          label: "RFC 7636 PKCE Token Exchange Request",
          format: "HTTP POST application/x-www-form-urlencoded",
          badge: "Schema-Valid (Redacted)",
          code: `POST /oauth2/token HTTP/1.1\nHost: auth.careorg.example\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=authorization_code\n&code=SplxlOBeZQQYbYS6WxSbIA\n&redirect_uri=https%3A%2F%2Fapp.example%2Fcb\n&client_id=consumer-health-app\n&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`,
          caption: "Server verifies `BASE64URL(SHA256(code_verifier)) === code_challenge`, protecting public mobile apps without embedding a shared client secret."
        }
      },
      {
        shortLabel: "SMART Scopes",
        title: "SMART v2 `patient/*.rs` Scopes & Authorization Experience",
        protocol: "SMART App Launch v2 Scopes",
        description:
          "The authorization server presents an authorization experience and grants supported SMART v2 scopes (e.g., `patient/MedicationRequest.rs`, `patient/Observation.rs`) subject to server policy and patient consent. Certified `§170.315(g)(10)` servers issue ≥3-month refresh tokens to confidential apps and capable native apps.",
        facts: [
          { label: "Scope Prefix", value: "patient/ (Single-patient context)" },
          { label: "Access Mode", value: ".rs (Read & Search, subject to policy)" },
          { label: "Consent Nuance", value: "UI & sensitive-data rules vary by server" },
          { label: "Refresh Rule", value: ">=3-mo for ONC g(10) confidential/native apps" }
        ],
        activeNodes: ["auth_server", "fhir_client"],
        activeEdges: [
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Scoped patient/*.rs Token", packetType: "token" }
        ],
        wire: {
          label: "Illustrative OAuth Token Introspection Response (RFC 7662)",
          format: "application/json (RFC 7662)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "active": true,\n  "sub": "patient-portal-user-8841",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/AllergyIntolerance.rs",\n  "exp": 1795841600,\n  "iat": 1795838000\n}`,
          caption: "Note: SMART does not require access tokens to be JWTs (servers may issue opaque tokens validated via introspection), and `.rs` scopes remain subject to sensitive-data laws."
        },
        failureMode: {
          title: "Expired / Revoked Refresh Token (`invalid_grant`) Breaks Background Sync",
          symptom: "After 3 months (or if the patient resets their portal password or revokes the app in Connected Apps), the consumer app's background refresh call fails with `400 invalid_grant`, silently halting health-record updates until the patient re-authenticates.",
          owner: "Consumer Health App Developer (must prompt user re-authorization)",
          format: "RFC 6749 OAuth 2.0 Error JSON (HTTP 400)",
          artifact: `HTTP/1.1 400 Bad Request\nContent-Type: application/json\n\n{\n  "error": "invalid_grant",\n  "error_description": "Refresh token expired or revoked by patient in Connected Apps settings."\n}`,
          remediation: "Detect `invalid_grant` explicitly, clear the stale token, and notify the patient to re-run the SMART Standalone Authorization Code + PKCE flow."
        }
      },
      {
        shortLabel: "Guard & CARIN",
        title: "Compartment Guard & Post-HIPAA Trust (CARIN Code of Conduct)",
        protocol: "API Gateway + FTC / CARIN Code of Conduct",
        description:
          "On each HTTPS request, the FHIR gateway restricts access to the single authorized `patient` compartment and logs a FHIR `AuditEvent`. Crucially, once records leave the HIPAA-covered provider into a non-HIPAA consumer app, **FTC oversight** replaces HIPAA—which is why the **CARIN Code of Conduct** (and DirectTrust CARIN-CFA accreditation, approved as a CMS Health Tech Ecosystem vetting pathway) sets enforceable plain-language privacy, consent, and deletion norms.",
        facts: [
          { label: "Compartment Check", value: "Server binds token to authorized patient (403)" },
          { label: "HIPAA → FTC Cliff", value: "Consumer apps sit outside HIPAA after pull" },
          { label: "Consumer Trust", value: "CARIN Code of Conduct + DirectTrust CARIN-CFA" },
          { label: "Revocation & Audit", value: "Revoke in Portal; every read logged" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + Request", packetType: "lock" },
          { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Active Token", packetType: "cert" },
          { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Single-Patient Read", packetType: "check" }
        ],
        wire: {
          label: "FHIR R4 AuditEvent for Single-Patient Compartment Read",
          format: "application/fhir+json (AuditEvent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "AuditEvent",\n  "id": "pat-fhir-read-8841",\n  "type": { "system": "http://terminology.hl7.org/CodeSystem/audit-event-type", "code": "rest", "display": "RESTful Operation" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:10Z",\n  "outcome": "0",\n  "agent": [{ "who": { "reference": "Patient/pat-8841", "display": "Eleanor Doe" }, "requestor": true }],\n  "source": { "observer": { "display": "{{careOrg.label}} FHIR Gateway" } },\n  "entity": [{ "what": { "reference": "Patient/pat-8841" } }]\n}`,
          caption: "Server-side compartment enforcement protects data in transit and at the EHR gate; the CARIN Code of Conduct & FTC enforcement protect consumer trust after the app receives the data."
        }
      }
    ],
    directory: [
      {
        shortLabel: "g(10) URLs",
        title: "Certified API Developers Publish Service Base URLs",
        protocol: "45 CFR §170.404(b)(2) / §170.315(g)(10)",
        description:
          "Under ONC's API Maintenance of Certification (`45 CFR §170.404(b)(2)`), developers of `§170.315(g)(10)` certified API technology must publicly publish applicable FHIR R4 service base URLs (surfaced via CHPL and polled every 24 hours by ONC Lantern). In Lantern's Nov 2026 CHPL snapshot, 201 certified EHR developers published ~80,550 endpoints (99.3% answering HTTP 200, 99.0% FHIR R4, 66.8% publishing SMART `.well-known` metadata)—though LTPAC facilities have no federal `g(10)` mandate, leaving coverage uneven.",
        facts: [
          { label: "ONC Lantern (Nov 2026)", value: "~80,550 CHPL URLs · 201 EHR developers" },
          { label: "Daily Poll Health", value: "99.3% HTTP 200 · 99.0% FHIR R4 (24-hr)" },
          { label: "SMART Discovery", value: "66.8% publish /.well-known/smart-configuration" },
          { label: "Scope Caveat", value: "Applies to certified g(10) modules (no LTPAC mandate)" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Host FHIR Base URL", packetType: "server" },
          { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Service Base URL", packetType: "json" }
        ],
        wire: {
          label: "Validator-Grade FHIR R4 `Endpoint` Resource (g(10) Patient API)",
          format: "application/fhir+json (Endpoint)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Endpoint",\n  "id": "patient-fhir-{{careOrg.slug}}",\n  "status": "active",\n  "connectionType": {\n    "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type",\n    "code": "hl7-fhir-rest"\n  },\n  "name": "{{careOrg.label}} Patient Access FHIR R4",\n  "payloadType": [\n    { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }\n  ],\n  "payloadMimeType": ["application/fhir+json"],\n  "address": "{{careOrg.fhirEndpoint}}"\n}`,
          caption: "Public `Endpoint` Bundle publication lets consumer apps discover participating certified endpoints without manual scraping."
        }
      },
      {
        shortLabel: "App Picker",
        title: "Consumer Apps Aggregate Lists (CHPL / Lantern / Brand Lists)",
        protocol: "SMART Patient Access Brands",
        description:
          "Consumer apps combine developer-published service base URL lists, CHPL / ONC Lantern, SMART Patient Access Brands, CMS NPPES, and emerging HL7 FAST NDH directories to power their provider search experience.",
        facts: [
          { label: "Sources", value: "Certified API lists, CHPL, Lantern, Brands" },
          { label: "User UX", value: "Patient searches by hospital/clinic name" },
          { label: "Emerging Standard", value: "HL7 FAST National Directory (NDH)" },
          { label: "Known Friction", value: "Duplicate brand names & clinic subsidiaries" }
        ],
        activeNodes: ["sender_org", "fhir_client", "fhir_dir"],
        activeEdges: [
          { from: "sender_org", to: "fhir_client", flowType: "dir", label: "Search '{{careOrg.shortLabel}}'", packetType: "search" },
          { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Match Org → Base URL", packetType: "search" }
        ],
        wire: {
          label: "SMART Patient Access Brands `Organization` Entry (FHIR R4)",
          format: "application/fhir+json (Organization)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Organization",\n  "id": "brand-{{careOrg.slug}}",\n  "active": true,\n  "name": "{{careOrg.label}}",\n  "alias": ["{{careOrg.patientPortalName}}"],\n  "endpoint": [\n    { "reference": "Endpoint/patient-fhir-{{careOrg.slug}}", "display": "{{careOrg.fhirEndpoint}}" }\n  ]\n}`,
          caption: "SMART Patient Access Brands attaches recognizable organization names, aliases, and logos to raw FHIR service base URLs."
        }
      },
      {
        shortLabel: "Well-Known",
        title: "Live Self-Discovery of OAuth & Optional UDAP Metadata",
        protocol: "GET /.well-known/smart-configuration",
        description:
          "Once the patient selects {{careOrg.label}}, the app calls `/.well-known/smart-configuration` (and optionally `/.well-known/udap`) on the FHIR server to retrieve live authorization, token, and capability metadata.",
        facts: [
          { label: "Authoritative For", value: "Live OAuth/SMART config of this FHIR server" },
          { label: "Reveals", value: "Authorize, Token & Revocation endpoints" },
          { label: "UDAP Support", value: "/.well-known/udap (where supported)" },
          { label: "Benefit", value: "Reduces hardcoded OAuth endpoint drift" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /.well-known/smart-config", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "Portal OAuth Endpoints", packetType: "json" }
        ],
        wire: {
          label: "SMART App Launch v2 `.well-known/smart-configuration`",
          format: "HTTP 200 application/json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "issuer": "{{careOrg.fhirEndpoint}}",\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "revocation_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/revoke",\n  "grant_types_supported": ["authorization_code"],\n  "code_challenge_methods_supported": ["S256"],\n  "capabilities": ["launch-standalone", "client-public", "permission-v2", "permission-patient", "sso-openid-connect"]\n}`,
          caption: "Self-describing discovery metadata lets apps follow live authorization URLs hosted by the EHR or API developer."
        }
      },
      {
        shortLabel: "Capabilities",
        title: "Inspect `/metadata` for FHIR R4, US Core & Profile Support",
        protocol: "GET /metadata (CapabilityStatement)",
        description:
          "The app inspects `/metadata` (`CapabilityStatement`) to verify the server's FHIR R4 version (`4.0.1`) and supported US Core (for USCDI data classes) or emerging PACIO profiles before issuing clinical queries.",
        facts: [
          { label: "Endpoint", value: "GET {{careOrg.fhirEndpoint}}/metadata" },
          { label: "Confirms", value: "FHIR R4 + US Core (USCDI) & opt. PACIO" },
          { label: "Patient Context", value: "Provided by OAuth `patient` launch context" },
          { label: "Matching Win", value: "Portal login avoids cross-org MPI matching" }
        ],
        activeNodes: ["fhir_client", "fhir_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
        ],
        wire: {
          label: "Validator-Grade FHIR R4 `CapabilityStatement` (`/metadata`)",
          format: "application/fhir+json (CapabilityStatement)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "CapabilityStatement",\n  "id": "patient-us-core-server",\n  "status": "active",\n  "date": "2026-11-01",\n  "kind": "instance",\n  "implementation": {\n    "description": "{{careOrg.label}} Patient Access FHIR R4 Server",\n    "url": "{{careOrg.fhirEndpoint}}"\n  },\n  "instantiates": ["http://hl7.org/fhir/us/core/CapabilityStatement/us-core-server"],\n  "fhirVersion": "4.0.1",\n  "format": ["application/fhir+json"],\n  "rest": [\n    {\n      "mode": "server",\n      "resource": [\n        { "type": "Patient", "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-patient", "interaction": [{ "code": "read" }] },\n        { "type": "MedicationRequest", "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-medicationrequest", "interaction": [{ "code": "search-type" }] },\n        { "type": "Observation", "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-observation-lab", "interaction": [{ "code": "search-type" }] }\n      ]\n    }\n  ]\n}`,
          caption: "Unlike TEFCA's cross-org demographic matching, SMART patient access links directly to the local portal record—at the cost of connecting each portal separately."
        }
      }
    ]
  };

  /* ---------------- FHIR APIs — PAYER ↔ PATIENT (CMS-9115-F / 0057-F & CARIN BLUE BUTTON) ---------------- */
  NETWORKS.fhir.payerPatientLenses = {
    data: [
      {
        shortLabel: "Pick Plan",
        title: "Member Selects {{careOrg.label}} & App Discovers CMS Payer API",
        protocol: "CMS-9115-F / 0057-F + .well-known",
        description:
          "Inside a consumer health app, the member selects {{careOrg.label}}. Under **CMS-9115-F** and **CMS-0057-F (Jan 2027)**, CMS-regulated payers (Medicare Advantage, Medicaid, CHIP, Federal Marketplace QHPs) must expose FHIR R4 Patient Access APIs—not ONC `§170.315(g)(10)` EHR APIs. The app resolves the payer's FHIR R4 base URL and fetches `/.well-known/smart-configuration`.",
        facts: [
          { label: "Federal Mandate", value: "CMS-9115-F & CMS-0057-F (Jan 2027)" },
          { label: "Data Standard", value: "CARIN Blue Button IG (EOBs & Claims) + US Core" },
          { label: "Service Base URL", value: "{{careOrg.fhirEndpoint}}" },
          { label: "Coverage Caveat", value: "Commercial ERISA plans are exempt from CMS rules" }
        ],
        activeNodes: ["sender_org", "fhir_client", "fhir_dir", "fhir_server"],
        activeEdges: [
          { from: "sender_org", to: "fhir_client", flowType: "data", label: "Select Health Plan", packetType: "search" },
          { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Resolve Payer Base URL", packetType: "search" },
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: ".well-known/smart-config", packetType: "json" }
        ],
        wire: {
          label: "CMS Payer Patient Access API `.well-known/smart-configuration`",
          format: "HTTP 200 application/json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "issuer": "{{careOrg.fhirEndpoint}}",\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "grant_types_supported": ["authorization_code"],\n  "code_challenge_methods_supported": ["S256"],\n  "scopes_supported": ["openid", "fhirUser", "launch/patient", "offline_access", "patient/Patient.rs", "patient/Coverage.rs", "patient/ExplanationOfBenefit.rs"],\n  "capabilities": ["launch-standalone", "client-public", "permission-v2", "permission-patient", "sso-openid-connect"]\n}`,
          caption: "CMS-regulated health plans publish Patient Access APIs under CMS-9115-F / CMS-0057-F (distinct from ONC's EHR certification rules); employer self-funded ERISA plans remain exempt."
        },
        failureMode: {
          title: "Commercial ERISA Plan Exemption or Unlisted Payer Endpoint",
          symptom: "A member with an employer-sponsored self-funded (ERISA) health plan tries to link their insurer in a consumer app, only to find no Patient Access API available—because CMS-9115-F / CMS-0057-F apply only to CMS-regulated plans (MA, Medicaid, CHIP, QHP), and payers lack a single CHPL-style federal endpoint registry.",
          owner: "Employer / ERISA Plan Sponsor (voluntary adoption) & Health Plan Developer Portal",
          format: "FHIR R4 OperationOutcome (Endpoint Unavailable)",
          artifact: `{\n  "resourceType": "OperationOutcome",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "not-found",\n      "diagnostics": "No CMS-9115-F / CARIN Blue Button Patient Access FHIR endpoint published for this commercial ERISA plan."\n    }\n  ]\n}`,
          remediation: "Check whether the plan participates voluntarily (e.g., via CMS Health Tech Ecosystem pledges or CARIN Blue Button support); otherwise use plan portal exports or provider clinical FHIR/TEFCA feeds."
        }
      },
      {
        shortLabel: "Member Login",
        title: "OAuth 2.0 + PKCE Redirect to Health Plan Member Portal",
        protocol: "OAuth 2.0 Auth Code + PKCE (RFC 7636)",
        description:
          "The app opens a system browser redirected to {{careOrg.patientPortalName}} with a PKCE `code_challenge`. The member signs in directly with their health plan credentials—or via an optional reusable federated credential (`idp` hint under emerging UDAP Tiered OAuth)—so the consumer app never sees the password.",
        facts: [
          { label: "Authentication", value: "Health Plan Member Portal Login" },
          { label: "Reusable ID Goal", value: "Emerging UDAP Tiered OAuth / Federated IdP" },
          { label: "PKCE Protection", value: "S256 challenge blocks auth-code theft" },
          { label: "Password Safety", value: "Credentials stay at the health plan" }
        ],
        activeNodes: ["sender_org", "fhir_client", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Redirect + PKCE Challenge", packetType: "lock" },
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Member Portal Login", packetType: "token", curve: 54 }
        ],
        wire: {
          label: "CMS Patient Access OAuth 2.0 + PKCE Authorization Request",
          format: "HTTP GET /oauth2/authorize",
          badge: "Schema-Valid (Redacted)",
          code: `GET /oauth2/authorize?response_type=code&client_id=consumer-wallet-app&redirect_uri=https%3A%2F%2Fapp.example%2Fcb&aud={{careOrg.fhirEndpoint}}&scope=launch%2Fpatient%20openid%20offline_access%20patient%2FPatient.rs%20patient%2FCoverage.rs%20patient%2FExplanationOfBenefit.rs&state=st-8841-bb&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256 HTTP/1.1\nHost: auth.payer.example`,
          caption: "Member authorizes CARIN Blue Button scopes (`ExplanationOfBenefit`, `Coverage`) plus any clinical/prior-auth resources exposed by the plan."
        }
      },
      {
        shortLabel: "Grant Scopes",
        title: "Member Authorizes Claims, Coverage & Prior-Auth Scopes",
        protocol: "SMART App Launch v2 + CARIN Blue Button",
        description:
          "The health plan's authorization server displays clear member consent screens—often highlighting whether the app attests to the **CARIN Code of Conduct**—and issues a member-scoped access token covering `patient/ExplanationOfBenefit.rs`, `patient/Coverage.rs`, US Core clinical data, and (by Jan 2027 under CMS-0057-F) prior-authorization decisions.",
        facts: [
          { label: "Core Scopes", value: "ExplanationOfBenefit, Coverage, Patient" },
          { label: "CMS-0057-F Add", value: "Prior Auth status & decisions (Jan 2027)" },
          { label: "Privacy Notice", value: "Discloses HIPAA → FTC shift & CARIN Code" },
          { label: "Revocation", value: "Member revokes anytime in plan portal" }
        ],
        activeNodes: ["auth_server", "fhir_client"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Code + PKCE Verifier", packetType: "token" },
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Member-Scoped Token", packetType: "token" }
        ],
        wire: {
          label: "CMS Payer Patient-Scoped Token Response (CARIN Blue Button)",
          format: "HTTP 200 application/json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "access_token": "tok_example_payer_member_8841",\n  "token_type": "Bearer",\n  "expires_in": 3600,\n  "refresh_token": "rt_bb_7c41a9e0f2b1",\n  "patient": "member-8841",\n  "scope": "patient/Patient.rs patient/Coverage.rs patient/ExplanationOfBenefit.rs offline_access"\n}`,
          caption: "Under CMS rules, payers may ask apps to attest to privacy practices (such as the CARIN Code of Conduct) and inform members before redirecting, without denying member-directed access."
        }
      },
      {
        shortLabel: "Pull Claims",
        title: "Consumer App Pulls CARIN Blue Button EOBs & Coverage",
        protocol: "HTTPS + CARIN Blue Button IG (v2.2.0)",
        description:
          "With the Bearer token, the consumer app queries {{careOrg.label}}'s FHIR R4 endpoint for adjudicated claims (`ExplanationOfBenefit`), active plan coverage (`Coverage`—also powering the **CARIN Digital Insurance Card IG**), clinical data held by the payer (US Core), and CMS-0057-F prior authorization decisions.",
        facts: [
          { label: "Claims Profile", value: "HL7 CARIN Blue Button IG (CPCDS → FHIR)" },
          { label: "Insurance Card", value: "CARIN Digital Insurance Card IG (Coverage)" },
          { label: "Clinical + PA", value: "Payer US Core + CMS-0057-F Prior Auth" },
          { label: "Compartment Guard", value: "Single-member boundary enforced (403)" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "GET /ExplanationOfBenefit & /Coverage", packetType: "json" },
          { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Query Member Claims & Plan", packetType: "search" }
        ],
        wire: {
          label: "CARIN Blue Button `ExplanationOfBenefit` & `Coverage` Query",
          format: "HTTPS GET application/fhir+json",
          badge: "Schema-Valid (Redacted)",
          code: `GET {{careOrg.fhirEndpoint}}/ExplanationOfBenefit?patient=member-8841&_include=ExplanationOfBenefit:coverage HTTP/1.1\nAuthorization: Bearer tok_example_payer_member_8841\nAccept: application/fhir+json; fhirVersion=4.0`,
          caption: "CARIN Blue Button maps 240+ Common Payer Consumer Data Set (CPCDS) claim fields into standardized FHIR R4 `ExplanationOfBenefit` and `Coverage` resources."
        }
      },
      {
        shortLabel: "Sync & Wallet",
        title: "Claims, Coverage & Digital Insurance Card Sync to Member's App",
        protocol: "200 OK CARIN Blue Button + Digital Ins. Card",
        description:
          "The payer gateway returns structured `ExplanationOfBenefit` and `Coverage` JSON bundles. Combined with provider clinical records, members can track out-of-pocket costs, verify prior authorizations, carry a **CARIN Digital Insurance Card** in their phone wallet, and share history at clinic check-in via **SMART Health Links** ('Kill the Clipboard').",
        facts: [
          { label: "Payload", value: "CARIN Blue Button EOB + Coverage JSON" },
          { label: "Check-In UX", value: "CARIN Digital Ins. Card + SMART Health Links" },
          { label: "Longitudinal Win", value: "Claims reveal visits across every in-network site" },
          { label: "Note", value: "Claims complement—not replace—full clinical EHR notes" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_client", "sender_org"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "CARIN BB EOB + Coverage", packetType: "json" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "200 OK FHIR Bundle", packetType: "json" },
          { from: "fhir_client", to: "sender_org", flowType: "ack", label: "Render Claims & Digital Card", packetType: "check" }
        ],
        wire: {
          label: "Validator-Grade FHIR R4 `ExplanationOfBenefit` + `Coverage` Bundle (CARIN BB / C4DIC)",
          format: "HTTP 200 application/fhir+json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Bundle",\n  "id": "carin-bb-member-8841",\n  "type": "searchset",\n  "total": 2,\n  "entry": [\n    {\n      "fullUrl": "{{careOrg.fhirEndpoint}}/ExplanationOfBenefit/eob-outpat-8841",\n      "resource": {\n        "resourceType": "ExplanationOfBenefit",\n        "id": "eob-outpat-8841",\n        "identifier": [{ "system": "https://payer.example/claims", "value": "CLM-2026-884102" }],\n        "status": "active",\n        "type": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/claim-type", "code": "institutional" }] },\n        "use": "claim",\n        "patient": { "reference": "Patient/member-8841" },\n        "billablePeriod": { "start": "2026-11-18", "end": "2026-11-18" },\n        "created": "2026-11-20T14:30:00Z",\n        "insurer": { "display": "{{careOrg.label}}" },\n        "provider": { "display": "Regional Health System" },\n        "outcome": "complete",\n        "insurance": [{ "focal": true, "coverage": { "reference": "Coverage/cov-8841" } }],\n        "total": [{ "category": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/adjudication", "code": "submitted" }] }, "amount": { "value": 420.00 } }]\n      },\n      "search": { "mode": "match" }\n    },\n    {\n      "fullUrl": "{{careOrg.fhirEndpoint}}/Coverage/cov-8841",\n      "resource": {\n        "resourceType": "Coverage",\n        "id": "cov-8841",\n        "status": "active",\n        "subscriber": { "reference": "Patient/member-8841" },\n        "subscriberId": "SUB-8841-MA",\n        "beneficiary": { "reference": "Patient/member-8841" },\n        "relationship": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/subscriber-relationship", "code": "self" }] },\n        "payor": [{ "display": "{{careOrg.label}}" }],\n        "class": [{ "type": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/coverage-class", "code": "plan" }] }, "value": "MA-PPO-2026", "name": "Medicare Advantage PPO" }]\n      },\n      "search": { "mode": "include" }\n    }\n  ]\n}`,
          caption: "Schema-valid FHIR R4 `ExplanationOfBenefit` + `Coverage` bundle illustrating CARIN Blue Button (`C4BB`) claims and CARIN Digital Insurance Card (`C4DIC`) coverage elements."
        }
      }
    ],
    trust: [
      {
        shortLabel: "Auth & Reg",
        title: "Member Portal Auth vs. N×M Payer Registration & UDAP",
        protocol: "Portal OAuth / HL7 FAST UDAP DCR",
        description:
          "Today, consumer apps must manually register across dozens of individual health plan developer portals (the N×M registration tax), and members sign in via each plan's portal. Emerging **HL7 FAST UDAP** Dynamic Client Registration (SSRAA) + **Tiered OAuth** enable automated app vetting and reusable federated credentials across payers and providers.",
        facts: [
          { label: "Current Bottleneck", value: "Manual app registration per payer portal" },
          { label: "Member Login", value: "Health plan portal credentials today" },
          { label: "UDAP / FAST Fix", value: "Dynamic Client Reg. + Tiered OAuth `idp`" },
          { label: "Password Safety", value: "App never receives member password" }
        ],
        activeNodes: ["sender_org", "auth_server", "ca_udap"],
        activeEdges: [
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Member Portal Login", packetType: "token", curve: 54 },
          { from: "ca_udap", to: "auth_server", flowType: "trust", label: "UDAP DCR / Tiered IdP", packetType: "cert" }
        ],
        wire: {
          label: "UDAP Tiered OAuth Request to Payer Authorization Server",
          format: "HTTP GET /oauth2/authorize (HL7 FAST UDAP)",
          badge: "Schema-Valid (Redacted)",
          code: `GET /oauth2/authorize?response_type=code&client_id=consumer-wallet-app&redirect_uri=https%3A%2F%2Fapp.example%2Fcb&aud={{careOrg.fhirEndpoint}}&scope=openid%20udap%20launch%2Fpatient%20patient%2FExplanationOfBenefit.rs%20patient%2FCoverage.rs&idp=https%3A%2F%2Fidp.trusted-provider.example&state=st-8841-bb&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256 HTTP/1.1\nHost: auth.payer.example`,
          caption: "Pairing reusable digital credentials with UDAP Dynamic Client Registration removes both member login fatigue and developer portal registration bottlenecks."
        }
      },
      {
        shortLabel: "PKCE Security",
        title: "OAuth 2.0 Authorization Code + PKCE (`S256`) Protection",
        protocol: "RFC 7636 PKCE + Modern TLS",
        description:
          "SMART App Launch v2 requires PKCE (`S256`) over modern TLS so mobile and browser consumer apps can securely exchange one-time authorization codes without embedding static client secrets.",
        facts: [
          { label: "Flow", value: "Authorization Code + PKCE (S256)" },
          { label: "Threat Mitigated", value: "Mobile auth-code interception" },
          { label: "Transport", value: "HTTPS (modern TLS) + exact Redirect URI" },
          { label: "Member Control", value: "Granular consent & portal revocation" }
        ],
        activeNodes: ["fhir_client", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "code_challenge (SHA-256)", packetType: "lock" },
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "One-Time Auth Code", packetType: "token" }
        ],
        wire: {
          label: "RFC 7636 PKCE Token Exchange at Payer Auth Server",
          format: "HTTP POST application/x-www-form-urlencoded",
          badge: "Schema-Valid (Redacted)",
          code: `POST /oauth2/token HTTP/1.1\nHost: auth.payer.example\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=authorization_code\n&code=SplxlOBeZQQYbYS6WxSbBB\n&redirect_uri=https%3A%2F%2Fapp.example%2Fcb\n&client_id=consumer-wallet-app\n&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`,
          caption: "PKCE cryptographically binds the token request to the exact consumer app instance that initiated member login."
        }
      },
      {
        shortLabel: "CARIN Conduct",
        title: "HIPAA → FTC Privacy Boundary & CARIN Code of Conduct",
        protocol: "FTC Oversight + CARIN Code of Conduct",
        description:
          "Once claims and EOB data leave a HIPAA-covered health plan into a member-chosen consumer app, **HIPAA no longer governs the app**—oversight shifts to the **FTC** (including the FTC Health Breach Notification Rule). The **CARIN Code of Conduct** (and DirectTrust CARIN-CFA accreditation, approved as an app-vetting pathway for the CMS Health Tech Ecosystem) establishes verifiable plain-language privacy notices, explicit opt-in consent, no covert data sales, and deletion rights.",
        facts: [
          { label: "HIPAA → FTC Cliff", value: "FTC rules replace HIPAA inside consumer apps" },
          { label: "Trust Standard", value: "CARIN Code of Conduct (public attestation)" },
          { label: "Accreditation", value: "DirectTrust CARIN-CFA & CMS Ecosystem vetting" },
          { label: "Member Rights", value: "Plain-English terms, opt-in sharing & deletion" }
        ],
        activeNodes: ["auth_server", "fhir_client"],
        activeEdges: [
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "CARIN-Attested Scoped Token", packetType: "token" }
        ],
        wire: {
          label: "Illustrative Payer Token Introspection w/ CARIN Blue Button Scopes",
          format: "application/json (RFC 7662)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "active": true,\n  "sub": "member-portal-user-8841",\n  "patient": "member-8841",\n  "scope": "patient/Patient.rs patient/Coverage.rs patient/ExplanationOfBenefit.rs",\n  "exp": 1795841600,\n  "iat": 1795838000\n}`,
          caption: "CMS rules encourage health plans to inform members about consumer app privacy practices (such as CARIN Code of Conduct attestation) without using privacy pretexts to block member-directed access."
        },
        failureMode: {
          title: "Expired / Revoked Refresh Token (`invalid_grant`) Halts Claims Sync",
          symptom: "When a member changes plans, resets their portal password, or revokes the app in Connected Apps, background token refresh returns `400 invalid_grant`—stopping new EOB and prior-authorization updates.",
          owner: "Consumer Health App Developer (must prompt member re-authorization)",
          format: "RFC 6749 OAuth 2.0 Error JSON (HTTP 400)",
          artifact: `HTTP/1.1 400 Bad Request\nContent-Type: application/json\n\n{\n  "error": "invalid_grant",\n  "error_description": "Refresh token expired, member disenrolled, or app access revoked in payer portal."\n}`,
          remediation: "Handle `invalid_grant` cleanly, preserve historical member data locally per the CARIN Code of Conduct, and prompt the member to reconnect (or link their new plan via CMS-0057-F Payer-to-Payer / Patient Access)."
        }
      },
      {
        shortLabel: "Audit & Scope",
        title: "Payer FHIR Gateway Enforces Single-Member Compartment & Audit",
        protocol: "API Gateway + FHIR AuditEvent",
        description:
          "Every request to `ExplanationOfBenefit` or `Coverage` is validated against the active Bearer token and bound strictly to the authenticated member's compartment while logging a FHIR `AuditEvent`.",
        facts: [
          { label: "Compartment Check", value: "Server binds token to authorized member" },
          { label: "Cross-Member Block", value: "Unauthorized member IDs → HTTP 403" },
          { label: "Revocation", value: "Revocable anytime in health plan portal" },
          { label: "Audit Records", value: "Logged per payer security & CMS reporting" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + EOB Request", packetType: "lock" },
          { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Active Token", packetType: "cert" },
          { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Member Read", packetType: "check" }
        ],
        wire: {
          label: "FHIR R4 AuditEvent for Single-Member Claims Read",
          format: "application/fhir+json (AuditEvent)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "AuditEvent",\n  "id": "payer-pat-read-8841",\n  "type": { "system": "http://terminology.hl7.org/CodeSystem/audit-event-type", "code": "rest", "display": "RESTful Operation" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:10Z",\n  "outcome": "0",\n  "agent": [{ "who": { "reference": "Patient/member-8841", "display": "Eleanor Doe" }, "requestor": true }],\n  "source": { "observer": { "display": "{{careOrg.label}} CMS FHIR Gateway" } },\n  "entity": [{ "what": { "reference": "Patient/member-8841" } }]\n}`,
          caption: "CMS-0057-F also requires impacted payers to report annual Patient Access API utilization metrics to CMS."
        }
      }
    ],
    directory: [
      {
        shortLabel: "Payer Lists",
        title: "CMS Payer Developer Portals & Fragmented Endpoint Discovery",
        protocol: "CMS-9115-F / CMS-0057-F / HL7 FAST NDH",
        description:
          "Unlike ONC-certified EHRs (tracked centrally in CHPL and ONC Lantern), CMS-regulated health plans publish Patient Access API documentation on individual payer developer portals. That fragmentation makes **HL7 FAST National Directory (NDH)** and **CMS Health Tech Ecosystem** directories critical so consumer apps can reliably locate payer endpoints.",
        facts: [
          { label: "Contrast w/ EHRs", value: "No single CHPL/Lantern registry for payers yet" },
          { label: "Mandated Plans", value: "MA, Medicaid, CHIP & QHP (ERISA exempt)" },
          { label: "Unifying Effort", value: "HL7 FAST NDH + CMS Ecosystem directories" },
          { label: "Payer Directory API", value: "CMS-9115-F also requires public Provider Dir. API" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Host CMS FHIR Base URL", packetType: "server" },
          { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Payer Endpoint", packetType: "json" }
        ],
        wire: {
          label: "Validator-Grade FHIR R4 `Endpoint` Resource (CMS Payer Patient Access)",
          format: "application/fhir+json (Endpoint)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Endpoint",\n  "id": "payer-patient-fhir-{{careOrg.slug}}",\n  "status": "active",\n  "connectionType": {\n    "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type",\n    "code": "hl7-fhir-rest"\n  },\n  "name": "{{careOrg.label}} CMS Patient Access FHIR R4",\n  "payloadType": [\n    { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }\n  ],\n  "payloadMimeType": ["application/fhir+json"],\n  "address": "{{careOrg.fhirEndpoint}}"\n}`,
          caption: "Standardizing payer `Endpoint` publication in HL7 FAST NDH solves one of consumer health tech's hardest discovery gaps."
        }
      },
      {
        shortLabel: "Plan Picker",
        title: "Consumer Apps Map Plan Brands & Line-of-Business Endpoints",
        protocol: "SMART Brands / Payer Endpoint Lists",
        description:
          "Because one health insurer often operates separate endpoints for Medicare Advantage, state Medicaid, and Marketplace QHPs, consumer apps curate payer brand lists (or use aggregators) so members can search by the plan name on their insurance card.",
        facts: [
          { label: "User UX", value: "Member searches by plan name on card" },
          { label: "Known Friction", value: "One insurer may run separate MA/Medicaid URLs" },
          { label: "Digital Card Win", value: "CARIN Digital Ins. Card embeds plan metadata" },
          { label: "Emerging Standard", value: "HL7 FAST NDH + SMART Brands" }
        ],
        activeNodes: ["sender_org", "fhir_client", "fhir_dir"],
        activeEdges: [
          { from: "sender_org", to: "fhir_client", flowType: "dir", label: "Search '{{careOrg.shortLabel}}'", packetType: "search" },
          { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Match Plan → Base URL", packetType: "search" }
        ],
        wire: {
          label: "Payer Brand `Organization` Entry (FHIR R4)",
          format: "application/fhir+json (Organization)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "Organization",\n  "id": "payer-brand-{{careOrg.slug}}",\n  "active": true,\n  "name": "{{careOrg.label}}",\n  "alias": ["Medicare Advantage / Medicaid Member API"],\n  "endpoint": [\n    { "reference": "Endpoint/payer-patient-fhir-{{careOrg.slug}}", "display": "{{careOrg.fhirEndpoint}}" }\n  ]\n}`,
          caption: "Mapping consumer-recognizable plan brands and lines of business prevents members from hitting dead-end portals."
        }
      },
      {
        shortLabel: "Well-Known",
        title: "Live Self-Discovery of Payer OAuth & Optional UDAP Metadata",
        protocol: "GET /.well-known/smart-configuration",
        description:
          "Once the member selects {{careOrg.label}}, the app fetches `/.well-known/smart-configuration` (and `/.well-known/udap` where supported) to discover live OAuth authorize, token, and revocation URLs.",
        facts: [
          { label: "Authoritative For", value: "Live OAuth/SMART config of payer API" },
          { label: "Reveals", value: "Authorize, Token & Revocation endpoints" },
          { label: "UDAP Support", value: "/.well-known/udap (emerging for DCR)" },
          { label: "Benefit", value: "Reduces hardcoded payer OAuth drift" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /.well-known/smart-config", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "Payer OAuth Endpoints", packetType: "json" }
        ],
        wire: {
          label: "Payer `.well-known/smart-configuration` Discovery Document",
          format: "HTTP 200 application/json",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "issuer": "{{careOrg.fhirEndpoint}}",\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "revocation_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/revoke",\n  "grant_types_supported": ["authorization_code"],\n  "code_challenge_methods_supported": ["S256"],\n  "capabilities": ["launch-standalone", "client-public", "permission-v2", "permission-patient", "sso-openid-connect"]\n}`,
          caption: "Self-describing OAuth metadata works identically across provider EHRs and CMS payer gateways."
        }
      },
      {
        shortLabel: "Capabilities",
        title: "Inspect `/metadata` for CARIN Blue Button & CMS-0057-F Profiles",
        protocol: "GET /metadata (CapabilityStatement)",
        description:
          "The app inspects `/metadata` (`CapabilityStatement`) to verify FHIR R4 (`4.0.1`) plus supported **CARIN Blue Button** (`ExplanationOfBenefit`), **CARIN Digital Insurance Card** (`Coverage`), US Core clinical resources, and CMS-0057-F prior-authorization extensions.",
        facts: [
          { label: "Endpoint", value: "GET {{careOrg.fhirEndpoint}}/metadata" },
          { label: "Confirms", value: "CARIN Blue Button EOB + Coverage + US Core" },
          { label: "Member Context", value: "Provided by OAuth `patient` launch context" },
          { label: "CMS-0057-F", value: "Adds Prior Auth info by Jan 2027" }
        ],
        activeNodes: ["fhir_client", "fhir_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
        ],
        wire: {
          label: "Validator-Grade Payer FHIR R4 `CapabilityStatement` (CARIN Blue Button)",
          format: "application/fhir+json (CapabilityStatement)",
          badge: "Schema-Valid (Redacted)",
          code: `{\n  "resourceType": "CapabilityStatement",\n  "id": "payer-carin-bb-server",\n  "status": "active",\n  "date": "2026-11-01",\n  "kind": "instance",\n  "implementation": {\n    "description": "{{careOrg.label}} CMS Patient Access FHIR R4 Server",\n    "url": "{{careOrg.fhirEndpoint}}"\n  },\n  "instantiates": ["http://hl7.org/fhir/us/carin-bb/CapabilityStatement/c4bb"],\n  "fhirVersion": "4.0.1",\n  "format": ["application/fhir+json"],\n  "rest": [\n    {\n      "mode": "server",\n      "resource": [\n        { "type": "Patient", "profile": "http://hl7.org/fhir/us/carin-bb/StructureDefinition/C4BB-Patient", "interaction": [{ "code": "read" }] },\n        { "type": "Coverage", "profile": "http://hl7.org/fhir/us/insurance-card/StructureDefinition/C4DIC-Coverage", "interaction": [{ "code": "search-type" }] },\n        { "type": "ExplanationOfBenefit", "profile": "http://hl7.org/fhir/us/carin-bb/StructureDefinition/C4BB-ExplanationOfBenefit", "interaction": [{ "code": "search-type" }] }\n      ]\n    }\n  ]\n}`,
          caption: "Inspecting `/metadata` confirms CARIN Blue Button & Digital Insurance Card profile versions before the consumer app queries member claims."
        }
      }
    ]
  };
})();
