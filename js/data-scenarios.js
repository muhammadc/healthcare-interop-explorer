/* ==========================================================================
   Core Actor Profiles & Sender -> Receiver Clinical Scenarios
   Actors: Health System (Acute), Ambulatory Clinic, LTPAC, Patient / Consumer
   ========================================================================== */

window.INTEROP_SCENARIOS = (function () {
  const CARE_SETTINGS = {
    health_system: {
      id: "health_system",
      label: "Health System",
      shortLabel: "Health System",
      subLabel: "Acute / Hospital EHR",
      icon: "health_system",
      edgeSystem: "Hospital EHR & Interface Engine",
      edgeExamples: "Epic Bridges / Interconnect, Oracle Health Millennium, Rhapsody / Mirth Connect",
      directAddress: "discharges@metrohealth.direct.org",
      fhirEndpoint: "https://fhir.metrohealth.org/api/FHIR/R4",
      tefcaRole: "QHIN Participant (Enterprise Gateway)",
      oid: "2.16.840.1.113883.3.1001",
      patientPortalName: "Hospital Patient Portal (e.g., Epic MyChart / Oracle Portal)",
      patientAccessNote: {
        direct: "Patient logs into the Hospital Patient Portal (MFA) and uses ONC View/Download/Transmit (VDT) to push their C-CDA summary to an accredited personal Direct address.",
        tefca: "Health Systems are legally required under TEFCA Common Agreement v2.1 to honor verified T-IAS queries backed by a CSP-signed OIDC IAL2 Claims Token.",
        fhir: "Health Systems operate ONC §170.315(g)(10) certified FHIR R4 APIs—allowing patients to connect Apple Health or CommonHealth via Portal Login + OAuth 2.0 PKCE."
      },
      onboardingReality:
        "Runs dedicated integration teams, enterprise EMPI, direct QHIN participation (e.g., Epic Nexus, Oracle Health Info Network, eHealth Exchange), and certified FHIR R4 API gateways.",
      capabilities: {
        direct: "Automated outbound C-CDA discharge pushes & inbound referral ingestion via Accredited HISP.",
        tefca: "Primary Participant on a Designated QHIN; initiates & responds at high volume for T-TRTMNT and T-IAS.",
        fhir: "Exposes ONC g(10) Certified FHIR R4 APIs (USCDI v3), Bulk FHIR, and SMART on FHIR app launches."
      }
    },
    ambulatory: {
      id: "ambulatory",
      label: "Ambulatory Clinic",
      shortLabel: "Ambulatory",
      subLabel: "Outpatient / Specialty EHR",
      icon: "ambulatory",
      edgeSystem: "Cloud Ambulatory EHR",
      edgeExamples: "athenahealth, eClinicalWorks, NextGen, Elation, Veradigm",
      directAddress: "referrals@oakridgeclinic.direct.net",
      fhirEndpoint: "https://api.oakridgeclinic.net/fhir/r4",
      tefcaRole: "Subparticipant (via EHR Vendor / HIE)",
      subparticipantBadge: "Subparticipant via EHR/HIE",
      oid: "2.16.840.1.113883.3.2044",
      patientPortalName: "Cloud Clinic Portal (e.g., athenaPatient / healow)",
      patientAccessNote: {
        direct: "Patient signs into the Ambulatory cloud portal to initiate an ONC VDT Direct push of visit summaries or labs to their accredited personal Direct address.",
        tefca: "As a TEFCA Subparticipant (via eClinicalWorks QHIN, CommonWell, or state HIE), the clinic responds automatically to verified T-IAS patient queries.",
        fhir: "Exposes patient-facing FHIR R4 APIs through its cloud EHR vendor; patients authenticate via clinic portal credentials to grant patient/*.rs scopes."
      },
      onboardingReality:
        "Inherits interoperability through its cloud EHR vendor rather than running standalone gateways. Relies on vendor-managed HISPs, turnkey QHIN Subparticipant status (e.g., eClinicalWorks QHIN / CommonWell), and vendor-hosted FHIR endpoints.",
      capabilities: {
        direct: "Core daily channel for referrals, lab/imaging results, and Transition of Care (ToC) summaries.",
        tefca: "Onboards as a Subparticipant via EHR vendor QHIN or regional HIE to pull hospital charts at point of care.",
        fhir: "Consumes hospital FHIR APIs via embedded SMART apps or vendor-hosted connectors."
      }
    },
    ltpac: {
      id: "ltpac",
      label: "LTPAC Facility",
      shortLabel: "LTPAC",
      subLabel: "SNF / Home Health / Rehab",
      icon: "ltpac",
      edgeSystem: "Post-Acute EHR / HISP Portal",
      edgeExamples: "PointClickCare, MatrixCare, Netsmart, WellSky, Kno2",
      directAddress: "admissions@meadowbrooksnf.direct.care",
      fhirEndpoint: "https://fhir.meadowbrooksnf.care/r4",
      tefcaRole: "Subparticipant (via Kno2 / Netsmart / HIE)",
      subparticipantBadge: "Subparticipant via PAC/HIE",
      oid: "2.16.840.1.113883.3.3088",
      patientPortalName: "Resident / Family Portal (e.g., PointClickCare / MatrixCare)",
      patientAccessNote: {
        direct: "Often mediated by an authorized family caregiver or legal proxy: the LTPAC portal or care team pushes a C-CDA summary to the patient/family's accredited Direct inbox.",
        tefca: "When onboarded as a TEFCA Subparticipant (via Kno2, Netsmart, or state HIE), the SNF/Home Health agency fulfills verified T-IAS queries from patients or legal proxies.",
        fhir: "Growing across cloud LTPAC EHRs; where certified FHIR R4 APIs exist, patients or legal proxies authenticate via the Resident/Family Portal to pull PACIO functional & med records."
      },
      onboardingReality:
        "Often has lean IT staffing and historically lacked HITECH EHR subsidies. Relies heavily on DirectTrust (HISP portals or EHR add-ons), TEFCA Subparticipant onboarding via Designated QHINs like Kno2 and Netsmart, and emerging PACIO FHIR profiles.",
      capabilities: {
        direct: "Most widely adopted electronic channel replacing fax for SNF admissions, medication orders, and care transitions.",
        tefca: "Gains national query access as a Subparticipant via post-acute QHINs (Kno2, Netsmart) or state HIEs.",
        fhir: "Expanding via HL7 PACIO Project profiles (Functional/Cognitive Status, Advance Directives) and cloud EHR APIs."
      }
    },
    patient: {
      id: "patient",
      label: "Patient / Consumer",
      shortLabel: "Patient",
      subLabel: "Consumer Health App / Portal",
      icon: "patient",
      edgeSystem: "Consumer PHR / Health Wallet / Portal",
      edgeExamples: "Apple Health Records, CommonHealth, b.well, MyLinks, MaxMD PHR, MyChart",
      directAddress: "eleanor.doe@phr-accredited.direct.org",
      fhirEndpoint: "SMART on FHIR Standalone Consumer Client",
      tefcaRole: "Individual (via TEFCA IAS Provider App • NIST IAL2)",
      oid: "urn:tefca:ias:individual",
      patientPortalName: "Consumer App / Patient Portal",
      onboardingReality:
        "Patients connect via existing Provider Patient Portal credentials (FHIR g(10) OAuth 2.0 + PKCE or DirectTrust VDT) OR verify identity once at NIST SP 800-63-3 IAL2 + AAL2 via an RCE-approved CSP (CLEAR, ID.me, Login.gov) to pull longitudinal records nationwide via TEFCA T-IAS.",
      capabilities: {
        direct: "Patient-mediated push (ONC VDT) from a Patient Portal to an accredited personal Direct address (or forwarding records to a provider).",
        tefca: "Mandatory, fee-free Individual Access Services (T-IAS): verify once at NIST IAL2 + AAL2 to pull records across all connected orgs with no portal logins.",
        fhir: "Mandated ONC §170.315(g)(10) Patient Access API: connect apps via Portal OAuth 2.0 + PKCE with granular patient/*.rs scopes (or UDAP Tiered OAuth)."
      }
    }
  };

  const PAIR_SCENARIOS = {
    "health_system->ltpac": {
      badge: "Discharge Trigger",
      title: "Inpatient Discharge → SNF Admission Transfer Packet",
      trigger: "Hospital Discharge / Case Management Transfer Order",
      payloads: "C-CDA Discharge Summary, Med List, Lab/Imaging PDFs, PACIO Functional Status",
      directNote: "On discharge to the Skilled Nursing Facility (SNF), the Hospital EHR triggers an automated Direct push to the SNF's admissions Direct inbox so intake nurses have reconciled meds before arrival.",
      tefcaNote: "If the SNF needs prior specialist notes or missed records, the LTPAC EHR (as a TEFCA Subparticipant via Kno2/Netsmart/HIE) queries the hospital's QHIN using T-TRTMNT (TEFCA Required Treatment).",
      fhirNote: "The LTPAC EHR or care app invokes the Health System's FHIR R4 API (MedicationRequest, Condition, DocumentReference) for discrete med reconciliation instead of manual PDF re-keying."
    },
    "health_system->ambulatory": {
      badge: "TCM Follow-Up",
      title: "Hospital / ED Discharge → Primary Care Follow-Up",
      trigger: "Inpatient or ED Discharge (7-Day Transitional Care Management)",
      payloads: "C-CDA Discharge Summary, FHIR Encounter & DiagnosticReport",
      directNote: "The Hospital EHR pushes a structured C-CDA Discharge Summary directly into the Primary Care clinic's inbox, triggering a 7-day TCM outreach workflow with auditable two-stage MDN confirmation.",
      tefcaNote: "Before the follow-up visit, the Ambulatory EHR (as a Subparticipant via eClinicalWorks/CommonWell/HIE) runs a TEFCA T-TRTMNT query to pull recent ED encounters, labs, and imaging.",
      fhirNote: "The Ambulatory clinic's care platform queries the Health System's FHIR R4 endpoint for discrete lab results, problem lists, and active discharge medications."
    },
    "ambulatory->health_system": {
      badge: "Specialty Referral",
      title: "Outpatient Referral & Pre-Op Clinical Summary → Hospital",
      trigger: "Specialist Referral Order / Surgical Pre-Admission Clearance",
      payloads: "C-CDA Referral Note, Diagnostic PDFs, FHIR ServiceRequest & Observation",
      directNote: "The Ambulatory clinic sends a signed C-CDA Referral Note and EKG PDF via DirectTrust to the Health System's surgical intake address with guaranteed MDN delivery proof.",
      tefcaNote: "At pre-op check-in, the Hospital EHR queries TEFCA (T-TRTMNT) across QHINs to locate outpatient notes and recent lab panels held by the clinic's EHR network.",
      fhirNote: "The Ambulatory clinic shares referral context via FHIR R4 (ServiceRequest, DocumentReference, AllergyIntolerance), letting the surgical team ingest structured pre-op data."
    },
    "ambulatory->ltpac": {
      badge: "Plan of Care",
      title: "Primary Care Orders & Home Health Certification → LTPAC",
      trigger: "Home Health / SNF Referral & CMS-485 Plan of Care Signature",
      payloads: "C-CDA Care Plan, Signed Orders PDF, FHIR CarePlan & MedicationRequest",
      directNote: "The Ambulatory physician signs home-health or SNF orders and transmits them via DirectTrust to the LTPAC agency's HISP inbox, replacing legacy fax with verifiable cryptographic audit trails.",
      tefcaNote: "The LTPAC care team (via its Subparticipant connection) queries TEFCA (T-TRTMNT) to pull the patient's longitudinal outpatient history, immunizations, and chronic condition baselines.",
      fhirNote: "Using FHIR R4 CarePlan, ServiceRequest, and MedicationStatement resources, the Ambulatory EHR shares structured orders that populate the LTPAC care-plan workflow."
    },
    "ltpac->health_system": {
      badge: "SNF-to-ED Transfer",
      title: "Acute Deterioration Transfer (SNF → Emergency Dept)",
      trigger: "Unplanned Acute Transfer from Skilled Nursing Facility to ED",
      payloads: "C-CDA Transfer Summary, Active MAR, POLST / Advance Directive, PACIO Cognitive Baseline",
      directNote: "As EMS is called, the LTPAC nurse triggers a DirectTrust push containing the Transfer Summary, active MAR, and POLST straight to the Health System ED triage inbox.",
      tefcaNote: "Upon ED arrival, the Hospital EHR auto-queries TEFCA (XCPD + XCA using T-TRTMNT) to discover the patient's LTPAC record and retrieve recent vitals and advance directives via Kno2/Netsmart.",
      fhirNote: "An ED SMART on FHIR view queries the LTPAC FHIR endpoint for real-time active MAR administrations, allergies, and PACIO Advance Directive DocumentReference resources."
    },
    "ltpac->ambulatory": {
      badge: "Post-Acute Summary",
      title: "SNF / Rehab Completion → Primary Care Reconciliation",
      trigger: "Post-Acute Discharge / Therapy Goal Completion",
      payloads: "C-CDA Discharge Summary, Updated Med List, PACIO Functional Outcomes",
      directNote: "Upon completing a rehab stay, the LTPAC facility pushes a C-CDA summary and updated medication list over DirectTrust to the Primary Care clinic so the PCP knows which hospital meds changed.",
      tefcaNote: "During the post-rehab checkup, the Ambulatory EHR queries TEFCA (T-TRTMNT) to pull therapy progress notes and discharge summaries contributed by the LTPAC's Subparticipant network.",
      fhirNote: "The Ambulatory clinic retrieves discrete medication changes (MedicationStatement) and functional status observations (PACIO profile) from the LTPAC cloud FHIR endpoint."
    }
  };

  function buildFallbackScenario(senderId, receiverId) {
    const s = CARE_SETTINGS[senderId];
    const r = CARE_SETTINGS[receiverId];

    if (senderId === "patient" || receiverId === "patient") {
      const org = senderId === "patient" ? r : s;
      const isPatientSender = senderId === "patient";
      return {
        badge: isPatientSender ? "Patient-Initiated" : `${org.shortLabel} → Patient`,
        title: isPatientSender
          ? `Patient Requests Clinical Records ↔ ${org.label}`
          : `${org.label} Delivers Clinical Records → Patient`,
        trigger: isPatientSender
          ? "Patient-Initiated Record Retrieval / Portal VDT Request"
          : "Portal VDT Transmit / Patient-Authorized App Sync",
        payloads: "C-CDA Summaries, USCDI v3 Labs & Meds, PACIO / Clinical Notes",
        directNote: org.patientAccessNote.direct,
        tefcaNote: org.patientAccessNote.tefca,
        fhirNote: org.patientAccessNote.fhir
      };
    }

    return {
      badge: "Peer Exchange",
      title: `${s.shortLabel} ↔ ${r.shortLabel}: Longitudinal Chart & Care Handoff`,
      trigger: "Inter-Facility Transfer / Co-Management Handoff",
      payloads: "C-CDA R2.1 Summary, Active Med List, USCDI v3 / PACIO FHIR Bundle",
      directNote: `${s.label} pushes a structured C-CDA Transition of Care packet over DirectTrust directly to ${r.label}'s Accredited HISP inbox with two-stage MDN delivery proof.`,
      tefcaNote: `${r.label} queries TEFCA across Designated QHINs using T-TRTMNT (TEFCA Required Treatment) to discover and pull longitudinal records from ${s.label} without bilateral contracts.`,
      fhirNote: `Direct HTTPS FHIR R4 APIs (SMART Backend Services / UDAP) exchange discrete USCDI v3 and PACIO clinical resources between ${s.label} and ${r.label}.`
    };
  }

  function getScenario(senderId, receiverId) {
    const key = `${senderId}->${receiverId}`;
    return PAIR_SCENARIOS[key] || buildFallbackScenario(senderId, receiverId);
  }

  return {
    CARE_SETTINGS,
    getScenario
  };
})();
