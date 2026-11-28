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
        protocol: "Portal Auth + VDT Transmit",
        description:
          "Where supported, the patient signs into **{{careOrg.patientPortalName}}** and uses ONC **View, Download, and Transmit (VDT)** to send a C-CDA Visit or Discharge Summary to an accredited personal Direct address (`eleanor.doe@phr-accredited.direct.org`).",
        facts: [
          { label: "Identity Mechanism", value: "Provider Patient Portal Authentication" },
          { label: "Portal System", value: "{{careOrg.patientPortalName}}" },
          { label: "Program Driver", value: "ONC View, Download, Transmit (VDT)" },
          { label: "Payload", value: "{{scenario.payloads}}" }
        ],
        activeNodes: ["sender_org", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Login + VDT Request", packetType: "token" }
        ],
        wire: {
          label: "Illustrative Patient Portal VDT Transmit Request",
          format: "Portal Session (HTTPS)",
          code: `// Illustrative VDT portal action\nPortal: {{careOrg.patientPortalName}}\nAuthenticated Patient: Eleanor Doe (Portal Session Verified)\nAction: Transmit Clinical Summary (C-CDA R2.1)\nDestination Direct Address: eleanor.doe@phr-accredited.direct.org\nTransport Policy: Require DirectTrust ATAB-trusted S/MIME`,
          caption: "Under ONC VDT, certified EHR portals let patients transmit a C-CDA summary to a trusted Direct address, though real-world consumer Direct adoption is near zero."
        }
      },
      {
        shortLabel: "Key & ATAB",
        title: "Provider HISP Resolves Certificate & Checks Accredited Bundle (ATAB)",
        protocol: "DNS CERT / LDAP + DirectTrust ATAB",
        description:
          "The {{careOrg.label}}'s HISP obtains the recipient's X.509 public encryption certificate (via DNS CERT or LDAP, depending on the Direct profile) and validates its trust chain against the **DirectTrust Accredited Trust Anchor Bundle (ATAB)** (historical separate consumer bundles like NATE's NBB4C were retired as consumer pull shifted to FHIR and TEFCA).",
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
          label: "Illustrative Certificate & ATAB Validation",
          format: "DirectTrust Accredited Trust Bundle",
          code: `// Illustrative HISP trust check\nTarget Address: eleanor.doe@phr-accredited.direct.org\nCert Lookup:    Found X.509 Public Certificate (DNS CERT / LDAP)\nTrust Anchor:   DirectTrust Accredited Trust Anchor Bundle (ATAB) — VALID\nDecision:       PERMIT -> Wrap message/rfc822, Sign, & Encrypt S/MIME`,
          caption: "Consumer HISPs that maintain DirectTrust accreditation participate in the production ATAB alongside provider HISPs."
        }
      },
      {
        shortLabel: "S/MIME Push",
        title: "Wrapped, Encrypted Summary Pushed to Consumer HISP",
        protocol: "SMTP + STARTTLS (Port 25) + S/MIME",
        description:
          "The Provider HISP wraps the inner `message/rfc822` payload (protecting `Subject` and inner headers per Direct AS v1.2+), signs and encrypts it with S/MIME, and relays it server-to-server over **SMTP + STARTTLS (Port 25)** to the Consumer HISP.",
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
          label: "Illustrative VDT Outbound Direct Message",
          format: "RFC 5751 Wrapped S/MIME",
          code: `// Outer SMTP / S/MIME Envelope (Port 25 + STARTTLS):\nFrom: portal-vdt@{{careOrg.id}}.direct.org\nTo:   eleanor.doe@phr-accredited.direct.org\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data\n\n// Inside Wrapped Signed MIME (message/rfc822):\nDisposition-Notification-Options:\n  X-DIRECT-FINAL-DESTINATION-DELIVERY=optional,true`,
          caption: "Under Delivery Notification in Direct v1.0 (§170.315(h)(2)), the final-destination delivery request rides inside Disposition-Notification-Options within the wrapped, signed message."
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
          label: "Illustrative PHR Delivery & MDN Disposition Log",
          format: "RFC 3798 MDN",
          code: `// Illustrative transport-level disposition trace\nPHR Inbox: eleanor.doe@phr-accredited.direct.org\nVerified Sender: {{careOrg.label}} (ATAB Accredited)\nMDN 1: processed  (Consumer HISP decrypted & verified)\nMDN 2: dispatched (Dispatched to Patient PHR mailbox)`,
          caption: "MDNs provide technical transport/disposition evidence—they do not prove the patient opened, read, or acted on the summary."
        }
      },
      {
        shortLabel: "Patient Share",
        title: "Patient Can Forward Records to Another Care Team",
        protocol: "Consumer → Provider Direct Push",
        description:
          "From an accredited personal Direct address, a patient (or family caregiver) can also forward a C-CDA or Advance Directive to **{{careOrg.label}}** over the ATAB trust community—though in practice most patients use portals, FHIR apps, or TEFCA IAS.",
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
          label: "Illustrative Patient-Originated Inbound Direct",
          format: "Consumer-to-Provider S/MIME",
          code: `// Illustrative inbound Direct push\nFrom: eleanor.doe@phr-accredited.direct.org\nTo:   {{careOrg.directAddress}}\nTrust Bundle: DirectTrust Accredited Trust Anchor Bundle (ATAB)\nAction: Routed to {{careOrg.label}} Clinical Intake Queue`,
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
          "For VDT pushes out of {{careOrg.label}}, no external CSP proofing is required—the organization vetted the patient when provisioning **{{careOrg.patientPortalName}}**. Portal login (with MFA where configured) authorizes the outbound transmission.",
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
          label: "Illustrative Portal Session Verification",
          format: "Patient Portal IdP",
          code: `// Illustrative portal session state\nPortal: {{careOrg.patientPortalName}}\nUser: Eleanor Doe (Local MRN Verified)\nPermission: VDT Direct Transmit = ENABLED`,
          caption: "Portal credentials bind the outbound transmission directly to a verified local patient record."
        }
      },
      {
        shortLabel: "ATAB Trust",
        title: "DirectTrust Accredited Trust Anchor Bundle (ATAB)",
        protocol: "PKCS#7 ATAB (Legacy NBB4C Retired)",
        description:
          "DirectTrust maintains one primary production trust bundle—the **Accredited Trust Anchor Bundle (ATAB)**—covering accredited HISPs, CAs, and RAs (including accredited consumer-facing HISPs). Legacy consumer bundles like **NATE's NBB4C** were retired as consumer access moved toward FHIR and TEFCA.",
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
          label: "Illustrative DirectTrust Production Trust Bundle",
          format: "Signed PKCS#7 (ATAB)",
          code: `Active Production Bundle: DirectTrust Accredited Trust Anchor Bundle (ATAB)\nTesting Bundle:           DirectTrust Interoperability Testing Bundle\nHistorical (Retired):     NATE Blue Button for Consumers (NBB4C)\n\nRule: Accredited Consumer HISPs chain into the production ATAB.`,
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
          { label: "Encryption", value: "S/MIME approved symmetric cipher + RSA key wrap" },
          { label: "Revocation", value: "OCSP / CRL certificate status checks" },
          { label: "Fail-Closed", value: "Rejects messages with untrusted cert chains" }
        ],
        activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
        activeEdges: [
          { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Peer Public Cert", packetType: "cert" },
          { from: "sender_hisp", to: "dt_ca", flowType: "trust", label: "OCSP / CRL Check", packetType: "lock" }
        ],
        wire: {
          label: "Illustrative STA Cryptographic Enforcement",
          format: "PKIX Validation Log",
          code: `// Illustrative STA validation trace\nSender:   eleanor.doe@phr-accredited.direct.org\nReceiver: {{careOrg.directAddress}}\n[PASS] Chains to DirectTrust ATAB\n[PASS] Certificate Status: GOOD -> Wrap, Sign & Encrypt S/MIME`,
          caption: "Every Direct message receives end-to-end S/MIME protection between accredited Security and Trust Agents."
        }
      },
      {
        shortLabel: "MDN Evidence",
        title: "Two-Stage MDN Transport Notices (`processed` & `dispatched`)",
        protocol: "Direct Delivery Notification IG",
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
          label: "Illustrative Inbound Audit & MDN Log",
          format: "RFC 3798 MDN Trail",
          code: `// Illustrative MDN audit record\nMessage-ID: <20261127.pat91@phr-accredited.direct.org>\nATAB Verified: PASS\nMDN 1: processed  (Receiver HISP took custody)\nMDN 2: dispatched (Dispatched to {{careOrg.label}} Intake)\n// Note: Transport/disposition evidence only, not proof of clinical review`,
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
          label: "Illustrative Personal Direct Provisioning",
          format: "Consumer HISP Record",
          code: `// Illustrative provisioning record\nPatient Address: eleanor.doe@phr-accredited.direct.org\nDirectory Visibility: Private Consumer Address\nPublic Cert Publication: DNS CERT / LDAP enabled for accredited HISPs`,
          caption: "Address discovery, certificate discovery, and SMTP mail routing are distinct layers in Direct."
        }
      },
      {
        shortLabel: "Address Discovery",
        title: "Address Discovery: Portal Entry vs. DirectTrust Aggregated Directory",
        protocol: "Portal VDT / Aggregated Directory",
        description:
          "Because personal addresses stay private, the patient enters their Direct address inside **{{careOrg.patientPortalName}}**. When forwarding records *to* a provider, they can look up **{{careOrg.label}}** in the **DirectTrust Aggregated Directory**, which combines address data contributed through accredited HISPs.",
        facts: [
          { label: "To Patient", value: "Patient enters own Direct address in portal" },
          { label: "To Provider", value: "Lookup via DirectTrust Aggregated Directory" },
          { label: "Provider Addr", value: "{{careOrg.directAddress}}" },
          { label: "No Patient MPI", value: "Routes to an address, not a national MPI" }
        ],
        activeNodes: ["sender_org", "dt_dir", "receiver_org"],
        activeEdges: [
          { from: "sender_org", to: "dt_dir", flowType: "dir", label: "Find Provider Address", packetType: "search" },
          { from: "sender_org", to: "receiver_org", flowType: "dir", label: "Supply Personal Addr", packetType: "envelope" }
        ],
        wire: {
          label: "Illustrative Address Discovery Split",
          format: "Direct Addressing",
          code: `Provider -> Patient: Patient enters eleanor.doe@phr-accredited.direct.org in Portal\nPatient -> Provider: PHR queries DirectTrust Aggregated Directory -> {{careOrg.directAddress}}`,
          caption: "The DirectTrust Aggregated Directory is a national aggregated source for published Direct addresses contributed by accredited HISPs."
        }
      },
      {
        shortLabel: "Cert Discovery",
        title: "Certificate Discovery via DNS CERT or LDAP",
        protocol: "RFC 4398 DNS CERT / LDAP",
        description:
          "Before encrypting PHI, the sending HISP obtains the recipient's X.509 public certificate using DNS CERT (Type 37) and/or LDAP (per the Direct implementation profile), checking address-bound and domain-bound certificates.",
        facts: [
          { label: "Lookup Order", value: "Address-bound cert → Domain-bound fallback" },
          { label: "Mechanisms", value: "DNS CERT (Type 37) and/or LDAP" },
          { label: "Validation", value: "Checked against DirectTrust ATAB" },
          { label: "No _cert Prefix", value: "Lives at local.domain or domain directly" }
        ],
        activeNodes: ["receiver_hisp", "dns_cert"],
        activeEdges: [
          { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "DNS CERT / LDAP Lookup", packetType: "cert" }
        ],
        wire: {
          label: "Illustrative Consumer Domain DNS CERT Query",
          format: "DNS RFC 4398 (Illustrative)",
          code: `;; QUESTION (no _cert. prefix in RFC 4398 / Direct):\neleanor.doe.phr-accredited.direct.org.  IN  CERT\n\n;; ANSWER (falls back to phr-accredited.direct.org if domain-bound):\n3600 IN CERT PKIX 0 5 ( MIIG2DCCBcCgAwIB... [Public Cert] )`,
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
          label: "Illustrative DNS MX Resolution",
          format: "DNS MX Record",
          code: `phr-accredited.direct.org.  300  IN  MX  10 mx1.consumer-hisp.org.`,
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
        protocol: "TEFCA IAS SOP (NIST IAL2 / AAL2)",
        description:
          "Inside a TEFCA Individual Access Services (IAS) app, the IAS Provider verifies the individual's identity in accordance with the current **TEFCA IAS SOP**—typically using a **Credential Service Provider (CSP)** accredited by an RCE-designated **CSP Approval Organization (CSPAO, e.g., Kantara or DirectTrust)** at **NIST SP 800-63-3 IAL2 + AAL2**. Exact identity, credential, and token mechanics can vary by implementation.",
        facts: [
          { label: "Identity Standard", value: "NIST SP 800-63-3 IAL2 (per IAS SOP)" },
          { label: "Session Auth", value: "NIST SP 800-63-3 AAL2 (MFA / Passkey)" },
          { label: "CSP Oversight", value: "Accredited via RCE-designated CSPAOs" },
          { label: "Consent", value: "TEFCA IAS SOP privacy & consent rules" }
        ],
        activeNodes: ["sender_org", "rce_gov"],
        activeEdges: [
          { from: "sender_org", to: "rce_gov", flowType: "trust", label: "IAL2 Identity Proofing", packetType: "cert", curve: -125, labelDy: -34 },
          { from: "rce_gov", to: "sender_org", flowType: "ack", label: "Illustrative IAL2 Token", packetType: "token", curve: 45, labelDy: 24 }
        ],
        wire: {
          label: "Illustrative CSP OIDC IAL2 Claims Token (Non-Normative)",
          format: "Illustrative OIDC JWT",
          code: `// Illustrative implementation — exact claims & flow vary by IAS SOP profile:\n{\n  "iss": "https://idp.accredited-csp.example",\n  "ial": "http://idmanagement.gov/ns/assurance/ial/2",\n  "aal": "http://idmanagement.gov/ns/assurance/aal/2",\n  "given_name": "Eleanor", "family_name": "Doe",\n  "birthdate": "1948-06-14", "postal_code": "44106"\n}`,
          caption: "Illustrative token example: in common IAS implementations, an accredited CSP mints a signed identity assertion that travels with the T-IAS request."
        }
      },
      {
        shortLabel: "T-IAS Query",
        title: "IAS App Submits `T-IAS` Request to Its Initiating QHIN",
        protocol: "SAML XP=T-IAS + Identity Assertion",
        description:
          "The IAS Provider constructs a **`T-IAS`** request (TEFCA XP OID `2.16.840.1.113883.3.7204.1.5.2.1`) carrying verified patient demographics and identity-proofing evidence, then sends it to its Initiating QHIN, which consults **RCE Directory** routing information.",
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
          label: "Illustrative Simplified TEFCA T-IAS SAML Attribute",
          format: "Simplified SAML 2.0 (Illustrative)",
          code: `<!-- Simplified / illustrative SAML Attribute snippet -->\n<saml:Attribute Name="urn:oasis:names:tc:xspa:1.0:subject:purposeofuse">\n  <saml:AttributeValue>\n    <PurposeOfUse code="T-IAS"\n      codeSystem="2.16.840.1.113883.3.7204.1.5.2.1"\n      displayName="Individual Access Services"/>\n  </saml:AttributeValue>\n</saml:Attribute>\n<!-- Plus implementation-defined CSP IAL2 identity proof / token -->`,
          caption: "Under Common Agreement v2.1 and the IAS SOP, TEFCA-participating entities must honor qualifying T-IAS requests without charging patients a fee."
        }
      },
      {
        shortLabel: "Verify & Gate",
        title: "Responding Node Validates IAS Listing & Identity Evidence",
        protocol: "TEFCA mTLS + Policy & Token Check",
        description:
          "Over mutual TLS, the Responding QHIN/Node verifies the IAS Provider's authorized entry in the RCE Directory and validates the accompanying identity-proofing evidence (for example, checking a CSP's signature against its public JWKS). For qualifying requests, a TEFCA-connected **{{careOrg.label}}** is contractually required to respond, subject to applicable legal exceptions.",
        facts: [
          { label: "Transport", value: "QHIN-to-QHIN Mutual TLS (TEFCA PKI)" },
          { label: "Identity Check", value: "Validate CSP token / IAS proof (illustrative)" },
          { label: "Directory Gate", value: "Confirm authorized IAS entry in RCE Dir" },
          { label: "Contractual Duty", value: "Respond to qualifying requests w/ exceptions" }
        ],
        activeNodes: ["init_qhin", "resp_qhin", "rce_dir", "rce_gov"],
        activeEdges: [
          { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "XCPD + T-IAS Assertion", packetType: "lock" },
          { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Entry", packetType: "search" },
          { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "Verify CSP Signature", packetType: "cert" }
        ],
        wire: {
          label: "Illustrative Responding Node Policy Gate",
          format: "Illustrative Verification Flow",
          code: `// Illustrative verification steps (exact mechanics vary by implementation)\n1. RCE Directory: Initiator is listed as Authorized IAS Provider [PASS]\n2. Identity Proof: CSP signature & expiry validated (e.g., via JWKS) [PASS]\n3. Demographics Consistency: Query aligns with verified claims [PASS]\n4. Legal / Policy Check: Screen for 42 CFR Part 2, state law & HIPAA exceptions\nDecision: Contractual T-IAS response required (fee-free)`,
          caption: "TEFCA obligations are contractual under the Common Agreement and IAS SOP—they do not override applicable federal or state privacy laws."
        }
      },
      {
        shortLabel: "MPI & Fetch",
        title: "Local MPI Matches Demographics & Retrieves Clinical Records",
        protocol: "MPI Match → XCA / Facilitated FHIR",
        description:
          "The Responding QHIN or participating organization queries its local MPI/RLS using verified demographics to locate **{{careOrg.label}}**'s patient record. Where match confidence satisfies local policy and no legal exception applies, it releases C-CDA documents or Facilitated FHIR resources.",
        facts: [
          { label: "Source Org", value: "{{careOrg.label}} (if TEFCA-connected)" },
          { label: "Matching", value: "Local MPI policy (false negatives still occur)" },
          { label: "Payloads", value: "{{scenario.payloads}}" },
          { label: "Exceptions", value: "42 CFR Part 2, state laws, psychotherapy notes" }
        ],
        activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
        activeEdges: [
          { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Match Patient Demographics", packetType: "search" },
          { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Retrieve Patient Records", packetType: "bundle" }
        ],
        wire: {
          label: "Illustrative Patient Record Retrieval",
          format: "XCA Retrieve / Facilitated FHIR",
          code: `// Illustrative retrieval trace\nResponding Org: {{careOrg.label}} (Community ID: {{careOrg.oid}})\nMPI Result: Sufficient confidence under local patient-matching policy\nReleased: Permitted C-CDA / FHIR records (excluding restricted data)\nAudit Record: Logged for T-IAS disclosure tracking`,
          caption: "Even if the patient never activated a portal at this facility, TEFCA IAS can locate records—subject to demographic matching accuracy and legal exceptions."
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
          label: "Illustrative Consolidated Patient Timeline",
          format: "IAS App Summary",
          code: `// Illustrative consumer app ingestion\nPatient App: Consumer Health Wallet (IAS Verified)\nRecords Received from {{careOrg.label}}:\n  - Discharge / Transfer Summaries (C-CDA)\n  - Parsed & Deduplicated Medications and Labs`,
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
          "Under the TEFCA IAS SOP, IAS Providers must verify individual identity at **NIST SP 800-63-3 IAL2**—commonly via a Credential Service Provider (CSP) accredited through an RCE-designated **CSP Approval Organization (CSPAO, e.g., Kantara or DirectTrust)**. Exact proofing methods and token formats depend on the current IAS SOP and implementation.",
        facts: [
          { label: "Assurance Level", value: "NIST SP 800-63-3 IAL2 (per IAS SOP)" },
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
          label: "Illustrative NIST IAL2 Identity Proofing Record",
          format: "Illustrative CSP Assertion",
          code: `// Illustrative example — not a single normative wire format\nCSP: CSPAO-Accredited Identity Provider (illustrative)\nAssurance: NIST SP 800-63-3 IAL2 + AAL2\nVerification: Government ID & liveness checks completed\nOutput: Signed identity assertion for T-IAS request`,
          caption: "Standardized IAL2 proofing helps mitigate unauthorized impersonation queries across participating networks."
        }
      },
      {
        shortLabel: "AAL2 & Privacy",
        title: "NIST AAL2 MFA & TEFCA IAS SOP Consumer Privacy Duties",
        protocol: "NIST 800-63-3 AAL2 + IAS SOP",
        description:
          "Ongoing logins require **NIST AAL2** authentication. Even when a consumer IAS app is not a HIPAA Covered Entity, the **TEFCA IAS SOP** contractually binds the IAS Provider to plain-language privacy disclosures, explicit individual consent, security safeguards, and individual deletion rights.",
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
          label: "Illustrative TEFCA IAS Consent Attestation",
          format: "IAS SOP Authorization",
          code: `// Illustrative consent record\nUser Auth: AAL2 (e.g., WebAuthn Passkey / MFA)\nIAS SOP Privacy Notice Accepted: YES\nIndividual Deletion Rights: ENABLED`,
          caption: "Contractual flow-downs under Common Agreement v2.1 extend baseline consumer privacy duties to participating non-HIPAA IAS apps."
        }
      },
      {
        shortLabel: "mTLS & Verify",
        title: "TEFCA PKI Mutual TLS & Responding Node Verification",
        protocol: "RCE PKI mTLS + Identity Verification",
        description:
          "Between QHINs, TEFCA enforces **Mutual TLS (mTLS)** using the TEFCA PKI plus `T-IAS` exchange purpose assertions. Responding Nodes verify the IAS Provider's directory authorization and validate the accompanying identity-proofing evidence (for example, checking a CSP's signature via JWKS in an OIDC-based implementation).",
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
          label: "Illustrative Responding Node Cryptographic Check",
          format: "Illustrative mTLS + Token Check",
          code: `// Illustrative verification log\nmTLS Peer: Verified against TEFCA PKI\nXP Code:   T-IAS (2.16.840.1.113883.3.7204.1.5.2.1)\nCSP Proof: Signature & validity verified per IAS SOP profile -> VALID`,
          caption: "Cryptographic verification lets responding nodes validate trust without trusting an unknown app at face value."
        }
      },
      {
        shortLabel: "Duty & Audit",
        title: "Contractual T-IAS Response Duty & Audit Records",
        protocol: "Common Agreement v2.1 + AuditEvent",
        description:
          "Once directory status and identity evidence pass validation, a TEFCA-connected **{{careOrg.label}}** is **contractually required** under Common Agreement v2.1 to respond fee-free to qualifying requests—subject to applicable federal/state privacy exceptions—while maintaining ATNA / FHIR `AuditEvent` records.",
        facts: [
          { label: "Policy Gate", value: "RCE Directory confirms IAS authorization" },
          { label: "Contractual Duty", value: "Fee-free response to qualifying T-IAS" },
          { label: "Exceptions", value: "Applicable federal/state law & consent rules" },
          { label: "Audit Records", value: "IHE ATNA / FHIR AuditEvent accountability" }
        ],
        activeNodes: ["resp_qhin", "rce_dir", "receiver_org", "rce_gov"],
        activeEdges: [
          { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Entry", packetType: "search" },
          { from: "resp_qhin", to: "receiver_org", flowType: "ack", label: "Authorized T-IAS Release", packetType: "check" }
        ],
        wire: {
          label: "Illustrative IAS Disclosure Audit Record",
          format: "FHIR AuditEvent / ATNA",
          code: `// Illustrative audit record\nEvent: TEFCA-IAS-Retrieve | Outcome: SUCCESS\nPatient: Eleanor Doe (IAS Identity Verified)\nSource:  {{careOrg.label}} ({{careOrg.oid}})`,
          caption: "Consistent audit records support monitoring, investigation, and accountability across participating nodes."
        }
      }
    ],
    directory: [
      {
        shortLabel: "IAS Entry",
        title: "RCE Directory Lists Authorized IAS Provider Nodes",
        protocol: "RCE Directory Service",
        description:
          "Before a consumer app submits `T-IAS` queries, its QHIN verifies IAS SOP compliance and publishes the required organizational and technical Node entry into the **RCE Directory Service** with `T-IAS` authorization.",
        facts: [
          { label: "Directory Scope", value: "Required TEFCA Node & endpoint entries" },
          { label: "Entry Type", value: "IAS Participant / Subparticipant Node" },
          { label: "Authorized XP", value: "T-IAS" },
          { label: "Governance", value: "Suspension removes active directory listing" }
        ],
        activeNodes: ["rce_gov", "rce_dir", "init_qhin"],
        activeEdges: [
          { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Authorize IAS Entry", packetType: "cert" },
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Publish IAS Node Entry", packetType: "bundle" }
        ],
        wire: {
          label: "Illustrative RCE Directory IAS Node Entry",
          format: "Illustrative Directory JSON",
          code: `// Illustrative RCE Directory entry\n{\n  "resourceType": "Organization",\n  "name": "Consumer Health Wallet (IAS)",\n  "tefcaRole": "IAS_PROVIDER",\n  "authorizedExchangePurposes": ["T-IAS"]\n}`,
          caption: "Responding QHINs check RCE Directory entries to confirm whether an initiating node is authorized for T-IAS."
        }
      },
      {
        shortLabel: "QHIN Routing",
        title: "Initiating QHIN Routes Across Participating Designated QHINs",
        protocol: "RCE Directory Routing Info",
        description:
          "Using RCE Directory Service entries distributed to QHINs, the Initiating QHIN routes the request to one or more appropriate responding **Designated QHINs** and Nodes—covering participating Acute, Ambulatory, and LTPAC organizations without requiring the patient to log into every separate portal.",
        facts: [
          { label: "Routing Scope", value: "Targeted or multi-QHIN via RCE Directory" },
          { label: "LTPAC & Amb.", value: "Reachable when onboarded as Subparticipants" },
          { label: "Directory Sync", value: "Distributed per RCE Directory requirements" },
          { label: "Local Routing", value: "Combined w/ QHIN & participant routing data" }
        ],
        activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
        activeEdges: [
          { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "Peer QHIN Endpoints", packetType: "bundle" },
          { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Route to Target QHINs", packetType: "search" }
        ],
        wire: {
          label: "Illustrative Multi-QHIN Routing Entries",
          format: "Illustrative Routing Table",
          code: `// Illustrative participating QHIN examples (membership evolves over time):\n  - Acute / Enterprise QHINs (e.g., Epic Nexus, Oracle, eHealth Exchange)\n  - Ambulatory / Regional QHINs (e.g., CommonWell, eClinicalWorks)\n  - Post-Acute / LTPAC QHINs (e.g., Kno2, Netsmart -> {{careOrg.oid}})`,
          caption: "Examples are illustrative—not every customer of a given vendor participates in TEFCA, and Designated QHIN membership evolves over time."
        }
      },
      {
        shortLabel: "MPI Match",
        title: "Local MPI / RLS Correlates Patient Demographics",
        protocol: "XCPD / Local MPI",
        description:
          "TEFCA does not build a centralized patient database. Each Responding QHIN or participating organization runs its own **MPI / RLS** to match demographics against local MRNs—though incomplete records, name changes, and false positives/negatives remain real-world challenges.",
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
          label: "Illustrative Distributed Patient Correlation",
          format: "MPI / RLS Lookup",
          code: `// Illustrative local MPI match\nVerified Input: Eleanor Doe | DOB: 1948-06-14 | ZIP: 44106\nMatched Facility: {{careOrg.label}}\nResult: Sufficient confidence per local matching policy -> Community ID {{careOrg.oid}}`,
          caption: "Verified demographics can improve match accuracy, but identity resolution remains an ongoing interoperability challenge."
        }
      },
      {
        shortLabel: "Facilitated FHIR",
        title: "RCE Directory Also Lists Facilitated FHIR Service Base URLs",
        protocol: "TEFCA QTF v2.1 Facilitated FHIR",
        description:
          "Under **QTF v2.1 Facilitated FHIR**, the RCE Directory can also list participating FHIR R4 service base URLs (`{{careOrg.fhirEndpoint}}`) so IAS apps can transition from C-CDA document exchange to discrete US Core FHIR queries where supported.",
        facts: [
          { label: "Document Path", value: "QHIN-brokered IHE XCPD / XCA" },
          { label: "API Path", value: "Facilitated FHIR via RCE Dir base URL" },
          { label: "Service Base URL", value: "{{careOrg.fhirEndpoint}}" },
          { label: "Trust Profile", value: "TEFCA UDAP / OAuth trust framework" }
        ],
        activeNodes: ["rce_dir", "init_qhin", "receiver_org"],
        activeEdges: [
          { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Facilitated FHIR URL", packetType: "json" }
        ],
        wire: {
          label: "Illustrative Dual-Protocol RCE Node Entry",
          format: "RCE Directory QTF v2.1",
          code: `// Illustrative directory entry\nNode: {{careOrg.label}}\n  XCA Gateway:      https://qhin.tefca.example/iti38\n  Facilitated FHIR: {{careOrg.fhirEndpoint}}`,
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
          "Inside a consumer app (illustrative examples: Apple Health Records, CommonHealth), the patient selects **{{careOrg.label}}**. Where the organization uses ONC `§170.315(g)(10)` certified API technology, the app resolves its published FHIR R4 service base URL and calls `/.well-known/smart-configuration`.",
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
          label: "Illustrative SMART Standalone Patient Discovery",
          format: "GET /.well-known/smart-configuration",
          code: `// Illustrative discovery response\nSelected Org: {{careOrg.label}}\nFHIR R4 Base: {{careOrg.fhirEndpoint}}\n\nDiscovered Auth Endpoints:\n  authorization_endpoint: "{{careOrg.fhirEndpoint}}/oauth2/authorize"\n  token_endpoint:         "{{careOrg.fhirEndpoint}}/oauth2/token"\n  code_challenge_methods: ["S256"]`,
          caption: "Developers of §170.315(g)(10) certified APIs must publish service base URLs under ONC maintenance-of-certification rules (note: LTPAC has no g(10) mandate)."
        }
      },
      {
        shortLabel: "Portal Login",
        title: "OAuth 2.0 + PKCE Redirect to Patient-Facing Authentication",
        protocol: "OAuth 2.0 Auth Code + PKCE",
        description:
          "The app opens a system browser redirected to **{{careOrg.patientPortalName}}** with a PKCE `code_challenge`. The patient signs in through the provider's patient-facing authentication experience (or delegates login via an optional `idp` hint under emerging **UDAP Tiered OAuth**)—so the app does not receive the password in a standard redirect flow.",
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
          label: "Illustrative SMART Patient Authorization Redirect",
          format: "OAuth 2.0 + PKCE (RFC 7636)",
          code: `// Illustrative authorization request\nGET /oauth2/authorize?response_type=code\n  &client_id=consumer-health-app\n  &scope=launch/patient openid fhirUser offline_access\n         patient/Patient.rs patient/MedicationRequest.rs\n         patient/Observation.rs patient/DocumentReference.rs\n  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\n  &code_challenge_method=S256`,
          caption: "Redirect-based OAuth keeps password entry on the provider's hosted authorization server rather than inside third-party apps."
        }
      },
      {
        shortLabel: "Grant Scopes",
        title: "Patient Authorizes Supported Scopes & Receives Tokens",
        protocol: "SMART App Launch v2",
        description:
          "The authorization server presents an authorization experience and grants supported scopes (such as `patient/*.rs` read/search scopes) according to its policy and the patient's consent. Under ONC `§170.315(g)(10)`, certified servers issue refresh tokens valid for **at least 3 months** to confidential apps and native apps capable of securing one.",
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
          label: "Illustrative Patient-Scoped Token Response",
          format: "SMART App Launch v2 (Illustrative)",
          code: `// Illustrative token response (access tokens may be opaque or JWT)\n{\n  "access_token": "tok_example_patient_scoped...",\n  "token_type": "Bearer",\n  "expires_in": 3600,\n  "refresh_token": "rt_9a81f2c...",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/Observation.rs"\n}`,
          caption: "The `patient` launch parameter tells the app which Patient ID is in context, while server-side enforcement restricts API calls to that patient."
        }
      },
      {
        shortLabel: "Direct Pull",
        title: "Consumer App Pulls Discrete US Core / USCDI Clinical Resources",
        protocol: "HTTPS (Modern TLS) + FHIR R4",
        description:
          "With the patient-scoped Bearer token, the app calls **{{careOrg.label}}**'s FHIR R4 service base URL over HTTPS to retrieve discrete clinical resources profiled by **US Core** for **USCDI** data classes (note: Claims / EOBs via CARIN Blue Button come separately from **health plan payer** APIs under CMS rules, not provider EHRs).",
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
          label: "Illustrative Patient Compartment API Call",
          format: "HTTPS FHIR R4 GET",
          code: `// Illustrative FHIR R4 clinical query\nGET {{careOrg.fhirEndpoint}}/Observation?patient=pat-8841&category=laboratory\nAuthorization: Bearer tok_example_patient_scoped...\nAccept: application/fhir+json`,
          caption: "Direct RESTful APIs support interactive queries; actual latency depends on the server, network, authorization state, and payload size."
        }
      },
      {
        shortLabel: "App Sync",
        title: "Structured Clinical Data Synced to Patient's Device",
        protocol: "200 OK US Core FHIR Bundle",
        description:
          "The FHIR R4 server returns standardized JSON resources to the app (medications, coded labs, allergies, clinical notes). The patient can view longitudinal trends and revoke app access through the provider's portal—though each provider portal must be connected individually.",
        facts: [
          { label: "Payload", value: "Discrete FHIR R4 / US Core JSON" },
          { label: "Refresh Sync", value: "Uses refresh token where granted" },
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
          label: "Illustrative Patient Device Sync Summary",
          format: "Consumer App Summary",
          code: `// Illustrative synced clinical resources from {{careOrg.label}}:\n  [✓] Active Medications (MedicationRequest — RxNorm coded)\n  [✓] Lab Observations (Observation — LOINC coded)\n  [✓] Clinical Notes / Summaries (DocumentReference)\n  (Note: Health plan EOBs/Claims come separately from Payer CMS APIs)`,
          caption: "FHIR §170.315(g)(10) delivers rich discrete clinical data where certified APIs are deployed, while TEFCA IAS aims to reduce portal-by-portal connections."
        }
      }
    ],
    trust: [
      {
        shortLabel: "Portal vs UDAP",
        title: "Identity: Provider Portal Auth vs. Emerging UDAP Tiered OAuth",
        protocol: "Portal Auth / UDAP Tiered OAuth",
        description:
          "Most ONC `§170.315(g)(10)` patient flows rely on the provider's patient-facing authentication (**{{careOrg.patientPortalName}}**). In emerging **UDAP Tiered OAuth**, an app can pass an `idp` URI hint so the authorization server checks `{idp}/.well-known/udap` and delegates login to a trusted external IdP.",
        facts: [
          { label: "Common Today", value: "Provider Patient Portal Authentication" },
          { label: "Tiered OAuth", value: "Emerging `idp` hint → /.well-known/udap" },
          { label: "Redirect Flow", value: "App does not receive the user's password" },
          { label: "Proxy Support", value: "Supports portal-vetted caregiver proxies" }
        ],
        activeNodes: ["sender_org", "auth_server", "ca_udap"],
        activeEdges: [
          { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Authentication", packetType: "token", curve: 54 },
          { from: "ca_udap", to: "auth_server", flowType: "trust", label: "UDAP Tiered IdP Verify", packetType: "cert" }
        ],
        wire: {
          label: "Illustrative Patient Identity Paths in FHIR",
          format: "SMART v2 + UDAP Tiered OAuth",
          code: `// Illustrative identity options\nPath A (Standard g(10)): {{careOrg.patientPortalName}} Login\nPath B (Emerging UDAP Tiered OAuth):\n  1. App sends &idp=https://idp.trusted-provider.example\n  2. Auth Server checks https://idp.trusted-provider.example/.well-known/udap\n  3. Delegates authentication to trusted external IdP`,
          caption: "UDAP Tiered OAuth offers a standards-based bridge between SMART on FHIR and reusable external identity providers."
        }
      },
      {
        shortLabel: "PKCE Security",
        title: "OAuth 2.0 Authorization Code + PKCE (`S256`) Protection",
        protocol: "RFC 7636 PKCE + Modern TLS",
        description:
          "Because public mobile apps cannot safely store static client secrets, SMART App Launch v2 mandates **PKCE (`S256`)** over HTTPS using a modern TLS configuration: the app commits to a SHA-256 hash up front and proves possession of the verifier at the token endpoint.",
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
          label: "Illustrative PKCE Code Exchange",
          format: "POST /oauth2/token (RFC 7636)",
          code: `// Illustrative PKCE token exchange\nPOST /oauth2/token\ngrant_type=authorization_code\n&code=SplxlOBeZQQYbYS6WxSbIA\n&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk\n// Server checks: BASE64URL(SHA256(code_verifier)) === code_challenge`,
          caption: "PKCE protects public mobile apps without embedding a shared client secret."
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
          label: "Illustrative Granted Scope Claims (Non-Normative)",
          format: "Illustrative Token Claims",
          code: `// Illustrative JWT representation (servers may issue opaque tokens instead)\n{\n  "sub": "patient-portal-user-8841",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/AllergyIntolerance.rs",\n  "exp": 1795841600\n}`,
          caption: "Note: SMART does not require access tokens to be JWTs, and `.rs` wildcard scopes remain subject to server policy and sensitive-data laws."
        }
      },
      {
        shortLabel: "Compartment Guard",
        title: "FHIR Gateway Enforces Single-Patient Compartment & Audit",
        protocol: "API Gateway + AuditEvent",
        description:
          "On each HTTPS request, the FHIR R4 server validates that the Bearer token is active, authorizes the requested resource scope, and restricts access to the authorized `patient` compartment while recording audit events.",
        facts: [
          { label: "Compartment Check", value: "Server binds token to authorized patient" },
          { label: "Cross-Patient Block", value: "Unauthorized patient IDs → HTTP 403" },
          { label: "Revocation", value: "Patient can revoke access via Portal" },
          { label: "Audit Records", value: "Tracks app access for accountability" }
        ],
        activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + Request", packetType: "lock" },
          { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Active Token", packetType: "cert" },
          { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Single-Patient Read", packetType: "check" }
        ],
        wire: {
          label: "Illustrative Patient Compartment Enforcement",
          format: "Gateway Policy Decision",
          code: `// Illustrative gateway check\nGET /MedicationRequest?patient=pat-8841\nToken Active: YES | Portal Revoked: NO\nAuthorized Patient (pat-8841) === Query Patient (pat-8841): PASS -> 200 OK`,
          caption: "Server-side compartment enforcement and revocable tokens support scoped patient access over HTTPS."
        }
      }
    ],
    directory: [
      {
        shortLabel: "g(10) URLs",
        title: "Certified API Developers Publish Service Base URLs",
        protocol: "ONC §170.315(g)(10) Maintenance",
        description:
          "Under ONC's API Maintenance of Certification requirements, developers of `§170.315(g)(10)` certified API technology must publicly publish applicable FHIR R4 service base URLs (surfaced via **CHPL** and monitored by **ONC Lantern**). Note that LTPAC facilities were excluded from HITECH and have no `g(10)` mandate.",
        facts: [
          { label: "Published By", value: "Certified API developers (via CHPL)" },
          { label: "Monitoring", value: "ONC Lantern tracks public FHIR base URLs" },
          { label: "Scope Caveat", value: "Applies to certified g(10) modules (not LTPAC)" },
          { label: "Example URL", value: "{{careOrg.fhirEndpoint}}" }
        ],
        activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
        activeEdges: [
          { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Host FHIR Base URL", packetType: "server" },
          { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Service Base URL", packetType: "json" }
        ],
        wire: {
          label: "Illustrative Published Service Base URL Entry",
          format: "Illustrative FHIR Endpoint",
          code: `// Illustrative endpoint listing\n{\n  "resourceType": "Endpoint",\n  "status": "active",\n  "name": "{{careOrg.label}} Patient Access FHIR R4",\n  "address": "{{careOrg.fhirEndpoint}}"\n}`,
          caption: "Public service base URL availability lets consumer apps discover participating certified endpoints without one-off scraping."
        }
      },
      {
        shortLabel: "App Picker",
        title: "Consumer Apps Aggregate Lists (CHPL / Lantern / Brand Lists)",
        protocol: "Provider Search Picker",
        description:
          "Consumer apps combine developer-published service base URL lists, **CHPL / ONC Lantern**, **SMART Patient Access Brands**, CMS NPPES, and emerging **HL7 FAST NDH** directories to power their provider search experience.",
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
          label: "Illustrative Consumer App Provider Search",
          format: "Brand / Endpoint Lookup",
          code: `// Illustrative provider picker match\nUser Query: "{{careOrg.label}}"\nMatched Entry:\n  Display: {{careOrg.label}} ({{careOrg.patientPortalName}})\n  FHIR R4: {{careOrg.fhirEndpoint}}`,
          caption: "SMART Patient Access Brands helps apps attach recognizable organization names and logos to raw FHIR service base URLs."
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
          label: "Illustrative SMART Discovery Document",
          format: "HTTP 200 application/json",
          code: `// Illustrative /.well-known/smart-configuration\n{\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "capabilities": ["launch-standalone", "client-public", "permission-patient", "sso-openid-connect"]\n}`,
          caption: "Self-describing discovery metadata lets apps follow live authorization URLs hosted by the EHR or API developer."
        }
      },
      {
        shortLabel: "Capabilities",
        title: "Inspect `/metadata` for FHIR R4, US Core & Profile Support",
        protocol: "GET /metadata (CapabilityStatement)",
        description:
          "The app inspects `/metadata` (`CapabilityStatement`) to verify the server's **FHIR R4** version and supported **US Core** (for USCDI data classes) or emerging **PACIO** profiles before issuing clinical queries.",
        facts: [
          { label: "Endpoint", value: "GET {{careOrg.fhirEndpoint}}/metadata" },
          { label: "Confirms", value: "FHIR R4 + US Core (USCDI) & optional PACIO" },
          { label: "Patient Context", value: "Provided by OAuth `patient` launch context" },
          { label: "Matching Win", value: "Portal login avoids cross-org MPI matching" }
        ],
        activeNodes: ["fhir_client", "fhir_server"],
        activeEdges: [
          { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
          { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
        ],
        wire: {
          label: "Illustrative FHIR CapabilityStatement",
          format: "application/fhir+json",
          code: `// Illustrative /metadata snippet\n{\n  "resourceType": "CapabilityStatement",\n  "fhirVersion": "4.0.1",\n  "rest": [{"resource": ["Patient", "MedicationRequest", "Observation", "Condition", "DocumentReference"]}]\n}`,
          caption: "Unlike TEFCA's cross-org demographic matching, SMART patient access links directly to the local portal record—at the cost of connecting each portal separately."
        }
      }
    ]
  };
})();
