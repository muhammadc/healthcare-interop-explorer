/* ==========================================================================
   Plain-English ("Basic" Mode) Content Layer
   - Zero health-IT acronyms, zero code snippets, zero technical jargon
   - Preserves the exact same 3 ways records move, 4 care participants,
     3 lenses, and real-world takeaways — explained for everyday readers.
   ========================================================================== */

window.INTEROP_BASIC = (function () {
  const UI = {
    brandTitle: "Healthcare Interop Explorer",
    brandSubtitle: "How hospitals, clinics, care homes, payers & patients exchange health data",
    tabs: {
      tefca: { title: "TEFCA Network", sub: "Search Across Sites" },
      fhir: { title: "FHIR APIs", sub: "Connect Apps to EHRs" },
      direct: { title: "Direct Messaging", sub: "Send Directly" },
      compare: { title: "Compare", sub: "How They Fit" }
    },
    actors: {
      health_system: "Hospital / Health System",
      ambulatory: "Clinic / Doctor's Office",
      ltpac: "Rehab / Nursing Home",
      payer: "Health Plan / Payer",
      third_party_app: "3rd-Party Health App",
      patient: "Patient"
    },
    lenses: {
      data: "How Data Moves",
      trust: "Trust & Privacy",
      directory: "Directories & Matching"
    },
    legend: {
      data: "Data",
      trust: "Trust",
      directory: "Directory"
    },
    stageHintDesktop: "Click any box in the diagram to inspect its role",
    stageHintMobile: "Swipe to pan • Tap any box to inspect its role",
    fhirRealityPrimary: "How FHIR Works Today: Outside health apps & tools connect to a clinic or health plan's EHR",
    fhirCaveatDefault: "Direct Hospital-to-Clinic FHIR: Still rare today — most FHIR traffic runs via 3rd-party apps or TEFCA",
    fhirCaveatLtpac: "Rehab & Nursing Homes: Rarely expose FHIR APIs yet — they mostly rely on Direct Messaging",
    faxJump: {
      tefca: "TEFCA Network",
      fhir: "FHIR APIs",
      direct: "Direct Messaging"
    },
    tourSteps: [
      {
        selector: "#modeSlider",
        prefer: "bottom",
        title: "Basic or Advanced View",
        body: "You are in Basic mode — plain English with no technical jargon. Slide to Advanced anytime if you want technical rules, standards, and code examples."
      },
      {
        selector: ".network-tabs",
        prefer: "bottom",
        title: "Three Ways Records Move",
        body: "Explore the National Network, Health Apps, and Secure Health Email — or open Compare to see how they work side by side."
      },
      {
        selector: ".toolbar",
        prefer: "bottom",
        title: "Pick Who Is Sharing & What to Inspect",
        body: "Switch between a Hospital, Doctor's Office, Rehab or Nursing Home, Health Insurance Plan, 3rd-Party Health App, or Patient — and inspect How Records Travel, Privacy & Safety, or Finding Where to Look."
      },
      {
        selector: "#stepPlaybackBar",
        prefer: "left",
        title: "Play the Walkthrough & Click Any Box",
        body: "Press Play or Next right here to step through each part of the explanation — and click any box in the diagram to learn what it does."
      }
    ]
  };

  const ACTORS = {
    health_system: {
      id: "health_system",
      label: "Hospital",
      shortLabel: "Hospital",
      subLabel: "Main Hospital Record System",
      edgeSystem: "Hospital Record System",
      edgeExamples: "Major hospital medical record systems used across emergency rooms and wards",
      patientPortalName: "Hospital Patient Website or App",
      subparticipantBadge: null,
      onboardingReality: "Large hospitals usually have dedicated technical staff and modern record systems, so they are often the first to join national sharing networks and offer patient phone app connections.",
      capabilities: {
        tefca: "Many large hospitals join the National Network so their doctors can look up past visits from other cities and share records when you ask.",
        fhir: "Almost all hospitals let patients connect approved phone apps and let outside care tools plug into their record system.",
        direct: "Used every day to send discharge summaries to clinics and nursing homes instead of faxing paper packets."
      },
      patientAccessNote: {
        tefca: "Hospitals connected to the National Network agree to send you your own medical records for free after your identity is checked, with a few legal privacy exceptions.",
        fhir: "Hospitals let you sign in through your normal patient website to link a health app on your phone so you can see lab results, visit notes, and medicines.",
        direct: "Most hospital patient websites can send a summary to a personal secure health email inbox, though very few patients use personal health email in practice."
      }
    },
    ambulatory: {
      id: "ambulatory",
      label: "Doctor's Office",
      shortLabel: "Doctor's Office",
      subLabel: "Outpatient Clinic System",
      edgeSystem: "Clinic Record Software",
      edgeExamples: "Cloud-based office software used by primary care doctors and local specialists",
      patientPortalName: "Doctor's Office Patient Website",
      subparticipantBadge: "Connects via Software Partner",
      onboardingReality: "Most local doctor's offices do not have big computer departments. They rely on their office software company to turn on record sharing and patient app connections for them.",
      capabilities: {
        tefca: "Doctor's offices join the National Network only when their software company or a regional health group connects them.",
        fhir: "Patients can usually link phone apps through the clinic's software provider, and clinics plug in helper tools, though offices rarely link directly to a hospital's app doorway.",
        direct: "The everyday workhorse for sending referrals to specialists, receiving lab results, and getting hospital discharge notes."
      },
      patientAccessNote: {
        tefca: "When your doctor's office is connected to the National Network through its software partner, it agrees to share your records when you request them.",
        fhir: "You can usually connect a health app on your phone using your regular clinic website login.",
        direct: "Your doctor's patient website may offer a button to send a visit summary to a personal secure health inbox, though most people prefer phone apps instead."
      }
    },
    ltpac: {
      id: "ltpac",
      label: "Rehab or Nursing Home",
      shortLabel: "Rehab / Nursing Home",
      subLabel: "Post-Hospital Care Software",
      edgeSystem: "Care Home Record Software",
      edgeExamples: "Specialized software used by skilled nursing facilities, rehab centers, and home health nurses",
      patientPortalName: "Resident & Family Website",
      subparticipantBadge: "Connects via Software Partner",
      onboardingReality: "Rehab centers, nursing homes, and home health agencies typically run lean teams and were left out of earlier federal software upgrade programs, so they rely most heavily on Secure Health Email.",
      capabilities: {
        tefca: "More rehab and nursing homes are joining the National Network through specialized partners, though fewer are connected compared to hospitals.",
        fhir: "Unlike hospitals, care homes are not required by federal rules to support health app connections, so modern app links are still rare here.",
        direct: "The most widely used digital way for nursing homes and home health teams to receive hospital transfer packets and medicine lists without paper faxes."
      },
      patientAccessNote: {
        tefca: "If a rehab center or nursing home has joined the National Network, you or an authorized family caregiver can request records through a verified health app.",
        fhir: "Because federal app-connection rules do not cover nursing homes and rehab centers, most do not offer direct phone-app syncing yet.",
        direct: "Often handled by an authorized family member or caregiver, where the care team sends a summary to a verified secure health inbox."
      }
    },
    payer: {
      id: "payer",
      label: "Health Insurance Plan",
      shortLabel: "Health Plan",
      subLabel: "Coverage, Claims & Prior Approval",
      edgeSystem: "Insurance Plan Claims & Member System",
      edgeExamples: "Health insurance claims systems, prior-approval portals, and member benefit doorways",
      patientPortalName: "Health Plan Member Website",
      subparticipantBadge: "Optional Sharing Reasons",
      onboardingReality: "Federal rules require Medicare, Medicaid, and marketplace health insurance plans to offer digital health-app connections for claims, coverage history, and faster prior approvals (while many employer-run plans follow separate federal rules).",
      capabilities: {
        tefca: "Payment and insurance operations are optional on the National Network today — hospitals do not have to answer insurance requests the way they answer active medical treatment requests.",
        fhir: "Government-regulated insurance plans must offer app doorways so members can view claims, doctors can request prior approvals faster, and new plans can transfer your history when you switch coverage.",
        direct: "Used to send and receive supporting doctor notes for prior approvals and quality checks instead of faxing paper packets."
      },
      patientAccessNote: {
        tefca: "If your health insurance plan joins the National Network, you may request records through a verified app — though today most people pull claims and benefit statements through their insurance plan's phone-app connection.",
        fhir: "Medicare, Medicaid, and marketplace health plans let you sign in with your member website login to pull your claims, coverage details, and prior-approval decisions into a phone health app.",
        direct: "Rarely used by insurance plans for members; member websites and phone-app connections are the main path."
      }
    },
    third_party_app: {
      id: "third_party_app",
      label: "3rd-Party Health App",
      shortLabel: "3rd-Party App",
      subLabel: "Care Tool, Visit Assistant or Phone App",
      edgeSystem: "Outside Digital Health Software",
      edgeExamples: "Care-coordination dashboards, visit-note assistants, prior-approval helpers, and consumer phone health apps",
      patientPortalName: "Health App Account",
      subparticipantBadge: "Connects as Approved Partner",
      onboardingReality: "Outside health apps are the main reason modern clinic web doorways exist today — connecting either through a hospital software app store for care teams, or through your regular clinic login for personal phone apps.",
      capabilities: {
        tefca: "An outside app cannot search the National Network on its own as if it were a doctor — it must either pass consumer app approval so patients can request their own charts, or act officially on behalf of a verified clinic.",
        fhir: "The main everyday user of clinic web doorways: outside care tools and patient phone apps connect directly to hospitals, doctors' offices, and insurance plans to pull neat, organized health details.",
        direct: "Care-coordination and referral apps often plug into an accredited health mail provider so they can deliver locked summaries straight to a clinic's inbox."
      },
      patientAccessNote: {
        tefca: "Approved consumer health apps let you verify your photo ID once and request your medical history across connected hospitals and clinics at no cost.",
        fhir: "Phone health apps connect directly to your hospital, doctor's office, or health insurance website after you sign in and tap Allow.",
        direct: "A few personal health record apps offer accredited secure health email inboxes, though phone-app connections are far more common."
      }
    },
    patient: {
      id: "patient",
      label: "Patient",
      shortLabel: "Patient",
      subLabel: "Health App or Patient Website",
      edgeSystem: "Personal Health App or Website",
      edgeExamples: "Everyday phone health apps, patient websites, and family caregiver tools",
      patientPortalName: "Your Health App or Website",
      subparticipantBadge: null,
      onboardingReality: "You can view and gather your own records in three ways: linking a phone health app to each clinic or health plan's website, verifying your identity once to pull across the National Network, or using a personal secure health inbox.",
      capabilities: {
        tefca: "Verify your identity once in an approved health app and ask for your records across connected hospitals and clinics at no cost.",
        fhir: "The most common way patients pull records today: sign in to your hospital, doctor's office, or insurance website from a phone health app and choose what to share.",
        direct: "Send a copy of your chart from a patient website to a personal secure health email address — possible, but rarely used by everyday patients."
      },
      patientAccessNote: {}
    }
  };

  const PAIR_SCENARIOS = {
    "health_system->ltpac": {
      title: "Leaving the Hospital → Moving to a Rehab or Nursing Home",
      directNote: "When a patient leaves the hospital for a rehab or nursing home, the hospital sends a locked digital discharge packet straight to the care home's admissions inbox so nurses have the medicine list before the patient arrives.",
      tefcaNote: "If the rehab team needs earlier specialist notes or missed test results, their system can search across the National Network to pull past hospital records.",
      fhirNote: "In real life, hospitals and nursing homes rarely link their record systems directly through app connections. Instead, an outside care-coordination app connected to the hospital pulls the latest medicines and notes for the rehab intake team."
    },
    "health_system->ambulatory": {
      title: "Leaving the Hospital → Follow-Up Visit with Your Regular Doctor",
      directNote: "The hospital sends a digital discharge summary through Secure Health Email to your regular doctor's inbox so their office can schedule a follow-up visit within a week.",
      tefcaNote: "Before your follow-up appointment, a connected doctor's office searches the National Network to pull your recent hospital stay, lab tests, and imaging summaries.",
      fhirNote: "In real life, a doctor's office rarely connects its own software directly to a hospital's app doorway. Instead, an outside follow-up or care-management app plugged into the hospital pulls your labs and medicines to help guide your visit."
    },
    "ambulatory->health_system": {
      title: "Referral from Your Doctor → Planned Hospital Visit or Surgery",
      directNote: "Your regular doctor sends a signed referral note and test results through Secure Health Email straight to the hospital's surgery intake team, with an automatic delivery receipt.",
      tefcaNote: "When you check in before surgery, the hospital searches the National Network to locate your clinic's recent visit notes and lab work.",
      fhirNote: "In real life, doctors' offices and hospitals rarely send referrals straight from one record system to another via app doorways. Where health apps are used, an outside referral or intake tool reads the clinic's allergies, tests, and referral orders."
    },
    "ambulatory->ltpac": {
      title: "Doctor's Care Plan → Home Health or Nursing Home Care",
      directNote: "Your doctor signs home health or nursing home orders and sends them through Secure Health Email to the care team's inbox — replacing paper fax with locked, trackable delivery.",
      tefcaNote: "A connected nursing home or home health team searches the National Network to view your long-term clinic history, vaccines, and ongoing conditions.",
      fhirNote: "In real life, doctors' offices and care homes rarely connect directly through health app doorways. When an app is involved, an outside home-health coordination tool reads the care plan and medicine list from the doctor's cloud software."
    },
    "ltpac->health_system": {
      title: "Sudden Health Emergency → Transfer from Nursing Home to Hospital",
      directNote: "As the ambulance is called, the nursing home nurse sends a transfer summary, active medicine list, and care wishes straight to the hospital emergency room inbox.",
      tefcaNote: "When you arrive at the emergency room, the hospital searches the National Network to look up recent nursing home notes, vital signs, and advance care wishes.",
      fhirNote: "Because most nursing homes do not have modern app doorways yet, emergency rooms rarely pull nursing home records this way. Where available, an outside transition app helps display key care details."
    },
    "ltpac->ambulatory": {
      title: "Finishing Rehab → Checkup with Your Regular Doctor",
      directNote: "When you finish rehab, the care center sends a discharge summary and updated medicine list via Secure Health Email so your regular doctor knows which prescriptions changed.",
      tefcaNote: "During your checkup after rehab, a connected doctor's office searches the National Network to pull therapy progress notes and discharge summaries.",
      fhirNote: "Direct app links from a rehab center to a doctor's office are still rare today. When used, an outside transition app bridges updated medicines and recovery milestones."
    },
    "health_system->payer": {
      title: "Hospital Prior Approval & Medical Notes → Health Insurance Plan",
      directNote: "The hospital sends supporting visit notes and medical-necessity summaries through Secure Health Email to the insurance plan's clinical review inbox instead of faxing thick paper packets.",
      tefcaNote: "On the National Network, insurance payment and plan operations are optional reasons — hospitals are not required to answer insurance queries the way they answer active treatment searches.",
      fhirNote: "New federal rules require Medicare, Medicaid, and marketplace health plans to offer digital app doorways so hospitals (often via a prior-approval helper app) can check coverage rules and submit approval requests faster."
    },
    "payer->health_system": {
      title: "Insurance Claims & Care-Gap History → Hospital",
      directNote: "A health insurance plan can send targeted care-management updates or approval decisions through Secure Health Email to the hospital's care-management inbox.",
      tefcaNote: "Insurance payment sharing on the National Network is still optional and very early, so insurance-to-hospital sharing mainly happens through dedicated health-plan doorways instead.",
      fhirNote: "Federal rules require government-regulated health plans to offer a provider doorway so in-network hospitals can pull claims history and past approval decisions to spot care gaps."
    },
    "payer->payer": {
      title: "Switching Insurance Plans → Moving Your Health & Claims History",
      directNote: "Insurance plans rarely send full multi-year member histories by secure health email; historically, switching insurance meant starting over and re-submitting prior approvals.",
      tefcaNote: "Plan-to-plan transfers are not a required National Network workflow today — federal rules built a dedicated digital doorway specifically for switching health plans.",
      fhirNote: "Under new federal rules, when you switch between covered Medicare, Medicaid, or marketplace plans and opt in, your new health plan can digitally pull up to five years of claims, clinical history, and active approvals from your old plan."
    },
    "third_party_app->health_system": {
      title: "3rd-Party Health App ↔ Hospital Record System",
      directNote: "When an outside care app needs to deliver a note or referral into a hospital that does not allow direct chart edits, it sends a locked summary through Secure Health Email to the hospital's inbox.",
      tefcaNote: "An outside app cannot search the National Network on its own as a medical provider — it must either be an approved patient app or connect officially on behalf of a verified clinic.",
      fhirNote: "This is the #1 everyday way Health Apps work today: outside tools (visit-note assistants, care trackers, prior-approval helpers) sign up in the hospital's software app store to pull clean medicines, labs, and visit notes — though writing changes back into the chart is still rare."
    },
    "third_party_app->ambulatory": {
      title: "3rd-Party Health App ↔ Doctor's Office Software",
      directNote: "Referral and care-coordination apps frequently use an accredited health mail provider to drop locked summaries straight into a doctor's office inbox.",
      tefcaNote: "When connecting on behalf of a doctor's office, the outside app acts as an approved technology partner bound to that clinic's sharing rules.",
      fhirNote: "Cloud doctor's office software vendors run app stores and public web doorways so vetted outside apps can read active medicines, allergies, and lab results for the clinic's care team."
    },
    "third_party_app->payer": {
      title: "3rd-Party Health App ↔ Health Insurance Plan",
      directNote: "Some chart-review and care-management tools still use Secure Health Email to send supporting records to health insurance plans when digital doorways are unavailable.",
      tefcaNote: "Consumer phone apps can join the National Network for patient requests, whereas automated prior-approval checks run directly against insurance plan doorways rather than the National Network.",
      fhirNote: "Prior-approval helper apps connect to insurance plan doorways to check coverage rules automatically, while consumer phone apps let you sign in and pull your claims and benefit statements."
    },
    "ambulatory->payer": {
      title: "Doctor's Office Prior Approval & Visit Notes → Health Insurance Plan",
      directNote: "Your doctor's office sends signed visit notes and test results through Secure Health Email to your health plan's review inbox to clear prior approvals or quality checks without faxing.",
      tefcaNote: "On the National Network, insurance payment and plan operations are optional — doctor's offices do not have to answer insurance queries the way they answer active medical treatment searches.",
      fhirNote: "Under new federal rules, your doctor's office software or a prior-approval helper app can check your health plan's coverage rules right when your doctor orders a scan or specialty medicine."
    },
    "payer->ambulatory": {
      title: "Insurance Care-Gap List & Approval Decisions → Doctor's Office",
      directNote: "Your health insurance plan sends approval notices or care-coordination alerts through Secure Health Email straight to your doctor's office inbox.",
      tefcaNote: "Insurance payment sharing on the National Network is still optional and very early, so plans mainly share rosters and decisions through dedicated doorways or portals.",
      fhirNote: "Federal rules require government-regulated health plans to offer a provider doorway so your regular doctor's office can see outside claims, missed screenings, and prior-approval status."
    },
    "ltpac->payer": {
      title: "Rehab or Nursing Home Progress Updates → Health Insurance Plan",
      directNote: "Rehab and nursing home nurses regularly send therapy progress notes and care updates through Secure Health Email to health plans to request continued-stay approval instead of weekly paper faxes.",
      tefcaNote: "Insurance payment requests are optional on the National Network today; care homes mainly use the National Network to look up past hospital records for active care.",
      fhirNote: "Because nursing homes are not covered by federal app-doorway rules, most submit approval updates through health-plan websites, secure health email, or an outside prior-approval helper app."
    },
    "payer->ltpac": {
      title: "Insurance Coverage & Stay Approval → Rehab or Nursing Home",
      directNote: "The health plan sends approved rehab days, coverage details, and case-manager contact info through Secure Health Email to the nursing home's admissions inbox.",
      tefcaNote: "The National Network does not require insurance plans to push approvals today — those notices mostly travel via secure health email or insurance portals.",
      fhirNote: "Government-regulated health plans must expose prior-approval status through digital doorways, though most nursing homes view those updates via a billing or intake partner app."
    },
    "health_system->third_party_app": {
      title: "Hospital Record System Connects to a 3rd-Party Health App",
      directNote: "When a hospital needs to send a summary to an outside care tracker without an app connection, it pushes a locked packet through Secure Health Email.",
      tefcaNote: "When a hospital authorizes an outside software partner to search the National Network on its behalf, that partner connects officially under the hospital's verified approval.",
      fhirNote: "Hospitals routinely plug outside clinical tools (visit-note assistants, care trackers, prior-approval helpers) into their main record system through their software vendor's app store."
    },
    "ambulatory->third_party_app": {
      title: "Doctor's Office Connects Software to a 3rd-Party Health App",
      directNote: "Doctor's offices often connect referral or care-coordination tools through an accredited health mail inbox when direct chart updates are not available.",
      tefcaNote: "Any outside tool searching the National Network for a doctor's office must connect as an approved partner bound to that clinic's sharing rules.",
      fhirNote: "Doctor's offices turn on outside helper apps through their office software vendor's app store so approved tools can safely read medicines, labs, and allergies."
    },
    "ltpac->third_party_app": {
      title: "Rehab or Nursing Home Shares Care Details with a 3rd-Party App",
      directNote: "Because most nursing home software does not offer standard app doorways, care-transition apps rely heavily on Secure Health Email to receive resident transfer summaries.",
      tefcaNote: "A post-hospital software partner can connect rehab and nursing homes to the National Network through a specialized regional hub.",
      fhirNote: "Nursing homes are not required by federal rules to support health app doorways, so outside apps usually rely on custom vendor partnerships or secure health email."
    },
    "third_party_app->ltpac": {
      title: "3rd-Party Care-Transition App ↔ Rehab or Nursing Home",
      directNote: "Hospital-to-rehab transition apps commonly send discharge summaries and medicine lists through an accredited health mail provider straight to the nursing home's admissions inbox.",
      tefcaNote: "Acting as an approved partner for a verified care home, an outside app can search the National Network for prior hospital records.",
      fhirNote: "Because most nursing homes do not have standard app doorways yet, outside care apps rarely connect directly via web doorways here — falling back to secure health email or specialized hubs."
    },
    "payer->third_party_app": {
      title: "Health Insurance Plan Opens Claims & Approval Doorways to Apps",
      directNote: "Health insurance plans rarely use secure health email to feed consumer or prior-approval software apps — digital web doorways are the main connection.",
      tefcaNote: "Consumer phone apps can separately join the National Network for medical records, while insurance claims and prior-approval tools connect directly to health-plan doorways.",
      fhirNote: "Federal rules require government-regulated health plans to let approved consumer phone apps pull your claims and benefit statements (with your login) and let prior-approval helper apps check coverage rules."
    },
    "health_system->health_system": {
      title: "Transferring Between Two Hospitals",
      directNote: "When a patient transfers from a community hospital to a specialty medical center, the sending hospital pushes a locked transfer summary straight to the receiving hospital's intake inbox.",
      tefcaNote: "When you arrive at the new hospital, its care team searches across the National Network to pull earlier hospital notes, lab work, and imaging summaries.",
      fhirNote: "Even between two large hospitals, direct hospital-to-hospital app connections are still rare today — most sharing runs through the National Network or Secure Health Email."
    },
    "ambulatory->ambulatory": {
      title: "Primary Care Doctor ↔ Specialist Office",
      directNote: "Primary care doctors and local specialists rely every day on Secure Health Email to send referrals and visit notes back and forth without fax machines.",
      tefcaNote: "When both offices are connected to the National Network through their software companies, either doctor can pull recent visit summaries before your appointment.",
      fhirNote: "Direct clinic-to-clinic app links are still rare today; where health apps are used, an outside referral or care-coordination tool sits in the middle."
    },
    "ltpac->ltpac": {
      title: "Leaving a Rehab Center → Starting Home Health Care",
      directNote: "As a patient finishes a rehab stay and goes home with visiting nurses, the rehab center sends the discharge summary, updated medicines, and therapy plan via Secure Health Email.",
      tefcaNote: "When both post-hospital teams are connected through regional partners, the home health nurses can pull prior summaries from the National Network.",
      fhirNote: "Because rehab centers and home health agencies are not covered by federal app-doorway rules, direct app links between them remain rare."
    },
    "third_party_app->third_party_app": {
      title: "One Health App Shares Updates with Another Care Platform",
      directNote: "When two health platforms want a standardized, locked medical summary handoff without building a custom bridge, they can send it through accredited health mail providers.",
      tefcaNote: "Two outside software vendors cannot search the National Network on their own — they must operate under an approved patient or verified clinic relationship.",
      fhirNote: "When two outside health apps share data directly, they typically set up a private web connection between their two companies."
    }
  };

  function buildBasicStep1(senderId, receiverId) {
    const s = ACTORS[senderId];
    const r = ACTORS[receiverId];
    if (!s || !r || senderId === "patient" || receiverId === "patient") return null;

    const toPayer = receiverId === "payer";
    const toApp = receiverId === "third_party_app";

    const bySender = {
      health_system: {
        tefca: {
          protocol: "Starting Point",
          title: toPayer
            ? "Hospital Checks What Can Be Shared on the National Network"
            : "A Hospital Visit Prompts a Search for Past Records",
          description: toPayer
            ? `A care or review team at the ${s.label} needs to coordinate with the ${r.label}. On the National Network, hospitals routinely search across other clinics for active patient treatment — while insurance payment and plan operations remain optional.`
            : `When you arrive at the ${s.label} emergency room or hospital ward, your care team may not know every clinic you visited before. They start a search across the National Network to pull earlier records from places like ${r.label}.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} care team` },
            { label: "Sharing Reason", value: toPayer ? "Insurance sharing is optional today" : "Active medical treatment (required response)" },
            { label: "Pattern", value: "Search and pull" }
          ]
        },
        fhir: {
          protocol: "Starting Point",
          title: toPayer
            ? "A Hospital Order Checks Insurance Approval Rules"
            : toApp
              ? "Hospital Staff Open an Approved Outside Health Tool"
              : "A Hospital Care Tool Needs Specific Chart Details",
          description: toPayer
            ? `When a doctor at the ${s.label} orders a procedure or hospital stay, an integrated approval helper tool connects to the ${r.label}'s digital doorway to check coverage rules and send clinical answers faster.`
            : toApp
              ? `Inside the ${s.label}'s main record system, a clinician launches an approved ${r.label} (like a visit-note assistant or care tracker) so it can read neat, up-to-date medicines and labs.`
              : `When a care team at the ${s.label} uses an outside health tool — like a care-coordination app or medicine checker — the app requests specific up-to-date facts from ${r.label} rather than a giant scanned packet.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} care team` },
            { label: "Typical Setup", value: toPayer ? "Approval helper app → health plan doorway" : "Outside health app → record system" },
            { label: "Why Use Apps", value: "Pulls exact items cleanly" }
          ]
        },
        direct: {
          protocol: "Starting Point",
          title: "A Hospital Handoff Triggers a Medical Summary Packet",
          description: `When a patient is discharged, referred, or needs documentation sent from the ${s.label} to ${r.label}, hospital staff create a digital summary packet (stay notes, active medicines, and lab attachments) addressed straight to ${r.label}'s inbox.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} discharge or care team` },
            { label: "Best Used When", value: "You know the exact receiving inbox" },
            { label: "Replaces", value: "Paper faxes and couriered folders" }
          ]
        }
      },
      ambulatory: {
        tefca: {
          protocol: "Starting Point",
          title: "A Doctor's Office Visit Prompts a Search for Outside Records",
          description: `Before or during your appointment at the ${s.label}, the office — connected through its software partner or regional health group — searches the National Network to pull recent hospital stays, specialist notes, or test results.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} (via software partner)` },
            { label: "Goal", value: "See outside visits before your checkup" },
            { label: "Pattern", value: "Search and pull" }
          ]
        },
        fhir: {
          protocol: "Starting Point",
          title: toPayer
            ? "A Doctor's Order Checks Insurance Prior-Approval Rules"
            : "A Clinic Helper App Needs Specific Patient Details",
          description: toPayer
            ? `When your doctor at the ${s.label} orders a scan or specialty medicine, an approval helper app connects to the ${r.label}'s digital doorway to check coverage requirements automatically.`
            : `During an outpatient visit at the ${s.label}, an outside care or referral tool turned on through the clinic's office software requests neat pieces like active prescriptions, allergies, or recent labs.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} via office software` },
            { label: "Typical Setup", value: toPayer ? "Clinic helper app → health plan doorway" : "Outside clinic tool → record doorway" },
            { label: "Benefit", value: "Clean, organized health details" }
          ]
        },
        direct: {
          protocol: "Starting Point",
          title: "A Doctor's Referral or Order Triggers a Locked Health Packet",
          description: `Your doctor at the ${s.label} signs a specialist referral, home-health order, or supporting visit note and packages it for ${r.label}'s verified health inbox — replacing paper faxing with trackable digital delivery.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} clinician or staff` },
            { label: "Best Used When", value: "Sending to a known clinic or plan" },
            { label: "Pattern", value: "Direct push (like certified mail)" }
          ]
        }
      },
      ltpac: {
        tefca: {
          protocol: "Starting Point",
          title: "A Care Home Intake Prompts a Search for Past Hospital Records",
          description: `When a new resident arrives at the ${s.label}, the admissions nurse — connected through a post-hospital software partner — searches the National Network to pull missing hospital labs, imaging, and specialist history.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} admissions or nursing team` },
            { label: "How They Join", value: "Usually through a software partner" },
            { label: "Goal", value: "Fill in missing hospital history" }
          ]
        },
        fhir: {
          protocol: "Starting Point",
          title: "A Post-Hospital Transition App Requests Clean Care Details",
          description: `Because most nursing homes and rehab centers do not have built-in app doorways yet, the ${s.label} typically relies on an outside care-transition or prior-approval app to pull neat medicine lists and coverage details from ${r.label}.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} via transition app` },
            { label: "Real-World Note", value: "Care homes are not covered by federal app rules" },
            { label: "Goal", value: "Avoid re-typing scanned medication lists" }
          ]
        },
        direct: {
          protocol: "Starting Point",
          title: "A Resident Transfer or Progress Update Triggers a Locked Packet",
          description: `Nurses at the ${s.label} assemble a transfer summary, active medicine list, therapy progress notes, or care wishes to send straight to ${r.label}'s verified inbox — the main digital replacement for nursing-station faxes.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} nursing or admissions staff` },
            { label: "Everyday Use", value: "Transfers, discharges & insurance reviews" },
            { label: "Pattern", value: "Direct push (like certified mail)" }
          ]
        }
      },
      payer: {
        tefca: {
          protocol: "Starting Point",
          title: "A Health Insurance Plan Starts an Optional Network Search",
          description: `A care-management or review team at the ${s.label} starts a search for quality or payment review. Importantly, insurance payment and plan operations are optional on the National Network today — hospitals do not have to answer insurance requests the way they answer active treatment searches.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} review or care team` },
            { label: "Important Rule", value: "Optional reason — hospitals do not have to answer" },
            { label: "Today's Reality", value: "Still very early for insurance plans" }
          ]
        },
        fhir: {
          protocol: "Starting Point",
          title: toPayer
            ? "Switching Health Plans Starts a Digital History Transfer"
            : "A Health Insurance Workflow Connects Through a Plan Doorway",
          description: toPayer
            ? `When you switch between covered Medicare, Medicaid, or marketplace insurance plans and give permission, your new ${s.label} asks your previous plan's digital doorway for up to five years of claims, clinical records, and active prior approvals.`
            : `Triggered by a coverage review, care-gap check, or member request, the ${s.label}'s government-regulated digital doorway prepares organized claims, coverage details, or prior-approval decisions for ${r.label}.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} system` },
            { label: "Federal Rules", value: "Covers Medicare, Medicaid & marketplace plans" },
            { label: "Note", value: "Many employer-run plans are not covered" }
          ]
        },
        direct: {
          protocol: "Starting Point",
          title: "A Health Plan Review Triggers a Locked Notice or Record Request",
          description: `Case managers or review staff at the ${s.label} assemble an approval decision, coverage update, or medical-record request to send straight to ${r.label}'s verified health inbox instead of mailing or faxing paper forms.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} care or review team` },
            { label: "Best Used When", value: "Sending notes or decisions to a known inbox" },
            { label: "Pattern", value: "Direct push (like certified mail)" }
          ]
        }
      },
      third_party_app: {
        tefca: {
          protocol: "Starting Point",
          title: "An Outside Health App Starts a Partner or Patient Request",
          description: `The ${s.label} cannot search the National Network on its own as if it were a doctor. To start a search, it must either pass strict consumer-app approval for a patient request or connect officially on behalf of a verified clinic.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} (with verified approval)` },
            { label: "Strict Rule", value: "Must act for a verified clinic or approved patient" },
            { label: "Safeguard", value: "Blocks unauthorized outside companies" }
          ]
        },
        fhir: {
          protocol: "Starting Point",
          title: toPayer
            ? "A 3rd-Party App Checks Health Plan Coverage or Claims"
            : "A 3rd-Party Health App Requests Neat Chart Pieces Directly",
          description: toPayer
            ? `Triggered inside the ${s.label} — such as a prior-approval helper or consumer phone wallet — the app connects directly to the ${r.label}'s digital doorway to check coverage rules or pull claims and benefit statements.`
            : `This is the #1 everyday way Health Apps work: the ${s.label} (such as a visit-note assistant, care tracker, or referral tool) connects directly to ${r.label}'s web doorway to request clean medicines, labs, and allergies.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} directly` },
            { label: "Most Common Pattern", value: toPayer ? "App → health plan doorway" : "Outside app → clinic record doorway" },
            { label: "Real-World Limit", value: "Usually read-only; must register per vendor" }
          ]
        },
        direct: {
          protocol: "Starting Point",
          title: "An Outside Health App Packages a Summary for Health Mail",
          description: `When the ${s.label} needs to deliver a referral, visit summary, or intake packet into ${r.label} — especially when direct chart editing is not allowed — it packages the file and hands it to an accredited health mail provider.`,
          facts: [
            { label: "Who Starts It", value: `${s.shortLabel} workflow` },
            { label: "Why Use Health Mail", value: "Works even when clinics block direct app edits" },
            { label: "Pattern", value: "Locked push to a verified clinic inbox" }
          ]
        }
      }
    };

    return bySender[senderId] || null;
  }

  function getScenario(senderId, receiverId) {
    const key = `${senderId}->${receiverId}`;
    const s = ACTORS[senderId];
    const r = ACTORS[receiverId];

    let base = PAIR_SCENARIOS[key];
    if (!base) {
      if (senderId === "patient" || receiverId === "patient") {
        const org = senderId === "patient" ? r : s;
        const isPatientSender = senderId === "patient";
        base = {
          title: isPatientSender
            ? `Patient Gets or Shares Records ↔ ${org.label}`
            : `${org.label} Records → Patient`,
          directNote: isPatientSender
            ? `From a personal secure health inbox, a patient or family caregiver can forward a medical summary to the ${org.label.toLowerCase()}'s inbox — though very few everyday patients have personal health email accounts.`
            : org.patientAccessNote.direct,
          tefcaNote: isPatientSender
            ? `On the National Network, you always start the request yourself: ${org.patientAccessNote.tefca}`
            : `Good to know: on the National Network, patients pull their own records rather than having organizations push them unrequested. ${org.patientAccessNote.tefca}`,
          fhirNote: isPatientSender
            ? (org.id === "payer"
                ? `With Health Apps, you connect to your health plan to pull claims, coverage, and a digital insurance card: ${org.patientAccessNote.fhir}`
                : `With Health Apps, you pull records into your phone first — and to share them back at a new clinic without a paper clipboard, apps can generate a check-in QR code (SMART Health Link) and digital insurance card. ${org.patientAccessNote.fhir}`)
            : `Good to know: Health Apps always wait for your permission before pulling records. ${org.patientAccessNote.fhir}`
        };
      } else {
        const involvesCareHome = senderId === "ltpac" || receiverId === "ltpac";
        base = {
          title: `${s.shortLabel} ↔ ${r.shortLabel}: Sharing Care History`,
          directNote: `The ${s.label.toLowerCase()} sends a locked care summary straight to the ${r.label.toLowerCase()}'s verified health inbox with a delivery confirmation.`,
          tefcaNote: `A connected ${r.label.toLowerCase()} searches across the National Network to locate and pull your past records from a participating ${s.label.toLowerCase()} without setting up a special one-off contract.`,
          fhirNote: involvesCareHome
            ? `In real life, direct app connections involving rehab and nursing homes are still rare. Most health app sharing connects an outside app to a hospital or doctor's office.`
            : `In real life, a ${s.label.toLowerCase()} and ${r.label.toLowerCase()} rarely link their record systems directly through app doorways. Most health app sharing happens when an outside care tool plugs into one record system.`
        };
      }
    }

    const step1 = buildBasicStep1(senderId, receiverId);
    return step1 ? { ...base, step1 } : base;
  }

  /* ========================================================================
     NETWORKS: Plain-English Nodes, Lanes, Edge Labels, Stamps & All 87 Steps
     ======================================================================== */
  const NETWORKS = {
    tefca: {
      chip: "TEFCA Network • Query & Pull",
      peerMeshChips: ["Other Hubs", "+More Hubs"],
      baseEdgeLabels: {
        "init_qhin->resp_qhin": "Connected National Hubs"
      },
      lanes: [
        "National Rules, Address Book & Patient Matching",
        "National Record Hubs (Connecting Care Networks Together)",
        "Hospitals, Clinics, Care Homes & Patients"
      ],
      patientAccess: {
        shortBadge: "Patient Access: Request Your Own Records",
        model: "Ask Once Across Connected Clinics",
        identity: "Photo ID & Selfie Check",
        credential: "Extra Security Code",
        nodeOverrides: {
          sender_org: {
            title: "Patient (Health App)",
            subtitle: "Verified patient app",
            desc: "You open an approved personal health app that participates in the National Network, confirm who you are, and ask it to gather your medical history from connected clinics and hospitals.",
            meta: {
              "What It Does": "Lets you ask for your own records in one place",
              "Cost to You": "Free to request your records from connected clinics",
              "Real-World Today": "Live in early apps, still growing as more clinics connect"
            }
          },
          rce_gov: {
            title: "ID Check & Rules",
            subtitle: "Confirms your identity",
            desc: "An approved identity-checking service verifies your photo ID and face match so no stranger can pretend to be you and pull your private medical history.",
            meta: {
              "Why It Matters": "Stops identity thieves from requesting your chart",
              "Privacy Rules": "Sets strict rules on how apps handle your health data"
            }
          },
          init_qhin: {
            title: "Your App's Record Hub",
            subtitle: "Sends request across hubs",
            desc: "The hub connected to your health app forwards your verified request across other connected regional hubs to find where you have received care.",
            meta: {
              "Role": "Carries your verified request to other hubs",
              "Protection": "Sends everything through locked, private tunnels"
            }
          }
        }
      },
      nodes: {
        rce_gov: {
          title: "TEFCA Governance",
          subtitle: "Shared trust & safety",
          layer: "Rules & Trust",
          desc: "An independent national coordinator sets one common set of privacy, security, and participation rules so every hospital and clinic does not have to negotiate thousands of separate legal agreements.",
          meta: {
            "Role": "Sets shared rules and oversees network hubs",
            "Participation": "Voluntary for hospitals and clinics to join",
            "Security": "Requires annual independent security audits"
          }
        },
        rce_dir: {
          title: "TEFCA Network Directory",
          subtitle: "Lists connected sites",
          layer: "Finding",
          desc: "A shared master phonebook listing every approved hub, hospital, clinic, and care home on the network — covering 11 approved hubs, over 24,500 participating organizations, and more than 107,000 care connections nationwide (with over 2 billion records shared since late 2023).",
          meta: {
            "Scale Today": "11 hubs, 24,500+ organizations & 107,000+ care connections",
            "What It Holds": "Verified addresses of participating organizations (not individual doctor rosters)",
            "What It Does Not Hold": "Never stores your medical records"
          }
        },
        mpi_rls: {
          title: "Patient Matching",
          subtitle: "Matches name & birth date",
          layer: "Patient Matching",
          desc: "Because there is no single national patient ID number, each hospital checks your name, birth date, address, and phone number to be sure it pulls the right person's chart.",
          meta: {
            "How It Works": "Compares basic details like name and birth date",
            "Safety Priority": "Better to return no match than mix up two patients"
          }
        },
        init_qhin: {
          title: "Requester's Record Hub",
          subtitle: "Regional connector hub",
          layer: "National Hub",
          desc: "Think of a hub like a major airport connecting local clinics to the rest of the country. Your care team's hub receives their request and fans it out to partner hubs nationwide.",
          meta: {
            "Role": "Connects local clinics to the national network",
            "Number of Hubs": "About a dozen approved hubs nationwide"
          }
        },
        resp_qhin: {
          title: "Responder's Record Hub",
          subtitle: "Partner connector hub",
          layer: "National Hub",
          desc: "The partner hub on the other side receives the search, verifies it came from an approved member for a valid reason, and asks its connected hospitals or clinics for matching charts.",
          meta: {
            "Role": "Routes incoming searches to its member clinics",
            "Trust Check": "Verifies who is asking before forwarding"
          }
        },
        sender_org: {
          title: "Requesting Care Team",
          subtitle: "Asking for past records",
          layer: "Care Organization",
          desc: "The hospital, doctor's office, or care home currently caring for you asks the network to find your past medical history so they do not have to guess or repeat tests.",
          meta: {
            "Why They Ask": "To see past diagnoses, labs, allergies, and medicines"
          }
        },
        receiver_org: {
          title: "Responding Care Team",
          subtitle: "Holds earlier records",
          layer: "Care Organization",
          desc: "Another hospital, doctor's office, or care home where you were treated earlier checks its local record system and sends back a copy of your relevant medical summaries.",
          meta: {
            "What They Share": "Visit summaries, discharge notes, lab results, and medicine lists"
          }
        }
      },
      lenses: {
        data: [
          {
            shortLabel: "Care Event",
            protocol: "Starting Point",
            title: "A Care Visit Prompts a Search for Past Records",
            description: "When you arrive at the {{sender.label}} for care, your care team may not know every hospital or clinic you visited before. Instead of asking you to remember every medicine or test, they start a search across the National Network.",
            facts: [
              { label: "Goal", value: "Find records even when past clinics are unknown" },
              { label: "Who Starts It", value: "{{sender.shortLabel}} care team" },
              { label: "Pattern", value: "Search and pull" }
            ]
          },
          {
            shortLabel: "Ask Hub",
            protocol: "Sending the Search",
            title: "Your Care Team Sends the Request to Its Hub",
            description: "{{sender.label}} passes the search — along with proof that it is for active medical treatment — to its regional connector hub. The hub checks the TEFCA Network Directory to see which partner hubs to ask.",
            facts: [
              { label: "Reason Given", value: "Active patient care" },
              { label: "Next Hop", value: "Regional connector hub" },
              { label: "Lookup", value: "Checks TEFCA Network Directory" }
            ],
            edgeLabels: ["Search + Treatment Reason", "Check Partner Hubs"]
          },
          {
            shortLabel: "Find Patient",
            protocol: "Searching Across Hubs",
            title: "Hubs Ask Each Other: Do You Have This Patient?",
            description: "Your care team's hub sends a locked question across the country to partner hubs: have any of your hospitals or clinics treated this person? Each hub checks its own connected sites.",
            facts: [
              { label: "How Wide", value: "Across all connected hubs" },
              { label: "Protection", value: "Locked tunnel on both ends" },
              { label: "Question Asked", value: "Do you recognize this patient?" }
            ],
            edgeLabels: ["Search for Matching Patient"],
            nodeStamps: { init_qhin: "SEARCHING", resp_qhin: "LOCKED" }
          },
          {
            shortLabel: "Match Person",
            protocol: "Identity Match",
            title: "Local Systems Confirm It Is the Right Person",
            description: "At the responding hub, a patient-matching tool checks name, birth date, and address against {{receiver.label}}'s files. If details do not match closely enough, it refuses to guess so two people's charts never get mixed up.",
            facts: [
              { label: "Checked Details", value: "Name, birth date, address" },
              { label: "If Unsure", value: "Returns no match to stay safe" },
              { label: "Result", value: "Confirms matching chart exists" }
            ],
            edgeLabels: ["Compare Patient Details", "Match Confirmed"],
            nodeStamps: { mpi_rls: "MATCHED" }
          },
          {
            shortLabel: "Pull Records",
            protocol: "Retrieving Files",
            title: "Request and Pull the Matching Medical Summaries",
            description: "Once a match is confirmed, the requesting hub asks for the list of available medical summaries and pulls the ones needed — such as discharge notes, lab results, and medicine lists — from {{receiver.label}}.",
            facts: [
              { label: "Two-Step Pull", value: "First list files, then fetch them" },
              { label: "Typical Content", value: "Visit notes, labs, medicines" },
              { label: "Source", value: "{{receiver.shortLabel}}" }
            ],
            edgeLabels: ["Request Medical Summaries", "Pull Files from Chart"]
          },
          {
            shortLabel: "Review Chart",
            protocol: "Ready for Care",
            title: "Records Arrive for Your Care Team to Review",
            description: "The summaries travel back through the hubs into {{sender.label}}'s screen. A doctor or nurse still reviews the outside information before adding any changes to your main chart, since receiving a file is not the same as automatically merging it.",
            facts: [
              { label: "Final Step", value: "Clinician reviews & reconciles" },
              { label: "Benefit", value: "Fewer repeat tests and safer meds" },
              { label: "Reality Check", value: "Read-only copy; human review required" }
            ],
            edgeLabels: ["Send Summaries", "Return to Requester Hub", "Show to Care Team"]
          }
        ],
        trust: [
          {
            shortLabel: "Shared Rules",
            protocol: "Legal Agreement",
            title: "One Shared TEFCA Governance Replaces Thousands of Contracts",
            description: "Joining the National Network is voluntary, not a blanket requirement for every clinic. Organizations that join sign onto one shared legal agreement with federal oversight, agreeing to protect privacy and follow strict security standards.",
            facts: [
              { label: "Joining", value: "Voluntary participation" },
              { label: "Big Win", value: "One shared contract instead of many" },
              { label: "Security Bar", value: "Independent security certification required" }
            ],
            edgeLabels: ["Signed Shared Rules", "Signed Shared Rules"]
          },
          {
            shortLabel: "Locked Tunnels",
            protocol: "Connection Safety",
            title: "Both Hubs Prove Who They Are Before Talking",
            description: "Before a single word of patient data moves, both hubs show digital identity badges issued by the TEFCA Oversight Body and open a two-way locked tunnel. Outside impostors cannot listen in or pretend to be a hub.",
            facts: [
              { label: "Verification", value: "Both sides check digital badges" },
              { label: "In Transit", value: "Scrambled end to end" },
              { label: "Issued By", value: "National trust authority" }
            ],
            edgeLabels: ["Official Digital Badge", "Two-Way Locked Tunnel"]
          },
          {
            shortLabel: "Stated Reason",
            protocol: "Purpose Check",
            title: "Every Request Must Declare Why It Needs the Chart",
            description: "Every search carries a tamper-proof digital slip saying who is asking and why — for example, active medical treatment. Members agree to answer valid treatment requests promptly, while other uses may be optional.",
            facts: [
              { label: "Required Tag", value: "Valid reason (such as treatment)" },
              { label: "Tamper Proof", value: "Digitally signed by the sender" },
              { label: "Response Rule", value: "Treatment & patient requests prioritized" }
            ],
            edgeLabels: ["Who Is Asking & Why", "Signed Request Slip"]
          },
          {
            shortLabel: "Privacy Gate",
            protocol: "Local Safeguards",
            title: "The Sending Clinic Checks Privacy Rules Before Sharing",
            description: "Before releasing anything, {{receiver.label}} checks that the requester is still in good standing and applies privacy protections — such as withholding specially protected mental health or substance-use records when extra permission is legally required.",
            facts: [
              { label: "Directory Check", value: "Confirms requester is active" },
              { label: "Sensitive Info", value: "Extra privacy laws still apply" },
              { label: "Patient Choice", value: "Respects legal consent rules" }
            ],
            edgeLabels: ["Confirm Active Member", "Apply Privacy & Consent Rules"]
          },
          {
            shortLabel: "Audit Log",
            protocol: "Accountability",
            title: "Every Lookup Leaves a Permanent Paper Trail",
            description: "Both hubs keep detailed logs of who asked for records, when they asked, and whether records were shared. The TEFCA Oversight Body monitors compliance and can suspend any hub that breaks the rules.",
            facts: [
              { label: "Tracked", value: "Who asked, when, and what happened" },
              { label: "Oversight", value: "National compliance monitoring" },
              { label: "Enforcement", value: "Rule-breakers can be removed" }
            ],
            edgeLabels: ["Activity & Compliance Log", "Audit Oversight"]
          }
        ],
        directory: [
          {
            shortLabel: "Approve Hubs",
            protocol: "Step 1 of Finding",
            title: "Approved National Hubs Are Listed First",
            description: "Once a regional hub passes its security audits and signs the national rulebook, the TEFCA Oversight Body adds it to the master TEFCA Network Directory. There are 11 approved national hubs live today, and over 2 billion medical records have been shared across the network since late 2023.",
            facts: [
              { label: "Approved Hubs", value: "11 national hubs live today" },
              { label: "Records Shared", value: "Over 2 billion since late 2023" },
              { label: "What It Lists", value: "Organizations (not individual doctor rosters)" }
            ],
            edgeLabels: ["Add Approved Hubs"]
          },
          {
            shortLabel: "List Clinics",
            protocol: "Step 2 of Finding",
            title: "Each Hub Lists Its Connected Hospitals and Clinics",
            description: "Hospitals, doctors' offices, care homes, and federal health agencies register under their chosen hub. Today, over 24,500 organizations (including 5 federal agencies such as veterans and military health systems) represent more than 107,000 connected care sites nationwide.",
            facts: [
              { label: "Live Reach", value: "24,500+ organizations · 107,000+ connections" },
              { label: "Smaller Clinics", value: "Usually join through their software partner" },
              { label: "Public Tracking", value: "Updated on the federal monthly scorecard" }
            ],
            edgeLabels: ["Register Member", "Publish to Address Book", "Register Member", "Publish to Address Book"]
          },
          {
            shortLabel: "Sync Copies",
            protocol: "Step 3 of Finding",
            title: "Every Hub Keeps a Fresh Copy of the Address Book",
            description: "The TEFCA Network Directory shares updated copies with every hub so they do not have to wait on one central server every time a doctor runs a search.",
            facts: [
              { label: "Speed", value: "Fast local routing at each hub" },
              { label: "Reliability", value: "No single traffic bottleneck" }
            ],
            edgeLabels: ["Send Updated Directory", "Send Updated Directory"]
          },
          {
            shortLabel: "Find Route",
            protocol: "Step 4 of Finding",
            title: "Turn Organization Names Into Exact Connection Addresses",
            description: "When {{sender.label}} runs a search, its hub checks its local copy of the address book to find the exact digital doorstep of every partner hub it needs to contact.",
            facts: [
              { label: "Analogy", value: "Like looking up a street address before driving" },
              { label: "Outcome", value: "Knows which hubs to contact" }
            ],
            edgeLabels: ["Look Up Hub Addresses", "Connect to Partner Hub"]
          },
          {
            shortLabel: "Find Chart",
            protocol: "Step 5 of Finding",
            title: "Patient Files Stay Local — Only the Match Is Looked Up",
            description: "There is no giant national warehouse holding everyone's medical charts. Your records stay at the hospitals and clinics you visited; local matchers simply locate your folder when a valid search arrives.",
            facts: [
              { label: "Key Fact", value: "No single central medical database" },
              { label: "Where Data Lives", value: "At the clinics you actually visited" }
            ],
            edgeLabels: ["Search for Matching Patient", "Locate Local Chart"]
          }
        ]
      },
      patientLenses: {
        data: [
          {
            shortLabel: "Prove ID",
            protocol: "Identity Check",
            title: "You Prove Who You Are Once in a Health App",
            description: "To protect your privacy across every hospital in the country, you scan a government photo ID and take a quick selfie through an approved identity-checking service before requesting your records.",
            facts: [
              { label: "What You Need", value: "Photo ID and quick face check" },
              { label: "Why", value: "Prevents anyone else from pulling your chart" },
              { label: "Goal", value: "Verify once, search many places" }
            ],
            edgeLabels: ["Verify Photo ID & Selfie", "Identity Confirmed"]
          },
          {
            shortLabel: "Ask Network",
            protocol: "Patient Request",
            title: "Your App Sends Your Request Across Connected Hubs",
            description: "Your health app passes your verified request to its connector hub, which looks up participating hubs in the TEFCA Network Directory to search for your care history.",
            facts: [
              { label: "Who Starts It", value: "Always started by you" },
              { label: "Fee", value: "Free for patients to request records" },
              { label: "Reach", value: "All connected participating hubs" }
            ],
            edgeLabels: ["Send Patient Request", "Find Participating Hubs"]
          },
          {
            shortLabel: "Verify App",
            protocol: "Safety Check",
            title: "Responding Hubs Check That Your App and ID Proof Are Genuine",
            description: "Before touching any medical file, the partner hub checks two things: is your health app listed as an approved patient app, and is the identity proof genuinely signed by an approved verifier?",
            facts: [
              { label: "Check 1", value: "App is officially approved" },
              { label: "Check 2", value: "Identity proof is genuine" },
              { label: "Result", value: "Safe to search for your chart" }
            ],
            edgeLabels: ["Forward Verified Request", "Check Approved App List", "Verify ID Proof"]
          },
          {
            shortLabel: "Match & Pull",
            protocol: "Finding Your Chart",
            title: "Your Past Clinic Matches Your Details and Gathers Your Records",
            description: "The partner hub matches your verified name and birth date against {{careOrg.label}}'s records and pulls your medical summaries, labs, and medicine lists. Verify-once ID is still rolling out — some health systems still ask you to sign into their local portal today.",
            facts: [
              { label: "Source", value: "{{careOrg.label}}" },
              { label: "Matching", value: "Uses your verified personal details" },
              { label: "Rollout Reality", value: "Some clinics still ask for a portal login today" }
            ],
            edgeLabels: ["Match Your Details", "Pull Your Medical Records"]
          },
          {
            shortLabel: "View in App",
            protocol: "Delivered to You",
            title: "Your Medical History Appears in Your Phone App",
            description: "Your records travel back through the locked hubs and show up organized inside your health app — letting you see visits, medicines, and test results in one place.",
            facts: [
              { label: "What You See", value: "Visits, medicines, allergies, labs" },
              { label: "Control", value: "You decide who else sees it" }
            ],
            edgeLabels: ["Return Records", "Deliver to Your Hub", "Show in Your Health App"]
          }
        ],
        trust: [
          {
            shortLabel: "Photo ID",
            protocol: "Identity Proofing",
            title: "Strong Photo ID Verification Protects Your Privacy",
            description: "Because a patient request can search across many hospitals at once, the network requires a strong photo ID check — similar to opening a bank account online — handled by an accredited identity checker.",
            facts: [
              { label: "Why So Strict", value: "One request can reach many clinics" },
              { label: "What It Blocks", value: "Fake accounts and impersonators" }
            ],
            edgeLabels: ["Verify Photo ID", "Issue Verified Proof"]
          },
          {
            shortLabel: "App Privacy",
            protocol: "Consumer Protections",
            title: "Two-Step Sign-In & Clear App Privacy Promises",
            description: "Approved patient apps must protect your sign-in with an extra security code and spell out in plain language how they use your data — including getting your clear permission before sharing or selling anything.",
            facts: [
              { label: "Login Safety", value: "Password plus extra security code" },
              { label: "Privacy Promise", value: "Plain-English disclosure required" }
            ],
            edgeLabels: ["Secure Login & Permission", "Enforce App Privacy Rules"]
          },
          {
            shortLabel: "Locked Travel",
            protocol: "In-Transit Safety",
            title: "Your Records Move Only Through Verified Locked Tunnels",
            description: "As your request and medical files move between hubs, everything travels through two-way locked tunnels while the responding clinic verifies the identity proof.",
            facts: [
              { label: "Protection", value: "Locked end to end between hubs" },
              { label: "Verification", value: "ID proof double-checked at source" }
            ],
            edgeLabels: ["Locked Tunnel + Verified Request", "Double-Check ID Proof"]
          },
          {
            shortLabel: "Duty to Share",
            protocol: "Patient Rights",
            title: "Connected Clinics Agree to Share Your Records Without Fees",
            description: "Hospitals and clinics that join the National Network agree to fulfill valid patient requests for free (subject to special legal privacy exceptions) and log every release for accountability.",
            facts: [
              { label: "Fee", value: "No charge to the patient" },
              { label: "Audit Trail", value: "Every release is logged" }
            ],
            edgeLabels: ["Confirm Approved App", "Release Records & Log"]
          }
        ],
        directory: [
          {
            shortLabel: "Approved Apps",
            protocol: "App Listing",
            title: "Approved Patient Apps Are Listed in the TEFCA Network Directory",
            description: "Before a health app can request records on your behalf, it must pass privacy and security reviews and be listed as an approved patient app in the TEFCA Network Directory.",
            facts: [
              { label: "Purpose", value: "Hospitals can verify the app is legit" },
              { label: "Benefit", value: "Blocks unapproved knockoff apps" }
            ],
            edgeLabels: ["Approve Patient App", "List App in Directory"]
          },
          {
            shortLabel: "Route Request",
            protocol: "Finding Clinics",
            title: "Your App's Hub Routes Across Connected Regional Hubs",
            description: "Using the TEFCA Network Directory, your app's hub knows which of the 11 national hubs are live — reaching over 24,500 participating organizations and 107,000 care connections nationwide without making you sign in to every separate clinic website.",
            facts: [
              { label: "Live Scale", value: "11 hubs · 24,500+ organizations · 107,000+ connections" },
              { label: "Coverage Note", value: "Still growing as more clinics turn on patient requests" }
            ],
            edgeLabels: ["Look Up Partner Hubs", "Send Search to Hubs"]
          },
          {
            shortLabel: "Locate Chart",
            protocol: "Matching You",
            title: "Each Clinic Checks Its Own Local Files for Your Name",
            description: "Each connected hospital or clinic uses its own local patient matcher to check whether it has a chart matching your verified name and birth date.",
            facts: [
              { label: "Storage", value: "Charts stay at each clinic" },
              { label: "Match Rule", value: "Must closely match your details" }
            ],
            edgeLabels: ["Check Local Patient List", "Find Your Local Chart"]
          },
          {
            shortLabel: "Modern Links",
            protocol: "Growing Faster",
            title: "The Directory Also Lists Direct App Connections as They Roll Out",
            description: "Over time, the TEFCA Network Directory is also adding modern direct-connection addresses so approved hubs and apps can pull neatly organized details even faster.",
            facts: [
              { label: "Direction", value: "Moving from full documents to neat data pieces" },
              { label: "Today", value: "Early rollout alongside document sharing" }
            ],
            edgeLabels: ["Look Up Modern Connection Address"]
          }
        ]
      }
    },

    fhir: {
      chip: "Health Apps • App Connection",
      baseEdgeLabels: {
        "fhir_client->fhir_server": "Direct Secure Web Connection"
      },
      lanes: [
        "App Trust Check, Clinic Directory & Permission Gate",
        "Direct Secure Web Connection Between App and Record System",
        "Care Teams, Patients & Medical Record Systems"
      ],
      patientAccess: {
        shortBadge: "Patient Access: Connect a Phone App",
        model: "Connect Your Health App",
        identity: "Your Clinic Portal Login",
        credential: "One-Time App Permission",
        nodeOverrides: {
          sender_org: {
            title: "Patient (Phone App)",
            subtitle: "Personal health app",
            desc: "You pick a health app you like on your phone — such as Apple Health or a care tracker — and tell it which hospital or doctor's office you want to connect.",
            meta: {
              "How Common": "Widely available at hospitals and most doctors' offices",
              "Analogy": "Like linking a budgeting app to your bank account"
            }
          },
          fhir_client: {
            title: "Your Phone Health App",
            subtitle: "Pulls what you approve",
            desc: "The health app on your phone handles the secure connection to your doctor's record system and organizes your labs, medicines, and visit notes in one clean timeline.",
            meta: {
              "Your Control": "Can only pull what you approve",
              "No Password Shared": "Never sees your clinic password directly"
            }
          },
          auth_server: {
            title: "Clinic Login Screen",
            subtitle: "Sign in & allow access",
            desc: "Your hospital or doctor's normal patient login screen pops up so you can sign in safely, see exactly which health details the app wants, and click Allow or Deny.",
            meta: {
              "Familiar Login": "Uses your regular patient website login",
              "Revocable": "You can turn off app access anytime"
            }
          }
        }
      },
      nodes: {
        ca_udap: {
          title: "App Trust Office",
          subtitle: "Checks who built the app",
          layer: "Trust Check",
          desc: "A trust service that checks an app's digital identity so a hospital knows it is talking to a real, approved health tool rather than an unknown stranger.",
          meta: {
            "Today": "Most apps still register one hospital at a time",
            "Emerging": "Shared digital trust badges to speed up onboarding"
          }
        },
        fhir_dir: {
          title: "Clinic Web Directory",
          subtitle: "Lists clinic doorways",
          layer: "Finding",
          desc: "Public lists published by about 200 certified medical software companies covering over 80,500 clinic web doorways nationwide, checked daily by a federal public monitor (with over 99% answering online).",
          meta: {
            "Scale Today": "Over 80,500 public doorways from 201 certified software companies",
            "Good to Know": "One big hospital system may share a single doorway while smaller offices each list their own",
            "Gap": "Most nursing homes are not required by federal rules to list here yet"
          }
        },
        auth_server: {
          title: "Permission Desk",
          subtitle: "Checks login & limits",
          layer: "Permissions",
          desc: "The security gatekeeper in front of the medical record system. It verifies the app's identity (or your portal login) and hands out a temporary digital pass limited strictly to approved items.",
          meta: {
            "Key Job": "Issues temporary, limited-access passes",
            "Safety": "Blocks access outside approved permissions"
          }
        },
        fhir_client: {
          title: "Outside Health App",
          subtitle: "Care tool or phone app",
          layer: "Health App",
          desc: "In the real world, this connection is used mainly by outside tools — like patient phone apps, care-coordination dashboards, visit-note assistants, or insurance check tools — plugging into one hospital or clinic's records.",
          meta: {
            "Common Examples": "Patient phone apps, care trackers, visit-note helpers",
            "Key Reality": "Hospitals rarely link directly to each other this way"
          }
        },
        fhir_server: {
          title: "Record System Doorway",
          subtitle: "Shares neat chart pieces",
          layer: "EHR Data API",
          desc: "Instead of sending one giant 40-page document, this modern web doorway lets an approved app ask for exact pieces — like just your current medicines, latest blood test, or allergy list.",
          meta: {
            "Big Advantage": "Neat individual items instead of bulky packets",
            "Mainly Read-Only": "Mostly used to view records, rarely to write back"
          }
        },
        sender_org: {
          title: "Care Team Using an App",
          subtitle: "Uses an outside app",
          layer: "Care Organization",
          desc: "A doctor, nurse, or care coordinator uses a specialized third-party health app (often installed from a hospital software marketplace) to pull clean, up-to-date details from the source record system.",
          meta: {
            "Real-World Pattern": "Outside app connected to the record system"
          }
        },
        receiver_org: {
          title: "Source Record System",
          subtitle: "Holds the patient's chart",
          layer: "Care Organization",
          desc: "The hospital or clinic software where your medical records live. It translates your chart into a standard, easy-to-read digital format before handing approved pieces through the doorway.",
          meta: {
            "Availability": "Standard at hospitals; rare at nursing homes"
          }
        }
      },
      lenses: {
        data: [
          {
            shortLabel: "Need Info",
            protocol: "Starting Point",
            title: "A Care Tool Needs Specific Details from a Patient's Chart",
            description: "When a care team at the {{sender.label}} uses an outside health tool — like a care-coordination app, medicine checker, or visit assistant — the app needs specific up-to-date facts (like active prescriptions or recent lab numbers) rather than a giant scanned packet.",
            facts: [
              { label: "Typical Setup", value: "Outside health app → record system" },
              { label: "Why Use Apps", value: "Pulls exact items cleanly" },
              { label: "Not Common Yet", value: "Direct hospital-to-clinic app links" }
            ],
            edgeLabels: ["Open Health App Workflow"]
          },
          {
            shortLabel: "Find Doorway",
            protocol: "Locating the Clinic",
            title: "The App Looks Up the Record System's Web Doorway",
            description: "First, the health app checks a public directory to find {{receiver.label}}'s official web connection address, then asks that doorway where to check in for permission.",
            facts: [
              { label: "Step 1", value: "Look up clinic's web address" },
              { label: "Step 2", value: "Check how to request permission" },
              { label: "Automated", value: "Happens behind the scenes in seconds" }
            ],
            edgeLabels: ["Look Up Clinic Web Address", "Check Permission Instructions"]
          },
          {
            shortLabel: "Get Pass",
            protocol: "Permission Check",
            title: "The App Proves Who It Is and Gets a Temporary Pass",
            description: "Before viewing any patient data, the app must already be approved by {{receiver.label}} (usually through a one-by-one registration or software marketplace). The Permission Desk checks its digital signature and issues a short-lived pass.",
            facts: [
              { label: "Big Hurdle Today", value: "Apps often register clinic by clinic" },
              { label: "Access Pass", value: "Expires quickly for safety" },
              { label: "Limit", value: "Only covers approved record types" }
            ],
            edgeLabels: ["Show App Identity", "Issue Temporary Pass"],
            nodeStamps: { auth_server: "APPROVED", fhir_client: "VERIFIED" }
          },
          {
            shortLabel: "Ask for Data",
            protocol: "Targeted Request",
            title: "Confirm the Patient and Request Only the Needed Pieces",
            description: "With its temporary pass, the app confirms it has the right patient and asks the Record System Doorway for specific items — for example, active prescriptions, allergies, or recent lab results.",
            facts: [
              { label: "Precision", value: "Asks for exact items, not whole chart" },
              { label: "Security Check", value: "Doorway verifies the pass first" },
              { label: "Speed", value: "Instant back-and-forth answer" }
            ],
            edgeLabels: ["Request Specific Records", "Verify Access Pass"],
            nodeStamps: { fhir_server: "FETCHING" }
          },
          {
            shortLabel: "Prepare Info",
            protocol: "Standard Format",
            title: "The Record System Translates the Chart Into a Common Format",
            description: "{{receiver.label}}'s software pulls the requested items from its internal database and packages them into a common, universal health-app format so every app reads medicines and labs the exact same way.",
            facts: [
              { label: "Common Language", value: "Same structure across software brands" },
              { label: "Includes", value: "Medicines, labs, allergies, conditions" }
            ],
            edgeLabels: ["Read Internal Chart", "Package Into Standard Format"]
          },
          {
            shortLabel: "Show in App",
            protocol: "Ready to Use",
            title: "Clean, Organized Information Appears in the Care Tool",
            description: "The structured information arrives instantly inside the app for {{sender.label}}'s care team to view. In practice, almost all connections today are read-only — apps rarely write changes back into another organization's medical chart.",
            facts: [
              { label: "Advantage", value: "Clean, searchable data (no scanning)" },
              { label: "Real-World Limit", value: "Mostly read-only today" }
            ],
            edgeLabels: ["Deliver Organized Data", "Display in Care Tool"]
          }
        ],
        trust: [
          {
            shortLabel: "App Approval",
            protocol: "Getting Vetted",
            title: "Apps Must Be Vetted Before Connecting to a Clinic",
            description: "Today, most outside apps have to sign up separately with each hospital or software marketplace — a slow bottleneck. Newer shared trust programs aim to let an app prove its identity once with a verified digital badge.",
            facts: [
              { label: "Today's Wall", value: "Separate sign-ups at each hospital" },
              { label: "Emerging Fix", value: "Shared digital trust badges" }
            ],
            edgeLabels: ["Issue Digital App Badge", "Register Trusted App"]
          },
          {
            shortLabel: "Locked Line",
            protocol: "Web Encryption",
            title: "Every Connection Runs Over a Bank-Grade Locked Line",
            description: "Just like online banking, the connection between the health app and the clinic's doorway is tightly scrambled so nobody on the internet can read or alter patient information in transit.",
            facts: [
              { label: "Analogy", value: "Same web lock used by online banks" },
              { label: "Protection", value: "Scrambled from app to clinic" }
            ],
            edgeLabels: ["Open Locked Web Line", "Verify Trust Chain"]
          },
          {
            shortLabel: "Digital Signature",
            protocol: "Proving App Identity",
            title: "The App Signs Its Request With a Private Digital Key",
            description: "Instead of using a simple password that could be stolen, background health apps sign each request with a unique private digital key that only the real app possesses.",
            facts: [
              { label: "Safer Than Passwords", value: "Private key never leaves the app" },
              { label: "Checked By", value: "Clinic Permission Desk" }
            ],
            edgeLabels: ["Signed Identity Proof"]
          },
          {
            shortLabel: "Strict Limits",
            protocol: "Minimum Necessary",
            title: "Temporary Passes Limit Exactly What the App Can See",
            description: "The Permission Desk never hands out a master key to the whole hospital. It issues a short-lived pass restricted strictly to the specific record types and patients the app is allowed to view.",
            facts: [
              { label: "Rule", value: "Only what is needed, nothing extra" },
              { label: "Lifespan", value: "Short-lived temporary pass" }
            ],
            edgeLabels: ["Issue Limited Pass"]
          },
          {
            shortLabel: "Door Guard",
            protocol: "Enforcement & Logs",
            title: "Every Single Request Is Checked and Logged at the Door",
            description: "Every time the app asks for a lab result or medicine list, the Record System Doorway re-checks the pass, enforces privacy rules, and records the lookup in an audit log.",
            facts: [
              { label: "Every Call", value: "Pass is checked before data leaves" },
              { label: "Accountability", value: "Full log of every record viewed" }
            ],
            edgeLabels: ["Pass + Data Request", "Confirm Pass Is Valid", "Allow Approved View"]
          }
        ],
        directory: [
          {
            shortLabel: "Publish Links",
            protocol: "Step 1 of Finding",
            title: "Certified Medical Software Vendors Publish Clinic Web Addresses",
            description: "Federal rules require certified hospital and doctor's office software companies to publicly list the web doorways for their clinics. Today, 201 certified software companies publish over 80,500 public clinic doorways — though raw counts reflect how each vendor groups clinics (some list one address per small office, while big hospital networks often share a single doorway). Rehab and nursing homes are not covered by this federal rule, so coverage there remains uneven.",
            facts: [
              { label: "Published Scale", value: "201 software companies · 80,500+ doorways" },
              { label: "Count Caveat", value: "Per-office vs. per-hospital-system grouping" },
              { label: "Not Required", value: "Most rehab and nursing homes" }
            ],
            edgeLabels: ["Host Clinic Doorway", "Publish Clinic Web Address"]
          },
          {
            shortLabel: "Public Lists",
            protocol: "Step 2 of Finding",
            title: "Public Trackers Check Every Clinic Doorway Daily",
            description: "A public federal tracker checks all 80,500+ listed clinic doorways every 24 hours. Over 99% answer online with a valid modern data menu and about two-thirds also publish automatic app sign-in instructions — though an answering doorway does not automatically mean an outside app has been approved to connect, and uptime still varies across older software vendors.",
            facts: [
              { label: "Daily Check", value: "Over 99% answering online (checked every 24 hours)" },
              { label: "Auto Sign-In Info", value: "About two-thirds publish sign-in instructions" },
              { label: "Real-World Limit", value: "Online doorway ≠ automatic app approval" }
            ]
          },
          {
            shortLabel: "Pick Clinic",
            protocol: "Step 3 of Finding",
            title: "The App Finds the Exact Web Address for the Target Clinic",
            description: "When an app needs to connect to {{receiver.label}}, it searches the public directory by organization name or location to get the exact web doorway address.",
            facts: [
              { label: "Input", value: "Clinic or hospital name" },
              { label: "Result", value: "Exact web doorway address" }
            ],
            edgeLabels: ["Search for Clinic", "Return Web Address"]
          },
          {
            shortLabel: "Check Rules",
            protocol: "Step 4 of Finding",
            title: "The Doorway Tells the App How to Sign In",
            description: "The app visits a standard public info page on {{receiver.label}}'s doorway to automatically learn where the Permission Desk is and what sign-in steps are required.",
            facts: [
              { label: "Self-Discovery", value: "No manual guesswork needed" },
              { label: "Learns", value: "Where to ask for permission" }
            ],
            edgeLabels: ["Ask How to Sign In", "Share Sign-In Instructions"]
          },
          {
            shortLabel: "Check Menu",
            protocol: "Step 5 of Finding",
            title: "The Doorway Shares a Menu of What Records It Supports",
            description: "Finally, the app reads a public 'menu' from the doorway listing which kinds of medical details (medicines, labs, notes, allergies) the clinic supports before making its first request.",
            facts: [
              { label: "Analogy", value: "Checking a restaurant menu before ordering" },
              { label: "Prevents", value: "Asking for data the clinic does not share" }
            ],
            edgeLabels: ["Ask What Records Are Available", "Return Supported Menu"]
          }
        ]
      },
      patientLenses: {
        data: [
          {
            shortLabel: "Pick Clinic",
            protocol: "Step 1",
            title: "You Pick Your {{careOrg.label}} Inside Your Health App",
            description: "Open a health app on your phone and search for {{careOrg.label}} by name. Behind the scenes, the app looks up your clinic's official web doorway and sign-in page.",
            facts: [
              { label: "How Common", value: "Works at most hospitals & clinics" },
              { label: "Who Chooses", value: "You pick the app and clinic" }
            ],
            edgeLabels: ["Pick Your Clinic", "Look Up Clinic Address", "Check Login Page"]
          },
          {
            shortLabel: "Sign In",
            protocol: "Step 2",
            title: "You Sign In Through Your Regular Patient Website",
            description: "Your phone opens {{careOrg.label}}'s official login page so you can sign in with your normal patient username and password. Your password goes straight to your clinic — the phone app never sees it.",
            facts: [
              { label: "Password Safety", value: "Never shared with the phone app" },
              { label: "Familiar", value: "Same login you already use" }
            ],
            edgeLabels: ["Open Official Login Page", "Sign In to Patient Portal"]
          },
          {
            shortLabel: "Approve Access",
            protocol: "Step 3",
            title: "You Choose What to Share and Click Allow",
            description: "A clear permission screen shows what the app is asking to read (such as lab results, medicines, and visit notes). Once you tap Allow, your clinic hands the app a limited pass — and lets you stay connected for months without logging in every day.",
            facts: [
              { label: "Your Choice", value: "Approve or decline on the spot" },
              { label: "Reversible", value: "Turn off access anytime in your portal" }
            ],
            edgeLabels: ["Confirm One-Time Approval", "Issue Patient Access Pass"]
          },
          {
            shortLabel: "Pull Details",
            protocol: "Step 4",
            title: "Your App Pulls Neat Pieces of Your Medical History",
            description: "Using your access pass, the app asks {{careOrg.label}}'s doorway for your latest test results, prescriptions, allergies, immunizations, and clinical notes.",
            facts: [
              { label: "What Pulls Over", value: "Labs, meds, allergies, visit notes" },
              { label: "Scope", value: "Strictly your own chart only" }
            ],
            edgeLabels: ["Request Your Lab & Med Details", "Pull From Your Chart"]
          },
          {
            shortLabel: "Sync to Phone",
            protocol: "Step 5",
            title: "Your Health Records Stay Organized & Shareable on Your Phone",
            description: "The information downloads cleanly into your health app so you can review lab trends, show a new doctor your exact medicine list, or share a check-in QR code (SMART Health Link) and digital insurance card instead of filling out paper clipboards.",
            facts: [
              { label: "Result", value: "All your records in your pocket" },
              { label: "Skip Clipboards", value: "Share via QR code (SMART Health Link)" }
            ],
            edgeLabels: ["Package Your Records", "Send to Phone App", "Display on Your Phone"]
          }
        ],
        trust: [
          {
            shortLabel: "Your Login",
            protocol: "Identity Check",
            title: "Your Clinic Verifies You With Your Existing Patient Login",
            description: "Instead of creating a brand-new government ID account, you prove who you are using the patient website login you already have with your hospital or doctor's office.",
            facts: [
              { label: "Ease of Use", value: "Uses your existing clinic login" },
              { label: "Trade-Off", value: "You log in once per health system" }
            ],
            edgeLabels: ["Verify Clinic Login", "Optional Shared Login Check"]
          },
          {
            shortLabel: "Anti-Hijack",
            protocol: "App Protection",
            title: "Built-In Safeguards Prevent Fake Apps From Stealing Your Pass",
            description: "When your phone hands off permission from the clinic login screen back to your health app, a one-time secret code ensures no other app on your phone can intercept your medical records.",
            facts: [
              { label: "Protection", value: "One-time secret handoff check" },
              { label: "Blocks", value: "Snooping apps on your device" }
            ],
            edgeLabels: ["Send One-Time Safety Code", "Return Locked Handoff"]
          },
          {
            shortLabel: "Clear Choices",
            protocol: "Your Permissions",
            title: "You Control Which Categories the App Can Read",
            description: "Modern permission screens let you see — and often customize — exactly which parts of your health record the app can view, without ever giving the app permission to edit your hospital chart.",
            facts: [
              { label: "Read-Only", value: "Apps cannot alter your hospital chart" },
              { label: "Control", value: "You can revoke permission anytime" }
            ],
            edgeLabels: ["Grant Chosen Permissions"]
          },
          {
            shortLabel: "Strict Wall",
            protocol: "Privacy Wall",
            title: "Strict Chart Wall & App Privacy After Download",
            description: "Every time your phone app refreshes your records, the clinic checks your pass and blocks access to anyone else's chart. Good to know: once records land inside a phone app, HIPAA no longer covers the app — look for apps that sign the CARIN Code of Conduct for clear privacy and deletion promises.",
            facts: [
              { label: "Isolation", value: "Only your own chart is reachable" },
              { label: "After Download", value: "Look for the CARIN Code of Conduct" }
            ],
            edgeLabels: ["Show Pass + Request", "Verify Pass Is Active", "Read Only Your Chart"]
          }
        ],
        directory: [
          {
            shortLabel: "Clinic Lists",
            protocol: "Step 1",
            title: "Software Vendors Publish Lists of Every Connected Clinic",
            description: "Certified hospital and clinic software makers must publicly post the connection addresses for their clinics so patient apps can find them easily. Today, 201 certified software companies publish over 80,500 public clinic doorways checked daily (with over 99% answering online).",
            facts: [
              { label: "Live Scale", value: "80,500+ public doorways · 201 software companies" },
              { label: "Daily Check", value: "Over 99% answering online every 24 hours" },
              { label: "Uneven Today", value: "Nursing homes & rehab centers are not mandated" }
            ],
            edgeLabels: ["Host Clinic Doorway", "Publish Clinic Address"]
          },
          {
            shortLabel: "Search Box",
            protocol: "Step 2",
            title: "Health Apps Turn Those Lists Into a Simple Clinic Search Box",
            description: "Your phone app pulls those public clinic lists together — matching clinic names, logos, and cities — so you just type '{{careOrg.shortLabel}}' instead of a confusing web address.",
            facts: [
              { label: "What You See", value: "Friendly clinic search bar" },
              { label: "Behind the Scenes", value: "Matches name to web doorway" }
            ],
            edgeLabels: ["Search '{{careOrg.shortLabel}}'", "Match Clinic to Web Address"]
          },
          {
            shortLabel: "Login Info",
            protocol: "Step 3",
            title: "The App Automatically Finds Your Clinic's Login Screen",
            description: "Once you tap your clinic, the app checks a standard info page on the clinic's doorway to find the exact official sign-in screen.",
            facts: [
              { label: "Automatic", value: "No typing links or setup codes" },
              { label: "Always Current", value: "Fetches live login location" }
            ],
            edgeLabels: ["Check Official Login Location", "Return Login Page Address"]
          },
          {
            shortLabel: "Data Menu",
            protocol: "Step 4",
            title: "The App Checks Which Health Details Your Clinic Shares",
            description: "Before pulling records, your phone app checks the clinic's public menu to see which items — like labs, medicines, vaccines, or doctor notes — are available.",
            facts: [
              { label: "Purpose", value: "Knows what types of records are ready" },
              { label: "Smooth Sync", value: "Avoids errors on unsupported items" }
            ],
            edgeLabels: ["Check Available Record Types", "Return Record Menu"]
          }
        ]
      },
      payerPatientLenses: {
        data: [
          {
            shortLabel: "Pick Plan",
            protocol: "Step 1",
            title: "You Pick Your Health Plan Inside Your Health App",
            description: "Open a health app on your phone and search for {{careOrg.label}}. Federal Medicare and Medicaid rules require covered health plans to offer a Patient Access API so you can pull your claims and coverage details (note: many employer-run commercial plans are exempt today).",
            facts: [
              { label: "Covered Plans", value: "Medicare, Medicaid, CHIP & Marketplace plans" },
              { label: "Common Gap", value: "Many employer self-funded plans are exempt" }
            ],
            edgeLabels: ["Pick Your Health Plan", "Look Up Plan Address", "Check Login Page"]
          },
          {
            shortLabel: "Sign In",
            protocol: "Step 2",
            title: "You Sign In Through Your Health Plan's Member Website",
            description: "Your phone opens {{careOrg.label}}'s official login screen so you can sign in with your normal member username and password. Your password stays with your health plan — the phone app never sees it.",
            facts: [
              { label: "Password Safety", value: "Never shared with the phone app" },
              { label: "Familiar", value: "Uses your regular health plan login" }
            ],
            edgeLabels: ["Open Official Plan Login", "Sign In to Member Portal"]
          },
          {
            shortLabel: "Approve Access",
            protocol: "Step 3",
            title: "You Review Privacy Promises and Click Allow",
            description: "Your health plan shows what the app is asking to read (past claims, coverage details, and prior-approval updates) — and lets you know whether the app follows clear privacy pledges like the CARIN Code of Conduct before issuing a limited pass.",
            facts: [
              { label: "Your Choice", value: "Approve or decline on the spot" },
              { label: "Reversible", value: "Turn off access anytime in your plan portal" }
            ],
            edgeLabels: ["Confirm One-Time Approval", "Issue Member Access Pass"]
          },
          {
            shortLabel: "Pull Claims",
            protocol: "Step 4",
            title: "Your App Pulls Claims, Coverage & Prior Approvals",
            description: "Using your pass, the app pulls your past visits, paid claims, out-of-pocket costs, and active insurance coverage details using the CARIN Blue Button format.",
            facts: [
              { label: "What Pulls Over", value: "Claims, costs, coverage & prior approvals" },
              { label: "Scope", value: "Strictly your own member record only" }
            ],
            edgeLabels: ["Request Claims & Coverage", "Pull Your Plan History"]
          },
          {
            shortLabel: "Sync & Card",
            protocol: "Step 5",
            title: "Claims & Your Digital Insurance Card Sync to Your Phone",
            description: "Your claims history and a Digital Insurance Card land cleanly in your health app — making it easy to track spending across every doctor you visit and check in at a new clinic without photocopying plastic cards or filling out paper clipboards.",
            facts: [
              { label: "Check-In Win", value: "Digital Insurance Card + QR check-in sharing" },
              { label: "Big Picture", value: "Shows visits across every in-network clinic" }
            ],
            edgeLabels: ["Package Claims & Card", "Send to Phone App", "Display on Your Phone"]
          }
        ],
        trust: [
          {
            shortLabel: "Plan Login",
            protocol: "Identity Check",
            title: "Your Health Plan Verifies You With Your Member Login",
            description: "You verify your identity using your health plan's official website login. Today apps still have to register with each insurer separately, though newer shared trust standards are working to streamline both sign-in and app approval.",
            facts: [
              { label: "Ease of Use", value: "Uses your existing health plan login" },
              { label: "Password Safety", value: "App never sees your password" }
            ],
            edgeLabels: ["Verify Member Login", "Optional Shared Login Check"]
          },
          {
            shortLabel: "Anti-Hijack",
            protocol: "App Protection",
            title: "Built-In Safeguards Protect Your Permission Handoff",
            description: "A one-time secret code secures the handoff from your health plan's login screen back to your phone app so no other app on your device can hijack your claims data.",
            facts: [
              { label: "Protection", value: "One-time secret handoff check" },
              { label: "Blocks", value: "Snooping apps on your device" }
            ],
            edgeLabels: ["Send One-Time Safety Code", "Return Locked Handoff"]
          },
          {
            shortLabel: "CARIN Privacy",
            protocol: "After Download",
            title: "What Protects Your Data After It Leaves Your Health Plan",
            description: "Once your claims move into a consumer phone app, HIPAA no longer covers the app — federal consumer protection rules apply instead. Look for apps that attest to the CARIN Code of Conduct for plain-English privacy notices, clear consent, and data deletion rights.",
            facts: [
              { label: "Key Rule Shift", value: "HIPAA stops at the plan; consumer rules apply" },
              { label: "Trust Badge", value: "CARIN Code of Conduct privacy pledge" }
            ],
            edgeLabels: ["Grant Approved Plan Access"]
          },
          {
            shortLabel: "Strict Wall",
            protocol: "Privacy Wall",
            title: "Your Plan Locks the App Strictly Inside Your Own Account",
            description: "Every time your app refreshes claims or coverage, your health plan re-checks your pass, blocks access to any other member's data, and logs the lookup.",
            facts: [
              { label: "Isolation", value: "Only your own claims & coverage are reachable" },
              { label: "Control", value: "Revoke access anytime in your plan portal" }
            ],
            edgeLabels: ["Show Pass + Request", "Verify Pass Is Active", "Read Only Your Account"]
          }
        ],
        directory: [
          {
            shortLabel: "Plan Lists",
            protocol: "Step 1",
            title: "Health Plans Publish Connection Info on Developer Portals",
            description: "Covered Medicare, Medicaid, and Marketplace plans publish their Patient Access API details online — though unlike hospitals, there is no single central federal list of every health plan's connection address yet.",
            facts: [
              { label: "Today's Reality", value: "Listed plan-by-plan (no single master list yet)" },
              { label: "Goal", value: "National directories to unify plan lookup" }
            ],
            edgeLabels: ["Host Health Plan Doorway", "Publish Plan Address"]
          },
          {
            shortLabel: "Plan Search",
            protocol: "Step 2",
            title: "Health Apps Match Your Plan Name to the Right Connection",
            description: "Your phone app organizes health plan names (even when one insurer runs separate portals for Medicare, Medicaid, and Marketplace plans) so you can search by the name on your insurance card.",
            facts: [
              { label: "What You See", value: "Simple health plan search bar" },
              { label: "Behind the Scenes", value: "Matches your plan type to its API address" }
            ],
            edgeLabels: ["Search '{{careOrg.shortLabel}}'", "Match Plan to Doorway Address"]
          },
          {
            shortLabel: "Login Info",
            protocol: "Step 3",
            title: "The App Automatically Finds Your Plan's Official Login Page",
            description: "Once you tap your plan, the app reads a standard public info page on the plan's server to locate the exact sign-in and permission screens.",
            facts: [
              { label: "Automatic", value: "No typing links or setup codes" },
              { label: "Always Current", value: "Fetches live login location" }
            ],
            edgeLabels: ["Check Official Login Location", "Return Login Page Address"]
          },
          {
            shortLabel: "Data Menu",
            protocol: "Step 4",
            title: "The App Checks Which Claims & Coverage Details Are Ready",
            description: "Before pulling data, your phone app checks the plan's public menu to confirm it supports CARIN Blue Button claims, coverage details, and prior-approval updates.",
            facts: [
              { label: "Purpose", value: "Confirms claims & coverage formats" },
              { label: "Smooth Sync", value: "Avoids errors on unsupported items" }
            ],
            edgeLabels: ["Check Supported Plan Data", "Return Plan Data Menu"]
          }
        ]
      }
    },

    direct: {
      chip: "Direct Messaging • Encrypted Push",
      baseEdgeLabels: {
        "sender_hisp->receiver_hisp": "Locked Health Mail Delivery"
      },
      lanes: [
        "DirectTrust Accreditation & Verified Direct Directory",
        "Accredited Mail Providers / HISPs (Encrypt, Sign & Relay)",
        "Hospitals, Clinics, Care Homes & Patients"
      ],
      patientAccess: {
        shortBadge: "Patient Access: Send from Patient Portal",
        model: "Portal-to-Inbox Send",
        identity: "Your Clinic Portal Login",
        credential: "Verified Health Inbox",
        nodeOverrides: {
          sender_org: {
            title: "Patient or Caregiver",
            subtitle: "Personal health inbox",
            desc: "You can sign in to your hospital or doctor's website and tell it to send a summary to your own verified secure health inbox — though very few everyday patients set up personal health email accounts.",
            meta: {
              "Real-World Use": "Rare for patients; phone health apps are far more popular",
              "Also Useful For": "Sending records to an authorized family caregiver"
            }
          },
          dt_ca: {
            title: "DirectTrust Accreditation",
            subtitle: "Accredited mail network",
            desc: "An independent accreditation group verifies that both the hospital's mail provider and the patient's mail provider meet strict healthcare privacy and encryption standards.",
            meta: {
              "Role": "Approves trustworthy health mail providers",
              "Benefit": "Prevents mail from going to unverified accounts"
            }
          },
          sender_hisp: {
            title: "Patient Mail Provider",
            subtitle: "Personal inbox provider",
            desc: "A specialized healthcare mail provider that hosts a personal secure health inbox, unlocks incoming summaries from hospitals, and confirms delivery.",
            meta: {
              "Role": "Unlocks and stores your personal health mail"
            }
          },
          receiver_hisp: {
            title: "Clinic Mail Provider",
            subtitle: "Locks & sends from portal",
            desc: "The hospital or clinic's healthcare mail provider takes the summary you requested from your patient website, locks it inside a digital envelope, and delivers it safely.",
            meta: {
              "Role": "Locks and transmits your requested summary"
            }
          }
        }
      },
      nodes: {
        dt_ca: {
          title: "DirectTrust Accreditation",
          subtitle: "Approves mail providers",
          layer: "Trust Office",
          desc: "DirectTrust is the national accrediting body for secure healthcare mail providers (HISPs). It audits providers and publishes a shared trust bundle so verified organizations can exchange encrypted messages automatically.",
          meta: {
            "Role": "Audits & accredits secure health mail providers",
            "Why It Matters": "Blocks spam and unverified senders"
          }
        },
        dt_dir: {
          title: "Direct Directory",
          subtitle: "Verified clinic emails",
          layer: "Finding",
          desc: "A nationwide shared directory of over 1.2 million published healthcare email addresses (out of more than 3.1 million active trusted accounts across nearly 200,000 organizations) so staff can look up a local clinic or nursing home's exact secure inbox.",
          meta: {
            "Scale Today": "~1.2M published addresses (3.1M+ trusted) across nearly 200,000 organizations",
            "Annual Volume": "Nearly 1.9 billion secure health messages sent per year",
            "Refreshed": "Updated every 72 hours across accredited providers"
          }
        },
        dns_cert: {
          title: "Public Encryption Keys",
          subtitle: "Recipient encryption keys",
          layer: "Digital Locks",
          desc: "A public online lookup holding each verified clinic's public encryption key. Anyone in the trusted community can use the clinic's public key to encrypt a message — and only that clinic holds the matching key to open it.",
          meta: {
            "Analogy": "Public keys encrypt the message; only the recipient's private key can unlock it",
            "Automatic": "Checked automatically before every message leaves"
          }
        },
        sender_hisp: {
          title: "Sender Mail Provider",
          subtitle: "Locks, seals & sends",
          layer: "Accredited Mail Provider",
          desc: "A specialized healthcare mail service sitting behind the sender's record system. It checks that the recipient is trusted, locks the medical summary, sends it, and tracks delivery receipts.",
          meta: {
            "Why Not Regular Email": "Regular email is not automatically locked or verified end to end",
            "Role": "Digital sealing, verification, and delivery tracking"
          }
        },
        receiver_hisp: {
          title: "Receiver Mail Provider",
          subtitle: "Unlocks & delivers mail",
          layer: "Accredited Mail Provider",
          desc: "The recipient's healthcare mail service checks the sender's official seal, unlocks the message, hands it off to the destination clinic or nursing home, and sends back a delivery receipt.",
          meta: {
            "Safety Check": "Refuses mail from untrusted senders",
            "Receipt": "Confirms arrival at the recipient's inbox"
          }
        },
        sender_org: {
          title: "Sending Care Team",
          subtitle: "Hospital, clinic, or home",
          layer: "Care Organization",
          desc: "The doctor, nurse, or discharge team that knows exactly where the patient is going next and pushes a medical packet straight to that team's inbox.",
          meta: {
            "Best Used When": "You already know the exact destination clinic"
          }
        },
        receiver_org: {
          title: "Receiving Care Team",
          subtitle: "Destination care team",
          layer: "Care Organization",
          desc: "The destination doctor's office, hospital, or nursing home that receives the locked summary in its clinical inbox — often replacing paper faxes completely.",
          meta: {
            "Reality Check": "Staff still review and file the incoming summary"
          }
        }
      },
      lenses: {
        data: [
          {
            shortLabel: "Create Packet",
            protocol: "Starting Point",
            title: "A Care Handoff Triggers a Medical Summary Packet",
            description: "When a patient is discharged, referred, or transferred from {{sender.label}} to {{receiver.label}}, the care team creates a digital packet — typically a summary of the stay, current medicines, and lab attachments.",
            facts: [
              { label: "Best Used When", value: "You know the exact receiving clinic" },
              { label: "Replaces", value: "Paper faxes and couriered folders" },
              { label: "Pattern", value: "Direct push (like certified mail)" }
            ]
          },
          {
            shortLabel: "Submit & Seal",
            protocol: "Lock & Seal",
            title: "Submit to Mail Provider, Verify Key & Encrypt",
            description: "{{sender.label}}'s software hands the medical packet — addressed to {{receiver.label}}'s verified health inbox — to its Secure Mail Provider. The mail provider looks up {{receiver.label}}'s public encryption key, confirms DirectTrust accreditation, signs the packet, and encrypts it end to end.",
            facts: [
              { label: "Two Protections", value: "Signed by sender + locked for recipient" },
              { label: "Even Header Hidden", value: "Subject line stays locked inside" },
              { label: "If Not Trusted", value: "Refuses to send rather than risk a leak" }
            ],
            edgeLabels: ["Submit Packet to Mail Provider", "Fetch Encryption Key", "Verify Trusted Seal"],
            nodeStamps: { sender_hisp: "SEALED", dt_ca: "VERIFIED" }
          },
          {
            shortLabel: "Relay & Deliver",
            protocol: "Transit & Arrival",
            title: "Provider-to-Provider Relay, Decrypt & Deliver",
            description: "With no central mailbox in the middle, the Sender's Secure Mail Provider connects straight to {{receiver.label}}'s Secure Mail Provider. The receiving mail provider verifies the sender's digital signature, decrypts the message with its private key, and delivers the summary into {{receiver.label}}'s clinical inbox.",
            facts: [
              { label: "Route", value: "Mail provider directly to mail provider" },
              { label: "Who Can Open It", value: "Only the intended destination" },
              { label: "Next Step", value: "Appears in the clinic's intake queue" }
            ],
            edgeLabels: ["Send Locked Health Envelope", "Verify Sender Seal", "Deliver Unlocked Summary"]
          },
          {
            shortLabel: "Receipt",
            protocol: "Delivery Proof",
            title: "Automatic Delivery Receipts Confirm Arrival — Not Clinical Review",
            description: "Like certified mail, the receiving mail provider sends back an automated delivery receipt confirming the message arrived and reached the destination inbox. Importantly, this proves delivery to the inbox — not that a doctor or nurse has read it yet.",
            facts: [
              { label: "What It Proves", value: "Delivered safely to the destination inbox" },
              { label: "What It Does Not Prove", value: "That a human has opened or read it" },
              { label: "If No Receipt", value: "Sender gets alerted to follow up" }
            ],
            edgeLabels: ["Send Delivery Receipt", "Confirm Delivered to Sender"]
          },
          {
            shortLabel: "360X Accept",
            protocol: "360X Reply 1 of 2",
            title: "360X Closed-Loop Referral: Receiver Must Accept or Decline",
            description: "Delivery receipts only prove mail arrived — not what happened next. With 360X closed-loop referrals, an outbound referral requires {{receiver.label}} to formally **Accept** or **Decline** (with a reason) using a shared tracking number. Declining ends the request cleanly; accepting creates a commitment to send a final update later.",
            facts: [
              { label: "Required First Reply", value: "Accept or Decline with a reason" },
              { label: "If Declined", value: "Ends cleanly so sender can re-route" },
              { label: "If Accepted", value: "Commits receiver to send a final update" },
              { label: "How It Matches", value: "Shared tracking ID links request & reply" }
            ],
            edgeLabels: ["Accept or Decline Referral", "Send Locked Accept / Decline", "Update Status: Accepted"],
            nodeStamps: { receiver_org: "ACCEPT / DECLINE", sender_org: "ACCEPTED" }
          },
          {
            shortLabel: "360X Update",
            protocol: "360X Reply 2 of 2",
            title: "360X Closed-Loop Referral: Optional Check-In & Final Status Update",
            description: "Once {{receiver.label}} accepts, they are committed to sending a **final status update** (and visit summary) back to {{sender.label}} when care is finished — closing the loop automatically. Before that final update, they can also send an **optional interim status** (such as an appointment date or a no-show notice).",
            facts: [
              { label: "Optional Interim", value: "Appointment date, in-progress, or no-show" },
              { label: "Required Final Reply", value: "Care completed + summary note returned" },
              { label: "Sender Result", value: "Referral loop closes without phone tag" }
            ],
            edgeLabels: ["Send Final Update & Note", "Send Locked Final Update", "Close Referral Loop"],
            nodeStamps: { receiver_org: "FINAL UPDATE", sender_org: "LOOP CLOSED" }
          }
        ],
        trust: [
          {
            shortLabel: "Accredited",
            protocol: "Community Vetting",
            title: "Only Accredited Health Mail Providers Receive Official Seals",
            description: "Before a healthcare mail provider can join the trusted community, independent auditors inspect its security and privacy practices and issue official digital identity badges.",
            facts: [
              { label: "Analogy", value: "Licensed, bonded armored-car couriers" },
              { label: "Result", value: "Keeps spam and scammers off the network" }
            ],
            edgeLabels: ["Issue Accredited Badge", "Issue Accredited Badge"]
          },
          {
            shortLabel: "Trust List",
            protocol: "Shared List",
            title: "Accredited Providers Share One Trust List",
            description: "The DirectTrust Accreditation distributes an up-to-date list of all accredited authorities so thousands of hospitals, clinics, and nursing homes automatically trust one another without one-off legal deals.",
            facts: [
              { label: "Scale", value: "Hundreds of thousands of clinics trust each other" },
              { label: "Automatic", value: "Refreshed regularly behind the scenes" }
            ],
            edgeLabels: ["Sync Trusted List", "Sync Trusted List"]
          },
          {
            shortLabel: "Sender Seal",
            protocol: "Tamper Proof",
            title: "The Sender Signs the Packet So Nothing Can Be Altered",
            description: "Once {{sender.label}}'s staff hits send, its Secure Mail Provider stamps the message with a digital signature. If even a single letter changed in transit, the seal would break.",
            facts: [
              { label: "Guarantees", value: "Proves who sent it & nothing changed" },
              { label: "Hidden Inside", value: "Patient details stay sealed" }
            ],
            edgeLabels: ["Verified Clinic Handoff"]
          },
          {
            shortLabel: "Check Lock",
            protocol: "Revocation Check",
            title: "Double-Check That the Recipient's Lock Is Still Valid",
            description: "Before locking the packet, the sender checks that {{receiver.label}}'s encryption key has not expired or been canceled due to a security issue.",
            facts: [
              { label: "Safety Check", value: "Never sends to an expired or canceled lock" },
              { label: "If Canceled", value: "Delivery stops immediately" }
            ],
            edgeLabels: ["Fetch Encryption Key", "Confirm Lock Is Still Active"]
          },
          {
            shortLabel: "Verify & Log",
            protocol: "Verified Delivery",
            title: "Receiver Verifies the Seal and Logs Every Delivery",
            description: "On arrival, the Receiver's Secure Mail Provider confirms the sender's seal is genuine and trusted, unlocks the packet for {{receiver.label}}, and logs the delivery for compliance audits.",
            facts: [
              { label: "Result", value: "Only verified, untampered mail gets in" },
              { label: "Record Keeping", value: "Auditable delivery trail kept" }
            ],
            edgeLabels: ["Locked & Sealed Mail", "Verify Sender Seal", "Deliver Verified Packet"]
          }
        ],
        directory: [
          {
            shortLabel: "Create Inbox",
            protocol: "Step 1 of Finding",
            title: "Each Clinic Gets a Verified Direct Address and Public Key",
            description: "When {{receiver.label}} sets up Secure Health Email, its mail provider creates a verified health address (like admissions@carehome...) and publishes its public encryption key online.",
            facts: [
              { label: "Looks Like", value: "An email address just for healthcare" },
              { label: "Published", value: "Public encryption key published automatically" }
            ],
            edgeLabels: ["Set Up Verified Inbox", "Publish Public Key"]
          },
          {
            shortLabel: "Share Directory",
            protocol: "Step 2 of Finding",
            title: "Accredited Providers Pool Addresses Into One Shared Directory",
            description: "Accredited health mail providers update one shared Direct Directory every 72 hours. Across the whole network there are over 3.1 million trusted accounts serving nearly 200,000 healthcare organizations (sending nearly 1.9 billion secure messages a year), with about 1.2 million addresses published in the shared directory — though being listed does not guarantee a human is checking that inbox every day.",
            facts: [
              { label: "Directory Scale", value: "~1.2 million published · 3.1+ million trusted" },
              { label: "Organizations", value: "Nearly 200,000 · ~1.9 billion messages/year" },
              { label: "Updated", value: "Refreshed every 72 hours across providers" }
            ],
            edgeLabels: ["Share Clinic Addresses", "Search Shared Directory"]
          },
          {
            shortLabel: "Find Address",
            protocol: "Step 3 of Finding",
            title: "Step 1: Look Up Which Verified Inbox to Send To",
            description: "Just like looking up someone's email address before writing to them, {{sender.label}}'s staff searches the Direct Directory by clinic name, doctor name, or location — and anyone can also check whether a clinic address is published or see local area coverage using the public address search tool.",
            facts: [
              { label: "Human Step", value: "Pick the right clinic or department inbox" },
              { label: "Public Check", value: "Free online lookup verifies published addresses" },
              { label: "Replaces", value: "Sticky notes with fax numbers" }
            ],
            edgeLabels: ["Look Up Clinic Inbox"]
          },
          {
            shortLabel: "Find Key",
            protocol: "Step 4 of Finding",
            title: "Step 2: Automatically Look Up the Recipient's Public Key",
            description: "Once staff clicks send, the Sender's Secure Mail Provider automatically looks up {{receiver.label}}'s public encryption key so it can lock the medical packet safely.",
            facts: [
              { label: "Behind the Scenes", value: "Zero extra work for doctors or nurses" },
              { label: "Purpose", value: "Locks the packet so only the recipient can open it" }
            ],
            edgeLabels: ["Look Up Public Key"]
          },
          {
            shortLabel: "Find Route",
            protocol: "Step 5 of Finding",
            title: "Step 3: Find the Exact Mail Server to Deliver To",
            description: "Finally, the Sender's Secure Mail Provider looks up the internet routing address for {{receiver.label}}'s mail provider and delivers the locked envelope straight there.",
            facts: [
              { label: "Analogy", value: "Looking up which mail server handles that domain" },
              { label: "Outcome", value: "Direct, fast delivery" }
            ],
            edgeLabels: ["Look Up Mail Route", "Deliver to Receiver Mail Provider"]
          }
        ]
      },
      patientLenses: {
        data: [
          {
            shortLabel: "Portal Send",
            protocol: "Step 1",
            title: "You Request a Summary Send From Your Patient Website",
            description: "After signing in to {{careOrg.label}}'s patient website, you choose a visit summary and type in a verified personal secure health email address (yours or a trusted caregiver's) to send it to.",
            facts: [
              { label: "Real-World Use", value: "Rarely used compared to phone health apps" },
              { label: "How It Starts", value: "Inside your clinic's patient website" }
            ],
            edgeLabels: ["Sign In & Choose Send"]
          },
          {
            shortLabel: "Check Trust",
            protocol: "Step 2",
            title: "The Clinic's Mail Provider Verifies Your Accredited Inbox",
            description: "Before sending your private chart, {{careOrg.label}}'s mail provider looks up your personal inbox's encryption key and confirms it belongs to an accredited healthcare mail service.",
            facts: [
              { label: "Safety Rule", value: "Will not send to regular unverified email" },
              { label: "Automatic", value: "Happens right after you click Send" }
            ],
            edgeLabels: ["Fetch Personal Public Key", "Verify Accredited Provider"]
          },
          {
            shortLabel: "Lock & Send",
            protocol: "Step 3",
            title: "Your Medical Summary Is Sealed and Sent Safely",
            description: "The clinic's mail provider locks your visit summary inside a sealed digital envelope and sends it directly to your personal health mail provider.",
            facts: [
              { label: "What Moves", value: "Visit summary, meds, and lab results" },
              { label: "Protection", value: "Locked end to end" }
            ],
            edgeLabels: ["Submit to Mail Provider", "Deliver Locked Envelope"]
          },
          {
            shortLabel: "Arrive & Confirm",
            protocol: "Step 4",
            title: "Your Summary Arrives in Your Personal Health Inbox",
            description: "Your personal health mail provider unlocks the summary into your private account and sends a delivery receipt back to {{careOrg.label}}.",
            facts: [
              { label: "Delivered", value: "Ready to read or save in your account" },
              { label: "Receipt", value: "Confirms it arrived safely" }
            ],
            edgeLabels: ["Place in Personal Inbox", "Send Delivery Receipt"]
          },
          {
            shortLabel: "Share Forward",
            protocol: "Step 5",
            title: "You Can Forward That Summary to Another Doctor",
            description: "If you visit a new specialist or caregiver, you can forward your summary from your verified personal inbox straight to their clinic's secure intake inbox.",
            facts: [
              { label: "Control", value: "You choose who gets a copy" },
              { label: "Reality Check", value: "Few patients maintain personal health email today" }
            ],
            edgeLabels: ["Forward Summary", "Send Locked Envelope", "Deliver to New Doctor"]
          }
        ],
        trust: [
          {
            shortLabel: "Portal Login",
            protocol: "Identity Check",
            title: "Your Clinic Checks Your Identity Through Your Patient Website",
            description: "You sign in to {{careOrg.label}}'s patient website with your normal login so the clinic knows it is really you asking to transmit your records.",
            facts: [
              { label: "Identity Check", value: "Your regular patient website login" }
            ],
            edgeLabels: ["Sign In to Patient Website"]
          },
          {
            shortLabel: "Accredited List",
            protocol: "Trusted Providers",
            title: "Both Mail Providers Must Be Officially Accredited",
            description: "Both the clinic's mail provider and your personal health inbox provider must be approved on the shared accredited trust list — blocking ordinary consumer email accounts that lack healthcare locks.",
            facts: [
              { label: "Why Not Regular Gmail", value: "Ordinary email lacks healthcare trust checks" },
              { label: "Result", value: "End-to-end verified healthcare mail" }
            ],
            edgeLabels: ["Accredited Personal Provider", "Sync Accredited Trust List"]
          },
          {
            shortLabel: "Auto Locking",
            protocol: "Zero Hassle Security",
            title: "Your Health Mail Provider Handles All the Locking Behind the Scenes",
            description: "You never have to manage passwords, keys, or locks yourself — your accredited health mail provider automatically verifies encryption keys and checks for canceled accounts.",
            facts: [
              { label: "Handled For You", value: "All digital locking and trust checks" }
            ],
            edgeLabels: ["Fetch Encryption Key", "Verify Lock Is Active"]
          },
          {
            shortLabel: "Delivery Proof",
            protocol: "Receipts",
            title: "Delivery Receipts Confirm Your Records Reached the Right Inbox",
            description: "Just like certified mail, automatic receipts confirm the locked message reached the destination inbox safely.",
            facts: [
              { label: "Proof", value: "Confirms arrival at destination inbox" },
              { label: "Reminder", value: "Does not confirm a person read it yet" }
            ],
            edgeLabels: ["Locked & Sealed Mail", "Delivered to Inbox"]
          }
        ],
        directory: [
          {
            shortLabel: "Setup Inbox",
            protocol: "Step 1",
            title: "Your Personal Health Mail Provider Creates Your Address",
            description: "When you sign up with an accredited personal health mail service, it gives you a verified health email address and posts your public encryption key so clinics can send to you securely.",
            facts: [
              { label: "What You Get", value: "Personal verified healthcare address" },
              { label: "Published", value: "Public encryption key published automatically" }
            ],
            edgeLabels: ["Create Personal Address", "Publish Public Key"]
          },
          {
            shortLabel: "Find Address",
            protocol: "Step 2",
            title: "Type Your Personal Address or Look Up a Doctor's Address",
            description: "To receive records from {{careOrg.label}}, you type your personal health address into the patient website. To send records to a new doctor, you can look up their clinic among over 1.2 million published healthcare addresses in the shared Direct Directory. Only about 643,000 patients nationwide have personal health email accounts — a tiny fraction compared to phone health apps.",
            facts: [
              { label: "Clinic Directory", value: "Over 1.2 million published healthcare addresses" },
              { label: "Patient Accounts", value: "About 643,000 nationwide (rare vs. phone apps)" }
            ],
            edgeLabels: ["Look Up Doctor's Address", "Enter Personal Address"]
          },
          {
            shortLabel: "Find Key",
            protocol: "Step 3",
            title: "The Clinic Automatically Looks Up Your Public Key",
            description: "When you click Send, the clinic's mail provider automatically finds your inbox's encryption key to seal the envelope before mailing it.",
            facts: [
              { label: "Automatic", value: "No setup steps required from you" }
            ],
            edgeLabels: ["Look Up Personal Key"]
          },
          {
            shortLabel: "Find Route",
            protocol: "Step 4",
            title: "The Clinic Looks Up Which Mail Server Hosts Your Inbox",
            description: "Finally, the clinic's mail provider looks up the internet route to your personal health mail provider and delivers the locked summary.",
            facts: [
              { label: "Result", value: "Delivered straight to your personal inbox" }
            ],
            edgeLabels: ["Look Up Mail Route", "Relay to Patient Mail Provider"]
          }
        ]
      }
    }
  };

  /* ========================================================================
     COMPARE VIEW: 100% Plain-English Comparison, Availability & Good-to-Know
     ======================================================================== */
  const COMPARISON = {
    hero: {
      kicker: "Big Picture",
      title: "How These Three Ways of Sharing Work Together",
      body: "Healthcare does not rely on just one system to move medical records. Instead, three different tools solve three different everyday problems: a National Network to search for past records anywhere in the country, Health Apps to plug modern tools and phone apps into your chart, and Secure Health Email to replace fax machines when you already know where to send a file."
    },
    togetherCards: [
      {
        mod: "tefca",
        tag: "Search Anywhere Nationwide",
        title: "National Network",
        body: "Like a nationwide shared library system for healthcare. Participating hospitals, clinics, and care homes sign one shared rulebook so doctors — and patients who verify their ID — can search for past records even when they do not know every clinic you visited before."
      },
      {
        mod: "fhir",
        tag: "Plug Apps Into Medical Records",
        title: "Health Apps",
        body: "Like linking a budgeting app to your bank account. Today this mostly connects outside tools — patient phone apps, care trackers, and clinic helper apps — directly to a hospital or doctor's system to pull neat pieces like medicines and lab results."
      },
      {
        mod: "direct",
        tag: "Certified Digital Mail",
        title: "Secure Health Email",
        body: "Like locked, certified mail built to replace the paper fax machine. When a doctor or hospital already knows exactly which clinic or nursing home you are going to next, they send a sealed digital packet straight to that team's verified inbox."
      }
    ],
    pacingBar: {
      lead: "Why Older and Newer Ways Still Work Side by Side:",
      items: [
        "(1) Upgrading hospital and clinic software is expensive and takes years,",
        "(2) busy care teams stick with daily workflows that already work reliably, and",
        "(3) smaller clinics and nursing homes have tighter budgets and fewer technical staff."
      ]
    },
    tableHeaders: {
      dimension: "What to Know",
      tefca: "TEFCA Network",
      fhir: "FHIR APIs",
      direct: "Direct Messaging"
    },
    rows: [
      {
        dimension: "Everyday Analogy",
        tefca: "A nationwide inter-library search across participating hospitals and clinics.",
        fhir: "Linking a phone app or helper tool directly to your bank account.",
        direct: "Locked, certified mail that replaces sending a paper fax."
      },
      {
        dimension: "Best Used For",
        tefca: "Finding past medical history when a doctor does not know every place you were treated before.",
        fhir: "Viewing neat pieces of your chart (labs, medicines, notes) in a phone app or specialized care tool.",
        direct: "Sending referrals, hospital discharge packets, and nursing home admission records to a known clinic."
      },
      {
        dimension: "How Records Move",
        tefca: "Search and pull across connected regional hubs — records stay at each clinic until requested.",
        fhir: "Direct, instant web connection between an approved app and a clinic's record doorway.",
        direct: "Encrypted clinical message sent directly from the sender's mail provider (HISP) to the receiver's inbox."
      },
      {
        dimension: "Privacy & Trust",
        tefca: "One shared national rulebook, independent security audits, locked tunnels, and strict privacy checks.",
        fhir: "Bank-grade web encryption plus temporary, limited access passes approved by the clinic or by you.",
        direct: "Accredited healthcare mail providers, digital signatures, public encryption keys, and delivery receipts."
      },
      {
        dimension: "How Patients Use It",
        tefca: "Verify your photo ID once in an approved health app to request your records across connected sites for free (still growing).",
        fhir: "Sign in to your clinic's regular patient website from a phone health app and tap Allow (most common way today).",
        direct: "Send a summary from your patient website to a personal secure health inbox (possible, but rarely used by patients)."
      },
      {
        dimension: "How Big Is It Today?",
        tefca: "11 approved national hubs connecting 24,500+ organizations and 107,000+ care sites, with over 2 billion records shared since late 2023.",
        fhir: "Over 80,500 public clinic web doorways from 201 certified software companies checked daily (over 99% online — though big hospital networks often share a single doorway while small offices each list their own).",
        direct: "Over 1.2 million published health email addresses (out of 3.1+ million trusted accounts across nearly 200,000 organizations), carrying nearly 1.9 billion secure messages per year."
      },
      {
        dimension: "Main Limitation Today",
        tefca: "Joining is voluntary, not every clinic is connected yet, and matching the right person across systems can still miss.",
        fhir: "Hospitals rarely link directly to other clinics this way, and most nursing homes do not offer app connections yet.",
        direct: "You must already know the recipient's address, and a delivery receipt does not prove a human read the file."
      }
    ],
    maturityHead: {
      title: "How Common Is Each Option Today?",
      subtitle: "Not every type of healthcare facility has the same technology or legal requirements — here is what actually works in real life today."
    },
    maturityHeaders: {
      actor: "Person or Care Setting",
      tefca: "TEFCA Network",
      fhir: "FHIR APIs",
      direct: "Direct Messaging"
    },
    maturityMatrix: [
      {
        actor: "Hospital",
        tefca: { level: "Depends on Software", tone: "vendor", detail: "Growing quickly at major hospital systems, alongside older sharing networks that still carry heavy daily traffic." },
        fhir: { level: "Widely Available", tone: "ubiquitous", detail: "Widely available for patient phone apps and outside care tools; direct hospital-to-clinic app links are still rare." },
        direct: { level: "Widely Available", tone: "ubiquitous", detail: "Used every day to send discharge summaries and referrals instead of paper faxes." }
      },
      {
        actor: "Doctor's Office",
        tefca: { level: "Depends on Software", tone: "vendor", detail: "Available only when the doctor's office software company or a regional health group connects them." },
        fhir: { level: "Depends on Software", tone: "vendor", detail: "Patient phone apps and clinic helper tools connect through the office's software vendor; direct clinic-to-hospital app links are rare." },
        direct: { level: "Widely Available", tone: "ubiquitous", detail: "Everyday digital inbox for referrals, specialist notes, lab results, and hospital follow-ups." }
      },
      {
        actor: "Rehab or Nursing Home",
        tefca: { level: "Depends on Software", tone: "vendor", detail: "Growing through specialized post-hospital partners, though overall coverage still trails hospitals." },
        fhir: { level: "Still Growing", tone: "emerging", detail: "Not covered by federal app-connection rules; very few nursing homes or rehab centers offer phone-app syncing yet." },
        direct: { level: "Widely Available", tone: "ubiquitous", detail: "The main digital bridge replacing fax for admissions, medicine lists, and care transitions." }
      },
      {
        actor: "Health Insurance Plan",
        tefca: { level: "Still Growing", tone: "emerging", detail: "Insurance payment and operations are optional on the National Network today — hospitals do not have to answer insurance requests." },
        fhir: { level: "Depends on Software", tone: "vendor", detail: "Federal rules require Medicare, Medicaid, and marketplace plans to offer app doorways for claims, prior approvals, and switching plans (many employer plans are exempt)." },
        direct: { level: "Depends on Software", tone: "vendor", detail: "Used to share doctor notes for prior approvals and quality checks alongside traditional billing networks and fax." }
      },
      {
        actor: "3rd-Party Health App",
        tefca: { level: "Depends on Software", tone: "vendor", detail: "Joins through an approved hub either as a vetted patient app or as an official partner acting on behalf of a verified clinic." },
        fhir: { level: "Widely Available", tone: "ubiquitous", detail: "The #1 way Health Apps work today: care tools connect through hospital app stores and patient phone apps link via clinic logins (mostly read-only)." },
        direct: { level: "Depends on Software", tone: "vendor", detail: "Care-coordination and referral apps often plug into accredited health mail providers to deliver locked packets to clinics." }
      },
      {
        actor: "Patient",
        tefca: { level: "Still Growing", tone: "emerging", detail: "Free record requests are live in early apps, though photo-ID steps and uneven clinic participation still limit everyday use." },
        fhir: { level: "Widely Available", tone: "ubiquitous", detail: "The easiest, most common way patients pull records from hospitals, doctors' offices, and insurance plans into a phone app today." },
        direct: { level: "Still Growing", tone: "emerging", detail: "Very few everyday patients maintain a personal secure health email inbox." }
      }
    ],
    careFitHead: "What This Looks Like in Real Life",
    careSettings: [
      {
        title: "Hospital",
        subtitle: "Main hospital record systems & dedicated staff",
        bullets: [
          "<strong>National Network (Depends on Software):</strong> Many large hospitals join directly so emergency and inpatient teams can search for your prior care history.",
          "<strong>Health Apps (Widely Available for Apps):</strong> Powers patient phone apps and outside care tools, while direct sharing with other clinics still relies on networks and secure mail.",
          "<strong>Secure Health Email & Hospital Alerts (Widely Available):</strong> Sends discharge packets digitally and automatically notifies primary care doctors when you are admitted or discharged."
        ]
      },
      {
        title: "Doctor's Office",
        subtitle: "Relies on its office software company for connections",
        bullets: [
          "<strong>National Network (Depends on Software):</strong> Connects through its office software company or a regional health group rather than building its own bridge.",
          "<strong>Health Apps (Depends on Software):</strong> Lets patients link phone apps and lets doctors plug in helper tools through their software vendor.",
          "<strong>Secure Health Email (Widely Available):</strong> Daily inbox for referrals, consult notes, lab results, and post-hospital checkups."
        ]
      },
      {
        title: "Rehab or Nursing Home",
        subtitle: "Lean teams & fewer federal software mandates",
        bullets: [
          "<strong>Secure Health Email (Widely Available):</strong> Primary digital tool replacing paper faxes for admissions, orders, and hospital handoffs.",
          "<strong>National Network (Depends on Software):</strong> Increasingly available through specialized care-home software partners.",
          "<strong>Health Apps (Still Growing):</strong> Not required under federal app rules, so modern app connections are still rare in nursing homes and rehab centers."
        ]
      },
      {
        title: "Health Insurance Plan",
        subtitle: "Driven by federal Medicare, Medicaid & marketplace app rules",
        bullets: [
          "<strong>Health Apps (Depends on Software):</strong> Government-regulated health plans must open app doorways for member claims, faster doctor prior approvals, and transferring history when you switch plans.",
          "<strong>National Network (Still Growing):</strong> Insurance payment and plan operations are optional today, so hospitals are not required to answer insurance queries here.",
          "<strong>Secure Health Email (Depends on Software):</strong> Replaces faxing supporting medical notes for prior approvals and quality reviews."
        ]
      },
      {
        title: "3rd-Party Health App",
        subtitle: "Care tools, visit-note assistants & consumer phone apps",
        bullets: [
          "<strong>Health Apps (Widely Available):</strong> The #1 driver of clinic web doorways today — connecting via hospital software app stores for care teams and portal logins for patients.",
          "<strong>National Network (Depends on Software):</strong> Must pass strict approval as a patient app or connect officially on behalf of a verified clinic.",
          "<strong>Secure Health Email (Depends on Software):</strong> Connects through accredited health mail providers to send summaries when direct chart writing is unavailable."
        ]
      },
      {
        title: "Patient",
        subtitle: "How you actually get your own medical records",
        bullets: [
          "<strong>Health Apps (Widely Available at Hospitals, Clinics & Plans):</strong> The main way people gather labs, medicines, notes, and insurance claims on a phone today using regular website logins.",
          "<strong>National Network (Still Growing):</strong> Verify your photo ID once to ask for records across connected organizations at no cost.",
          "<strong>Secure Health Email (Still Growing):</strong> Possible from many patient websites, but rarely used by everyday patients."
        ]
      }
    ],
    nuanceHead: {
      title: "Four Everyday Things Worth Knowing",
      subtitle: "Helpful real-world context behind how medical record sharing actually works."
    },
    nuanceCards: [
      {
        title: "Automatic Hospital Alerts",
        sub: "How your regular doctor learns you visited the hospital",
        bullets: [
          "<strong>Required Notifications:</strong> Hospitals are required by federal rules to electronically notify your regular doctor and post-hospital care team when you are admitted, discharged, or transferred.",
          "<strong>How They Fit In:</strong> Those instant alerts are often the wake-up call that tells your doctor to pull your discharge notes or follow up with you."
        ]
      },
      {
        title: "Your Right to Your Own Records",
        sub: "Privacy laws, app pledges, and skipping paper clipboards",
        bullets: [
          "<strong>Right of Access &amp; App Privacy:</strong> Federal law gives you digital access to your records — and once data moves to a phone app, HIPAA no longer covers the app, so look for the <strong>CARIN Code of Conduct</strong> for clear privacy and deletion promises.",
          "<strong>Skip the Paper Clipboard:</strong> Newer check-in QR codes (<strong>SMART Health Links</strong>) and <strong>Digital Insurance Cards</strong> let you share records from your phone straight to a new doctor's office."
        ]
      },
      {
        title: "Sending a File Is Only Step One",
        sub: "Why data quality and human review still matter",
        bullets: [
          "<strong>Mostly Read-Only:</strong> Clinics rarely let outside software overwrite your chart automatically — a clinician reviews outside notes and medicines first, and removing duplicates remains a big focus.",
          "<strong>Settings Still Catching Up:</strong> Beyond nursing homes, areas like dental offices, retail pharmacies, behavioral health, and many employer health plans are still catching up on modern digital sharing."
        ]
      },
      {
        title: "Why Fax Machines Still Haven't Vanished",
        sub: "Real-world healthcare moves at uneven speeds",
        bullets: [
          "<strong>Uneven Coverage:</strong> Large hospitals have modern tools, while many smaller specialty offices, nursing homes, and home health agencies still work with tight budgets.",
          "<strong>Gradual Progress:</strong> Direct Messaging, TEFCA, FHIR APIs, and voluntary CMS-aligned sharing efforts are steadily replacing paper faxes and clipboards one care setting at a time."
        ]
      }
    ],
    resources: {
      title: "Learn More & Authoritative Sources",
      subtitle: "Official government pages, directories, and nonprofit guides behind how medical record sharing works.",
      groups: [
        {
          mod: "tefca",
          heading: "TEFCA Network",
          links: [
            {
              href: "https://healthit.gov/blog/tefca/one-if-by-fhir-two-if-by-tefca/",
              title: "Federal Blog: How TEFCA & FHIR APIs Fit Together",
              desc: "Plain-spoken overview from federal health technology leaders on why both approaches complement each other."
            },
            {
              href: "https://healthit.gov/policy/tefca/tefca-by-the-numbers/",
              title: "TEFCA Monthly Scorecard",
              desc: "Monthly federal dashboard tracking live organizations, connected sites, and record-sharing volume nationwide."
            },
            {
              href: "https://rce.sequoiaproject.org/tefca-and-rce-resources/",
              title: "TEFCA Resource Library (The Sequoia Project)",
              desc: "Official shared rulebook, patient access policies, and security standards for participating hubs."
            },
            {
              href: "https://rce.sequoiaproject.org/tefca-map/",
              title: "Participating Hubs & Hospitals Map",
              desc: "Live map of approved regional hubs, hospitals, and clinics currently connected nationwide."
            },
            {
              href: "https://rce.sequoiaproject.org/rce/",
              title: "TEFCA Network Directory & Oversight",
              desc: "How the national coordinator oversees member organizations and keeps the shared address book current."
            }
          ]
        },
        {
          mod: "fhir",
          heading: "FHIR APIs, Payers & Consumer Trust",
          links: [
            {
              href: "https://hl7.org/fhir/R4/",
              title: "HL7 FHIR R4 Data Standard",
              desc: "The common digital format that lets health apps read medicines, labs, allergies, and visit notes cleanly."
            },
            {
              href: "https://docs.smarthealthit.org/",
              title: "SMART App Sign-In & Permission Guide",
              desc: "How phone apps and outside care tools safely request your permission to view parts of your chart."
            },
            {
              href: "https://www.carinalliance.com/code-of-conduct",
              title: "CARIN Alliance & Consumer App Code of Conduct",
              desc: "Multi-sector consumer privacy pledge and Blue Button / Digital Insurance Card community protecting patients outside HIPAA."
            },
            {
              href: "https://docs.smarthealthit.org/smart-health-links/",
              title: "SMART Health Links (QR Check-In Sharing)",
              desc: "Open standard letting patients share health records with a new doctor via QR code instead of paper clipboards."
            },
            {
              href: "https://udap.org/",
              title: "Shared App Verification Standards (UDAP)",
              desc: "Emerging digital trust badges helping verified apps connect without registering one clinic at a time."
            },
            {
              href: "https://lantern.healthit.gov/",
              title: "Public Clinic Connection Tracker (ONC Lantern)",
              desc: "Federal tracker checking over 80,500 public clinic web doorways from 201 certified software companies every 24 hours."
            },
            {
              href: "https://chpl.healthit.gov/",
              title: "Certified Medical Software Directory (CHPL)",
              desc: "Official government list of certified hospital and clinic record systems and their published connection lists."
            }
          ]
        },
        {
          mod: "direct",
          heading: "Direct Messaging, Care Homes & Identity",
          links: [
            {
              href: "https://directtrust.org/",
              title: "DirectTrust Accredited Mail Community",
              desc: "The independent group that accredits secure healthcare mail providers and runs the shared clinic address book."
            },
            {
              href: "https://directorysearch.directtrust.org/",
              title: "Public Direct Address Lookup",
              desc: "Search published clinic addresses by provider identifier or check local area coverage across the shared directory."
            },
            {
              href: "https://pacioproject.org/",
              title: "Rehab & Nursing Home Sharing Project (PACIO)",
              desc: "Collaborative work helping nursing homes, rehab centers, and home health teams share care wishes digitally."
            },
            {
              href: "https://www.healthit.gov/",
              title: "Federal Health Information Office (HealthIT.gov)",
              desc: "Official government hub for patient record-access rights, anti-blocking rules, and medical software standards."
            },
            {
              href: "https://pages.nist.gov/800-63-3/",
              title: "Federal Digital Identity Guidelines (NIST 800-63)",
              desc: "National playbook for photo-ID checks and extra sign-in security codes protecting your medical privacy."
            }
          ]
        }
      ]
    },
    advancedCta: {
      title: "Want to See How It Works Under the Hood?",
      body: "Slide to Advanced View for official industry standards, legal rules, real-world failure modes, and technical message examples.",
      buttonLabel: "Switch to Advanced View →"
    }
  };

  return {
    UI,
    ACTORS,
    NETWORKS,
    COMPARISON,
    getScenario
  };
})();
