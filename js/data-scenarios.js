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
    }
  };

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
              ? `CMS Patient Access API is a member-authorized pull: ${org.patientAccessNote.fhir}`
              : `ONC §170.315(g)(10) FHIR access is a patient-initiated pull: ${org.patientAccessNote.fhir}`)
          : (isPayer
              ? `Note: CMS Patient Access APIs are member-authorized (pull) rather than payer-pushed. ${org.patientAccessNote.fhir}`
              : `Note: FHIR §170.315(g)(10) is always patient-authorized (pull) rather than provider-pushed. ${org.patientAccessNote.fhir}`)
      };
    }

    const involvesLtpac = senderId === "ltpac" || receiverId === "ltpac";
    const involvesPayer = senderId === "payer" || receiverId === "payer";
    const involvesApp = senderId === "third_party_app" || receiverId === "third_party_app";

    if (involvesPayer) {
      return {
        badge: "Payer Exchange",
        title: `${s.shortLabel} ↔ ${r.shortLabel}: Prior Auth, Claims & Clinical Documentation`,
        trigger: "Prior Authorization / HEDIS Quality Audit / Provider Access Sync",
        payloads: "Da Vinci Prior Auth (CRD/DTR/PAS) FHIR Bundles, CARIN EOBs, C-CDA Attachments",
        directNote: `${s.label} exchanges supporting C-CDA medical records or review notices with ${r.label} via Direct messaging to replace manual chart faxing alongside legacy X12 EDI.`,
        tefcaNote: `On TEFCA, Payment (T-PYMT) and Health Care Operations (T-HCO) are optional Exchange Purposes (responders are not mandated to answer them, and payers cannot assert vetted T-TRTMNT).`,
        fhirNote: `CMS-0057-F (Jan 2027) drives payer-provider FHIR adoption via Provider Access APIs, Payer-to-Payer exchange, and Da Vinci Prior Auth (CRD/DTR/PAS) for CMS-regulated plans (Medicare Advantage, Medicaid, CHIP, QHP; commercial ERISA plans exempt).`
      };
    }

    if (involvesApp) {
      return {
        badge: "App Integration",
        title: `${s.shortLabel} ↔ ${r.shortLabel}: Point-Solution & Marketplace Integration`,
        trigger: "SMART App Launch / Backend Services Sync / Automated Intake",
        payloads: involvesLtpac
          ? "US Core & PACIO FHIR R4 Resources, C-CDA via HISP API"
          : "US Core FHIR R4 Resources, Bulk $export NDJSON, C-CDA via HISP API",
        directNote: `${s.label} and ${r.label} exchange clinical summaries or referral packets via an accredited HISP API when structured EHR write-back APIs are unavailable.`,
        tefcaNote: `A 3rd-party app participates in TEFCA as a Subparticipant via a QHIN—either as a vetted consumer IAS Provider (T-IAS) or as a Business Associate/delegate acting for a vetted clinical provider (cannot independently assert T-TRTMNT).`,
        fhirNote: involvesLtpac
          ? `3rd-party apps are the dominant consumers of FHIR APIs today, though LTPAC has no federal §170.315(g)(10) mandate so live LTPAC FHIR endpoints remain uneven outside select cloud vendors.`
          : `App-to-EHR is FHIR's core production workflow: 3rd-party apps connect via EHR developer marketplaces using SMART App Launch v2 or Backend Services (subject to bilateral N×M registration until HL7 FAST UDAP scales; write-back remains rare).`
      };
    }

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
