/* ==========================================================================
   Patient-Involved 3-Lens Walkthroughs (Accuracy-Verified)
   - DirectTrust: Accredited Trust Anchor Bundle (ATAB) + ONC VDT (notes legacy NATE NBB4C retired)
   - TEFCA / QHIN: Mandatory T-IAS + CSP-Signed OIDC IAL2 Claims Token + Responding Node JWKS check
   - FHIR APIs: ONC §170.315(g)(10) SMART v2 + PKCE + 3-mo refresh + UDAP Tiered OAuth idp hint
   ========================================================================== */

(function () {
  const { NETWORKS } = window.INTEROP_NETWORKS;

  /* ---------------- DIRECTTRUST — PATIENT LENSES ---------------- */
  NETWORKS.direct.patientLenses = {
    data: [
      {
        shortLabel: "Portal VDT",
        title: "Patient Triggers View/Download/Transmit (VDT) in Portal",
        protocol: "Portal Credentials + MFA",
        description:
          "The patient signs into **{{careOrg.patientPortalName}}** using their portal credentials + MFA and chooses **Transmit** to push their C-CDA Visit or Discharge Summary to an accredited personal Direct address (`eleanor.doe@phr-accredited.direct.org`).",
        facts: [
          { label: "Identity Mechanism", value: "Patient Portal Auth (AAL1 / AAL2 MFA)" },
          { label: "Portal System", value: "{{careOrg.patientPortalName}}" },
          { label: "Regulatory Driver", value: "ONC View, Download, Transmit (VDT)" },
          { label: "Payload", value: "{{scenario.payloads}}" }
        ],
        activeNodes: ["sender_org", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Login + VDT Request", packetType: "token" }
        ],
        wire: {
          label: "Patient Portal VDT Transmit Request",
          format: "Portal Session (HTTPS + MFA)",
          code: `Portal: {{careOrg.patientPortalName}}\nAuthenticated Patient: Eleanor Doe (Portal MFA Verified)\nAction: Transmit Clinical Summary (C-CDA R2.1)\nDestination Direct Address: eleanor.doe@phr-accredited.direct.org\nEncryption: Enforce DirectTrust S/MIME`,
          caption: "Under ONC VDT, certified EHR portals let patients electronically transmit a C-CDA summary to any trusted Direct address."
        }
      },
      {
        shortLabel: "Key & ATAB",
        title: "Provider HISP Resolves Patient Key & Checks Accredited Bundle (ATAB)",
        protocol: "DNS CERT + DirectTrust ATAB",
        description:
          "The {{careOrg.label}}'s HISP fetches the patient's X.509 public encryption certificate from DNS CERT / LDAP and validates it against the **DirectTrust Accredited Trust Anchor Bundle (ATAB)** (note: legacy separate consumer bundles like NATE's NBB4C were retired as consumer exchange shifted to FHIR & TEFCA).",
        facts: [
          { label: "Trust Anchor", value: "DirectTrust Accredited Bundle (ATAB)" },
          { label: "Key Lookup", value: "DNS CERT / LDAP for Consumer HISP" },
          { label: "Signing", value: "Provider Accredited X.509 Cert" },
          { label: "Encryption", value: "AES-256 S/MIME (Patient PubKey)" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert", "dt_ca"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Patient PubKey", packetType: "search" },
          { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Verify ATAB Anchor", packetType: "cert" }
        ],
        wire: {
          label: "Consumer Certificate & ATAB Validation",
          format: "DirectTrust Accredited Trust Bundle",
          code: `Target Address: eleanor.doe@phr-accredited.direct.org\nDNS CERT Lookup: Found X.509 Public Key\nTrust Anchor: DirectTrust Accredited Trust Anchor Bundle (ATAB) — VALID\nDecision: PERMIT -> Sign & Encrypt S/MIME for Patient PHR`,
          caption: "Consumer HISPs that maintain DirectTrust accreditation participate in the production ATAB just like provider HISPs."
        }
      },
      {
        shortLabel: "S/MIME Push",
        title: "Encrypted Clinical Summary Pushed to Consumer HISP",
        protocol: "SMTP + STARTTLS + S/MIME",
        description:
          "The Provider HISP transmits the signed, S/MIME-encrypted C-CDA payload directly over SMTP + TLS to the patient's **Accredited Consumer HISP** with no central message broker in between.",
        facts: [
          { label: "Hop", value: "Provider HISP → Consumer HISP" },
          { label: "Transport", value: "SMTP + STARTTLS (Port 25/587)" },
          { label: "Confidentiality", value: "End-to-End S/MIME Envelope" },
          { label: "Latency", value: "Seconds (Store & Forward)" }
        ],
        activeNodes: ["receiver_org", "receiver_hisp", "sender_hisp"],
        activeEdges: [
          { from: "receiver_org", to: "receiver_hisp", flowType: "data", label: "Portal VDT C-CDA", packetType: "envelope" },
          { from: "receiver_hisp", to: "sender_hisp", flowType: "data", label: "Encrypted S/MIME Push", packetType: "lock" }
        ],
        wire: {
          label: "VDT Outbound Direct Message",
          format: "RFC 5751 S/MIME",
          code: `From: portal-vdt@{{careOrg.id}}.direct.org\nTo:   eleanor.doe@phr-accredited.direct.org\nX-DIRECT-FINAL-DESTINATION-DELIVERY: requested\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data`,
          caption: "PHI stays encrypted end-to-end across open internet SMTP relays."
        }
      },
      {
        shortLabel: "PHR & MDN",
        title: "Consumer HISP Decrypts into PHR & Returns `processed`/`dispatched` MDN",
        protocol: "PHR Inbox + RFC 3798 MDN",
        description:
          "The Consumer HISP validates the provider's signature, emits a `processed` MDN (custodianship), decrypts the C-CDA into the patient's PHR inbox, and returns a `dispatched` MDN confirming final delivery.",
        facts: [
          { label: "Destination", value: "Patient PHR App / Webmail Inbox" },
          { label: "MDN Processed", value: "Consumer HISP accepted custody" },
          { label: "MDN Dispatched", value: "Delivered into Patient PHR mailbox" },
          { label: "Adoption Note", value: "Today most patients prefer FHIR / TEFCA" }
        ],
        activeNodes: ["sender_hisp", "sender_org", "receiver_hisp"],
        activeEdges: [
          { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Deliver to Patient PHR", packetType: "check" },
          { from: "sender_hisp", to: "receiver_hisp", flowType: "ack", label: "MDN Processed / Dispatched", packetType: "check" }
        ],
        wire: {
          label: "PHR Delivery & Audit Receipt",
          format: "RFC 3798 MDN",
          code: `PHR Inbox: eleanor.doe@phr-accredited.direct.org\nVerified Sender: {{careOrg.label}} (ATAB Accredited)\nMDN 1: processed  (Consumer HISP decrypted & verified)\nMDN 2: dispatched (Stored in Patient PHR inbox)`,
          caption: "Two-stage MDNs give the provider auditable proof of electronic HIPAA Right-of-Access fulfillment."
        }
      },
      {
        shortLabel: "Patient Share",
        title: "Patient Can Forward Records to Another Care Team",
        protocol: "Consumer → Provider Direct Push",
        description:
          "From their accredited personal Direct address, the patient (or family caregiver) can also push their C-CDA or Advance Directive directly to **{{careOrg.label}}** over the same ATAB trust fabric.",
        facts: [
          { label: "Direction", value: "Patient PHR → {{careOrg.label}} EHR" },
          { label: "Trust Fabric", value: "DirectTrust Accredited Bundle (ATAB)" },
          { label: "Limitation", value: "Push-only (patient cannot query EHRs)" },
          { label: "Modern Shift", value: "FHIR g(10) & TEFCA IAS lead patient pull" }
        ],
        activeNodes: ["sender_org", "sender_hisp", "receiver_hisp", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Patient Sends Packet", packetType: "envelope" },
          { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "ATAB S/MIME Push", packetType: "lock" },
          { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Deliver to Intake Queue", packetType: "check" }
        ],
        wire: {
          label: "Patient-Originated Inbound Direct",
          format: "Consumer-to-Provider S/MIME",
          code: `From: eleanor.doe@phr-accredited.direct.org\nTo:   {{careOrg.directAddress}}\nTrust Bundle: DirectTrust Accredited Trust Anchor Bundle (ATAB)\nAction: Routed to {{careOrg.label}} Clinical Intake Queue`,
          caption: "DirectTrust handles targeted patient-directed push, whereas FHIR g(10) and TEFCA IAS enable active patient-initiated pull."
        }
      }
    ],
    trust: [
      {
        shortLabel: "Portal Auth",
        title: "Identity via Existing Patient Portal Credentials + MFA",
        protocol: "Portal Auth (AAL1 / AAL2)",
        description:
          "For VDT pushes out of {{careOrg.label}}, no external CSP proofing is required—the provider already vetted the patient when activating **{{careOrg.patientPortalName}}**. Portal username/password + MFA establishes patient authorization.",
        facts: [
          { label: "Identity Mechanism", value: "Provider Patient Portal Login + MFA" },
          { label: "Identity Proofing", value: "Done at clinic/hospital registration" },
          { label: "Proxy Support", value: "Supports authorized family/caregiver login" },
          { label: "Enforcement", value: "Portal enforces single-patient chart scope" }
        ],
        activeNodes: ["sender_org", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Credentials + MFA", packetType: "token" }
        ],
        wire: {
          label: "Portal Session Verification",
          format: "Patient Portal IdP",
          code: `Portal: {{careOrg.patientPortalName}}\nUser: Eleanor Doe (MRN-8841209)\nMFA Method: Authenticator App / SMS\nPermission: VDT Direct Transmit = ENABLED`,
          caption: "Portal credentials bind the outbound transmission directly to a verified local MRN."
        }
      },
      {
        shortLabel: "ATAB Trust",
        title: "DirectTrust Accredited Trust Anchor Bundle (ATAB)",
        protocol: "PKCS#7 ATAB (Legacy NBB4C Retired)",
        description:
          "Today, DirectTrust maintains one primary production trust bundle—the **Accredited Trust Anchor Bundle (ATAB)**—covering accredited HISPs, CAs, and RAs (including consumer-facing accredited HISPs). Historical separate consumer bundles like **NATE's NBB4C** were phased out as patient exchange moved toward FHIR & TEFCA.",
        facts: [
          { label: "Production Bundle", value: "Accredited Trust Anchor Bundle (ATAB)" },
          { label: "Legacy Note", value: "NATE NBB4C consumer bundle retired" },
          { label: "Consumer Proofing", value: "Identity-proofed by Accredited HISP/RA" },
          { label: "Interoperability", value: "Automatic trust across all ATAB HISPs" }
        ],
        activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
        activeEdges: [
          { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Accredited X.509 Anchor", packetType: "cert" },
          { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Sync Production ATAB", packetType: "cert" }
        ],
        wire: {
          label: "DirectTrust Production Trust Bundle",
          format: "Signed PKCS#7 (ATAB)",
          code: `Active Production Bundle: DirectTrust Accredited Trust Anchor Bundle (ATAB)\nTesting Bundle:           DirectTrust Interoperability Testing Bundle\nHistorical (Retired):     NATE Blue Button for Consumers (NBB4C)\n\nRule: Accredited Consumer HISPs chain into the production ATAB.`,
          caption: "Accurate ecosystem distinction: DirectTrust never ran a permanent separate 'Patients Bundle'—NATE operated NBB4C historically before FHIR/TEFCA took over consumer pull."
        }
      },
      {
        shortLabel: "HISP Key Mgmt",
        title: "Consumer HISP Manages X.509 Keys, S/MIME & OCSP",
        protocol: "HSM Keys + S/MIME + OCSP",
        description:
          "Patients never manage raw X.509 certificates or private keys. Their Accredited Consumer HISP stores keys in HSMs, applies Sign-then-Encrypt S/MIME, and performs real-time OCSP/CRL revocation checks.",
        facts: [
          { label: "Key Custody", value: "Accredited HISP STA (HSM-backed)" },
          { label: "Encryption", value: "End-to-end S/MIME AES-256" },
          { label: "Revocation", value: "Real-time OCSP / CRL check" },
          { label: "Fail-Closed", value: "Blocks delivery if cert is untrusted" }
        ],
        activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
        activeEdges: [
          { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Peer Public Cert", packetType: "cert" },
          { from: "sender_hisp", to: "dt_ca", flowType: "trust", label: "OCSP / CRL Check", packetType: "lock" }
        ],
        wire: {
          label: "STA Cryptographic Enforcement",
          format: "PKIX Validation Log",
          code: `Sender:   eleanor.doe@phr-accredited.direct.org\nReceiver: {{careOrg.directAddress}}\n[PASS] Chains to DirectTrust ATAB\n[PASS] OCSP Status: GOOD -> Sign & Encrypt S/MIME`,
          caption: "Every Direct message receives identical end-to-end cryptographic S/MIME protection."
        }
      },
      {
        shortLabel: "MDN Proof",
        title: "Two-Stage MDN Delivery Assurance (`processed` & `dispatched`)",
        protocol: "Direct Delivery Notification IG",
        description:
          "The Receiving HISP issues a `processed` MDN when it decrypts and assumes custodianship, followed by a `dispatched` MDN (when `X-DIRECT-FINAL-DESTINATION-DELIVERY` is requested) once delivered to the end inbox.",
        facts: [
          { label: "Processed MDN", value: "Custody transferred to Receiver HISP" },
          { label: "Dispatched MDN", value: "Final delivery to EHR / PHR inbox" },
          { label: "Non-Repudiation", value: "Signed S/MIME + Signed MDNs" },
          { label: "Spam Isolation", value: "Public internet email cannot penetrate" }
        ],
        activeNodes: ["sender_hisp", "receiver_hisp", "receiver_org"],
        activeEdges: [
          { from: "sender_hisp", to: "receiver_hisp", flowType: "trust", label: "Signed & Encrypted", packetType: "lock" },
          { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Dispatched to Inbox", packetType: "check" }
        ],
        wire: {
          label: "Inbound Audit & MDN Log",
          format: "RFC 3798 MDN Trail",
          code: `Message-ID: <20261127.pat91@phr-accredited.direct.org>\nATAB Verified: PASS\nMDN 1: processed  (Receiver HISP took custody)\nMDN 2: dispatched (Delivered to {{careOrg.label}} Intake)`,
          caption: "Auditable MDN receipts distinguish DirectTrust sharply from unverified consumer email or analog fax."
        }
      }
    ],
    directory: [
      {
        shortLabel: "Provision PHR",
        title: "Accredited Consumer HISP Provisions Personal Direct Address",
        protocol: "Consumer HISP + DNS CERT",
        description:
          "The patient's Accredited Consumer HISP provisions an identity-proofed Direct address (`eleanor.doe@phr-accredited.direct.org`) and publishes its X.509 public certificate to DNS CERT / LDAP.",
        facts: [
          { label: "Authoritative", value: "Consumer HISP owns its DNS domain" },
          { label: "Privacy Rule", value: "Patient addresses kept off public scrapes" },
          { label: "Public Key Host", value: "DNS CERT (Type 37) / LDAP" },
          { label: "Portability", value: "Works across any ONC-certified portal" }
        ],
        activeNodes: ["sender_org", "sender_hisp", "dns_cert"],
        activeEdges: [
          { from: "sender_org", to: "sender_hisp", flowType: "dir", label: "Provision Personal Addr", packetType: "search" },
          { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Publish Public X.509", packetType: "cert" }
        ],
        wire: {
          label: "Personal Direct Address Provisioning",
          format: "Consumer HISP Record",
          code: `Patient Address: eleanor.doe@phr-accredited.direct.org\nDirectory Visibility: Private Consumer Address\nDNS CERT Record: PUBLISHED (Allows Provider HISPs to encrypt)`,
          caption: "Patient Direct addresses stay private while their public encryption certificate is discoverable via DNS."
        }
      },
      {
        shortLabel: "Enter Address",
        title: "Patient Supplies Address in Portal (or Finds Provider in Directory)",
        protocol: "Portal VDT / Aggregated Directory",
        description:
          "Because patient addresses are private, the patient enters their Direct address inside **{{careOrg.patientPortalName}}**. When pushing records *to* a provider, they look up **{{careOrg.label}}** via the **DirectTrust Aggregated Directory**.",
        facts: [
          { label: "To Patient", value: "Patient enters own Direct address in portal" },
          { label: "To Provider", value: "Lookup via DirectTrust Aggregated Dir" },
          { label: "Provider Addr", value: "{{careOrg.directAddress}}" },
          { label: "No Patient MPI", value: "Routes to address, not national MPI" }
        ],
        activeNodes: ["sender_org", "dt_dir", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "dt_dir", flowType: "dir", label: "Find Provider Address", packetType: "search" },
          { from: "sender_org", to: "receiver_org", flowType: "dir", label: "Supply Personal Addr", packetType: "envelope" }
        ],
        wire: {
          label: "Address Discovery Split",
          format: "Direct Addressing",
          code: `Provider -> Patient: Patient enters eleanor.doe@phr-accredited.direct.org in Portal\nPatient -> Provider: PHR queries DirectTrust Directory -> {{careOrg.directAddress}}`,
          caption: "Patients control who has their personal Direct address while still locating verified clinical destinations."
        }
      },
      {
        shortLabel: "DNS CERT",
        title: "Real-Time Public Key Resolution via DNS CERT / LDAP",
        protocol: "RFC 4398 DNS CERT / LDAP",
        description:
          "Before transmitting PHI, the sending HISP queries the destination domain's authoritative DNS CERT (Type 37) record or LDAP server to fetch the exact X.509 public encryption key.",
        facts: [
          { label: "Lookup Order", value: "Address-bound cert → Domain-bound fallback" },
          { label: "Authoritative", value: "Destination HISP DNS zone" },
          { label: "Validation", value: "Checked against DirectTrust ATAB" },
          { label: "Scalability", value: "Decentralized global DNS lookup" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "DNS Type 37 (CERT)", packetType: "cert" }
        ],
        wire: {
          label: "Consumer Domain DNS CERT Query",
          format: "DNS RFC 4398",
          code: `;; QUESTION:\neleanor.doe.phr-accredited.direct.org.  IN  CERT\n\n;; ANSWER:\n3600 IN CERT PKIX 0 5 ( MIIG2DCCBcCgAwIB... [Patient Public Key] )`,
          caption: "Global DNS CERT lets any hospital HISP encrypt directly for an accredited consumer HISP with zero bilateral setup."
        }
      },
      {
        shortLabel: "MX Route",
        title: "DNS MX Routes Encrypted Message to Destination HISP",
        protocol: "DNS MX → SMTP Gateway",
        description:
          "Standard DNS MX records resolve the destination HISP's SMTP mail exchanger endpoint, completing decentralized peer-to-peer routing.",
        facts: [
          { label: "Routing Record", value: "DNS MX (Mail Exchanger)" },
          { label: "Intermediaries", value: "Zero central routing hub" },
          { label: "Zero Lock-In", value: "Works across competing EHR & PHR HISPs" },
          { label: "MDN Return", value: "Routed back via reverse DNS MX" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert", "sender_hisp"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "DNS MX Lookup", packetType: "search" },
          { from: "receiver_hisp", to: "sender_hisp", flowType: "data", label: "Route to Consumer MX", packetType: "envelope" }
        ],
        wire: {
          label: "DNS MX Resolution",
          format: "DNS MX Record",
          code: `phr-accredited.direct.org.  300  IN  MX  10 mx1.consumer-hisp.org.`,
          caption: "Standard DNS MX + CERT makes DirectTrust completely decentralized at runtime."
        }
      }
    ]
  };

  /* ---------------- TEFCA / QHIN — PATIENT (IAS) LENSES ---------------- */
  NETWORKS.tefca.patientLenses = {
    data: [
      {
        shortLabel: "IAL2 Proof",
        title: "Patient Completes NIST IAL2 Proofing & Receives OIDC Claims Token",
        protocol: "NIST 800-63-3 IAL2 + OIDC JWT",
        description:
          "Inside a TEFCA Individual Access Services (IAS) app, the patient verifies their identity ONCE via an **RCE-approved Credential Service Provider (CSP like CLEAR or ID.me)** to **NIST SP 800-63-3 IAL2** (gov photo ID + biometric liveness) + **AAL2** MFA. The CSP mints a signed **OIDC IAL2 Claims Token** (JWT).",
        facts: [
          { label: "Identity Proofing", value: "NIST SP 800-63-3 IAL2 (Gov ID + Liveness)" },
          { label: "Authentication", value: "NIST SP 800-63-3 AAL2 (MFA / Passkey)" },
          { label: "Cryptographic Proof", value: "CSP-Signed OIDC IAL2 Claims Token (JWT)" },
          { label: "Consent", value: "TEFCA IAS SOP Plain-Language Consent" }
        ],
        activeNodes: ["sender_org", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "rce_gov", flowType: "trust", label: "Gov ID + Biometric (IAL2)", packetType: "cert", curve: -125, labelDy: -34 },
          { from: "rce_gov", to: "sender_org", flowType: "ack", label: "Signed OIDC IAL2 Claims Token", packetType: "token", curve: 45, labelDy: 24 }
        ],
        wire: {
          label: "CSP-Signed OIDC IAL2 Claims Token (JWT)",
          format: "TEFCA IAS SOP — OIDC JWT",
          code: `// Signed by RCE-Approved CSP (verified via CSP JWKS endpoint):\n{\n  "iss": "https://idp.accredited-csp.org",\n  "ial": "http://idmanagement.gov/ns/assurance/ial/2",\n  "aal": "http://idmanagement.gov/ns/assurance/aal/2",\n  "given_name": "Eleanor", "family_name": "Doe",\n  "birthdate": "1948-06-14", "postal_code": "44106"\n}`,
          caption: "This signed OIDC IAL2 Claims Token travels with the T-IAS query so Responding Nodes can verify patient identity directly."
        }
      },
      {
        shortLabel: "T-IAS Query",
        title: "IAS App Bundles CSP Token into `T-IAS` Query to Initiating QHIN",
        protocol: "SAML XP=T-IAS + OIDC Token",
        description:
          "The IAS Provider app bundles the **CSP-signed OIDC IAL2 Claims Token** and verified demographics into a **`T-IAS`** query (TEFCA XP OID `2.16.840.1.113883.3.7204.1.5.2.1`) and sends it to its Initiating QHIN, which resolves target QHINs from the **RCE Directory**.",
        facts: [
          { label: "Exchange Purpose", value: "T-IAS (Mandatory & Fee-Free)" },
          { label: "XP Code OID", value: "2.16.840.1.113883.3.7204.1.5.2.1" },
          { label: "Token Carried", value: "Signed CSP OIDC IAL2 Claims Token" },
          { label: "Patient Win", value: "1 verified ID replaces 10+ portals" }
        ],
        activeNodes: ["sender_org", "init_qhin", "rce_dir"],
        activeEdges: [
          { from: "sender_org", to: "init_qhin", flowType: "data", label: "T-IAS + OIDC IAL2 Token", packetType: "token" },
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Lookup Responding QHINs", packetType: "search" }
        ],
        wire: {
          label: "TEFCA T-IAS Exchange Purpose Header",
          format: "SAML 2.0 + OIDC IAL2 Token",
          code: `<PurposeOfUse code="T-IAS"\n  codeSystem="2.16.840.1.113883.3.7204.1.5.2.1"\n  displayName="Individual Access Services"/>\n<IAL2ClaimsToken>eyJhbGciOiJSUzI1NiIsImtpZCI6ImNzcC0yNiJ9...</IAL2ClaimsToken>`,
          caption: "Under TEFCA Common Agreement v2.1, T-IAS is a mandatory, fee-free Exchange Purpose."
        }
      },
      {
        shortLabel: "JWKS Verify",
        title: "Responding Node Validates CSP Token via Public JWKS & Honors Mandate",
        protocol: "TEFCA mTLS + CSP JWKS Check",
        description:
          "Over mutual TLS, the Responding QHIN/Node verifies the IAS Provider in the RCE Directory AND **validates the OIDC IAL2 Claims Token signature directly against the CSP's public JWKS endpoint**. Once validated, **{{careOrg.label}}** is legally required to respond.",
        facts: [
          { label: "Transport", value: "QHIN-to-QHIN Mutual TLS (TEFCA PKI)" },
          { label: "Cryptographic Check", value: "Verify JWT via CSP Public JWKS" },
          { label: "Directory Gate", value: "Confirm active IAS Provider in RCE Dir" },
          { label: "Mandatory Rule", value: "Responding Org MUST honor T-IAS" }
        ],
        activeNodes: ["init_qhin", "resp_qhin", "rce_dir", "rce_gov"],
        activeEdges: [
          { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "XCPD + T-IAS + OIDC JWT", packetType: "lock" },
          { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Listing", packetType: "search" },
          { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "CSP JWKS Key Verify", packetType: "cert" }
        ],
        wire: {
          label: "Responding Node JWKS & Policy Gate",
          format: "TEFCA IAS SOP Verification",
          code: `1. RCE Directory: Initiator is APPROVED IAS Provider [PASS]\n2. CSP JWKS Fetch: https://idp.accredited-csp.org/.well-known/jwks.json\n3. OIDC IAL2 Token Signature & Expiry: VALID [PASS]\n4. Query Demographics === Signed JWT Claims: MATCH [PASS]\nMandate: RESPONSE REQUIRED (Fee-Free under Common Agreement v2.1)`,
          caption: "Validating the CSP's signature directly via JWKS gives Responding Nodes independent cryptographic proof of IAL2."
        }
      },
      {
        shortLabel: "MPI & Fetch",
        title: "MPI Matches IAL2 Demographics & Fetches Clinical Records",
        protocol: "MPI Match → XCA / Facilitated FHIR",
        description:
          "The Responding QHIN's MPI/RLS matches the CSP-verified government-ID demographics against **{{careOrg.label}}**'s patient index. Once correlated, {{careOrg.label}} releases C-CDA documents or Facilitated FHIR resources.",
        facts: [
          { label: "Source Org", value: "{{careOrg.label}}" },
          { label: "Matching", value: "High-precision match on IAL2 Gov-ID" },
          { label: "Payloads", value: "{{scenario.payloads}}" },
          { label: "Privacy Filter", value: "Excludes restricted psychotherapy notes" }
        ],
        activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
        activeEdges: [
          { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Match IAL2 Demographics", packetType: "search" },
          { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Retrieve Patient Records", packetType: "bundle" }
        ],
        wire: {
          label: "Patient Record Retrieval",
          format: "XCA Retrieve / Facilitated FHIR",
          code: `Responding Org: {{careOrg.label}} (OID: {{careOrg.oid}})\nMPI Match: MRN-8841209 (99.8% match on IAL2 Gov-ID claims)\nReleased: Discharge Summaries, Labs, Meds, Immunizations\nAudit Log: Recorded as HIPAA Right of Access (T-IAS)`,
          caption: "Even if the patient never activated a portal at this hospital or SNF, TEFCA IAS still locates and delivers their chart."
        }
      },
      {
        shortLabel: "App Delivery",
        title: "Longitudinal Chart Consolidated in Patient's IAS App",
        protocol: "Encrypted Return to IAS App",
        description:
          "Clinical documents and FHIR bundles flow back through the QHIN chain into the patient's IAS app, uniting records from Acute Hospitals, Ambulatory clinics, and LTPAC facilities in one timeline.",
        facts: [
          { label: "Return Path", value: "{{careOrg.shortLabel}} → QHINs → IAS App" },
          { label: "Patient Control", value: "View, Export, or Delete anytime" },
          { label: "Caregiver Proxy", value: "Supports authorized legal representative" },
          { label: "Audit Trail", value: "ATNA / AuditEvent logged end-to-end" }
        ],
        activeNodes: ["receiver_org", "resp_qhin", "init_qhin", "sender_org"],
        activeEdges: [
          { from: "receiver_org", to: "resp_qhin", flowType: "ack", label: "Clinical Bundle", packetType: "envelope" },
          { from: "resp_qhin", to: "init_qhin", flowType: "ack", label: "Return IAS Payload", packetType: "bundle" },
          { from: "init_qhin", to: "sender_org", flowType: "ack", label: "Display in Health Wallet", packetType: "check" }
        ],
        wire: {
          label: "Consolidated Patient Timeline",
          format: "IAS App Response Summary",
          code: `Patient App: Consumer Health Wallet (IAL2 Verified)\nRecords Consolidated from {{careOrg.label}}:\n  - 2 Discharge / Transfer Summaries (C-CDA)\n  - 14 Active & Historical Medications\n  - Recent Lab & Functional Status Observations`,
          caption: "TEFCA IAS combines national reach with standardized NIST IAL2 proofing—eliminating portal-by-portal logins."
        }
      }
    ],
    trust: [
      {
        shortLabel: "NIST IAL2",
        title: "Remote Identity Proofing at NIST SP 800-63-3 IAL2 via Approved CSP",
        protocol: "CSP Proofing (Gov ID + Liveness)",
        description:
          "Under the TEFCA IAS Implementation SOP, IAS Providers must contract with an **RCE-approved Credential Service Provider (CSP)** to proof patients to **NIST SP 800-63-3 IAL2** (gov photo ID + biometric selfie liveness match) and mint a signed **OIDC IAL2 Claims Token**.",
        facts: [
          { label: "Standard", value: "NIST SP 800-63-3 IAL2 Mandatory" },
          { label: "Evidence", value: "Gov Photo ID + Biometric Liveness" },
          { label: "Artifact", value: "Signed OIDC IAL2 Claims Token (JWT)" },
          { label: "CSP Approval", value: "Vetted by RCE-selected approval org" }
        ],
        activeNodes: ["sender_org", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "rce_gov", flowType: "trust", label: "IAL2 Identity Proofing", packetType: "cert", curve: -125, labelDy: -34 },
          { from: "rce_gov", to: "sender_org", flowType: "ack", label: "OIDC IAL2 Claims Token", packetType: "token", curve: 45, labelDy: 24 }
        ],
        wire: {
          label: "NIST IAL2 Identity Proofing Receipt",
          format: "CSP OIDC Claims Token",
          code: `CSP: CLEAR / ID.me (RCE-Approved CSP)\nDocument Verified: US Driver's License (Authentic + Unexpired)\nBiometric Check:   3D Liveness Selfie Match = 99.6% PASS\nSigned JWT Claims: ial=2, aal=2 (Verifiable via CSP JWKS)`,
          caption: "Cryptographically signed OIDC tokens prevent identity-theft queries across national QHINs."
        }
      },
      {
        shortLabel: "AAL2 & Consent",
        title: "NIST AAL2 MFA & TEFCA IAS SOP Consumer Privacy Rules",
        protocol: "NIST 800-63-3 AAL2 + IAS SOP",
        description:
          "Ongoing app logins require **NIST AAL2** MFA (Passkey/FIDO2 or TOTP). Even if the consumer IAS app is *non-HIPAA*, TEFCA's **IAS SOP** contractually enforces plain-language privacy notices, explicit consent, encryption, and mandatory user data deletion rights.",
        facts: [
          { label: "Session Auth", value: "NIST SP 800-63-3 AAL2 (MFA / Passkey)" },
          { label: "Non-HIPAA Guard", value: "IAS SOP enforces strict consumer privacy" },
          { label: "Secondary Use", value: "Explicit opt-in required; no silent sale" },
          { label: "Right to Delete", value: "Patient can demand full app data erasure" }
        ],
        activeNodes: ["sender_org", "init_qhin", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "init_qhin", flowType: "trust", label: "AAL2 Session + Consent", packetType: "lock" },
          { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "IAS SOP Terms Flow-Down", packetType: "cert" }
        ],
        wire: {
          label: "TEFCA IAS Consent Attestation",
          format: "IAS SOP Authorization",
          code: `User Auth: AAL2 (WebAuthn Passkey Verified)\nIAS SOP Privacy Notice Accepted: YES\nIndividual Right to Delete: ENABLED`,
          caption: "The TEFCA IAS SOP closes the consumer-app privacy gap contractually through Common Agreement v2.1 flow-downs."
        }
      },
      {
        shortLabel: "mTLS & JWKS",
        title: "TEFCA PKI mTLS + Responding Node Validates CSP JWKS Signature",
        protocol: "RCE PKI mTLS + CSP JWKS",
        description:
          "Between QHINs, TEFCA enforces RCE-issued X.509 **Mutual TLS (mTLS)** plus `T-IAS` SAML assertions carrying the **CSP-signed OIDC IAL2 Claims Token**. Responding Nodes independently verify the token's signature against the CSP's public **JWKS** endpoint.",
        facts: [
          { label: "Transport", value: "Mutual TLS (TEFCA RCE Root CA)" },
          { label: "XP Code", value: "T-IAS (OID 2.16.840.1.113883.3.7204.1.5.2.1)" },
          { label: "Independent Check", value: "Responding Node verifies CSP JWKS" },
          { label: "Binding", value: "Query demographics must match JWT" }
        ],
        activeNodes: ["init_qhin", "resp_qhin", "rce_gov"],
        activeEdges: [
          { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "mTLS + T-IAS + OIDC JWT", packetType: "lock" },
          { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "CSP Public JWKS Verify", packetType: "cert" }
        ],
        wire: {
          label: "Responding Node Cryptographic Check",
          format: "mTLS + OIDC JWKS Validation",
          code: `mTLS Peer: Verified against TEFCA RCE Production CA\nXP Code:   T-IAS (2.16.840.1.113883.3.7204.1.5.2.1)\nJWKS Key:  Fetched from CSP public /.well-known/jwks.json -> VALID`,
          caption: "Responding Nodes don't just take an app's word for IAL2—they verify the CSP's digital signature directly."
        }
      },
      {
        shortLabel: "Mandate & Audit",
        title: "Mandatory Fee-Free Response & Immutable Audit Trail",
        protocol: "Common Agreement v2.1 + AuditEvent",
        description:
          "Once the RCE Directory listing and CSP OIDC token pass validation, **{{careOrg.label}}** is **contractually obligated** to return records fee-free under Common Agreement v2.1, with immutable ATNA / FHIR `AuditEvent` logging.",
        facts: [
          { label: "Policy Gate", value: "RCE Directory confirms IAS eligibility" },
          { label: "Required Duty", value: "Mandatory, fee-free T-IAS response" },
          { label: "Audit Log", value: "IHE ATNA / FHIR AuditEvent" },
          { label: "RCE Oversight", value: "Misuse triggers QHIN/IAS suspension" }
        ],
        activeNodes: ["resp_qhin", "rce_dir", "receiver_org", "rce_gov"],
        activeEdges: [
          { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Listing", packetType: "search" },
          { from: "resp_qhin", to: "receiver_org", flowType: "ack", label: "Authorized T-IAS Release", packetType: "check" }
        ],
        wire: {
          label: "Immutable IAS Disclosure Audit",
          format: "FHIR AuditEvent / ATNA",
          code: `Event: TEFCA-IAS-Retrieve | Outcome: SUCCESS\nPatient: Eleanor Doe (CSP IAL2 Token Verified)\nSource:  {{careOrg.label}} ({{careOrg.oid}})`,
          caption: "Continuous logging gives patients full transparency into when and where their records were accessed."
        }
      }
    ],
    directory: [
      {
        shortLabel: "IAS Listing",
        title: "RCE Directory Registers Approved IAS Providers",
        protocol: "RCE Directory IAS Flag",
        description:
          "Before a consumer app can submit `T-IAS` queries, its QHIN vets its IAS SOP compliance and CSP contract, then publishes the app into the **RCE Directory** with an explicit **Authorized IAS Provider** flag.",
        facts: [
          { label: "Authoritative", value: "The Sequoia Project (RCE Directory)" },
          { label: "Entry Type", value: "IAS Participant / Subparticipant" },
          { label: "Verified Flag", value: "Authorized XP: [T-IAS]" },
          { label: "Revocation", value: "Removed from RCE Dir = instant block" }
        ],
        activeNodes: ["rce_gov", "rce_dir", "init_qhin"],
        activeEdges: [
          { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Approve IAS Provider", packetType: "cert" },
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Publish IAS Node OID", packetType: "bundle" }
        ],
        wire: {
          label: "RCE Directory IAS Provider Entry",
          format: "FHIR Organization (RCE Dir)",
          code: `{\n  "resourceType": "Organization",\n  "name": "Consumer Health Wallet (IAS)",\n  "tefcaRole": "IAS_PROVIDER",\n  "authorizedExchangePurposes": ["T-IAS"],\n  "cspProofingLevel": "NIST-800-63-3-IAL2"\n}`,
          caption: "Responding QHINs rely on the RCE Directory as the single source of truth for vetted IAS apps."
        }
      },
      {
        shortLabel: "National Fan-Out",
        title: "Initiating QHIN Resolves All 11 Designated QHINs via RCE Dir",
        protocol: "RCE Directory Endpoint Sync",
        description:
          "Unlike FHIR (where the patient manually picks each hospital), the Initiating QHIN uses its mirrored **RCE Directory** to fan out across all 11 Designated QHINs—covering Health Systems, Ambulatory (e.g., eClinicalWorks, CommonWell), and LTPAC (e.g., Kno2, Netsmart).",
        facts: [
          { label: "Org Discovery", value: "Automatic across 11 Designated QHINs" },
          { label: "LTPAC & Amb.", value: "Discoverable via Subparticipant tree" },
          { label: "Zero Portal Pick", value: "Patient doesn't need to recall every clinic" },
          { label: "Cache Speed", value: "Sub-millisecond local QHIN routing" }
        ],
        activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
        activeEdges: [
          { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "All Peer QHIN Endpoints", packetType: "bundle" },
          { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Targeted / National Query", packetType: "search" }
        ],
        wire: {
          label: "National QHIN Fan-Out Table",
          format: "RCE Directory Cache",
          code: `Resolved Target QHINs for T-IAS Discovery:\n  [1] Epic Nexus / Oracle Health Info Network -> Acute Hospitals\n  [2] eClinicalWorks / CommonWell / eHealth Exchange -> Ambulatory & Regional\n  [3] Kno2 / Netsmart -> Post-Acute & LTPAC ({{careOrg.oid}})`,
          caption: "One RCE Directory connects patient apps across Acute, Ambulatory, and LTPAC organizations nationwide."
        }
      },
      {
        shortLabel: "IAL2 MPI Match",
        title: "Local MPI / RLS Locates Patient Using CSP-Verified Demographics",
        protocol: "XCPD / FHIR $match",
        description:
          "TEFCA builds no centralized patient database. Instead, each Responding QHIN queries its distributed **MPI / RLS** using the patient's CSP-verified IAL2 demographics to locate matching local MRNs.",
        facts: [
          { label: "Patient Index", value: "Distributed MPI / RLS (Privacy-First)" },
          { label: "Match Advantage", value: "Gov-ID IAL2 fields raise match precision" },
          { label: "Returned Key", value: "Local MRN + HomeCommunityID" },
          { label: "No Portal Acct", value: "Works even without an active portal" }
        ],
        activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
        activeEdges: [
          { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Match IAL2 Gov-ID Fields", packetType: "search" },
          { from: "mpi_rls", to: "receiver_org", flowType: "ack", label: "Locate Local MRN", packetType: "check" }
        ],
        wire: {
          label: "Distributed Patient Record Location",
          format: "MPI / RLS Correlation",
          code: `Query Input (CSP JWT Claims): Eleanor Doe | 1948-06-14 | 44106\nMatched Facility: {{careOrg.label}}\nLocal MRN: MRN-8841209 | HomeCommunityID: {{careOrg.oid}}`,
          caption: "Clean government-ID demographics from the CSP IAL2 token dramatically improve cross-EHR matching."
        }
      },
      {
        shortLabel: "Facilitated FHIR",
        title: "RCE Directory Also Resolves Direct FHIR Endpoints (QTF v2.1)",
        protocol: "TEFCA Facilitated FHIR",
        description:
          "Under **QTF v2.1 Facilitated FHIR**, the RCE Directory also publishes participating FHIR R4 Base URLs (`{{careOrg.fhirEndpoint}}`) so IAS apps can scale from C-CDA document pulls to discrete US Core FHIR JSON queries using UDAP.",
        facts: [
          { label: "Classic Path", value: "QHIN-brokered IHE XCPD / XCA" },
          { label: "Modern Path", value: "Facilitated FHIR via RCE Dir URL" },
          { label: "FHIR Endpoint", value: "{{careOrg.fhirEndpoint}}" },
          { label: "Unified Auth", value: "TEFCA UDAP / OAuth trust fabric" }
        ],
        activeNodes: ["rce_dir", "init_qhin", "receiver_org"],
        activeEdges: [
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Facilitated FHIR URL", packetType: "json" }
        ],
        wire: {
          label: "Dual-Protocol RCE Endpoint Record",
          format: "RCE Directory QTF v2.1",
          code: `Organization: {{careOrg.label}}\n  XCA Gateway:      https://qhin.tefca.org/iti38\n  Facilitated FHIR: {{careOrg.fhirEndpoint}}`,
          caption: "QTF v2.1 bridges legacy hospital XCA gateways and modern Facilitated FHIR APIs under one national directory."
        }
      }
    ]
  };

  /* ---------------- FHIR APIs — PATIENT (ONC g(10) SMART) LENSES ---------------- */
  NETWORKS.fhir.patientLenses = {
    data: [
      {
        shortLabel: "Pick Provider",
        title: "Patient Selects {{careOrg.label}} & App Discovers OAuth URLs",
        protocol: "Endpoint Dir + .well-known",
        description:
          "Inside a consumer app (e.g., Apple Health or CommonHealth), the patient picks **{{careOrg.label}}**. The app resolves the ONC `§170.315(g)(10)` FHIR Base URL and calls `/.well-known/smart-configuration` to discover the Portal's OAuth endpoints.",
        facts: [
          { label: "Consumer App", value: "Apple Health / CommonHealth / PHR" },
          { label: "Target Endpoint", value: "{{careOrg.fhirEndpoint}}" },
          { label: "Mandate", value: "ONC §170.315(g)(10) & CMS Patient Access" },
          { label: "Discovery", value: "GET /.well-known/smart-configuration" }
        ],
        activeNodes: ["sender_org", "fhir_client", "fhir_dir", "fhir_server"],
        activeEdges: [
          { from: "sender_org", to: "fhir_client", flowType: "data", label: "Select Care Org", packetType: "search" },
          { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Resolve g(10) URL", packetType: "search" },
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: ".well-known/smart-config", packetType: "json" }
        ],
        wire: {
          label: "SMART Standalone Patient Discovery",
          format: "GET /.well-known/smart-configuration",
          code: `Selected Org: {{careOrg.label}}\nFHIR R4 Base: {{careOrg.fhirEndpoint}}\n\nDiscovered Auth Endpoints:\n  authorization_endpoint: "{{careOrg.fhirEndpoint}}/oauth2/authorize"\n  token_endpoint:         "{{careOrg.fhirEndpoint}}/oauth2/token"\n  code_challenge_methods: ["S256"] (PKCE Required)`,
          caption: "Public certified endpoint bundles let consumer apps list thousands of providers and payers automatically."
        }
      },
      {
        shortLabel: "Portal Login",
        title: "OAuth 2.0 + PKCE Redirect to Patient Portal Login",
        protocol: "OAuth 2.0 Auth Code + PKCE",
        description:
          "The app opens a secure system browser redirected to **{{careOrg.patientPortalName}}** with a PKCE `code_challenge`. The patient signs in with **Portal credentials + MFA** (or passes an `idp` hint under **UDAP Tiered OAuth** to reuse an external IAL2 IdP)—the app never sees their password.",
        facts: [
          { label: "Credential Used", value: "{{careOrg.patientPortalName}} Login + MFA" },
          { label: "Why No IAL2 Needed", value: "Portal identity already vetted by org" },
          { label: "Tiered OAuth", value: "Optional `idp` hint delegates to IAL2 IdP" },
          { label: "PKCE Security", value: "SHA-256 challenge stops code theft" }
        ],
        activeNodes: ["sender_org", "fhir_client", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Redirect + PKCE Challenge", packetType: "lock" },
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Login + MFA", packetType: "token", curve: 54 }
        ],
        wire: {
          label: "SMART Patient Authorization Redirect",
          format: "OAuth 2.0 + PKCE (RFC 7636)",
          code: `GET /oauth2/authorize?response_type=code\n  &client_id=consumer-health-app\n  &scope=launch/patient openid fhirUser offline_access\n         patient/Patient.rs patient/MedicationRequest.rs\n         patient/Observation.rs patient/DocumentReference.rs\n  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\n  &code_challenge_method=S256`,
          caption: "Authentication happens strictly on the organization's hosted Portal IdP—preventing password phishing."
        }
      },
      {
        shortLabel: "Grant Scopes",
        title: "Patient Approves Granular USCDI Scopes & Gets 3-Month Refresh Token",
        protocol: "SMART v2 Patient Consent",
        description:
          "The Portal displays granular consent checkboxes (Meds, Labs, Allergies, Notes, or Claims). Once approved, the app exchanges the code + PKCE `code_verifier` for a **patient-scoped Bearer token** plus a **minimum 3-month refresh token** (mandated under ONC `g(10)` for native/confidential apps).",
        facts: [
          { label: "Scope Syntax", value: "patient/<Resource>.rs (Single Patient)" },
          { label: "User Control", value: "Granular checkboxes + 24/7 revocation" },
          { label: "Token Binding", value: "Locked strictly to patient: pat-8841" },
          { label: "Refresh Mandate", value: "Min 3-month refresh token (ONC g(10))" }
        ],
        activeNodes: ["auth_server", "fhir_client"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Code + PKCE Verifier", packetType: "token" },
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Patient-Scoped Token", packetType: "token" }
        ],
        wire: {
          label: "Patient-Scoped Token Response",
          format: "SMART App Launch v2.0.0",
          code: `{\n  "access_token": "eyJhbGciOiJSUzI1NiIs...",\n  "token_type": "Bearer",\n  "expires_in": 3600,\n  "refresh_token": "rt_9a81f2c... (valid >= 90 days)",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/Observation.rs"\n}`,
          caption: "The `patient` claim locks this token exclusively to Eleanor Doe's patient compartment."
        }
      },
      {
        shortLabel: "Direct Pull",
        title: "Consumer App Pulls Discrete USCDI v3 Resources Directly",
        protocol: "Direct HTTPS TLS 1.3 REST",
        description:
          "With the patient-scoped Bearer token, the consumer app queries **{{careOrg.label}}**'s FHIR R4 API Server directly over TLS 1.3—pulling structured USCDI v3 clinical resources (or CARIN Blue Button claims from payers) with no message broker hop.",
        facts: [
          { label: "Connection", value: "Direct App → FHIR Server (TLS 1.3)" },
          { label: "Compartment Guard", value: "Rejects any other patient ID (403)" },
          { label: "Payloads", value: "{{scenario.payloads}}" },
          { label: "Latency", value: "Sub-second discrete JSON" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "GET /Observation?patient=pat-8841", packetType: "json" },
          { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Query Patient Compartment", packetType: "search" }
        ],
        wire: {
          label: "Patient Compartment API Call",
          format: "HTTP/2 FHIR R4 GET",
          code: `GET {{careOrg.fhirEndpoint}}/Observation?patient=pat-8841&category=laboratory\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIs... (patient=pat-8841)\nAccept: application/fhir+json`,
          caption: "The FHIR API Gateway enforces single-patient compartment isolation on every call."
        }
      },
      {
        shortLabel: "App Sync",
        title: "Structured Records Synced to Patient's Device",
        protocol: "200 OK USCDI v3 JSON Bundle",
        description:
          "The FHIR R4 Server returns standardized JSON directly to the consumer app. The patient gets interactive lab trends, medication lists, and EOBs—and can revoke app access in one click from their Portal.",
        facts: [
          { label: "Payload", value: "Discrete FHIR JSON (RxNorm / LOINC)" },
          { label: "Background Sync", value: "Auto-refreshes via >=3-mo refresh token" },
          { label: "Revocation", value: "1-click revoke in Patient/Member Portal" },
          { label: "Tradeoff vs TEFCA", value: "Must connect each portal 1-by-1" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_client", "sender_org"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "USCDI v3 Resources", packetType: "json" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "200 OK FHIR Bundle", packetType: "json" },
          { from: "fhir_client", to: "sender_org", flowType: "ack", label: "Render Health Record", packetType: "check" }
        ],
        wire: {
          label: "Patient Device Sync & Portal Revocation",
          format: "Consumer App Summary",
          code: `Synced from {{careOrg.label}}:\n  [✓] 6 Active Medications (RxNorm coded)\n  [✓] 18 Lab Observations (LOINC coded)\n  [✓] Discharge Summary / EOB Resources\nPortal Security: Listed under "Connected Apps" (Revocable 24/7)`,
          caption: "FHIR g(10) gives patients the richest discrete data today, while TEFCA IAS eliminates logging into separate portals."
        }
      }
    ],
    trust: [
      {
        shortLabel: "Portal vs UDAP",
        title: "Identity: Patient Portal Auth vs. UDAP Tiered OAuth (`idp` Hint)",
        protocol: "Portal OIDC / UDAP Tiered OAuth",
        description:
          "Standard ONC `g(10)` relies on **{{careOrg.patientPortalName}}** credentials + MFA (no external IAL2 needed since the org vetted the patient at registration). Under **UDAP Tiered OAuth**, the app passes an `idp` URI hint and the FHIR server validates the external IAL2 IdP via `{idp}/.well-known/udap` before delegating login.",
        facts: [
          { label: "Standard Today", value: "Patient Portal Login + MFA (OIDC)" },
          { label: "Tiered OAuth", value: "Client sends `idp` hint → IdP /.well-known/udap" },
          { label: "Zero Password Share", value: "App redirects to hosted Portal / IdP" },
          { label: "Proxy Accounts", value: "Supports portal-vetted caregiver proxies" }
        ],
        activeNodes: ["sender_org", "auth_server", "ca_udap"],
        activeEdges: [
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Login + MFA", packetType: "token", curve: 54 },
          { from: "ca_udap", to: "auth_server", flowType: "trust", label: "UDAP Tiered IdP Verify", packetType: "cert" }
        ],
        wire: {
          label: "Two Patient Identity Paths in FHIR",
          format: "SMART v2 + UDAP Tiered OAuth",
          code: `Path A (Standard g(10)): {{careOrg.patientPortalName}} Login + MFA\nPath B (UDAP Tiered OAuth):\n  1. App sends &idp=https://idp.accredited-csp.org\n  2. Auth Server checks https://idp.accredited-csp.org/.well-known/udap\n  3. Delegates login to trusted external IAL2 IdP`,
          caption: "UDAP Tiered OAuth bridges SMART on FHIR with reusable external IAL2 Identity Providers."
        }
      },
      {
        shortLabel: "PKCE Security",
        title: "OAuth 2.0 Authorization Code + PKCE (`S256`) Protection",
        protocol: "RFC 7636 PKCE + TLS 1.3",
        description:
          "Because mobile consumer apps cannot safely embed static secrets, SMART App Launch v2.0.0 mandates **PKCE (`S256`)**: the app hashes a random verifier before redirect and must prove possession of the verifier at the token endpoint.",
        facts: [
          { label: "Flow", value: "Authorization Code + PKCE (S256)" },
          { label: "Threat Mitigated", value: "Auth-code interception on mobile OS" },
          { label: "Transport", value: "TLS 1.3 + Strict Redirect URI Match" },
          { label: "Anti-Blocking", value: "EHR cannot arbitrarily block patient apps" }
        ],
        activeNodes: ["fhir_client", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "auth_server", flowType: "trust", label: "code_challenge (SHA-256)", packetType: "lock" },
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "One-Time Auth Code", packetType: "token" }
        ],
        wire: {
          label: "PKCE Code Exchange Proof",
          format: "POST /oauth2/token (RFC 7636)",
          code: `POST /oauth2/token\ngrant_type=authorization_code\n&code=SplxlOBeZQQYbYS6WxSbIA\n&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk\n// Server checks: BASE64URL(SHA256(code_verifier)) === code_challenge`,
          caption: "PKCE protects public mobile apps without needing a hardcoded client secret."
        }
      },
      {
        shortLabel: "Patient Consent",
        title: "Granular SMART v2 `patient/*.rs` Scopes & Consent UI",
        protocol: "SMART App Launch v2.0.0 Scopes",
        description:
          "The Portal IdP displays explicit checkboxes so the patient chooses exact USCDI categories (`patient/MedicationRequest.rs`, `patient/Observation.rs`, etc.) and approves `offline_access` (3-month minimum refresh token for native/confidential apps).",
        facts: [
          { label: "Scope Prefix", value: "patient/ (Strictly single-patient)" },
          { label: "Read-Only Default", value: ".rs (Read & Search; no write/delete)" },
          { label: "Granular Choice", value: "Patient can uncheck sensitive categories" },
          { label: "Refresh Rule", value: "Min 3-month refresh token (ONC g(10))" }
        ],
        activeNodes: ["auth_server", "fhir_client"],
        activeEdges: [
          { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Scoped patient/*.rs Token", packetType: "token" }
        ],
        wire: {
          label: "Granted Patient Scope Claims",
          format: "JWT Access Token Claims",
          code: `{\n  "sub": "patient-portal-user-8841",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/AllergyIntolerance.rs",\n  "exp": 1795841600\n}`,
          caption: "Granular `patient/*.rs` scopes ensure apps only see categories the patient explicitly approved."
        }
      },
      {
        shortLabel: "Compartment Guard",
        title: "FHIR Gateway Enforces Single-Patient Compartment & Revocation",
        protocol: "API Gateway + AuditEvent",
        description:
          "On every direct HTTPS request, the FHIR R4 API Server validates that the Bearer token is unrevoked, matches the requested scope, and belongs strictly to the `patient` ID inside the token—writing a HIPAA access log.",
        facts: [
          { label: "Compartment Check", value: "Token patient ID enforced on every call" },
          { label: "Cross-Patient Block", value: "Any other patient ID → HTTP 403" },
          { label: "Revocation", value: "Patient can revoke 24/7 in Portal" },
          { label: "Audit Trail", value: "FHIR AuditEvent tracks app + resources" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + Request", packetType: "lock" },
          { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Active Token", packetType: "cert" },
          { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Single-Patient Read", packetType: "check" }
        ],
        wire: {
          label: "FHIR Patient Compartment Enforcement",
          format: "Gateway Policy Decision",
          code: `GET /MedicationRequest?patient=pat-8841\nToken Active: YES | Portal Revoked: NO\nToken Patient (pat-8841) === Query Patient (pat-8841): PASS -> 200 OK`,
          caption: "Strict server-side compartment enforcement makes patient-directed FHIR APIs safe at internet scale."
        }
      }
    ],
    directory: [
      {
        shortLabel: "g(10) Lists",
        title: "EHR Vendors Publish Public Patient-Access Endpoint Bundles",
        protocol: "ONC HTI-1 / §170.315(g)(10)",
        description:
          "Under ONC HTI-1 & `§170.315(g)(10)`, certified EHR developers publicly publish machine-readable JSON bundles listing the FHIR R4 Service Base URLs for all hospitals, clinics, and LTPAC organizations on their platform.",
        facts: [
          { label: "Authoritative", value: "Each EHR Vendor's Endpoint Bundle" },
          { label: "Public Access", value: "Free, machine-readable JSON Bundle" },
          { label: "Format", value: "FHIR R4 Organization + Endpoint" },
          { label: "Target URL", value: "{{careOrg.fhirEndpoint}}" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Expose g(10) Endpoint", packetType: "server" },
          { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Base URL Bundle", packetType: "json" }
        ],
        wire: {
          label: "Certified Public Endpoint Entry",
          format: "FHIR R4 Endpoint Resource",
          code: `{\n  "resourceType": "Endpoint",\n  "status": "active",\n  "name": "{{careOrg.label}} Patient Access FHIR R4",\n  "address": "{{careOrg.fhirEndpoint}}"\n}`,
          caption: "Public endpoint publication is how Apple Health and CommonHealth locate thousands of health systems."
        }
      },
      {
        shortLabel: "App Picker",
        title: "Consumer Apps Aggregate Lists (NPPES / Lantern / FAST NDH)",
        protocol: "Provider Search Picker",
        description:
          "Consumer apps aggregate vendor endpoint bundles, CMS NPPES, ONC Lantern, and emerging **HL7 FAST NDH** directories to power the in-app 'Search for Your Healthcare Provider' picker.",
        facts: [
          { label: "Aggregators", value: "ONC Lantern, CMS NPPES, Brand Lists" },
          { label: "User UX", value: "Patient searches by Hospital/Clinic name" },
          { label: "Emerging Standard", value: "HL7 FAST National Directory (NDH)" },
          { label: "Known Gap", value: "Duplicate brand names / sub-clinics" }
        ],
        activeNodes: ["sender_org", "fhir_client", "fhir_dir"],
        activeEdges: [
          { from: "sender_org", to: "fhir_client", flowType: "dir", label: "Search '{{careOrg.shortLabel}}'", packetType: "search" },
          { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Match Org → Base URL", packetType: "search" }
        ],
        wire: {
          label: "Consumer App Provider Search",
          format: "Brand / Endpoint Lookup",
          code: `User Query: "{{careOrg.label}}"\nMatched Brand Entry:\n  Display: {{careOrg.label}} ({{careOrg.patientPortalName}})\n  FHIR R4: {{careOrg.fhirEndpoint}}`,
          caption: "SMART Patient Access Brands attaches recognizable hospital logos and portal names to raw FHIR URLs."
        }
      },
      {
        shortLabel: "Well-Known",
        title: "Live Self-Discovery of Portal OAuth & UDAP Metadata",
        protocol: "GET /.well-known/smart-configuration",
        description:
          "Once the patient selects {{careOrg.label}}, the app calls `/.well-known/smart-configuration` (and optionally `/.well-known/udap`) directly on the FHIR server to discover live authorize, token, and revocation URLs.",
        facts: [
          { label: "Authoritative", value: "Live from {{careOrg.label}}'s FHIR server" },
          { label: "Reveals", value: "Portal Authorize, Token & Revocation URLs" },
          { label: "UDAP Support", value: "/.well-known/udap returns x5c & capabilities" },
          { label: "Zero Hardcoding", value: "Handles vendor upgrades seamlessly" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /.well-known/smart-config", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "Portal OAuth Endpoints", packetType: "json" }
        ],
        wire: {
          label: "Live SMART Discovery Document",
          format: "HTTP 200 application/json",
          code: `{\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "capabilities": ["launch-standalone", "client-public", "permission-patient", "sso-openid-connect"]\n}`,
          caption: "Self-describing endpoints ensure consumer apps always route patients to the official login domain."
        }
      },
      {
        shortLabel: "Capabilities",
        title: "Inspect `/metadata` for USCDI v3 & PACIO Support",
        protocol: "GET /metadata (CapabilityStatement)",
        description:
          "Finally, the app inspects `/metadata` (`CapabilityStatement`) to confirm FHIR R4 version and supported US Core (USCDI v3), CARIN Blue Button, or PACIO profiles before issuing resource queries.",
        facts: [
          { label: "Endpoint", value: "GET {{careOrg.fhirEndpoint}}/metadata" },
          { label: "Confirms", value: "FHIR R4 + USCDI v3 / CARIN / PACIO" },
          { label: "Patient Context", value: "Resolved via OAuth `patient` claim" },
          { label: "No External MPI", value: "Portal login maps straight to exact MRN" }
        ],
        activeNodes: ["fhir_client", "fhir_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
        ],
        wire: {
          label: "FHIR CapabilityStatement",
          format: "application/fhir+json",
          code: `{\n  "resourceType": "CapabilityStatement",\n  "fhirVersion": "4.0.1",\n  "rest": [{"resource": ["Patient", "MedicationRequest", "Observation", "Condition", "DocumentReference"]}]\n}`,
          caption: "Unlike TEFCA's XCPD demographic matching, FHIR Patient Access skips MPI guesswork because the patient logs right into their portal MRN."
        }
      }
    ]
  };
})();
