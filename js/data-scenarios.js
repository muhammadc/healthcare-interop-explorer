/* ==========================================================================
   Core Actor Profiles & Sender -> Receiver Clinical Scenarios
   Actors: Health System (Acute), Ambulatory Clinic, LTPAC, Patient / Consumer
   Note: Named vendors, QHINs, and apps are illustrative examples and do not
   imply every customer, product, or endpoint participates in a given network.
   ========================================================================== */

window.INTEROP_SCENARIOS = (function () {
  const CARE_SETTINGS = {
    health_system: {
      id: "health_system",
      slug: "health-system",
      label: "Health System",
      shortLabel: "Health System",
      subLabel: "Acute / Hospital EHR",
      icon: "health_system",
      edgeSystem: "Hospital EHR & Interface Engine",
      edgeExamples: "Epic Bridges / Interconnect, Oracle Health Millennium, Rhapsody / Mirth Connect (illustrative)",
      directAddress: "discharges@metrohealth.direct.org",
      fhirEndpoint: "https://fhir.metrohealth.org/api/FHIR/R4",
      tefcaRole: "QHIN Participant (Enterprise Gateway)",
      oid: "2.16.840.1.113883.3.1001",
      patientPortalName: "Hospital Patient Portal (e.g., Epic MyChart / Oracle Portal)",
      patientAccessNote: {
        direct: "Where supported, the patient signs into the hospital patient portal and uses ONC View/Download/Transmit (VDT, 45 CFR §170.315(e)(1)) to transmit a C-CDA summary to an accredited personal Direct address (near-zero consumer adoption in practice compared to FHIR apps).",
        tefca: "TEFCA-connected health systems are contractually required under Common Agreement v2.1 and IAS XP SOP v3.0 to respond to qualifying T-IAS requests without charging patients a fee, subject to legal and policy exceptions (Exchange Purposes SOP v5.1 §4.5, e.g., 42 CFR Part 2, state sensitive-data laws, psychotherapy notes).",
        fhir: "Health systems running ONC §170.315(g)(10) certified API technology expose FHIR R4 service base URLs (US Core / USCDI & SMART App Launch v2) so patients can authorize consumer apps via the provider's patient-facing login and OAuth 2.0 + PKCE."
      },
      maturity: {
        tefca: { level: "Vendor-Gated", note: "Rapidly expanding via enterprise QHINs (e.g., Epic Nexus, Oracle, eHealth Exchange); Carequality still carries high parallel volume." },
        fhir: { level: "Ubiquitous", note: "ONC §170.315(g)(10) patient & SMART apps are ubiquitous; cross-org B2B single-patient FHIR remains bilateral or UDAP-gated." },
        direct: { level: "Ubiquitous", note: "Production staple for referrals, discharge summaries, and fax replacement alongside 42 CFR §482.24(d) HL7 v2 ADTs." }
      },
      onboardingReality:
        "Often runs dedicated integration teams, enterprise MPI, direct QHIN participation (illustrative examples: Epic Nexus, Oracle Health Info Network, eHealth Exchange), and ONC §170.315(g)(10) certified FHIR R4 API gateways.",
      capabilities: {
        direct: "Automated outbound C-CDA discharge pushes & inbound referral ingestion via an accredited HISP.",
        tefca: "When connected as a Participant on a Designated QHIN, initiates and responds to qualifying T-TRTMNT and T-IAS requests (subject to SOP §4.5 exceptions).",
        fhir: "Exposes ONC §170.315(g)(10) certified FHIR R4 APIs (US Core / USCDI), SMART App Launch v2, and Bulk FHIR ($export); cross-org B2B queries still require bilateral registration or UDAP."
      }
    },
    ambulatory: {
      id: "ambulatory",
      slug: "ambulatory",
      label: "Ambulatory Clinic",
      shortLabel: "Ambulatory",
      subLabel: "Outpatient / Specialty EHR",
      icon: "ambulatory",
      edgeSystem: "Cloud Ambulatory EHR",
      edgeExamples: "athenahealth, eClinicalWorks, NextGen, Elation, Veradigm (illustrative)",
      directAddress: "referrals@oakridgeclinic.direct.net",
      fhirEndpoint: "https://api.oakridgeclinic.net/fhir/r4",
      tefcaRole: "Subparticipant (via EHR Vendor / HIE)",
      subparticipantBadge: "Subparticipant via EHR/HIE",
      oid: "2.16.840.1.113883.3.2044",
      patientPortalName: "Cloud Clinic Portal (e.g., athenaPatient / healow)",
      patientAccessNote: {
        direct: "Patient signs into the clinic's patient portal to initiate an ONC §170.315(e)(1) VDT Direct push of visit summaries or labs to an accredited personal Direct address (near-zero consumer adoption in practice).",
        tefca: "When participating as a TEFCA Subparticipant (e.g., via an EHR vendor QHIN or regional HIE), the clinic is contractually required to respond to qualifying T-IAS requests, subject to Common Agreement v2.1 and SOP §4.5 legal exceptions.",
        fhir: "Exposes patient-facing FHIR R4 service base URLs through its §170.315(g)(10) certified cloud EHR developer; patients authenticate via the clinic's portal to authorize supported patient/*.rs scopes."
      },
      maturity: {
        tefca: { level: "Vendor-Gated", note: "Depends on whether the clinic's cloud EHR vendor or regional HIE has enabled Subparticipant onboarding on a QHIN." },
        fhir: { level: "Vendor-Gated", note: "Patient g(10) endpoints are widely published by certified cloud EHRs; cross-org B2B FHIR consumption/exposure is tightly vendor-gated." },
        direct: { level: "Ubiquitous", note: "Core daily clinical inbox for referrals, consult notes, lab results, and 7-day TCM discharge summaries." }
      },
      onboardingReality:
        "Typically inherits interoperability through its cloud EHR developer rather than running standalone gateways—relying on vendor-managed HISPs, turnkey QHIN Subparticipant connections (illustrative examples: eClinicalWorks QHIN, CommonWell), and vendor-hosted FHIR service base URLs.",
      capabilities: {
        direct: "Core daily channel for referrals, lab/imaging results, and Transition of Care (ToC) summaries.",
        tefca: "May onboard as a Subparticipant via an EHR vendor QHIN or regional HIE to query hospital charts at point of care.",
        fhir: "Exposes certified patient g(10) endpoints via its cloud EHR developer; cross-org clinical FHIR queries remain vendor-gated."
      }
    },
    ltpac: {
      id: "ltpac",
      slug: "ltpac",
      label: "LTPAC Facility",
      shortLabel: "LTPAC",
      subLabel: "SNF / Home Health / Rehab",
      icon: "ltpac",
      edgeSystem: "Post-Acute EHR / HISP Portal",
      edgeExamples: "PointClickCare, MatrixCare, Netsmart, WellSky, Kno2 (illustrative)",
      directAddress: "admissions@meadowbrooksnf.direct.care",
      fhirEndpoint: "https://fhir.meadowbrooksnf.care/r4",
      tefcaRole: "Subparticipant (via Post-Acute QHIN / HIE)",
      subparticipantBadge: "Subparticipant via PAC/HIE",
      oid: "2.16.840.1.113883.3.3088",
      patientPortalName: "Resident / Family Portal (e.g., PointClickCare / MatrixCare)",
      patientAccessNote: {
        direct: "Often mediated by an authorized family caregiver or legal proxy: the care team or portal pushes a C-CDA summary to an accredited Direct address where available.",
        tefca: "When onboarded as a TEFCA Subparticipant (e.g., via a post-acute QHIN or state HIE), the SNF/Home Health agency responds to qualifying T-IAS requests from patients or authorized legal proxies, subject to applicable exceptions.",
        fhir: "Emerging / Rare: LTPAC facilities were excluded from HITECH and have no federal ONC §170.315(g)(10) mandate. Most LTPAC sites do not host production public FHIR R4 endpoints; PACIO functional & advance-directive profiles remain early-adoption pilots."
      },
      maturity: {
        tefca: { level: "Vendor-Gated", note: "Growing via post-acute QHINs (e.g., Kno2, Netsmart) and state HIEs, though overall SNF/home-health coverage still trails acute hospitals." },
        fhir: { level: "Emerging / Rare", note: "No federal §170.315(g)(10) mandate (excluded from HITECH); production LTPAC FHIR servers & HL7 PACIO endpoints remain rare." },
        direct: { level: "Ubiquitous", note: "Primary electronic channel replacing fax for SNF admissions, medication orders, and care transitions via EHR add-ons or HISP webmail." }
      },
      onboardingReality:
        "Often has lean IT staffing, was excluded from HITECH EHR subsidies, and has no federal §170.315(g)(10) FHIR mandate. Relies heavily on Direct messaging (HISP portals or EHR add-ons), TEFCA Subparticipant onboarding via post-acute QHINs or state HIEs, and rare early-adoption PACIO FHIR pilots.",
      capabilities: {
        direct: "Most widely adopted electronic channel replacing fax for SNF admissions, medication orders, and care transitions.",
        tefca: "Can gain national query access as a Subparticipant via post-acute QHINs (illustrative examples: Kno2, Netsmart) or state HIEs.",
        fhir: "Emerging / Rare: no federal g(10) mandate; HL7 PACIO profiles (Functional/Cognitive Status, Advance Directives) exist in limited early-adoption deployments."
      }
    },
    patient: {
      id: "patient",
      slug: "patient",
      label: "Patient / Consumer",
      shortLabel: "Patient",
      subLabel: "Consumer Health App / Portal",
      icon: "patient",
      edgeSystem: "Consumer PHR / Health Wallet / Portal",
      edgeExamples: "Apple Health Records, CommonHealth, b.well, MyLinks, MaxMD PHR, MyChart (illustrative)",
      directAddress: "eleanor.doe@phr-accredited.direct.org",
      fhirEndpoint: "SMART on FHIR Standalone Consumer Client",
      tefcaRole: "Individual (via TEFCA IAS Provider App)",
      oid: "urn:tefca:ias:individual",
      patientPortalName: "Consumer App / Patient Portal",
      maturity: {
        tefca: { level: "Emerging / Rare", note: "Contractually fee-free T-IAS is live in early IAS Provider apps, but IAL2 proofing friction and uneven responder readiness limit broad consumer usage." },
        fhir: { level: "Ubiquitous", note: "Primary consumer pull path today via ONC §170.315(g)(10) portal OAuth 2.0 + PKCE (e.g., Apple Health Records, CommonHealth) for acute/ambulatory." },
        direct: { level: "Emerging / Rare", note: "Near-zero real-world consumer adoption despite ONC §170.315(e)(1) VDT support; legacy NATE NBB4C consumer bundle is retired." }
      },
      onboardingReality:
        "Patients connect via a provider's patient-facing portal login (FHIR §170.315(g)(10) OAuth 2.0 + PKCE or Direct VDT) OR verify identity through a TEFCA IAS Provider (using a CSPAO-accredited Credential Service Provider under IAS XP SOP v3.0) to pull records across TEFCA-connected organizations.",
      capabilities: {
        direct: "Patient-mediated push (ONC §170.315(e)(1) VDT) from a patient portal to an accredited personal Direct address (near-zero real-world consumer adoption).",
        tefca: "Individual Access Services (T-IAS): TEFCA-participating organizations are contractually required to respond to qualifying, verified T-IAS requests fee-free, subject to SOP §4.5 legal exceptions.",
        fhir: "ONC §170.315(g)(10) Patient Access API: connect apps via provider portal OAuth 2.0 + PKCE with supported patient/*.rs scopes (or emerging UDAP Tiered OAuth)."
      }
    }
  };

  const PAIR_SCENARIOS = {
    "health_system->ltpac": {
      badge: "Discharge Trigger",
      title: "Inpatient Discharge → SNF Admission Transfer Packet",
      trigger: "Hospital Discharge / Case Management Transfer Order",
      payloads: "C-CDA Discharge Summary, Med List, Lab/Imaging PDFs, PACIO Functional Status",
      directNote: "On discharge to the Skilled Nursing Facility (SNF), the Hospital EHR triggers an automated Direct push over the DirectTrust community to the SNF's admissions Direct inbox so intake nurses have reconciled meds before arrival.",
      tefcaNote: "If the SNF needs prior specialist notes or missed records, a TEFCA-connected LTPAC EHR (as a Subparticipant via a post-acute QHIN or HIE) queries the hospital's QHIN using T-TRTMNT (TEFCA Required Treatment).",
      fhirNote: "Real-world FHIR reality: Direct EHR-to-EHR FHIR between a Hospital and SNF is rare today. Instead, a 3rd-party care-coordination or transition-management app (registered in the Hospital's EHR app marketplace) pulls discrete MedicationRequest, Condition, and DocumentReference resources via FHIR R4 and surfaces them to the SNF intake team."
    },
    "health_system->ambulatory": {
      badge: "TCM Follow-Up",
      title: "Hospital / ED Discharge → Primary Care Follow-Up",
      trigger: "Inpatient or ED Discharge (7-Day Transitional Care Management)",
      payloads: "C-CDA Discharge Summary, FHIR Encounter & DiagnosticReport",
      directNote: "The Hospital EHR pushes a structured C-CDA Discharge Summary via Direct to the Primary Care clinic's inbox, triggering a 7-day TCM outreach workflow with auditable transport-level MDN disposition notifications.",
      tefcaNote: "Before the follow-up visit, a TEFCA-connected Ambulatory EHR (as a Subparticipant via its EHR vendor QHIN or regional HIE) runs a TEFCA T-TRTMNT query to pull recent ED encounters, labs, and imaging.",
      fhirNote: "Real-world FHIR reality: Clinics rarely query a Hospital's FHIR API directly from EHR to EHR. Instead, a 3rd-party TCM, population-health, or embedded SMART point solution (bilaterally registered with the Hospital EHR) pulls discrete labs and discharge MedicationRequest resources to support follow-up care."
    },
    "ambulatory->health_system": {
      badge: "Specialty Referral",
      title: "Outpatient Referral & Pre-Op Clinical Summary → Hospital",
      trigger: "Specialist Referral Order / Surgical Pre-Admission Clearance",
      payloads: "C-CDA Referral Note, Diagnostic PDFs, FHIR ServiceRequest & Observation",
      directNote: "The Ambulatory clinic sends a signed C-CDA Referral Note and EKG PDF via Direct (over the DirectTrust trust community) to the Health System's surgical intake address with auditable transport-level MDN notices.",
      tefcaNote: "At pre-op check-in, a TEFCA-connected Hospital EHR queries TEFCA (T-TRTMNT) across Designated QHINs to locate outpatient notes and recent lab panels held by the clinic's participating network.",
      fhirNote: "Real-world FHIR reality: Direct EHR-to-EHR FHIR referral exchange is uncommon today (and cross-org write-back is rare). Where FHIR is used, a 3rd-party referral-management, prior-auth, or intake point solution registered with the EHR developer's marketplace reads ServiceRequest, Observation, and AllergyIntolerance resources."
    },
    "ambulatory->ltpac": {
      badge: "Plan of Care",
      title: "Primary Care Orders & Home Health Certification → LTPAC",
      trigger: "Home Health / SNF Referral & CMS-485 Plan of Care Signature",
      payloads: "C-CDA Care Plan, Signed Orders PDF, FHIR CarePlan & MedicationRequest",
      directNote: "The Ambulatory physician signs home-health or SNF orders and transmits them via Direct to the LTPAC agency's HISP inbox, replacing legacy fax with authenticated, encrypted delivery and auditable disposition receipts.",
      tefcaNote: "A TEFCA-connected LTPAC care team (via its Subparticipant connection) queries TEFCA (T-TRTMNT) to pull the patient's longitudinal outpatient history, immunizations, and chronic condition baselines.",
      fhirNote: "Real-world FHIR reality: Direct Ambulatory-to-LTPAC FHIR is rare (LTPAC has no federal g(10) mandate). Where FHIR appears here, a 3rd-party home-health/referral point solution connects to the cloud Ambulatory EHR's FHIR API to read CarePlan and MedicationRequest data rather than EHRs calling each other directly."
    },
    "ltpac->health_system": {
      badge: "SNF-to-ED Transfer",
      title: "Acute Deterioration Transfer (SNF → Emergency Dept)",
      trigger: "Unplanned Acute Transfer from Skilled Nursing Facility to ED",
      payloads: "C-CDA Transfer Summary, Active MAR, POLST / Advance Directive, PACIO Cognitive Baseline",
      directNote: "As EMS is called, the LTPAC nurse triggers a Direct push containing the Transfer Summary, active MAR, and POLST straight to the Health System ED triage inbox.",
      tefcaNote: "Upon ED arrival, a TEFCA-connected Hospital EHR queries TEFCA (XCPD + XCA using T-TRTMNT) to locate the patient's LTPAC record and retrieve recent vitals and advance directives via participating post-acute QHINs or HIEs.",
      fhirNote: "Real-world FHIR reality: Most LTPAC EHRs do not expose production FHIR R4 servers (no g(10) mandate), so ED-to-SNF FHIR queries are rare outside early PACIO pilots. In practice, a 3rd-party post-acute care-coordination app or embedded SMART ED viewer bridges data where a cloud LTPAC API exists."
    },
    "ltpac->ambulatory": {
      badge: "Post-Acute Summary",
      title: "SNF / Rehab Completion → Primary Care Reconciliation",
      trigger: "Post-Acute Discharge / Therapy Goal Completion",
      payloads: "C-CDA Discharge Summary, Updated Med List, PACIO Functional Outcomes",
      directNote: "Upon completing a rehab stay, the LTPAC facility pushes a C-CDA summary and updated medication list via Direct to the Primary Care clinic so the PCP can reconcile which hospital meds changed.",
      tefcaNote: "During the post-rehab checkup, a TEFCA-connected Ambulatory EHR queries TEFCA (T-TRTMNT) to pull therapy progress notes and discharge summaries contributed by the LTPAC's Subparticipant network.",
      fhirNote: "Real-world FHIR reality: Direct LTPAC-to-Ambulatory FHIR exchange is rare today because LTPAC lacks a federal g(10) FHIR mandate. Where used, a 3rd-party transition or PACIO pilot app bridges discrete MedicationRequest and functional-status observations."
    }
  };

  function buildFallbackScenario(senderId, receiverId) {
    const s = CARE_SETTINGS[senderId];
    const r = CARE_SETTINGS[receiverId];

    if (senderId === "patient" || receiverId === "patient") {
      const org = senderId === "patient" ? r : s;
      const isPatientSender = senderId === "patient";
      const isLtpac = org.id === "ltpac";
      const payloadList = isLtpac
        ? "C-CDA Summaries, USCDI Labs & Meds, PACIO Functional & Advance Directive Notes"
        : "C-CDA Summaries, USCDI Clinical Data (Meds, Labs, Allergies, Clinical Notes)";

      return {
        badge: isPatientSender ? "Patient-Initiated" : `${org.shortLabel} → Patient`,
        title: isPatientSender
          ? `Patient Accesses or Shares Clinical Records ↔ ${org.label}`
          : `${org.label} Clinical Records → Patient`,
        trigger: isPatientSender
          ? "Patient-Initiated Pull (TEFCA T-IAS / FHIR g(10)) or Direct Forward"
          : "Portal VDT Direct Push / Patient-Authorized Pull Sync",
        payloads: payloadList,
        directNote: isPatientSender
          ? `From an accredited personal Direct address, the patient (or caregiver) can forward a C-CDA summary or Advance Directive to ${org.label}'s Direct inbox—though real-world adoption of personal consumer Direct addresses is near zero.`
          : org.patientAccessNote.direct,
        tefcaNote: isPatientSender
          ? `TEFCA T-IAS is a patient-initiated pull: ${org.patientAccessNote.tefca}`
          : `Note: TEFCA T-IAS is always patient-initiated (pull) rather than provider-pushed. ${org.patientAccessNote.tefca}`,
        fhirNote: isPatientSender
          ? `ONC §170.315(g)(10) FHIR access is a patient-initiated pull: ${org.patientAccessNote.fhir}`
          : `Note: FHIR §170.315(g)(10) is always patient-authorized (pull) rather than provider-pushed. ${org.patientAccessNote.fhir}`
      };
    }

    const involvesLtpac = senderId === "ltpac" || receiverId === "ltpac";
    return {
      badge: "Peer Exchange",
      title: `${s.shortLabel} ↔ ${r.shortLabel}: Longitudinal Chart & Care Handoff`,
      trigger: "Inter-Facility Transfer / Co-Management Handoff",
      payloads: involvesLtpac
        ? "C-CDA R2.1 Summary, Active Med List, US Core & PACIO FHIR Resources"
        : "C-CDA R2.1 Summary, Active Med List, US Core / USCDI FHIR Resources",
      directNote: `${s.label} pushes a structured C-CDA Transition of Care packet via Direct (over the DirectTrust trust community) to ${r.label}'s accredited HISP inbox with auditable transport-level MDN notices.`,
      tefcaNote: `A TEFCA-connected ${r.label} queries across Designated QHINs using T-TRTMNT (TEFCA Required Treatment) to locate and retrieve longitudinal records from a participating ${s.label} without one-off bilateral contracts.`,
      fhirNote: involvesLtpac
        ? `Real-world FHIR reality: Direct EHR-to-EHR FHIR involving LTPAC is rare (no federal g(10) mandate). In practice, FHIR is mostly App-to-EHR—a 3rd-party care-coordination app or pilot connecting into an EHR's FHIR API.`
        : `Real-world FHIR reality: Direct EHR-to-EHR FHIR between ${s.label} and ${r.label} is rare today. Most production FHIR connects a 3rd-party app or point solution (registered via the EHR developer's marketplace) to a single EHR—until TEFCA Facilitated FHIR + UDAP matures.`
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
