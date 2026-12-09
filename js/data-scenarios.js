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
    payer: {
      id: "payer",
      slug: "payer",
      label: "Payer / Health Plan",
      shortLabel: "Payer",
      subLabel: "Health Plan / Claims & Prior Auth",
      icon: "payer",
      edgeSystem: "Payer Core Admin & CMS FHIR API Gateway",
      edgeExamples: "CMS-9115-F / CMS-0057-F FHIR Gateways, Da Vinci Prior Auth (CRD/DTR/PAS), Availity, X12 EDI Engines (illustrative)",
      directAddress: "clinicalreview@pacifichealthplan.direct.org",
      fhirEndpoint: "https://fhir.pacifichealthplan.com/r4",
      tefcaRole: "Participant / Subparticipant (Optional XPs: Payment / HCO)",
      subparticipantBadge: "Optional XP (Payment / HCO)",
      oid: "2.16.840.1.113883.3.4099",
      patientPortalName: "Health Plan Member Portal (CARIN Blue Button Patient Access API)",
      patientAccessNote: {
        direct: "Rarely used by health plans for consumer access; member portals and CMS-mandated Patient Access FHIR APIs carry virtually all member record retrieval.",
        tefca: "Where a health plan joins TEFCA, qualifying T-IAS responses apply if connected—though CMS-9115-F Patient Access FHIR APIs (CARIN Blue Button EOBs & claims) remain the primary member-access path today.",
        fhir: "Under CMS-9115-F and CMS-0057-F, CMS-regulated payers (Medicare Advantage, Medicaid, CHIP, Federal Marketplace QHPs) must expose FHIR R4 Patient Access APIs (CARIN Blue Button EOBs, clinical data, and prior authorization decisions by Jan 2027) via OAuth 2.0 + PKCE."
      },
      maturity: {
        tefca: { level: "Emerging / Rare", note: "Payment (T-PYMT) and Health Care Operations (T-HCO) are optional Exchange Purposes (not mandatory to respond like T-TRTMNT/T-IAS; ONC TEFCA by the Numbers Nov 2026 shows Payment not yet reported and HCO near zero). Payers cannot assert vetted T-TRTMNT." },
        fhir: { level: "Vendor-Gated", note: "CMS-9115-F mandates Patient Access (CARIN Blue Button) & Provider Directory APIs; CMS-0057-F adds Provider Access, Payer-to-Payer, and Da Vinci Prior Auth (CRD/DTR/PAS) APIs by Jan 2027 (commercial ERISA plans exempt)." },
        direct: { level: "Vendor-Gated", note: "Used for clinical chart attachments (HEDIS, risk adjustment, prior auth notes), though X12 EDI (837/835/278/275) and fax still dominate payer traffic." }
      },
      onboardingReality:
        "CMS-regulated payers (Medicare Advantage, Medicaid, CHIP, QHP) are driven by CMS-9115-F & CMS-0057-F FHIR API mandates (Jan 2027 deadlines for Provider Access, Payer-to-Payer & Da Vinci Prior Auth), while commercial ERISA plans are exempt. On TEFCA, Payment and Health Care Operations remain optional Exchange Purposes.",
      capabilities: {
        direct: "Receives/sends clinical documentation attachments for prior authorization, HEDIS quality audits, and care-management handoffs alongside X12 EDI.",
        tefca: "Payment (T-PYMT) and Health Care Operations (T-HCO) are optional Exchange Purposes under SOP v5.1—responders are not required to answer them, and payers cannot assert vetted T-TRTMNT.",
        fhir: "Exposes CMS-mandated FHIR R4 APIs: Patient Access (CARIN Blue Button EOBs), Provider Access, Payer-to-Payer exchange, and Da Vinci Prior Authorization (CRD/DTR/PAS)."
      }
    },
    third_party_app: {
      id: "third_party_app",
      slug: "third-party-app",
      label: "3rd-Party App / Vendor",
      shortLabel: "3rd-Party App",
      subLabel: "Digital Health / AI / Point Solution",
      icon: "third_party_app",
      edgeSystem: "Cloud App Backend / SMART Client / Middleware",
      edgeExamples: "Care-Coordination Platforms, Ambient AI Scribes, Prior Auth / CDS Apps, Consumer Health Wallets (illustrative)",
      directAddress: "intake@carebridge-app.direct.org",
      fhirEndpoint: "https://api.carebridge-app.example/fhir/r4",
      tefcaRole: "IAS Provider or Provider Delegate / BA (Subparticipant)",
      subparticipantBadge: "Delegate / IAS Subparticipant",
      oid: "2.16.840.1.113883.3.5077",
      patientPortalName: "Digital Health App / Consumer Wallet",
      patientAccessNote: {
        direct: "Accredited consumer PHR apps can provision a personal Direct address under DirectTrust ATAB, though consumer Direct adoption is near zero compared to SMART on FHIR apps.",
        tefca: "Consumer health apps can onboard as vetted TEFCA IAS Providers (bound by IAS Provider Requirements SOP v2.1 privacy/deletion duties and CSPAO-accredited NIST IAL2 proofing under IAS XP SOP v3.0).",
        fhir: "Consumer health apps act as SMART App Launch v2 standalone clients (OAuth 2.0 + PKCE) pulling US Core clinical data from provider §170.315(g)(10) endpoints and CARIN Blue Button claims from CMS payer APIs."
      },
      maturity: {
        tefca: { level: "Vendor-Gated", note: "Onboards as a Subparticipant via a QHIN—either as a vetted IAS Provider (consumer apps) or as a Business Associate/delegate acting for a vetted treatment provider (cannot assert T-TRTMNT independently under Vetting SOP v2.0)." },
        fhir: { level: "Ubiquitous", note: "FHIR's #1 production use case today: provider-facing apps connect via EHR vendor marketplaces (Epic Showroom, Oracle Code, athenahealth Marketplace) and consumer apps via §170.315(g)(10) OAuth; cross-EHR scaling still hits the N×M registration wall." },
        direct: { level: "Vendor-Gated", note: "Care-coordination and e-referral platforms integrate with an accredited HISP API (or earn HISP accreditation) to route C-CDAs and referrals on behalf of clinics." }
      },
      onboardingReality:
        "3rd-party digital health apps drive the vast majority of live FHIR API traffic today—connecting bilaterally through EHR vendor app marketplaces (or emerging HL7 FAST UDAP). On TEFCA, a 3rd-party vendor must onboard as a vetted IAS Provider or act as a HIPAA Business Associate/delegate for a vetted provider organization.",
      capabilities: {
        direct: "Connects via an accredited HISP API to automate outbound referrals, intake routing, or care-management packets for client clinics.",
        tefca: "Participates as a Subparticipant (vetted consumer IAS Provider or provider Business Associate/delegate); standalone vendors cannot query T-TRTMNT without a vetted provider relationship.",
        fhir: "Primary consumer of FHIR R4 APIs today—embedding SMART App Launch v2 UIs, running Backend Services Bulk $export, or connecting patient apps via OAuth 2.0 + PKCE."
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
    },
    "health_system->payer": {
      badge: "Prior Auth & Quality",
      title: "Hospital Clinical Documentation & Prior Authorization → Payer",
      trigger: "Inpatient Admission / Prior Auth Request / HEDIS & Risk Adjustment Audit",
      payloads: "Da Vinci PAS FHIR Claim/Bundle, C-CDA Clinical Attachment, X12 278/275",
      directNote: "The Health System pushes supporting C-CDA notes and medical-necessity PDFs via Direct to the Payer's clinical review inbox to substantiate prior authorization or HEDIS quality closure without faxing.",
      tefcaNote: "On TEFCA, Payment (T-PYMT) and Health Care Operations (T-HCO) are optional Exchange Purposes—meaning hospitals are not contractually required to answer payer queries under TEFCA today (unlike vetted T-TRTMNT).",
      fhirNote: "Under CMS-0057-F (Jan 2027), CMS-regulated payers must expose HL7 Da Vinci Prior Authorization FHIR APIs (CRD, DTR, PAS) and Provider Access APIs so hospitals—often via a 3rd-party prior-auth or EHR add-on—can check coverage rules and submit structured documentation."
    },
    "payer->health_system": {
      badge: "Provider Access API",
      title: "Payer Claims, Prior Auth & Care Gaps → Health System",
      trigger: "Attribution Roster Sync / CMS-0057-F Provider Access Request",
      payloads: "FHIR ExplanationOfBenefit, Coverage, ClaimResponse, Care-Gap Bundle",
      directNote: "A health plan pushes targeted care-management notices or utilization-review determinations via Direct to the Hospital's care-management inbox.",
      tefcaNote: "TEFCA Payment and Health Care Operations Exchange Purposes remain optional and nascent (ONC TEFCA by the Numbers Nov 2026 shows Payment not yet reported and HCO near zero), so payer-to-provider data largely flows outside TEFCA today.",
      fhirNote: "CMS-0057-F mandates a Provider Access FHIR API (Jan 2027) for CMS-regulated payers so in-network health systems can pull longitudinal claims, encounter history, and prior-auth decisions (via Bulk FHIR $export or individual queries) into clinical workflows."
    },
    "payer->payer": {
      badge: "Plan Switch",
      title: "Member Plan Switch → Payer-to-Payer Data Exchange",
      trigger: "New Member Enrollment & Opt-In Consent (CMS-0057-F)",
      payloads: "USCDI Clinical Data, Claims & Encounters, Active Prior Authorizations",
      directNote: "Payers rarely exchange full member histories over Direct messaging; historically, plan switches meant members started from scratch or re-filed prior authorizations by fax.",
      tefcaNote: "Payer-to-payer exchange is not a mandatory TEFCA Exchange Purpose today—CMS specifically mandated FHIR-based Payer-to-Payer APIs under CMS-0057-F.",
      fhirNote: "Under CMS-0057-F (Jan 2027), CMS-regulated payers must support FHIR R4 Payer-to-Payer Data Exchange (typically via Bulk FHIR + HL7 FAST UDAP or bilateral registration) to transfer 5 years of claims, clinical data, and active prior authorizations with member opt-in."
    },
    "third_party_app->health_system": {
      badge: "App-to-EHR",
      title: "3rd-Party App / Point Solution ↔ Health System EHR",
      trigger: "SMART App Launch / Ambient AI / Care-Coordination or Bulk $export Sync",
      payloads: "US Core FHIR R4 Resources (Patient, Meds, Labs, Notes), Bulk NDJSON",
      directNote: "When a 3rd-party care-coordination or referral app needs to push a summary into a hospital without write-back APIs, it routes a C-CDA or PDF through an accredited HISP into the hospital's Direct inbox.",
      tefcaNote: "A 3rd-party vendor cannot independently query TEFCA for T-TRTMNT (Vetting SOP v2.0); it must onboard as a Subparticipant acting as a Business Associate/delegate for a vetted provider—or as a vetted consumer IAS Provider for T-IAS.",
      fhirNote: "This is FHIR's #1 production superpower: 3rd-party clinical apps (ambient AI scribes, care coordination, CDS, prior auth) register in the hospital's EHR vendor marketplace (e.g., Epic Showroom, Oracle Code) and pull discrete US Core resources via SMART v2 or Backend Services (though structured write-back remains rare)."
    },
    "third_party_app->ambulatory": {
      badge: "Cloud EHR App",
      title: "3rd-Party App / Vendor ↔ Cloud Ambulatory EHR",
      trigger: "Embedded SMART Launch / Population Health / Intake Automation",
      payloads: "US Core FHIR R4 JSON, Bulk $export NDJSON, C-CDA via HISP API",
      directNote: "3rd-party e-referral and intake tools commonly pair with an accredited HISP API to push structured C-CDAs straight into ambulatory EHR Direct inboxes.",
      tefcaNote: "A 3rd-party platform connecting on behalf of an ambulatory practice participates as a TEFCA Subparticipant/delegate bound to the clinic's vetted Exchange Purpose.",
      fhirNote: "Cloud ambulatory EHR developers (e.g., athenahealth, eClinicalWorks, Veradigm) expose §170.315(g)(10) FHIR R4 endpoints and app marketplaces where 3rd-party apps pull discrete meds, allergies, and labs—subject to vendor marketplace approval and fees."
    },
    "third_party_app->payer": {
      badge: "Prior Auth / Member App",
      title: "3rd-Party App (Prior Auth / Consumer Wallet) ↔ Payer API",
      trigger: "Da Vinci Prior Auth Check (CRD/DTR/PAS) or CARIN Blue Button Pull",
      payloads: "CARIN Blue Button EOB, Da Vinci PAS Claim/ClaimResponse, QuestionnaireResponse",
      directNote: "Some utilization-management and chart-retrieval vendors use accredited Direct inboxes to exchange clinical attachments with payers when FHIR APIs are unavailable.",
      tefcaNote: "Consumer apps may act as TEFCA IAS Providers, whereas automated payer prior-auth workflows run over CMS-0057-F FHIR APIs and X12 278 rather than TEFCA.",
      fhirNote: "3rd-party prior-auth apps connect to CMS-0057-F Da Vinci CRD/DTR/PAS gateways to automate coverage checks, while consumer health apps connect to CMS-9115-F Patient Access APIs via OAuth 2.0 + PKCE to pull CARIN Blue Button EOBs and claims."
    },
    "ambulatory->payer": {
      badge: "Prior Auth & HEDIS",
      title: "Outpatient Prior Auth & Quality Chart Submission → Payer",
      trigger: "Imaging / Specialty Drug Prior Auth Order or HEDIS Chart Request",
      payloads: "Da Vinci DTR QuestionnaireResponse / PAS Bundle, C-CDA Visit Note, X12 278/275",
      directNote: "The Ambulatory clinic pushes signed office visit notes and lab PDFs via Direct to the Payer's clinical review inbox to clear prior authorization or close HEDIS quality gaps without faxing.",
      tefcaNote: "On TEFCA, Payment (T-PYMT) and Health Care Operations (T-HCO) are optional Exchange Purposes—clinics are not required to answer payer queries under TEFCA today (unlike vetted T-TRTMNT).",
      fhirNote: "Under CMS-0057-F (Jan 2027), an ambulatory clinic's cloud EHR or embedded prior-auth SMART app queries the Payer's Da Vinci CRD/DTR/PAS FHIR APIs at order entry to check coverage rules and submit structured documentation."
    },
    "payer->ambulatory": {
      badge: "Care Gaps & Auth Status",
      title: "Payer Care-Gap Roster, Claims & Auth Determination → Clinic",
      trigger: "Value-Based Care Attribution Sync / Prior Auth Determination",
      payloads: "FHIR ExplanationOfBenefit, ClaimResponse, Care-Gap MeasureReport, Coverage",
      directNote: "The Health Plan pushes prior-authorization determinations or high-risk member care alerts via Direct to the Primary Care clinic's intake inbox.",
      tefcaNote: "TEFCA Payment (T-PYMT) and Health Care Operations (T-HCO) remain optional and nascent, so payer-to-clinic rosters and determinations flow mainly via CMS-0057-F FHIR APIs or payer portals today.",
      fhirNote: "CMS-0057-F mandates a Provider Access FHIR API (Jan 2027) so attributed primary care practices (via their cloud EHR or population-health app) can pull claims, outside encounters, and prior-auth status."
    },
    "ltpac->payer": {
      badge: "Continued-Stay Auth",
      title: "SNF / Home Health Continued-Stay Clinical Update → Payer",
      trigger: "Medicare Advantage SNF / Home Health Continued-Stay Review",
      payloads: "C-CDA Progress & Therapy Notes, Active MAR, PACIO Functional Status, X12 275",
      directNote: "SNF and home-health nurses regularly push therapy progress notes, vitals, and discharge-readiness summaries via Direct to the Medicare Advantage plan's utilization-management inbox—replacing high-volume weekly faxing.",
      tefcaNote: "Payment (T-PYMT) and Operations (T-HCO) are optional on TEFCA today; LTPAC facilities generally use TEFCA (as Subparticipants) for T-TRTMNT clinical history rather than payer reviews.",
      fhirNote: "Because LTPAC lacks a federal §170.315(g)(10) mandate, most SNFs submit prior-auth updates via payer portals, Direct, or a 3rd-party post-acute prior-auth app calling the payer's CMS-0057-F Da Vinci PAS API."
    },
    "payer->ltpac": {
      badge: "Auth & Case Mgmt",
      title: "Payer Benefit Authorization & Case-Management Notice → LTPAC",
      trigger: "SNF Admission Authorization / Benefit Coverage Determination",
      payloads: "Prior Auth Determination PDF/C-CDA, FHIR ClaimResponse & Coverage",
      directNote: "The Health Plan sends approved SNF/home-health benefit days, case-manager contacts, and coverage notices via Direct to the LTPAC admissions inbox.",
      tefcaNote: "TEFCA does not mandate payer-pushed authorizations today; payer-to-LTPAC notices rely primarily on Direct messaging, payer portals, and X12 278 responses.",
      fhirNote: "Under CMS-0057-F (Jan 2027), CMS-regulated payers expose prior-auth status and Provider Access FHIR APIs—though most LTPAC facilities consume them through a 3rd-party intake or billing app rather than a native EHR FHIR client."
    },
    "health_system->third_party_app": {
      badge: "Marketplace / Hooks",
      title: "Health System EHR Launches or Feeds a 3rd-Party Clinical App",
      trigger: "Clinician SMART App Launch / CDS Hook / Bulk $export Schedule",
      payloads: "US Core FHIR R4 Resources, SMART Launch Context, Bulk NDJSON, C-CDA",
      directNote: "When a hospital feeds an external care-management or registry vendor without an EHR API connector, its interface engine pushes C-CDA summaries via Direct through an accredited HISP.",
      tefcaNote: "When a health system authorizes a 3rd-party vendor to query TEFCA on its behalf, the vendor onboards as a Business Associate / Subparticipant delegate tied to the hospital's vetted T-TRTMNT status.",
      fhirNote: "Health systems routinely embed 3rd-party clinical apps (ambient AI scribes, CDS, prior auth, care coordination) inside the EHR via SMART App Launch v2 (EHR Launch) or grant scheduled Backend Services Bulk $export access through the EHR vendor's marketplace."
    },
    "ambulatory->third_party_app": {
      badge: "Cloud Add-On",
      title: "Ambulatory Clinic Connects Cloud EHR to a 3rd-Party App",
      trigger: "Exam-Room SMART Launch / Referral Tool / Population-Health Sync",
      payloads: "US Core FHIR R4 JSON, Bulk $export NDJSON, C-CDA via HISP",
      directNote: "Outpatient practices frequently connect e-referral or care-coordination tools via accredited HISP Direct addresses when their cloud EHR restricts API write-back.",
      tefcaNote: "Any 3rd-party platform querying TEFCA for the clinic must connect as an authorized Subparticipant/delegate under the clinic's vetted treatment relationship.",
      fhirNote: "Clinics enable 3rd-party apps through their cloud EHR vendor's app marketplace (e.g., athenahealth Marketplace, eClinicalWorks), authorizing SMART v2 or Backend Services scopes against the vendor-hosted FHIR R4 gateway."
    },
    "ltpac->third_party_app": {
      badge: "Post-Acute Partner",
      title: "LTPAC Facility Shares Resident Data with a 3rd-Party App",
      trigger: "Admissions Intake / Care-Transition Monitoring / Pharmacy Sync",
      payloads: "C-CDA Transfer Packet, Active MAR, Optional Cloud LTPAC FHIR / PACIO",
      directNote: "Because most LTPAC EHRs do not expose standardized §170.315(g)(10) APIs, care-coordination and transition apps rely heavily on Direct messaging via accredited HISPs (or proprietary vendor APIs) to receive SNF data.",
      tefcaNote: "A post-acute platform can connect LTPAC facilities as TEFCA Subparticipants through a post-acute QHIN (e.g., Kno2, Netsmart) to bridge clinical history across hospitals.",
      fhirNote: "LTPAC has no federal §170.315(g)(10) mandate; only select cloud post-acute vendors expose FHIR R4 endpoints (some piloting HL7 PACIO profiles), so 3rd-party apps often rely on proprietary partner APIs or Direct."
    },
    "third_party_app->ltpac": {
      badge: "Post-Acute Intake",
      title: "3rd-Party Care-Coordination App ↔ LTPAC Facility",
      trigger: "Hospital Discharge Referral / Automated Admission Intake",
      payloads: "C-CDA / PDF Discharge Packet via HISP, Select Cloud LTPAC FHIR",
      directNote: "3rd-party transition-management apps commonly push discharge packets and medication lists via an accredited HISP straight into the SNF's Direct admissions inbox.",
      tefcaNote: "A 3rd-party app acting as a Subparticipant delegate can query TEFCA for prior hospital records on behalf of a vetted LTPAC organization.",
      fhirNote: "Because LTPAC has no federal §170.315(g)(10) FHIR mandate, 3rd-party apps can rarely rely on universal FHIR endpoints at SNFs—falling back to Direct messaging, TEFCA Subparticipant gateways, or select vendor-specific APIs."
    },
    "payer->third_party_app": {
      badge: "CMS Payer APIs",
      title: "Payer Exposes Claims & Prior-Auth APIs to a 3rd-Party App",
      trigger: "Member OAuth App Link (CMS-9115-F) or Prior-Auth App Registration (CMS-0057-F)",
      payloads: "CARIN Blue Button EOBs, Coverage, Da Vinci Prior Auth (CRD/DTR/PAS)",
      directNote: "Health plans rarely use Direct messaging to feed consumer or prior-auth software apps—CMS-mandated FHIR R4 APIs are the primary integration channel.",
      tefcaNote: "Consumer apps may separately act as TEFCA IAS Providers for clinical records, while payer claims and automated prior-auth traffic runs over CMS-9115-F and CMS-0057-F FHIR APIs.",
      fhirNote: "Under CMS-9115-F & CMS-0057-F, CMS-regulated payers publish developer portals and FHIR R4 gateways allowing registered 3rd-party consumer apps (CARIN Blue Button EOBs) and provider prior-auth apps (Da Vinci PAS) to connect via OAuth 2.0."
    },
    "health_system->health_system": {
      badge: "Inter-Hospital Transfer",
      title: "Community Hospital → Tertiary / Academic Health System Transfer",
      trigger: "Acute Inter-Facility Transfer or Specialty Consult Order",
      payloads: "C-CDA Transfer Summary, Imaging Reports, Labs, Active Med List",
      directNote: "The transferring hospital pushes a C-CDA transfer packet and diagnostic PDFs via Direct straight to the receiving hospital's transfer center inbox.",
      tefcaNote: "Upon transfer arrival, the receiving hospital's EHR queries TEFCA (T-TRTMNT) across Designated QHINs (or Carequality) to pull longitudinal inpatient notes, labs, and imaging history.",
      fhirNote: "Even between two large hospitals, direct org-to-org EHR-to-EHR FHIR remains rare today—most cross-hospital record retrieval runs on TEFCA/Carequality (XCPD/XCA), Direct, or a shared 3rd-party care app until TEFCA Facilitated FHIR matures."
    },
    "ambulatory->ambulatory": {
      badge: "PCP ↔ Specialist",
      title: "Primary Care Clinic → Specialty Practice Consult & Co-Management",
      trigger: "Outpatient Specialist Referral / Shared Chronic-Care Visit",
      payloads: "C-CDA Referral & Consult Note, Recent Labs, Medication List",
      directNote: "Primary care and specialty clinics rely heavily on Direct Secure Messaging to exchange signed referral orders and consult notes back and forth without faxing.",
      tefcaNote: "When both outpatient clinics participate as TEFCA Subparticipants (via their cloud EHR vendor QHINs or regional HIE), either clinic can query prior visit summaries under T-TRTMNT.",
      fhirNote: "Direct clinic-to-clinic EHR FHIR queries are rare today; where FHIR is used, a 3rd-party referral-management or care-coordination app bridges the two cloud EHR marketplaces."
    },
    "ltpac->ltpac": {
      badge: "SNF → Home Health",
      title: "Skilled Nursing Facility → Home Health Agency Handoff",
      trigger: "SNF Discharge to Home with Home Health Services",
      payloads: "C-CDA Discharge Summary, Active Med List, Therapy Plan, PACIO Functional Baseline",
      directNote: "As the resident discharges home from rehab, the SNF pushes the discharge packet, reconciled medications, and therapy plan via Direct to the Home Health agency's intake inbox.",
      tefcaNote: "If both post-acute organizations are onboarded as TEFCA Subparticipants (via post-acute QHINs or a state HIE), the home health agency can query prior summaries under T-TRTMNT.",
      fhirNote: "Because LTPAC has no federal §170.315(g)(10) mandate, direct SNF-to-Home-Health FHIR exchange is rare outside early HL7 PACIO pilot deployments."
    },
    "third_party_app->third_party_app": {
      badge: "App-to-App / Middleware",
      title: "3rd-Party Digital Health App → Partner Care Platform",
      trigger: "RPM Alert / Ambient Scribe Note / Integration Hub Event",
      payloads: "FHIR R4 JSON Resources, Webhooks / Subscriptions, C-CDA via HISP",
      directNote: "When two digital health platforms need a standardized, accredited clinical document handoff without building a custom webhook, they can route C-CDAs via accredited HISP Direct addresses.",
      tefcaNote: "Two standalone 3rd-party vendors cannot exchange data over TEFCA independently unless acting as authorized TEFCA Nodes/delegates under an approved Exchange Purpose.",
      fhirNote: "App-to-app integration typically uses bilateral RESTful FHIR R4 APIs or webhooks over HTTPS + OAuth 2.0 (outside ONC §170.315(g)(10) EHR certification rules)."
    }
  };

  function buildStep1(senderId, receiverId, scenario) {
    const s = CARE_SETTINGS[senderId];
    const r = CARE_SETTINGS[receiverId];
    if (!s || !r || senderId === "patient" || receiverId === "patient") return null;

    const toPayer = receiverId === "payer";
    const toApp = receiverId === "third_party_app";

    const bySender = {
      health_system: {
        direct: {
          title: "Hospital Clinical Event Triggers Direct Payload Assembly",
          protocol: "Hospital EHR -> C-CDA R2.1 / XDM",
          description: `Inside ${s.label}'s EHR (${s.edgeSystem}), a care or administrative event (${scenario.trigger}) triggers assembly of a clinical document packet addressed to ${r.label}'s Direct inbox.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Payloads", value: scenario.payloads },
            { label: "Pattern", value: "Asynchronous Addressed Push" },
            { label: "Sender System", value: s.edgeSystem }
          ]
        },
        tefca: {
          title: toPayer
            ? "Hospital Checks TEFCA Scope (Treatment vs. Optional Payer XPs)"
            : "Hospital Admission / Check-In Initiates Longitudinal Query",
          protocol: toPayer ? "TEFCA XP Scope (T-TRTMNT vs. T-PYMT)" : "Hospital ADT Check-In / Chart Open",
          description: toPayer
            ? `Inside ${s.label}'s EHR, staff need documentation or coverage coordination with ${r.label}. Under TEFCA Common Agreement v2.1, hospitals initiate vetted \`T-TRTMNT\` queries for clinical care across providers, whereas Payment (\`T-PYMT\`) and Operations (\`T-HCO\`) with payers remain optional Exchange Purposes.`
            : `When a patient arrives in the ED, is admitted, or checks in for pre-op at ${s.label}, the hospital's Participant EHR triggers a vetted \`T-TRTMNT\` query using patient demographics to locate outside records at ${r.label} and peer nodes.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Initiator Role", value: s.tefcaRole },
            { label: "Exchange Purpose", value: toPayer ? "T-PYMT / T-HCO optional (not mandatory)" : "T-TRTMNT (vetted; required response)" },
            { label: "Payloads", value: scenario.payloads }
          ]
        },
        fhir: {
          title: toPayer
            ? "Hospital Order Fires Da Vinci Prior-Auth or Payer API Call"
            : toApp
              ? "Hospital EHR Launches Embedded SMART App or Bulk Export"
              : "Hospital Workflow Fires 3rd-Party App / SMART FHIR Request",
          protocol: toPayer ? "Da Vinci CRD / DTR / PAS (CMS-0057-F)" : "SMART App Launch v2 / Bulk $export",
          description: toPayer
            ? `During order entry or admission at ${s.label} (${scenario.trigger}), an EHR-integrated prior-auth or revenue-cycle app initiates a FHIR R4 call to ${r.label}'s CMS-0057-F gateway (Da Vinci CRD/DTR/PAS or Provider Access API).`
            : toApp
              ? `Inside ${s.label}'s EHR, a clinician launches an embedded SMART App Launch v2 point solution (or a scheduled Backend Services job runs Bulk \`$export\`), granting ${r.label} scoped FHIR R4 access to discrete US Core resources.`
              : `A clinical event at ${s.label} (${scenario.trigger}) triggers an embedded SMART app or 3rd-party care-coordination point solution to request targeted US Core FHIR R4 resources rather than a monolithic document.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Exchange Pattern", value: toPayer ? "Prior Auth / Provider Access API" : "App-to-EHR Pull / Bulk $export" },
            { label: "Standards Stack", value: toPayer ? "FHIR R4 + Da Vinci PAS / US Core" : "FHIR R4 + US Core (USCDI) + SMART v2" },
            { label: "Payloads", value: scenario.payloads }
          ]
        }
      },
      ambulatory: {
        direct: {
          title: "Ambulatory Clinic Order or Referral Triggers Direct Push",
          protocol: "Cloud Ambulatory EHR -> C-CDA R2.1",
          description: `Inside ${s.label}'s cloud EHR, a clinician signs a referral, home-health order, or clinical attachment (${scenario.trigger}), packaging a C-CDA summary and PDFs addressed to ${r.label}'s Direct inbox.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Payloads", value: scenario.payloads },
            { label: "Pattern", value: "Asynchronous Addressed Push" },
            { label: "Sender System", value: s.edgeSystem }
          ]
        },
        tefca: {
          title: "Outpatient Check-In / Chart Prep Initiates Subparticipant Query",
          protocol: "Clinic Check-In -> Vendor QHIN Query",
          description: `Before or during an outpatient visit at ${s.label} (${scenario.trigger}), the clinic—connected as a TEFCA Subparticipant through its cloud EHR vendor or regional HIE—triggers a demographic query to locate recent outside records.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Initiator Role", value: s.tefcaRole },
            { label: "Exchange Purpose", value: toPayer ? "T-PYMT / T-HCO optional (not mandatory)" : "T-TRTMNT (via EHR/HIE Subparticipant)" },
            { label: "Payloads", value: scenario.payloads }
          ]
        },
        fhir: {
          title: toPayer
            ? "Clinic Order Fires Prior-Auth Check Against Payer API"
            : "Cloud Clinic EHR Workflow Triggers Marketplace App FHIR Call",
          protocol: toPayer ? "SMART App -> Da Vinci CRD/DTR/PAS" : "Cloud EHR Marketplace / SMART v2",
          description: toPayer
            ? `When a clinician at ${s.label} orders imaging or specialty therapy (${scenario.trigger}), an integrated prior-auth SMART app calls ${r.label}'s CMS-0057-F FHIR APIs to check coverage rules and submit clinical answers.`
            : `During outpatient care at ${s.label} (${scenario.trigger}), a 3rd-party app enabled through the clinic's cloud EHR marketplace initiates a RESTful FHIR R4 call to pull discrete US Core meds, labs, and allergies.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Exchange Pattern", value: toPayer ? "Da Vinci Prior Auth / Coverage Check" : "Cloud EHR App-to-EHR Pull" },
            { label: "Standards Stack", value: toPayer ? "FHIR R4 + Da Vinci PAS / US Core" : "FHIR R4 + US Core (USCDI) + SMART v2" },
            { label: "Payloads", value: scenario.payloads }
          ]
        }
      },
      ltpac: {
        direct: {
          title: "Post-Acute Care Event Triggers Direct Transfer or Update Packet",
          protocol: "Post-Acute EHR / HISP Portal -> C-CDA",
          description: `At ${s.label} (${s.edgeSystem}), nursing or admissions staff initiate a Direct push (${scenario.trigger}), packaging a transfer summary, active MAR, therapy notes, or advance directives for ${r.label}'s inbox.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Payloads", value: scenario.payloads },
            { label: "Pattern", value: "Asynchronous Push (Fax Replacement)" },
            { label: "Sender System", value: s.edgeSystem }
          ]
        },
        tefca: {
          title: "SNF / Rehab Intake Initiates Subparticipant History Query",
          protocol: "Post-Acute Intake -> Post-Acute QHIN",
          description: `During resident intake or care-plan review at ${s.label} (${scenario.trigger}), the facility—onboarded as a TEFCA Subparticipant via a post-acute QHIN or state HIE—runs a vetted \`T-TRTMNT\` query to pull missing hospital labs and specialist notes.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Initiator Role", value: s.tefcaRole },
            { label: "Exchange Purpose", value: toPayer ? "T-PYMT / T-HCO optional (not mandatory)" : "T-TRTMNT (via Post-Acute QHIN / HIE)" },
            { label: "Payloads", value: scenario.payloads }
          ]
        },
        fhir: {
          title: "Post-Acute Transition App Fires FHIR R4 Request",
          protocol: "3rd-Party Post-Acute App -> FHIR R4",
          description: `Because LTPAC facilities have no federal \`§170.315(g)(10)\` FHIR mandate, ${s.label} typically relies on a 3rd-party care-coordination or prior-auth app (${scenario.trigger}) to pull discrete US Core / optional PACIO FHIR resources from ${r.label}.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "LTPAC Reality", value: "No federal g(10) mandate; app-mediated" },
            { label: "Standards Stack", value: "FHIR R4 + US Core + optional PACIO" },
            { label: "Payloads", value: scenario.payloads }
          ]
        }
      },
      payer: {
        direct: {
          title: "Health Plan Review or Care-Management Event Triggers Direct Push",
          protocol: "Payer Core Admin -> Clinical Notice / Attachment",
          description: `Inside ${s.label}'s utilization-management or care-management system (${scenario.trigger}), staff generate a benefit determination, care-gap alert, or chart request addressed to ${r.label}'s accredited Direct inbox.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Payloads", value: scenario.payloads },
            { label: "Pattern", value: "Targeted Direct Push (Alongside X12 EDI)" },
            { label: "Sender System", value: s.edgeSystem }
          ]
        },
        tefca: {
          title: "Health Plan Initiates Optional Payment or Operations Query",
          protocol: "Optional TEFCA XP: T-PYMT / T-HCO",
          description: `Triggered by ${scenario.trigger}, a TEFCA-participating ${s.label} prepares an optional \`T-PYMT\` (Payment) or \`T-HCO\` (Health Care Operations) query. Key governance rule: unlike vetted \`T-TRTMNT\`, responders are NOT contractually required to answer payer queries today, and payers cannot assert \`T-TRTMNT\`.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Initiator Role", value: s.tefcaRole },
            { label: "Mandatory Response?", value: "No — T-PYMT & T-HCO are optional XPs" },
            { label: "Payloads", value: scenario.payloads }
          ]
        },
        fhir: {
          title: toPayer
            ? "Member Opt-In Triggers CMS-0057-F Payer-to-Payer FHIR Exchange"
            : "Health Plan Workflow Fires CMS-0057-F Payer FHIR Exchange",
          protocol: toPayer ? "CMS-0057-F Payer-to-Payer Bulk FHIR" : "CMS-0057-F Provider Access / Da Vinci API",
          description: toPayer
            ? `When a member switches plans and opts in (${scenario.trigger}), the new ${s.label} initiates a CMS-0057-F Payer-to-Payer FHIR R4 request to retrieve up to 5 years of claims, clinical data, and active prior authorizations from the prior health plan.`
            : `Triggered by ${scenario.trigger}, ${s.label}'s CMS-0057-F / CMS-9115-F FHIR gateway prepares structured claims, coverage, or prior-authorization resources (CARIN Blue Button / Da Vinci PAS / Bulk \`$export\`) for ${r.label}.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Regulatory Driver", value: "CMS-9115-F & CMS-0057-F (Jan 2027; ERISA exempt)" },
            { label: "Standards Stack", value: "FHIR R4 + CARIN BB / Da Vinci PAS / Bulk" },
            { label: "Payloads", value: scenario.payloads }
          ]
        }
      },
      third_party_app: {
        direct: {
          title: "3rd-Party App Workflow Assembles Packet for Accredited HISP Push",
          protocol: "App Cloud Backend -> HISP API -> C-CDA",
          description: `When ${scenario.trigger} fires inside ${s.label}, the app packages a structured C-CDA summary or referral PDF and hands it to an accredited HISP API—a common bridge into ${r.label} when EHR FHIR write-back is unavailable.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Payloads", value: scenario.payloads },
            { label: "Pattern", value: "App-to-HISP Push (Bypasses Read-Only APIs)" },
            { label: "Sender System", value: s.edgeSystem }
          ]
        },
        tefca: {
          title: "3rd-Party App Initiates Delegated Provider or Consumer IAS Query",
          protocol: "TEFCA Subparticipant (Delegate / IAS)",
          description: `Triggered by ${scenario.trigger}, ${s.label} initiates a TEFCA query through its QHIN as a Subparticipant—either acting as a HIPAA Business Associate/delegate for a vetted provider (\`T-TRTMNT\`) or as a vetted consumer IAS Provider (\`T-IAS\`). Standalone vendors cannot assert \`T-TRTMNT\` on their own under Vetting SOP v2.0.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Initiator Role", value: s.tefcaRole },
            { label: "Vetting Rule", value: "Must be provider BA/delegate or vetted IAS" },
            { label: "Payloads", value: scenario.payloads }
          ]
        },
        fhir: {
          title: toPayer
            ? "3rd-Party App Fires Da Vinci Prior-Auth or Member Claims Call"
            : "3rd-Party App Fires SMART Launch or Backend Services FHIR Call",
          protocol: toPayer ? "Da Vinci PAS / CARIN Blue Button OAuth" : "SMART App Launch v2 / Backend Services",
          description: toPayer
            ? `Triggered by ${scenario.trigger}, ${s.label} prepares a RESTful FHIR R4 call against ${r.label}'s CMS-regulated gateway—either automating Da Vinci Prior Authorization (CRD/DTR/PAS) or pulling CARIN Blue Button EOBs with member consent.`
            : `This is FHIR's core production workflow: triggered by ${scenario.trigger}, ${s.label} initiates a SMART App Launch v2 or Backend Services call directly against ${r.label}'s FHIR R4 endpoint to pull discrete US Core resources.`,
          facts: [
            { label: "Originating Event", value: scenario.trigger },
            { label: "Exchange Pattern", value: toPayer ? "App -> Payer CMS FHIR API" : "App-to-EHR Pull / Bulk $export" },
            { label: "Trust Hurdle", value: "EHR marketplace approval (N×M) or UDAP" },
            { label: "Payloads", value: scenario.payloads }
          ]
        }
      }
    };

    return bySender[senderId] || null;
  }

  function buildFallbackScenario(senderId, receiverId) {
    const s = CARE_SETTINGS[senderId];
    const r = CARE_SETTINGS[receiverId];

    if (senderId === "patient" || receiverId === "patient") {
      const org = senderId === "patient" ? r : s;
      const isPatientSender = senderId === "patient";
      const isLtpac = org.id === "ltpac";
      const isPayer = org.id === "payer";
      const payloadList = isPayer
        ? "CARIN Blue Button EOBs, Adjudicated Claims, Coverage, Prior Auth Status"
        : isLtpac
          ? "C-CDA Summaries, USCDI Labs & Meds, PACIO Functional & Advance Directive Notes"
          : "C-CDA Summaries, USCDI Clinical Data (Meds, Labs, Allergies, Clinical Notes)";

      return {
        badge: isPatientSender ? "Patient-Initiated" : `${org.shortLabel} → Patient`,
        title: isPatientSender
          ? `Patient Accesses or Shares Records ↔ ${org.label}`
          : `${org.label} Records → Patient`,
        trigger: isPayer
          ? "CMS-9115-F / CMS-0057-F Member Portal OAuth Pull (CARIN Blue Button)"
          : isPatientSender
            ? "Patient-Initiated Pull (TEFCA T-IAS / FHIR g(10)) or Direct Forward"
            : "Portal VDT Direct Push / Patient-Authorized Pull Sync",
        payloads: payloadList,
        directNote: isPatientSender
          ? `From an accredited personal Direct address, the patient (or caregiver) can forward a C-CDA summary or Advance Directive to ${org.label}'s Direct inbox—though real-world adoption of personal consumer Direct addresses is near zero.`
          : org.patientAccessNote.direct,
        tefcaNote: isPatientSender
          ? `TEFCA T-IAS is a patient-initiated pull: ${org.patientAccessNote.tefca}`
          : `Note: TEFCA T-IAS is always patient-initiated (pull) rather than pushed. ${org.patientAccessNote.tefca}`,
        fhirNote: isPatientSender
          ? (isPayer
              ? `CMS-9115-F / CMS-0057-F Patient Access API is a member-authorized pull for CARIN Blue Button claims & CARIN Digital Insurance Cards (ERISA plans exempt): ${org.patientAccessNote.fhir}`
              : `ONC §170.315(g)(10) FHIR access is read-only pull (patient/*.rs). To share aggregated records back to ${org.label} at check-in ('Kill the Clipboard'), consumer apps generate encrypted SMART Health Links (QR codes) alongside a CARIN Digital Insurance Card. ${org.patientAccessNote.fhir}`)
          : (isPayer
              ? `Note: CMS-9115-F / CMS-0057-F Patient Access APIs are member-authorized (pull) for CARIN Blue Button EOBs & Coverage rather than payer-pushed. ${org.patientAccessNote.fhir}`
              : `Note: FHIR §170.315(g)(10) is always patient-authorized (pull) rather than provider-pushed. ${org.patientAccessNote.fhir}`)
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
    const base = PAIR_SCENARIOS[key] || buildFallbackScenario(senderId, receiverId);
    const step1 = buildStep1(senderId, receiverId, base);
    return step1 ? { ...base, step1 } : base;
  }

  return {
    CARE_SETTINGS,
    getScenario
  };
})();
