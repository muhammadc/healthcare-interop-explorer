/* ==========================================================================
   Interoperability Network Models: DirectTrust, TEFCA / QHIN, and FHIR APIs
   Each network defines actors, abstraction layers, topology edges,
   3 analytical lenses (data, trust, directory), wire previews, and comparison data.
   ========================================================================== */

window.INTEROP_NETWORKS = (function () {
  const NETWORKS = {
    direct: {
      id: "direct",
      name: "DirectTrust",
      chip: "DirectTrust • Encrypted Push",
      headline: "Direct Secure Messaging via HISP Infrastructure",
      summaries: {
        data: "Asynchronous push transport built on SMTP + S/MIME. Moves clinical documents (C-CDA, PDF, XDM zips, eICR, lab/ADT payloads) point-to-point with two-stage MDN receipts (processed & dispatched).",
        trust: "PKI trust fabric enforced by DirectTrust Accredited CAs and the production Accredited Trust Anchor Bundle (ATAB). Every message is Sign-then-Encrypt S/MIME with X.509 certificates.",
        directory: "No single national mandatory inbox registry; HISPs publish provider addresses to the DirectTrust Aggregated Directory while X.509 public encryption keys are authoritatively resolved via DNS CERT / LDAP.",
        patient: "Supported via ONC View/Download/Transmit (VDT) from a Patient Portal to an accredited personal Direct address (anchored in ATAB; legacy separate NATE NBB4C consumer bundle retired as consumer pull shifted to FHIR & TEFCA)."
      },
      patientAccess: {
        supported: true,
        shortBadge: "Patient Access: Portal VDT",
        badge: "Patient Access: Supported (Portal VDT + ATAB)",
        model: "Patient-Mediated Push (ONC VDT)",
        identity: "Patient Portal Auth (AAL1/AAL2) + Accredited Consumer HISP",
        credential: "Provider Portal Login + Accredited HISP X.509 Cert",
        mandate: "ONC View/Download/Transmit (VDT) & DirectTrust ATAB",
        nodeOverrides: {
          sender_org: {
            icon: "person",
            pill: "Patient • PHR / Portal",
            title: "Patient / Caregiver",
            subtitle: "Personal PHR or Portal VDT",
            desc: "Patient (or authorized family proxy) initiating a View/Download/Transmit (VDT) push from the provider's Patient Portal to an accredited personal Direct address, or forwarding records to another care team.",
            meta: {
              "Identity Mechanism": "Existing Provider Patient Portal Credentials (Username/Password + MFA) for VDT; identity proofing via Accredited Consumer HISP for personal inbox",
              "Personal Direct Address": "eleanor.doe@phr-accredited.direct.org",
              "Ecosystem Note": "Historically used NATE's separate NBB4C bundle (now retired); today accredited consumer HISPs participate in the production ATAB."
            }
          },
          dt_ca: {
            pill: "Accredited Bundle (ATAB)",
            title: "DirectTrust ATAB & CAs",
            subtitle: "Production Trust Anchor Bundle",
            desc: "DirectTrust's active production trust bundle—the Accredited Trust Anchor Bundle (ATAB)—aggregates roots for all accredited HISPs, CAs, and RAs (including consumer-facing accredited HISPs). Legacy separate consumer bundles like NATE NBB4C have been retired.",
            meta: {
              "Active Production Bundle": "DirectTrust Accredited Trust Anchor Bundle (ATAB)",
              "Testing Bundle": "Interoperability Testing / Validation Bundle",
              "Historical Context": "NATE Blue Button for Consumers (NBB4C) was historically separate and phased out as consumer access shifted to FHIR & TEFCA IAS."
            }
          },
          sender_hisp: {
            pill: "Consumer / Patient HISP",
            title: "Patient / Consumer HISP",
            subtitle: "Accredited Personal Direct Inbox",
            desc: "DirectTrust-accredited consumer HISP that provisions the patient's personal Direct address, manages HSM-backed X.509 S/MIME keys under ATAB, and receives VDT pushes from provider portals.",
            meta: {
              "Operated By": "DirectTrust-Accredited Consumer HISP / PHR Vendor",
              "User Credential": "PHR Login + MFA (X.509 keys remain HSM-managed by HISP)",
              "Direction": "Receives VDT pushes from Provider HISP or sends patient records to a new provider"
            }
          },
          receiver_hisp: {
            pill: "Provider HISP / STA",
            title: "Provider HISP",
            subtitle: "Care Org STA & Portal Bridge",
            desc: "The care organization's Accredited HISP bridging the Patient Portal VDT transmit workflow and clinical inbox with the DirectTrust network under the production ATAB.",
            meta: {
              "Operated By": "Care Org's EHR-embedded or contracted Accredited HISP",
              "Protocols": "Portal VDT / XDR Edge -> SMTP + STARTTLS + S/MIME",
              "Trust Duty": "Validates destination HISP certs against DirectTrust ATAB + OCSP/CRL"
            }
          }
        }
      },
      lanes: [
        { y: 14, h: 138, label: "Trust, PKI & Directory Plane" },
        { y: 168, h: 152, label: "HISP & Transport Plane (Store-and-Forward SMTP + S/MIME)" },
        { y: 336, h: 162, label: "Clinical Edge & Care Organization Plane" }
      ],
      nodes: [
        {
          id: "dt_ca",
          x: 230,
          y: 94,
          w: 194,
          h: 76,
          layer: "Trust & PKI Plane",
          icon: "shield",
          pill: "Trust Anchor",
          title: "Accredited CA & Bundle",
          subtitle: "DirectTrust X.509 Roots",
          desc: "DirectTrust-accredited Certificate Authorities issue organizational or address-bound X.509 certificates. HISPs synchronize the DirectTrust Accredited Trust Bundle to decide which peer HISPs are trusted automatically.",
          meta: {
            "Operated By": "DirectTrust Accredited CAs (e.g., DigiCert, EMR Direct, Surescripts, Updox)",
            "Authoritative For": "X.509 identity proofing, certificate issuance, CRL / OCSP revocation status",
            "Protocols": "X.509 v3, PKIX, OCSP / CRL, DirectTrust Trust Bundle (PKCS#7)",
            "Why It Matters": "Eliminates bilateral point-to-point BAAs/key-swaps across 2.8M+ Direct addresses."
          }
        },
        {
          id: "dt_dir",
          x: 490,
          y: 94,
          w: 194,
          h: 76,
          layer: "Directory Plane",
          icon: "directory",
          pill: "Address Lookup",
          title: "Aggregated Directory",
          subtitle: "DirectTrust & HISP Directories",
          desc: "Federated provider directory aggregating Direct addresses contributed by participating HISPs, alongside NPPES endpoint listings, so senders can find the right recipient inbox before sending.",
          meta: {
            "Operated By": "DirectTrust (Aggregated Directory) + HISP & EHR local directories",
            "Authoritative For": "Mapping provider/org NPIs & specialty roles to Direct email addresses",
            "Protocols": "FHIR Directory / REST sync, CSV/SFTP batch feeds, LDAP / EHR search API",
            "Real-World Gap": "Address hygiene requires HISPs to remove stale addresses when clinicians leave."
          }
        },
        {
          id: "dns_cert",
          x: 750,
          y: 94,
          w: 194,
          h: 76,
          layer: "Directory & Key Plane",
          icon: "key",
          pill: "Public Key Host",
          title: "DNS CERT / LDAP Store",
          subtitle: "Recipient X.509 Public Keys",
          desc: "Authoritative discovery mechanism specified by the Direct Applicability Statement. The Receiver HISP hosts its domain or address X.509 public certificate in DNS CERT records (RFC 4398) and/or public LDAP.",
          meta: {
            "Operated By": "Receiver's HISP (authoritative DNS zone & LDAP server)",
            "Authoritative For": "Publishing the exact X.509 public key used to encrypt inbound S/MIME messages",
            "Protocols": "DNS CERT (Type 37) over UDP/TCP, LDAPv3 (port 389)",
            "Resolution Order": "Address-bound cert first, then domain-bound org cert fallback."
          }
        },
        {
          id: "sender_hisp",
          x: 295,
          y: 256,
          w: 204,
          h: 78,
          layer: "Transport Plane",
          icon: "router",
          pill: "Sending HISP / STA",
          title: "Sender HISP",
          subtitle: "Security / Trust Agent (STA)",
          desc: "Health Information Service Provider acting as the cryptographic Security/Trust Agent (STA). Accepts clinical payloads from the Sender's Edge EHR, verifies trust anchors, signs with sender key, encrypts with receiver's public key, and relays over SMTP.",
          meta: {
            "Operated By": "EHR-embedded HISP or standalone HISP (Surescripts, MaxMD, EMR Direct, Updox, Kno2)",
            "Protocols": "Edge: IHE XDR / SMTP / REST; Backbone: SMTP + STARTTLS + S/MIME (RFC 5751)",
            "Trust Duty": "Enforces DirectTrust bundle checks; blocks delivery if trust chain fails",
            "Delivery Assurance": "Tracks RFC 3798 MDN 'dispatched' / 'processed' receipts."
          }
        },
        {
          id: "receiver_hisp",
          x: 685,
          y: 256,
          w: 204,
          h: 78,
          layer: "Transport Plane",
          icon: "router",
          pill: "Receiving HISP / STA",
          title: "Receiver HISP",
          subtitle: "Inbound STA & Decryptor",
          desc: "Terminates inbound SMTP from the Sender HISP, validates the sender's X.509 signature against the DirectTrust Accredited Trust Bundle, decrypts S/MIME using its private key, hands off to the receiving EHR/portal, and sends back an MDN receipt.",
          meta: {
            "Operated By": "Receiver's HISP (e.g., Kno2 for LTPAC, Surescripts/EHR HISP for Acute/Ambulatory)",
            "Protocols": "Inbound SMTP+S/MIME -> Edge IHE XDR, IMAP/POP3, or Webmail Portal",
            "Trust Duty": "Rejects unsigned, untrusted, or revoked certificates before PHI enters edge EHR",
            "LTPAC Relevance": "Often provides zero-install secure webmail or EHR inbox bridge for SNFs."
          }
        },
        {
          id: "sender_org",
          x: 155,
          y: 430,
          w: 216,
          h: 80,
          layer: "Clinical Organization Plane",
          icon: "org",
          dynamicRole: "sender",
          pill: "Sender Edge",
          title: "Sender Organization",
          subtitle: "Edge EHR / Interface Engine",
          desc: "Originating clinical site where a care event (discharge, referral, transfer) triggers assembly of a structured clinical document (C-CDA, PDF, XDM) and submission to its HISP.",
          meta: {
            "Role": "Originating Clinical Entity & Edge System",
            "Edge Interface": "IHE XDR (SOAP/MTOM), Edge SMTP/TLS, or Vendor API to Sender HISP",
            "Supported Payloads": "C-CDA R2.1 (CCD, Discharge, Referral), PDF, XDM ZIP, HL7 v2, FHIR JSON"
          }
        },
        {
          id: "receiver_org",
          x: 825,
          y: 430,
          w: 216,
          h: 80,
          layer: "Clinical Organization Plane",
          icon: "org",
          dynamicRole: "receiver",
          pill: "Receiver Edge",
          title: "Receiver Organization",
          subtitle: "Destination EHR / Clinical Inbox",
          desc: "Receiving clinical organization where decrypted documents land in an automated EHR intake queue (C-CDA reconciliation) or a clinician's secure HISP inbox.",
          meta: {
            "Role": "Destination Clinical Entity & Edge System",
            "Edge Interface": "IHE XDR, Edge IMAP/SMTP, EHR Inbox Integration, or HISP Web Portal",
            "Clinical Action": "Patient matching, medication/allergy reconciliation, chart filing."
          }
        }
      ],
      edges: [
        { id: "e_sorg_shisp", from: "sender_org", to: "sender_hisp", curve: -22 },
        { id: "e_shisp_rhisp", from: "sender_hisp", to: "receiver_hisp", curve: 0, baseLabel: "HISP-to-HISP SMTP + S/MIME" },
        { id: "e_rhisp_rorg", from: "receiver_hisp", to: "receiver_org", curve: 22 },
        { id: "e_ca_shisp", from: "dt_ca", to: "sender_hisp", curve: -18 },
        { id: "e_ca_rhisp", from: "dt_ca", to: "receiver_hisp", curve: 42 },
        { id: "e_dir_sorg", from: "sender_org", to: "dt_dir", curve: 112 },
        { id: "e_shisp_dir", from: "sender_hisp", to: "dt_dir", curve: -16 },
        { id: "e_rhisp_dir", from: "receiver_hisp", to: "dt_dir", curve: 16 },
        { id: "e_shisp_dns", from: "sender_hisp", to: "dns_cert", curve: 42 },
        { id: "e_rhisp_dns", from: "receiver_hisp", to: "dns_cert", curve: 18 }
      ],
      lenses: {
        data: [
          {
            shortLabel: "Trigger",
            title: "Clinical Event Triggers Payload Assembly",
            protocol: "EHR Event -> C-CDA / XDM",
            description:
              "A care transition event inside the Sender's Edge EHR triggers packaging of the patient's clinical summary (typically C-CDA R2.1 XML plus optional PDF/XDM attachments) addressed to the Receiver's Direct address.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Payloads", value: "{{scenario.payloads}}" },
              { label: "Pattern", value: "Asynchronous Clinical Push" },
              { label: "Edge System", value: "{{sender.edgeSystem}}" }
            ],
            activeNodes: ["sender_org"],
            activeEdges: [],
            wire: {
              label: "Edge Payload & Addressing Metadata",
              format: "C-CDA R2.1 + Edge Envelope",
              code: `Trigger: {{scenario.trigger}}\nFrom:    {{sender.directAddress}}\nTo:      {{receiver.directAddress}}\nSubject: Transition of Care — Discharge / Referral Packet\n\nAttachments:\n  [1] ClinicalSummary_CCDA_R21.xml  (application/xml, 142 KB)\n  [2] Active_MedList_And_Orders.pdf (application/pdf, 88 KB)`,
              caption: "Direct is payload-agnostic at the transport layer, though C-CDA R2.1 is the standard for structured EHR reconciliation."
            }
          },
          {
            shortLabel: "Edge -> HISP",
            title: "Edge System Submits Message to Sender HISP",
            protocol: "IHE XDR / Edge SMTP+TLS",
            description:
              "The Sender's Edge EHR transmits the unencrypted clinical payload over a locally trusted, TLS-secured edge link (commonly IHE XDR over SOAP or authenticated SMTP) to its contracted Sender HISP.",
            facts: [
              { label: "Hop", value: "Sender Edge -> Sender HISP" },
              { label: "Edge Protocol", value: "IHE XDR or SMTP + TLS 1.3" },
              { label: "Security Boundary", value: "Local BAA / Org-to-HISP Auth" },
              { label: "Actor Role", value: "HISP takes custody as STA" }
            ],
            activeNodes: ["sender_org", "sender_hisp"],
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Edge XDR / SMTP", packetType: "envelope" }
            ],
            wire: {
              label: "Edge-to-HISP Submission",
              format: "IHE XDR / Authenticated SMTP",
              code: `POST /hisp/xdr/provideAndRegister HTTP/1.1\nHost: sta.{{sender.id}}.hisp.net\nAuthorization: mTLS-ClientCert (CN={{sender.id}}-edge-gateway)\nContent-Type: multipart/related; type="application/xop+xml"\n\n<DirectFrom>{{sender.directAddress}}</DirectFrom>\n<DirectTo>{{receiver.directAddress}}</DirectTo>`,
              caption: "The edge protocol connects the local EHR to its own HISP; S/MIME wrapping has not occurred yet."
            }
          },
          {
            shortLabel: "Cert & Encrypt",
            title: "Public Key Discovery & S/MIME Wrapping",
            protocol: "DNS CERT + S/MIME (AES-256)",
            description:
              "Before anything leaves the Sender HISP, the STA looks up the Receiver's X.509 public certificate in DNS CERT / LDAP, validates it against the DirectTrust Trust Bundle, signs the message with the Sender's private key, and encrypts it with AES-256.",
            facts: [
              { label: "Key Lookup", value: "DNS CERT / LDAP Query" },
              { label: "Signing", value: "Sender Private Key (SHA-256)" },
              { label: "Encryption", value: "Receiver Public Key (AES-256-CBC)" },
              { label: "Enforcement", value: "Hard fail if untrusted" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
            radarNodes: ["dns_cert"],
            nodeStamps: { sender_hisp: "S/MIME SEAL", dt_ca: "VERIFIED" },
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "DNS CERT Lookup", packetType: "search" },
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Verify Anchor", packetType: "cert" }
            ],
            wire: {
              label: "S/MIME Cryptographic Wrapper",
              format: "RFC 5751 S/MIME (PKCS#7)",
              code: `MIME-Version: 1.0\nFrom: {{sender.directAddress}}\nTo: {{receiver.directAddress}}\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data;\n  name="smime.p7m"\nContent-Transfer-Encoding: base64\nDisposition-Notification-To: {{sender.directAddress}}\n\n[Signed w/ Sender STA Key -> Encrypted w/ Receiver X.509 PubKey]`,
              caption: "Both payload encryption AND sender signature happen inside S/MIME, ensuring confidentiality even across SMTP relays."
            }
          },
          {
            shortLabel: "HISP -> HISP",
            title: "Encrypted Push Across Open Internet via SMTP",
            protocol: "SMTP + STARTTLS + S/MIME",
            description:
              "The Sender HISP establishes an SMTP session (typically upgraded with STARTTLS) directly to the Receiver HISP's MX endpoint and pushes the encrypted S/MIME envelope.",
            facts: [
              { label: "Hop", value: "Sender HISP -> Receiver HISP" },
              { label: "Transport", value: "SMTP (Port 25/587) + TLS" },
              { label: "Intermediaries", value: "Zero central message hub" },
              { label: "Latency", value: "Seconds (Store & Forward)" }
            ],
            activeNodes: ["sender_hisp", "receiver_hisp"],
            activeEdges: [
              { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "S/MIME over SMTP", packetType: "lock" }
            ],
            wire: {
              label: "HISP-to-HISP SMTP Session",
              format: "ESMTP + STARTTLS",
              code: `> EHLO mail.sender-hisp.org\n< 250-STARTTLS\n> STARTTLS  [TLS 1.3 Tunnel Established]\n> MAIL FROM:<{{sender.directAddress}}>\n> RCPT TO:<{{receiver.directAddress}}>\n> DATA\n  [Encrypted smime.p7m payload — unreadable on the wire]\n< 250 2.0.0 OK queued as 9F4C2A18`,
              caption: "Unlike TEFCA or an HIE, DirectTrust has no central data hub—HISPs route directly to each other via standard DNS MX records."
            }
          },
          {
            shortLabel: "Decrypt & Deliver",
            title: "Receiver HISP Validates, Decrypts & Delivers",
            protocol: "S/MIME Decrypt -> Edge Delivery",
            description:
              "The Receiver HISP verifies the Sender's digital signature against the DirectTrust Trust Bundle, decrypts the payload with its private key, and delivers the clinical document into the Receiver's EHR inbox or HISP portal.",
            facts: [
              { label: "Verification", value: "Signature + Trust Anchor + CRL" },
              { label: "Receiver Edge", value: "{{receiver.edgeSystem}}" },
              { label: "Delivery Mode", value: "EHR Queue or Secure Webmail" },
              { label: "Clinical Action", value: "Patient Match & Reconcile" }
            ],
            activeNodes: ["receiver_hisp", "receiver_org", "dt_ca"],
            activeEdges: [
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Anchor Check", packetType: "cert" },
              { from: "receiver_hisp", to: "receiver_org", flowType: "data", label: "Decrypted C-CDA", packetType: "envelope" }
            ],
            wire: {
              label: "Inbound EHR Ingestion",
              format: "Edge XDR / IMAP / EHR Inbox",
              code: `Status: S/MIME Signature VALID (Accredited DirectTrust Anchor)\nDecrypted Payload: ClinicalSummary_CCDA_R21.xml\nDestination: {{receiver.label}} ({{receiver.edgeSystem}})\nAction: Routed to Admissions / Clinical Intake Queue\nAuto-Reconcile: Meds, Allergies, Problem List ready for review`,
              caption: "For LTPAC sites without deep EHR integration, the Receiver HISP can also surface the decrypted packet in a secure browser portal."
            }
          },
          {
            shortLabel: "MDN Receipt",
            title: "Two-Stage Delivery Confirmation: `processed` vs. `dispatched` MDN",
            protocol: "RFC 3798 Signed MDN",
            description:
              "Under the *Implementation Guide for Delivery Notification in Direct v1.0* (ONC `§170.315(h)(2)`), the Receiver HISP first emits a **`processed` MDN** upon decrypting and taking custodianship—and, when requested via `X-DIRECT-FINAL-DESTINATION-DELIVERY`, follows with a **`dispatched` MDN** once delivered to the end EHR/mailbox.",
            facts: [
              { label: "Processed MDN", value: "Custody shift to Receiver HISP/STA" },
              { label: "Dispatched MDN", value: "Final delivery to Receiver Edge EHR" },
              { label: "Request Header", value: "X-DIRECT-FINAL-DESTINATION-DELIVERY" },
              { label: "Failure Mode", value: "Failure MDN / DSN alerts sender on timeout" }
            ],
            activeNodes: ["receiver_hisp", "sender_hisp", "sender_org"],
            activeEdges: [
              { from: "receiver_hisp", to: "sender_hisp", flowType: "ack", label: "MDN Processed / Dispatched", packetType: "check" },
              { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Final Delivery Confirmed", packetType: "check" }
            ],
            wire: {
              label: "Two-Stage MDN Delivery Trail",
              format: "multipart/report; report-type=disposition-notification",
              code: `// Stage 1 — Custodianship at Receiver HISP:\nDisposition: automatic-action/MDN-sent-automatically; processed\n\n// Stage 2 — Final Edge Delivery (X-DIRECT-FINAL-DESTINATION-DELIVERY):\nOriginal-Recipient: rfc822;{{receiver.directAddress}}\nDisposition: automatic-action/MDN-sent-automatically; dispatched`,
              caption: "If a requested `dispatched` MDN times out, the Sender HISP generates an error notification so clinical teams know the edge drop failed."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Accreditation",
            title: "DirectTrust Accreditation & Identity Proofing",
            protocol: "EHNAC / DirectTrust Audit",
            description:
              "Before a HISP or Certificate Authority can join the DirectTrust production trust community, it undergoes third-party accreditation (HIPAA privacy/security, NIST identity proofing, cryptographic key management) and signs the DirectTrust Trust Framework.",
            facts: [
              { label: "Governance", value: "DirectTrust (ANSI Standards Org)" },
              { label: "Vetting", value: "Independent audit + identity proofing" },
              { label: "Cert Issuance", value: "X.509 issued to vetted org/user" },
              { label: "Scale", value: "Eliminates 1:1 bilateral agreements" }
            ],
            activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
            activeEdges: [
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Issue X.509 Cert", packetType: "cert" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Issue X.509 Cert", packetType: "cert" }
            ],
            wire: {
              label: "Organizational X.509 Certificate Profile",
              format: "X.509 v3 Direct Certificate",
              code: `Subject: CN={{sender.directAddress}}, O={{sender.label}}\nIssuer:  CN=DirectTrust Accredited Root CA G2\nKey Usage: Digital Signature, Key Encipherment\nSubjectAltName: rfc822Name={{sender.directAddress}}\nAIA / OCSP: http://ocsp.accredited-ca.org\nValidity: 24 Months (HSM-backed private key)`,
              caption: "Private keys remain guarded inside the HISP's Security/Trust Agent (STA)—individual clinicians never manage raw keys."
            }
          },
          {
            shortLabel: "Trust Bundles",
            title: "Automated Production ATAB Trust Bundle Distribution",
            protocol: "Signed PKCS#7 ATAB",
            description:
              "DirectTrust publishes the signed **Accredited Trust Anchor Bundle (ATAB)** containing every accredited CA/HISP root anchor (plus an Interoperability Testing bundle). Both HISPs auto-refresh the ATAB continuously.",
            facts: [
              { label: "Production Artifact", value: "Accredited Trust Anchor Bundle (ATAB)" },
              { label: "Refresh Cadence", value: "Automated daily / hourly polling" },
              { label: "Policy Effect", value: "Auto-trusts all accredited peers" },
              { label: "Revocation", value: "Removed CA immediately loses trust" }
            ],
            activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
            activeEdges: [
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Sync Trust Bundle", packetType: "cert" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Sync Trust Bundle", packetType: "cert" }
            ],
            wire: {
              label: "Trust Bundle Synchronization",
              format: "HTTPS Signed PKCS#7 (.p7b)",
              code: `GET https://bundles.directtrust.org/bundles/accredited.p7b\nSignature-Verified: DirectTrust Bundle Signing Cert (VALID)\nAnchors Loaded: 240+ Accredited HISP / CA Trust Anchors\n\nRule: Reject any inbound/outbound cert not chaining to this bundle.`,
              caption: "The Trust Bundle is the secret sauce of DirectTrust—it turns decentralized email into a closed, high-assurance healthcare trust network."
            }
          },
          {
            shortLabel: "Sign & Bind",
            title: "Sender Authenticates & Signs the Payload",
            protocol: "S/MIME SHA-256 Signature",
            description:
              "When the Sender Edge hands off the message, the Sender HISP binds the clinical content to the sender's vetted identity by generating an S/MIME cryptographic signature with the sender's private key.",
            facts: [
              { label: "Guarantee", value: "Integrity + Sender Authenticity" },
              { label: "Tamper Proof", value: "Any altered byte breaks hash" },
              { label: "Identity Level", value: "Domain-bound or Address-bound" },
              { label: "Edge Auth", value: "Local EHR user + HISP mTLS" }
            ],
            activeNodes: ["sender_org", "sender_hisp"],
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Authenticated Edge", packetType: "envelope" }
            ],
            wire: {
              label: "Cryptographic Signature Block",
              format: "CMS SignedData (RFC 5652)",
              code: `SignerInfo:\n  Signer: {{sender.directAddress}}\n  DigestAlgorithm: SHA-256\n  SignatureAlgorithm: sha256WithRSAEncryption\n  SigningTime: 2026-11-27T22:48:00Z\n  CertChain: [Leaf -> Intermediate CA -> Accredited Anchor]`,
              caption: "Signing happens BEFORE encryption (Sign-then-Encrypt), so the receiver can prove who authored the clinical packet."
            }
          },
          {
            shortLabel: "Chain & OCSP",
            title: "Real-Time Certificate Validation & Encryption",
            protocol: "PKIX Path Validation + OCSP/CRL",
            description:
              "The Sender HISP retrieves the Receiver's public cert from DNS/LDAP and validates four things: expiration dates, chain to a DirectTrust Trust Anchor, matching domain/address, and real-time revocation status via OCSP/CRL.",
            facts: [
              { label: "Check 1", value: "Chains to Accredited Trust Bundle" },
              { label: "Check 2", value: "Not expired & valid KeyUsage" },
              { label: "Check 3", value: "Not revoked (OCSP / CRL)" },
              { label: "Failure Action", value: "Message blocked; never sent clear" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Public Cert", packetType: "cert" },
              { from: "sender_hisp", to: "dt_ca", flowType: "trust", label: "OCSP / CRL Check", packetType: "lock" }
            ],
            wire: {
              label: "STA Trust Policy Decision",
              format: "PKIX Validation Log",
              code: `Target: {{receiver.directAddress}}\n[PASS] Cert retrieved via DNS CERT record\n[PASS] SubjectAltName matches domain/address\n[PASS] Chain verified against DirectTrust Accredited Bundle\n[PASS] OCSP Status: GOOD (checked 18ms ago)\nDecision: PERMIT -> Encrypt S/MIME & Transmit`,
              caption: "Direct enforces fail-closed security: if the receiver lacks a trusted certificate, the HISP refuses to send PHI."
            }
          },
          {
            shortLabel: "Verify & Enforce",
            title: "Receiver HISP Validates Sender & Closes Loop",
            protocol: "Inbound Trust Check + Signed MDN",
            description:
              "On arrival, the Receiver HISP repeats full PKIX trust validation on the Sender's signing certificate before decrypting and delivering PHI to the Receiver's EHR, then signs the MDN receipt.",
            facts: [
              { label: "Inbound Guard", value: "Blocks spam, spoofing & untrusted CAs" },
              { label: "Decryption", value: "Receiver STA Private Key only" },
              { label: "Non-Repudiation", value: "Signed payload + Signed MDN" },
              { label: "HIPAA Fit", value: "Encryption in transit + audit trail" }
            ],
            activeNodes: ["sender_hisp", "receiver_hisp", "dt_ca", "receiver_org"],
            activeEdges: [
              { from: "sender_hisp", to: "receiver_hisp", flowType: "trust", label: "Encrypted + Signed", packetType: "lock" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Validate Sender CA", packetType: "cert" },
              { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Trusted Delivery", packetType: "check" }
            ],
            wire: {
              label: "Receiver STA Audit Log",
              format: "Security Enforcement Record",
              code: `Inbound Message ID: <20261127.8412@metrohealth.direct.org>\nDecryption: SUCCESS (Receiver HSM Key #4)\nSender Signature: VALID (Verified against DirectTrust Bundle)\nSpam / Untrusted Check: PASS\nHand-off: Delivered to {{receiver.label}} EHR -> Signed MDN Queued`,
              caption: "Because both HISPs verify each other against the shared Trust Bundle, clinical inboxes stay completely isolated from public email spam."
            }
          }
        ],
        directory: [
          {
            shortLabel: "Provision",
            title: "HISPs Provision Direct Addresses & Host Keys",
            protocol: "HISP Admin + DNS/LDAP Publish",
            description:
              "Each care organization's HISP is the local source of truth for its Direct addresses (individual provider or departmental role addresses like admissions@...) and publishes the matching X.509 public certificate to DNS/LDAP.",
            facts: [
              { label: "Authoritative For", value: "HISP owns its domain & active inboxes" },
              { label: "Address Styles", value: "Role-based (admissions@) or NPI user" },
              { label: "LTPAC Tip", value: "Role inboxes avoid turnover breakage" },
              { label: "Cert Publish", value: "DNS CERT + LDAP updated automatically" }
            ],
            activeNodes: ["receiver_org", "receiver_hisp", "dns_cert"],
            activeEdges: [
              { from: "receiver_org", to: "receiver_hisp", flowType: "dir", label: "Provision Inbox", packetType: "search" },
              { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "Publish X.509 Key", packetType: "cert" }
            ],
            wire: {
              label: "Authoritative HISP Provisioning",
              format: "HISP Directory Record",
              code: `Organization: {{receiver.label}} (NPI: 1234567890)\nDirect Address: {{receiver.directAddress}}\nAddress Type: Organizational / Departmental Inbox\nPublic Cert DNS: _cert.meadowbrooksnf.direct.care -> PUBLISHED\nStatus: ACTIVE (Synced to DirectTrust Aggregated Directory)`,
              caption: "Departmental addresses (e.g., admissions@, referrals@) are heavily preferred for LTPAC and Hospital intake workflows."
            }
          },
          {
            shortLabel: "Aggregate",
            title: "HISPs Sync to DirectTrust Aggregated Directory",
            protocol: "Federated Directory Upload",
            description:
              "Participating HISPs regularly push their active Direct addresses, NPIs, specialties, and organizational metadata into the DirectTrust Aggregated Directory (and optionally CMS NPPES endpoints) so external senders can find them.",
            facts: [
              { label: "Aggregator", value: "DirectTrust Directory (2.8M+ entries)" },
              { label: "Secondary Source", value: "CMS NPPES Endpoint File" },
              { label: "Authority Model", value: "Federated — HISPs remain authoritative" },
              { label: "Key Challenge", value: "Keeping inactive addresses pruned" }
            ],
            activeNodes: ["receiver_hisp", "sender_hisp", "dt_dir"],
            activeEdges: [
              { from: "receiver_hisp", to: "dt_dir", flowType: "dir", label: "Publish Entries", packetType: "search" },
              { from: "sender_hisp", to: "dt_dir", flowType: "dir", label: "Sync Directory", packetType: "search" }
            ],
            wire: {
              label: "Aggregated Directory Entry",
              format: "JSON / FHIR HealthcareService",
              code: `{\n  "directAddress": "{{receiver.directAddress}}",\n  "organization": "{{receiver.label}}",\n  "npi": "1982736451",\n  "specialty": "Skilled Nursing / Post-Acute Care",\n  "hisp": "Kno2 / Post-Acute HISP",\n  "trustBundle": "DirectTrust Accredited Production"\n}`,
              caption: "DirectTrust aggregates records across competing HISPs so a Health System on Epic can look up an LTPAC facility on PointClickCare/Kno2."
            }
          },
          {
            shortLabel: "Discover Addr",
            title: "Sender Looks Up Recipient's Direct Address",
            protocol: "EHR Search / Directory API",
            description:
              "Inside the Sender's EHR workflow (e.g., Discharge Planner or Referral Coordinator), the user—or an automated routing rule—searches the synced directory by facility name, NPI, or zip code to select the recipient's Direct address.",
            facts: [
              { label: "Initiator", value: "{{sender.label}} EHR / Discharge Planner" },
              { label: "Search Keys", value: "NPI, Org Name, Specialty, Location" },
              { label: "Result", value: "{{receiver.directAddress}}" },
              { label: "Automation", value: "Saved in EHR External Address Book" }
            ],
            activeNodes: ["sender_org", "dt_dir"],
            activeEdges: [
              { from: "sender_org", to: "dt_dir", flowType: "dir", label: "Search NPI / Org", packetType: "search" }
            ],
            wire: {
              label: "EHR Directory Lookup Query",
              format: "Directory Search API",
              code: `GET /directory/search?org={{receiver.shortLabel}}&state=OH&capability=direct\n\n200 OK — 1 Verified Match:\n  Name:    {{receiver.label}}\n  Address: {{receiver.directAddress}}\n  Source:  DirectTrust Aggregated Directory (Verified)`,
              caption: "Discovery has TWO distinct layers in DirectTrust: (1) finding the Direct email address, and (2) resolving its X.509 certificate."
            }
          },
          {
            shortLabel: "Resolve Cert",
            title: "Sender HISP Queries DNS CERT / LDAP for Key",
            protocol: "RFC 4398 DNS CERT / LDAPv3",
            description:
              "Once the message reaches the Sender HISP, the STA performs real-time cryptographic discovery—querying the receiver domain's authoritative DNS CERT records (or SRV -> LDAP) to fetch the recipient's X.509 public certificate.",
            facts: [
              { label: "Lookup Step 1", value: "Address-bound cert (user.domain)" },
              { label: "Lookup Step 2", value: "Fallback to domain-bound cert" },
              { label: "Fallback Proto", value: "DNS SRV _ldap._tcp -> LDAP query" },
              { label: "Authoritative", value: "Receiver HISP's DNS/LDAP server" }
            ],
            activeNodes: ["sender_hisp", "dns_cert"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "DNS Type 37 (CERT)", packetType: "cert" }
            ],
            wire: {
              label: "DNS CERT Record Resolution",
              format: "DNS RFC 4398 Query",
              code: `;; QUESTION SECTION:\nmeadowbrooksnf.direct.care.   IN  CERT\n\n;; ANSWER SECTION:\nmeadowbrooksnf.direct.care. 3600 IN CERT PKIX 0 5 (\n  MIIG2DCCBcCgAwIBAgIQD9f2... [Base64 X.509 Public Key]\n)`,
              caption: "Using global DNS makes certificate discovery decentralized, fast, and scalable without a single runtime bottleneck."
            }
          },
          {
            shortLabel: "MX Routing",
            title: "DNS MX Routing Delivers to Receiver HISP",
            protocol: "DNS MX -> SMTP Delivery",
            description:
              "Finally, the Sender HISP resolves standard DNS MX records for the recipient's Direct domain to identify the Receiver HISP's mail gateway IP, completing end-to-end discovery and routing.",
            facts: [
              { label: "Routing Record", value: "DNS MX (Mail Exchanger)" },
              { label: "Destination", value: "Receiver HISP SMTP Gateway" },
              { label: "No Patient Index", value: "Direct routes to Org, not MPI" },
              { label: "Patient Match", value: "Done locally at Receiver EHR" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "receiver_hisp"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "DNS MX Lookup", packetType: "search" },
              { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "Route to HISP MX", packetType: "envelope" }
            ],
            wire: {
              label: "DNS MX Resolution",
              format: "DNS MX Record",
              code: `;; QUESTION SECTION:\nmeadowbrooksnf.direct.care.   IN  MX\n\n;; ANSWER SECTION:\nmeadowbrooksnf.direct.care. 300 IN MX 10 mx1.receiver-hisp.care.`,
              caption: "Note the architectural distinction: DirectTrust discovers organization endpoints, NOT where a patient's unknown records live."
            }
          }
        ]
      },
      patientLenses: {
        data: [
          {
            shortLabel: "Portal Login",
            title: "Patient Triggers VDT Transmit in Patient Portal",
            protocol: "Portal Auth (ONC VDT)",
            description:
              "The patient logs into **{{careOrg.patientPortalName}}** with portal credentials + MFA and selects **Transmit** to push their C-CDA Visit/Discharge Summary to their personal Direct address.",
            facts: [
              { label: "Credential", value: "{{careOrg.patientPortalName}} + MFA" },
              { label: "Payload", value: "C-CDA R2.1 Summary + Med List" },
              { label: "Pattern", value: "Patient-Directed Push (VDT)" }
            ],
            activeNodes: ["sender_org", "receiver_org"],
            nodeStamps: { sender_org: "PORTAL MFA", receiver_org: "VDT READY" },
            activeEdges: [
              { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Login + Transmit", packetType: "token" }
            ],
            wire: {
              label: "Patient Portal VDT Request",
              format: "HTTPS Portal Session",
              code: `Portal: {{careOrg.patientPortalName}}\nPatient: Eleanor Doe (MFA Verified)\nAction: Transmit C-CDA Summary -> eleanor.doe@phr-patients.direct.org`,
              caption: "Certified EHR portals must allow patients to transmit C-CDA summaries to any trusted Direct address."
            }
          },
          {
            shortLabel: "Encrypt Push",
            title: "Provider HISP Encrypts & Pushes to Consumer HISP",
            protocol: "SMTP + STARTTLS + S/MIME",
            description:
              "{{careOrg.label}}'s HISP validates the patient's public key against the **DirectTrust Patients Bundle**, seals the C-CDA with AES-256 S/MIME, and pushes it over SMTP to the Consumer HISP.",
            facts: [
              { label: "Encryption", value: "AES-256 S/MIME (Patient PubKey)" },
              { label: "Trust Bundle", value: "DirectTrust Patients Bundle" },
              { label: "Transport", value: "Direct HISP → Consumer HISP" }
            ],
            activeNodes: ["receiver_org", "receiver_hisp", "sender_hisp"],
            nodeStamps: { receiver_hisp: "SEALED" },
            activeEdges: [
              { from: "receiver_org", to: "receiver_hisp", flowType: "data", label: "C-CDA VDT Payload", packetType: "envelope" },
              { from: "receiver_hisp", to: "sender_hisp", flowType: "data", label: "Encrypted S/MIME", packetType: "lock" }
            ],
            wire: {
              label: "Outbound VDT S/MIME Envelope",
              format: "RFC 5751 S/MIME",
              code: `From: portal-vdt@{{careOrg.id}}.direct.org\nTo:   eleanor.doe@phr-patients.direct.org\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data\n[Signed by {{careOrg.label}} -> Encrypted for Patient PHR]`,
              caption: "Records move end-to-end encrypted without any unencrypted email exposure."
            }
          },
          {
            shortLabel: "PHR Deliver",
            title: "Consumer HISP Decrypts to Patient PHR + MDN",
            protocol: "PHR Inbox + Signed MDN",
            description:
              "The Consumer HISP verifies {{careOrg.label}}'s Accredited signature, delivers the C-CDA into the patient's PHR inbox, and returns a signed **MDN delivery receipt**.",
            facts: [
              { label: "Delivery", value: "Patient PHR App / Inbox" },
              { label: "Receipt", value: "Signed RFC 3798 MDN" },
              { label: "Compliance", value: "Auditable HIPAA Right of Access" }
            ],
            activeNodes: ["sender_hisp", "sender_org", "receiver_hisp"],
            nodeStamps: { sender_org: "DELIVERED", receiver_hisp: "MDN OK" },
            activeEdges: [
              { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Deliver to PHR", packetType: "check" },
              { from: "sender_hisp", to: "receiver_hisp", flowType: "ack", label: "Signed MDN", packetType: "check" }
            ],
            wire: {
              label: "Patient PHR Delivery Confirmation",
              format: "RFC 3798 MDN",
              code: `PHR Inbox: eleanor.doe@phr-patients.direct.org\nVerified Sender: {{careOrg.label}} (Accredited Provider Bundle)\nMDN Status: automatic-action/MDN-sent-automatically; dispatched`,
              caption: "Both the patient and the hospital get cryptographic proof of delivery."
            }
          },
          {
            shortLabel: "Patient Share",
            title: "Patient Forwards Summary to Another Care Team",
            protocol: "Consumer → Provider Push",
            description:
              "The patient can also send their C-CDA or Advance Directive from their PHR Direct address to another clinic or SNF—provided the receiving HISP trusts the **Patients Bundle**.",
            facts: [
              { label: "Direction", value: "Patient PHR → Provider EHR" },
              { label: "Requirement", value: "Receiver enables Patients Bundle" },
              { label: "Limitation", value: "Push-only (no patient query)" }
            ],
            activeNodes: ["sender_org", "sender_hisp", "receiver_hisp", "receiver_org"],
            nodeStamps: { sender_hisp: "SIGNED", receiver_org: "PATIENT-SENT" },
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Send C-CDA", packetType: "envelope" },
              { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "Patients-Bundle S/MIME", packetType: "lock" },
              { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Intake Queue", packetType: "check" }
            ],
            wire: {
              label: "Patient-Originated Direct Message",
              format: "Consumer S/MIME",
              code: `From: eleanor.doe@phr-patients.direct.org\nTo:   {{careOrg.directAddress}}\nTrust Anchor: DirectTrust Patients Bundle\nEHR Flag: [PATIENT-SUBMITTED] -> Clinical Intake`,
              caption: "DirectTrust handles patient-directed push; TEFCA IAS and FHIR enable patient-initiated query."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Portal Auth",
            title: "Patient Identity Verified via Provider Portal MFA",
            protocol: "Portal Credentials (AAL1/AAL2)",
            description:
              "For VDT push, **no external IAL2 proofing is needed**—the provider already vetted the patient in person when issuing their **{{careOrg.patientPortalName}}** account and MFA credential.",
            facts: [
              { label: "Identity Proof", value: "In-person org vetting at registration" },
              { label: "Credential", value: "Portal Login + MFA" },
              { label: "No External CSP", value: "Provider EHR is the IdP" }
            ],
            activeNodes: ["sender_org", "receiver_org"],
            nodeStamps: { sender_org: "PORTAL AUTH" },
            activeEdges: [
              { from: "sender_org", to: "receiver_org", flowType: "trust", label: "Portal Credentials + MFA", packetType: "token" }
            ],
            wire: {
              label: "Portal Authentication Context",
              format: "Provider Portal Auth",
              code: `Portal: {{careOrg.patientPortalName}}\nIdentity Basis: Existing EHR Registration + Portal Activation\nMFA Factor: SMS / TOTP / Passkey -> VERIFIED`,
              caption: "Portal credentials establish who can authorize VDT outbound transmission from the EHR."
            }
          },
          {
            shortLabel: "Patients Bundle",
            title: "Separate DirectTrust Patients (Consumer) Trust Bundle",
            protocol: "PKCS#7 Consumer Trust Bundle",
            description:
              "DirectTrust isolates consumer HISPs into a dedicated **Patients Trust Bundle** separate from the Provider Accredited Bundle—so hospital HISPs always know whether an endpoint belongs to a clinician or a consumer.",
            facts: [
              { label: "Trust Anchor", value: "DirectTrust Patients Bundle" },
              { label: "Separation", value: "Distinct from Provider Bundle" },
              { label: "Consumer Proof", value: "Consumer HISP identity proofing" }
            ],
            activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
            nodeStamps: { dt_ca: "PATIENTS BUNDLE" },
            radarNodes: ["dt_ca"],
            activeEdges: [
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Consumer X.509 Cert", packetType: "cert" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Sync Patients Bundle", packetType: "cert" }
            ],
            wire: {
              label: "Dual Trust Bundle Architecture",
              format: "DirectTrust PKCS#7",
              code: `1. Accredited Production Bundle -> Vetted Hospitals, Clinics, LTPAC\n2. Patients / Consumer Bundle   -> Personal PHR Direct Inboxes\nPolicy: Provider HISP opts into Patients Bundle for VDT & patient intake.`,
              caption: "Keeping bundles separate prevents consumer addresses from masquerading as licensed healthcare organizations."
            }
          },
          {
            shortLabel: "PKIX & OCSP",
            title: "Real-Time X.509 Chain & Revocation Check",
            protocol: "PKIX + OCSP / CRL",
            description:
              "Before releasing PHI, {{careOrg.label}}'s HISP fetches the patient's public key from DNS CERT/LDAP, verifies it chains to the **Patients Trust Bundle**, and confirms via OCSP it isn't revoked.",
            facts: [
              { label: "Validation", value: "Chain + Expiry + OCSP/CRL" },
              { label: "Fail-Closed", value: "Blocks delivery if untrusted" },
              { label: "Encryption", value: "Sign-then-Encrypt (S/MIME)" }
            ],
            activeNodes: ["receiver_hisp", "dns_cert", "dt_ca"],
            nodeStamps: { receiver_hisp: "VERIFIED", dt_ca: "OCSP GOOD" },
            radarNodes: ["dns_cert"],
            activeEdges: [
              { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Patient PubKey", packetType: "cert" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Verify Anchor & OCSP", packetType: "lock" }
            ],
            wire: {
              label: "STA Trust Policy Check",
              format: "PKIX Validation Log",
              code: `Recipient: eleanor.doe@phr-patients.direct.org\n[PASS] Chains to DirectTrust Patients Trust Bundle\n[PASS] OCSP Status: GOOD\nDecision: PERMIT -> Encrypt S/MIME`,
              caption: "Fail-closed validation guarantees PHI is never transmitted in cleartext email."
            }
          }
        ],
        directory: [
          {
            shortLabel: "PHR Inbox",
            title: "Consumer HISP Provisions Personal Direct Address",
            protocol: "Consumer HISP + DNS CERT",
            description:
              "When the patient enrolls in a PHR app, the **Consumer HISP** provisions their personal Direct address and publishes their X.509 public certificate to authoritative **DNS CERT / LDAP**.",
            facts: [
              { label: "Authoritative", value: "Consumer HISP DNS / LDAP" },
              { label: "Privacy", value: "Patients NOT listed in public provider dir" },
              { label: "Cert Host", value: "DNS Type 37 (CERT) record" }
            ],
            activeNodes: ["sender_org", "sender_hisp", "dns_cert"],
            nodeStamps: { dns_cert: "KEY HOSTED" },
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "dir", label: "Enroll Personal Inbox", packetType: "search" },
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Publish X.509 Cert", packetType: "cert" }
            ],
            wire: {
              label: "Consumer Key Publication",
              format: "DNS CERT (RFC 4398)",
              code: `phr-patients.direct.org.  IN  CERT PKIX (\n  [Consumer HISP X.509 Public Key]\n)\n// Note: Patient addresses are private—never scraped into provider directories.`,
              caption: "For privacy, personal patient Direct addresses are NOT published in the public Aggregated Provider Directory."
            }
          },
          {
            shortLabel: "Enter Addr",
            title: "Patient Supplies Address Inside Portal VDT Form",
            protocol: "User-Provided Direct Address",
            description:
              "Because patient addresses are private, the patient types or pastes their personal Direct address directly into **{{careOrg.patientPortalName}}** (while providers can still be searched in the Aggregated Directory).",
            facts: [
              { label: "Patient Lookup", value: "Patient provides own Direct address" },
              { label: "Provider Lookup", value: "DirectTrust Aggregated Directory" },
              { label: "Resolution", value: "DNS CERT + DNS MX at send time" }
            ],
            activeNodes: ["sender_org", "receiver_org", "dt_dir"],
            nodeStamps: { receiver_org: "ADDR SET" },
            activeEdges: [
              { from: "sender_org", to: "receiver_org", flowType: "dir", label: "Enter Personal Direct Addr", packetType: "search" }
            ],
            wire: {
              label: "VDT Address Input",
              format: "Portal Directory Entry",
              code: `Portal Form: Transmit To Direct Address\nInput: eleanor.doe@phr-patients.direct.org\nStatus: Valid Direct domain syntax -> Hand off to Provider HISP`,
              caption: "The Provider HISP then resolves DNS CERT and DNS MX dynamically without needing pre-registration."
            }
          },
          {
            shortLabel: "DNS Route",
            title: "DNS CERT & MX Resolve Patient's Consumer HISP",
            protocol: "DNS CERT + DNS MX",
            description:
              "{{careOrg.label}}'s HISP queries DNS for the patient's domain—retrieving the **CERT** public key for encryption and the **MX** mail gateway for routing.",
            facts: [
              { label: "Key Record", value: "DNS Type 37 (CERT) / LDAP" },
              { label: "Route Record", value: "DNS MX → Consumer HISP" },
              { label: "Scalability", value: "Decentralized global DNS" }
            ],
            activeNodes: ["receiver_hisp", "dns_cert", "sender_hisp"],
            radarNodes: ["dns_cert"],
            nodeStamps: { dns_cert: "RESOLVED" },
            activeEdges: [
              { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "DNS CERT + MX Lookup", packetType: "search" },
              { from: "receiver_hisp", to: "sender_hisp", flowType: "data", label: "Route to Consumer HISP", packetType: "envelope" }
            ],
            wire: {
              label: "DNS Resolution for Patient Domain",
              format: "DNS CERT + MX",
              code: `phr-patients.direct.org.  IN  CERT  [X.509 Public Key]\nphr-patients.direct.org.  IN  MX 10 mx1.consumer-hisp.org.`,
              caption: "Standard DNS allows any hospital HISP to route encrypted PHI to any accredited Consumer HISP."
            }
          }
        ]
      }
    },

    /* ======================================================================
       NETWORK 2: TEFCA / QHIN
       ====================================================================== */
    tefca: {
      id: "tefca",
      name: "TEFCA / QHIN",
      chip: "TEFCA / QHIN • Common Agreement v2.1",
      headline: "National Network-of-Networks via 11 Designated QHINs (QTF v2.1)",
      ecosystemCallout: {
        title: "How Does TEFCA Relate to Carequality & CommonWell?",
        text: "TEFCA builds directly on the same IHE XCPD/XCA query DNA pioneered by Carequality and CommonWell—adding a federal governance floor (ASTP/ONC + Sequoia RCE), mandatory response rules (T-TRTMNT & T-IAS), and QTF v2.1 Facilitated FHIR. CommonWell is itself a Designated QHIN, and major Carequality implementers (Epic Nexus, eHealth Exchange, eClinicalWorks, Kno2, Netsmart, Oracle) operate as Designated QHINs."
      },
      summaries: {
        data: "QTF v2.1 defines three modalities: QHIN Query (IHE XCPD/XCA), QHIN Message Delivery (push), and Facilitated FHIR. Enables discovering & pulling longitudinal records nationwide without knowing where the patient was treated.",
        trust: "Governed by ASTP/ONC & the RCE (The Sequoia Project) under Common Agreement v2.1. Enforces RCE PKI mTLS, SAML 2.0 assertions, and mandatory Exchange Purposes: T-TRTMNT (Required Treatment) & T-IAS (Individual Access).",
        directory: "The RCE Directory is the single authoritative national registry of all 11 Designated QHINs, Participants, Subparticipants, HomeCommunityIDs, and endpoints—paired with distributed local MPI/RLS engines.",
        patient: "Supported & MANDATORY (fee-free) via T-IAS. Patients verify once to NIST SP 800-63-3 IAL2 + AAL2 via an RCE-approved CSP (CLEAR, ID.me), which mints a signed OIDC IAL2 Claims Token verified by Responding Nodes via CSP JWKS."
      },
      patientAccess: {
        supported: true,
        shortBadge: "Patient Access: Mandatory T-IAS (IAL2)",
        badge: "Patient Access: Mandatory T-IAS (NIST IAL2 + OIDC JWKS)",
        model: "Individual Access Services (T-IAS) — Mandatory & Fee-Free",
        identity: "NIST SP 800-63-3 IAL2 + AAL2 (No Portal Login Needed!)",
        credential: "CSP-Signed OIDC IAL2 Claims Token (Verified via CSP JWKS)",
        mandate: "Mandatory, Fee-Free under Common Agreement v2.1 & IAS SOP",
        nodeOverrides: {
          sender_org: {
            icon: "person",
            pill: "Patient • IAS App",
            title: "Patient (IAS App)",
            subtitle: "Consumer Health Wallet / PHR",
            desc: "Patient using a TEFCA-connected Individual Access Services (IAS) Provider app. Unlike FHIR portal logins, the patient does NOT need to remember separate passwords for every hospital, clinic, or SNF.",
            meta: {
              "Examples": "b.well, CommonHealth, Apple Health (TEFCA-ready), MyLinks, Consumer IAS Wallets",
              "TEFCA Role": "IAS Provider (Participant or Subparticipant bound by TEFCA IAS SOP)",
              "Privacy Rule": "Strict IAS SOP consent, plain-language privacy notice, and deletion rights even if app is non-HIPAA"
            }
          },
          rce_gov: {
            pill: "CSP • NIST IAL2 / JWKS",
            title: "CSP & RCE IAS Policy",
            subtitle: "NIST IAL2 OIDC Token + JWKS",
            desc: "RCE-approved Credential Service Provider (CSP) performs NIST SP 800-63-3 IAL2 proofing (gov photo ID + biometric liveness) + AAL2 MFA and signs an OIDC IAL2 Claims Token (JWT) that Responding Nodes verify directly against the CSP's public JWKS.",
            meta: {
              "Identity Assurance": "NIST SP 800-63-3 IAL2 (RCE-selected CSP approval org)",
              "Auth Assurance": "NIST SP 800-63-3 AAL2 (Passkey, FIDO2, or TOTP MFA)",
              "Real-World CSPs": "CLEAR, ID.me, Login.gov (OIDC IAL2 Claims Token + JWKS)",
              "Why JWKS?": "Responding Nodes independently verify the CSP's cryptographic signature."
            }
          },
          init_qhin: {
            pill: "IAS Initiating QHIN",
            title: "Initiating QHIN (IAS)",
            subtitle: "Asserts T-IAS + CSP JWT",
            desc: "Designated QHIN connecting the patient's IAS Provider app to the national TEFCA backbone. Attaches `T-IAS` (OID 2.16.840.1.113883.3.7204.1.5.2.1) alongside the CSP-signed OIDC IAL2 Claims Token.",
            meta: {
              "Exchange Purpose": "T-IAS (Individual Access Services — Mandatory & Fee-Free)",
              "Validation": "Confirms IAS Provider is RCE-listed & carries CSP OIDC IAL2 Token",
              "Protocols": "TEFCA mTLS + SAML 2.0 + OIDC IAL2 Claims Token + XCPD/XCA or Facilitated FHIR"
            }
          }
        }
      },
      lanes: [
        { y: 14, h: 138, label: "RCE Governance, National Directory & Patient Discovery Plane" },
        { y: 168, h: 152, label: "QHIN Backbone Plane (Federated mTLS + XCPD / XCA / Facilitated FHIR)" },
        { y: 336, h: 162, label: "Participant & Subparticipant Edge Plane" }
      ],
      nodes: [
        {
          id: "rce_gov",
          x: 230,
          y: 94,
          w: 194,
          h: 76,
          layer: "Governance & PKI Plane",
          icon: "shield",
          pill: "RCE / Policy Root",
          title: "RCE & TEFCA PKI",
          subtitle: "Common Agreement & CA",
          desc: "The Recognized Coordinating Entity (The Sequoia Project), designated by ASTP/ONC, governs the Common Agreement, QHIN Technical Framework (QTF), Standard Operating Procedures (SOPs), and the TEFCA PKI root certificates.",
          meta: {
            "Operated By": "The Sequoia Project (ASTP/ONC-designated RCE)",
            "Authoritative For": "QHIN Designation, Common Agreement legal terms, QTF specs, TEFCA CA root",
            "Protocols": "X.509 PKI (mTLS), QTF v2, Exchange Purpose SOPs (TPO, IAS, Public Health)",
            "Why It Matters": "One legal agreement ('floor' of trust) replaces dozens of fragmented HIE contracts."
          }
        },
        {
          id: "rce_dir",
          x: 490,
          y: 94,
          w: 194,
          h: 76,
          layer: "Directory Plane",
          icon: "directory",
          pill: "National Registry",
          title: "RCE Directory",
          subtitle: "QHINs, Participants & Endpoints",
          desc: "The authoritative national technical directory of all Designated QHINs, their connected Participants, Subparticipants, OIDs (HomeCommunityIDs), and query endpoints—continuously synced to every QHIN.",
          meta: {
            "Operated By": "The Sequoia Project (RCE)",
            "Authoritative For": "All active TEFCA nodes, OIDs, QHIN routing endpoints, & authorized purposes",
            "Protocols": "FHIR-based RCE Directory API / mTLS-authenticated sync",
            "Routing Role": "Tells Initiating QHIN which Responding QHINs to fan out queries to."
          }
        },
        {
          id: "mpi_rls",
          x: 750,
          y: 94,
          w: 194,
          h: 76,
          layer: "Patient Discovery Plane",
          icon: "search",
          pill: "Patient Locator",
          title: "MPI / Record Locator",
          subtitle: "Demographic Match & RLS",
          desc: "Master Patient Index (MPI) and Record Locator Service operated at the Responding QHIN or Responding Participant level. Matches incoming patient demographics (Name, DOB, Gender, Address) to local MRNs.",
          meta: {
            "Operated By": "Responding QHIN, regional HIE, or Health System EMPI",
            "Authoritative For": "Probabilistic/deterministic patient identity matching within its domain",
            "Protocols": "IHE XCPD (HL7 v3 PRPA_IN201305UV02) or FHIR $match",
            "Privacy Note": "TEFCA does NOT build a single centralized national patient database."
          }
        },
        {
          id: "init_qhin",
          x: 295,
          y: 256,
          w: 204,
          h: 78,
          layer: "QHIN Backbone Plane",
          icon: "hub",
          pill: "Initiating QHIN",
          title: "Initiating QHIN",
          subtitle: "1 of 11 Designated QHINs",
          desc: "Designated national broker node that connects the Initiating Participant/Subparticipant to the TEFCA mesh. Validates local credentials, injects/verifies SAML 2.0 Exchange Purpose assertions, and fans out queries to peer QHINs.",
          meta: {
            "11 Designated QHINs": "CommonWell, eClinicalWorks, eHealth Exchange, Epic Nexus, Health Gorilla, Kno2, KONZA, MedAllies, Netsmart, Oracle Health Info Network, Surescripts",
            "QTF v2.1 Modalities": "QHIN Query (XCPD/XCA), QHIN Message Delivery (Push), and Facilitated FHIR",
            "Legal Role": "Signed Common Agreement v2.1; flows down Terms of Participation",
            "SLA & Duty": "Must support mandatory Exchange Purposes (T-TRTMNT & T-IAS)"
          }
        },
        {
          id: "resp_qhin",
          x: 685,
          y: 256,
          w: 204,
          h: 78,
          layer: "QHIN Backbone Plane",
          icon: "hub",
          pill: "Responding QHIN",
          title: "Responding QHIN",
          subtitle: "Matched Peer QHIN (1 of 11)",
          desc: "Peer Designated QHIN that verifies mTLS and SAML Exchange Purpose assertions from the Initiating QHIN, queries its connected Participants/Subparticipants (or centralized RLS), and returns consolidated clinical records.",
          meta: {
            "Care-Setting Leaders": "Epic Nexus / Oracle (Acute), eClinicalWorks / CommonWell (Ambulatory), Kno2 / Netsmart (LTPAC & Behavioral Health)",
            "Protocols": "Mutual TLS (TEFCA PKI), SAML 2.0 + XCPD/XCA / Facilitated FHIR R4",
            "Policy Role": "Verifies T-TRTMNT / T-IAS / Payment / Operations / Public Health eligibility",
            "Mandatory Response": "Required to respond automatically for T-TRTMNT & T-IAS under Common Agreement v2.1."
          }
        },
        {
          id: "sender_org",
          x: 155,
          y: 430,
          w: 216,
          h: 80,
          layer: "Participant / Subparticipant Plane",
          icon: "org",
          dynamicRole: "sender",
          pill: "Initiating Node",
          title: "Initiating Organization",
          subtitle: "Participant / Subparticipant EHR",
          desc: "Care organization initiating a TEFCA query (or responding in reverse). Health Systems often connect as direct Participants; Ambulatory clinics and LTPAC facilities usually connect as Subparticipants via their EHR vendor or HIE.",
          meta: {
            "Role": "QHIN Participant or Subparticipant",
            "Edge Interface": "EHR Gateway -> QHIN API / XCA / FHIR",
            "Supported Payloads": "C-CDA R2.1 Document Sets, PDFs, FHIR R4 Clinical Bundles (Facilitated FHIR)"
          }
        },
        {
          id: "receiver_org",
          x: 825,
          y: 430,
          w: 216,
          h: 80,
          layer: "Participant / Subparticipant Plane",
          icon: "org",
          dynamicRole: "receiver",
          pill: "Responding Node",
          title: "Responding Organization",
          subtitle: "Source Clinical Repository",
          desc: "Care organization holding historical clinical encounters, discharge summaries, labs, or medication lists. Responds through its QHIN gateway whenever a valid TEFCA query matches a patient.",
          meta: {
            "Role": "QHIN Participant or Subparticipant",
            "Edge Interface": "Local EHR Repository / HIE Edge Gateway -> Responding QHIN",
            "Mandatory Duty": "Must honor valid Treatment & Individual Access queries per Common Agreement."
          }
        }
      ],
      edges: [
        { id: "e_sorg_iqhin", from: "sender_org", to: "init_qhin", curve: -22 },
        { id: "e_iqhin_rqhin", from: "init_qhin", to: "resp_qhin", curve: 0, baseLabel: "11-QHIN mTLS Mesh" },
        { id: "e_rqhin_rorg", from: "resp_qhin", to: "receiver_org", curve: 22 },
        { id: "e_rce_iqhin", from: "rce_gov", to: "init_qhin", curve: -18 },
        { id: "e_rce_rqhin", from: "rce_gov", to: "resp_qhin", curve: 42 },
        { id: "e_iqhin_rdir", from: "init_qhin", to: "rce_dir", curve: -16 },
        { id: "e_rqhin_rdir", from: "resp_qhin", to: "rce_dir", curve: 16 },
        { id: "e_rqhin_mpi", from: "resp_qhin", to: "mpi_rls", curve: 18 },
        { id: "e_rorg_mpi", from: "receiver_org", to: "mpi_rls", curve: 98 }
      ],
      lenses: {
        data: [
          {
            shortLabel: "Trigger",
            title: "Point-of-Care Event Triggers Longitudinal Query",
            protocol: "ADT Check-In / Chart Open",
            description:
              "When a patient arrives or is admitted, the Initiating Organization's EHR automatically triggers a TEFCA query using the patient's demographics—no prior knowledge of which hospitals or clinics treated the patient is needed.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Exchange Pattern", value: "Federated Pull (Query / Response)" },
              { label: "Initiator Role", value: "{{sender.tefcaRole}}" },
              { label: "Payloads", value: "{{scenario.payloads}}" }
            ],
            activeNodes: ["sender_org"],
            activeEdges: [],
            wire: {
              label: "EHR Query Trigger Context",
              format: "TEFCA Exchange Request",
              code: `Initiating Org:   {{sender.label}} (OID: {{sender.oid}})\nTEFCA Tier:       {{sender.tefcaRole}}\nExchange Purpose: T-TRTMNT (TEFCA Required Treatment — Mandatory Response)\nXP Code System:   2.16.840.1.113883.3.7204.1.5.2.1\nPatient Match Keys: Doe, Eleanor | DOB: 1948-06-14 | Zip: 44106`,
              caption: "TEFCA excels when you don't know every facility a patient visited—especially during ED arrivals, hospital admissions, or SNF intakes."
            }
          },
          {
            shortLabel: "Edge -> QHIN",
            title: "Initiating Org Submits Query to Its QHIN",
            protocol: "XCPD/XCA or QHIN FHIR API",
            description:
              "The Initiating Edge Gateway sends the authenticated query to its contracted Initiating QHIN, which checks the RCE Directory to identify target peer QHINs across the national network.",
            facts: [
              { label: "Hop", value: "Edge Gateway -> Initiating QHIN" },
              { label: "Routing Source", value: "RCE Directory Endpoint Table" },
              { label: "Security Token", value: "SAML 2.0 Assertion Attached" },
              { label: "Fan-Out", value: "Targeted or national QHIN fan-out" }
            ],
            activeNodes: ["sender_org", "init_qhin", "rce_dir"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "data", label: "Query + SAML", packetType: "bundle" },
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve QHINs", packetType: "search" }
            ],
            wire: {
              label: "QHIN Gateway Fan-Out Plan",
              format: "RCE Routing Lookup",
              code: `Initiating QHIN: Epic Nexus / National QHIN\nTarget Peer QHINs Resolved from RCE Directory:\n  -> Peer 1: eHealth Exchange (HCID: 2.16.840.1.113883.3.4200)\n  -> Peer 2: Kno2 / LTPAC QHIN (HCID: {{receiver.oid}})\n  -> Peer 3: CommonWell Health Alliance`,
              caption: "One connection to a single QHIN unlocks reachability to every other Designated QHIN nationwide."
            }
          },
          {
            shortLabel: "Patient Disc.",
            title: "QHIN-to-QHIN Patient Discovery (XCPD)",
            protocol: "IHE XCPD over mTLS",
            description:
              "The Initiating QHIN broadcasts a Cross-Community Patient Discovery (XCPD) request over mutual TLS to Responding QHINs, asking: 'Do you hold records for Eleanor Doe (DOB 1948-06-14)?'",
            facts: [
              { label: "Hop", value: "Initiating QHIN -> Responding QHIN" },
              { label: "Standard", value: "IHE XCPD (or FHIR $match)" },
              { label: "Transport", value: "SOAP / HTTPS over TEFCA mTLS" },
              { label: "Payload", value: "Patient Demographics + SAML" }
            ],
            activeNodes: ["init_qhin", "resp_qhin"],
            radarNodes: ["resp_qhin"],
            nodeStamps: { init_qhin: "XCPD SCAN", resp_qhin: "mTLS OK" },
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCPD Patient Discovery", packetType: "search" }
            ],
            wire: {
              label: "IHE XCPD Request (SOAP / HL7 v3)",
              format: "PRPA_IN201305UV02 + SAML",
              code: `<PRPA_IN201305UV02 xmlns="urn:hl7-org:v3">\n  <Security><saml:Assertion PurposeOfUse="TREATMENT"/></Security>\n  <parameterList>\n    <livingSubjectName><given>Eleanor</given><family>Doe</family></livingSubjectName>\n    <livingSubjectBirthTime value="19480614"/>\n    <livingSubjectAdministrativeGender code="F"/>\n  </parameterList>\n</PRPA_IN201305UV02>`,
              caption: "XCPD is step 1 of TEFCA's classic 3-step exchange: (1) Patient Discovery -> (2) Document Query -> (3) Document Retrieve."
            }
          },
          {
            shortLabel: "MPI Match",
            title: "Responding MPI / RLS Matches Local Patient ID",
            protocol: "EMPI Match -> Local MRN",
            description:
              "The Responding QHIN delegates demographic matching to its Record Locator Service (RLS) or the Responding Organization's Master Patient Index (MPI). Upon a high-confidence match, it returns the correlated local Patient ID and HomeCommunityID.",
            facts: [
              { label: "Actor", value: "Responding MPI / RLS" },
              { label: "Match Rule", value: "High-precision demographic match" },
              { label: "Returned Key", value: "HomeCommunityID + Local Patient ID" },
              { label: "Zero Match", value: "Returns empty set (no PHI leaked)" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            radarNodes: ["mpi_rls"],
            nodeStamps: { mpi_rls: "MRN MATCH" },
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Demographic Match", packetType: "search" },
              { from: "mpi_rls", to: "resp_qhin", flowType: "ack", label: "MRN + HCID Found", packetType: "check" }
            ],
            wire: {
              label: "XCPD Correlation Response",
              format: "PRPA_IN201306UV02",
              code: `Match Confidence: 99.4% (Deterministic + Probabilistic EMPI)\nCorrelated Patient ID: MRN-8841209\nHomeCommunityID:       {{receiver.oid}}\nSource Organization:   {{receiver.label}}`,
              caption: "If no patient matches with sufficient certainty, the Responding QHIN returns no match—protecting against wrong-patient disclosures."
            }
          },
          {
            shortLabel: "Doc Query",
            title: "Cross-Community Document Query & Retrieve (XCA)",
            protocol: "IHE XCA / Facilitated FHIR",
            description:
              "Using the correlated Patient ID, the Initiating QHIN issues an XCA Document Query (or Facilitated FHIR GET) to retrieve the clinical document list and fetch the actual C-CDA Discharge Summaries, Encounter Notes, or FHIR Resources from the Responding Org.",
            facts: [
              { label: "Standards", value: "IHE XCA (Query+Retrieve) / FHIR R4" },
              { label: "Payloads", value: "C-CDA R2.1, PDFs, FHIR Resources" },
              { label: "Brokered vs Direct", value: "XCA via QHINs; FHIR can go direct" },
              { label: "Response Duty", value: "Required for Treatment & IAS" }
            ],
            activeNodes: ["init_qhin", "resp_qhin", "receiver_org"],
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCA Retrieve Request", packetType: "bundle" },
              { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Fetch Clinical Docs", packetType: "bundle" }
            ],
            wire: {
              label: "XCA RetrieveDocumentSet / Facilitated FHIR",
              format: "IHE ITI-39 / FHIR R4",
              code: `// Classic QHIN-Brokered XCA:\nRetrieveDocumentSetRequest:\n  HomeCommunityId: {{receiver.oid}}\n  RepositoryUniqueId: 2.16.840.1.113883.3.3088.1\n  DocumentUniqueId: 1.2.840.114350.1.13.5519\n\n// Or Facilitated FHIR (TEFCA QTF v2):\nGET {{receiver.fhirEndpoint}}/DocumentReference?patient=MRN-8841209`,
              caption: "TEFCA supports both legacy IHE XCA (ubiquitous across hospitals today) and Facilitated FHIR for modern discrete resource exchange."
            }
          },
          {
            shortLabel: "Deliver Chart",
            title: "Clinical Records Returned & Normalized in Chart",
            protocol: "C-CDA / FHIR Bundle Return",
            description:
              "The Responding Organization returns the clinical payload back through the QHIN chain to the Initiating Organization's EHR, where it is deduplicated and presented directly inside the clinician's external records view.",
            facts: [
              { label: "Return Path", value: "Responding Org -> QHINs -> Initiator" },
              { label: "Clinical UX", value: "Embedded External Chart / Med Rec" },
              { label: "Audit Trail", value: "Both QHINs log ATNA / AuditEvent" },
              { label: "Typical SLA", value: "< 5-15 seconds end-to-end" }
            ],
            activeNodes: ["receiver_org", "resp_qhin", "init_qhin", "sender_org"],
            activeEdges: [
              { from: "receiver_org", to: "resp_qhin", flowType: "ack", label: "C-CDA / FHIR Docs", packetType: "envelope" },
              { from: "resp_qhin", to: "init_qhin", flowType: "ack", label: "Return Clinical Bundle", packetType: "bundle" },
              { from: "init_qhin", to: "sender_org", flowType: "ack", label: "Ingest to EHR Chart", packetType: "check" }
            ],
            wire: {
              label: "Returned Clinical Document Bundle",
              format: "MTOM XCA Response / FHIR Bundle",
              code: `Status: urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Success\nDocuments Returned: 3\n  [1] Discharge Summary (C-CDA R2.1) — {{receiver.label}}\n  [2] Active Medication List & Allergies\n  [3] Diagnostic / Lab Results Panel\nEHR Action: Deduplicated & displayed in Outside Records tab`,
              caption: "Clinicians get external history right inside their native EHR without logging into separate HIE portals."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Common Agmt",
            title: "Legal Trust: Common Agreement & Flow-Down Terms",
            protocol: "TEFCA Common Agreement v2",
            description:
              "Trust in TEFCA starts legally: each QHIN signs the Common Agreement with the RCE (The Sequoia Project). Mandatory Terms of Participation flow down contractually to every Participant and Subparticipant (e.g., Ambulatory & LTPAC sites).",
            facts: [
              { label: "Legal Spine", value: "Common Agreement + SOPs" },
              { label: "Flow-Down", value: "QHIN -> Participant -> Subparticipant" },
              { label: "HIPAA / Privacy", value: "Mandatory security & breach rules" },
              { label: "Non-Discrimination", value: "No information blocking allowed" }
            ],
            activeNodes: ["rce_gov", "init_qhin", "resp_qhin", "sender_org", "receiver_org"],
            activeEdges: [
              { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "Common Agreement", packetType: "cert" },
              { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "Common Agreement", packetType: "cert" }
            ],
            wire: {
              label: "TEFCA Legal Trust Hierarchy",
              format: "Governance & Flow-Down",
              code: `ASTP / ONC (Federal Oversight)\n  └─ RCE (The Sequoia Project) — Common Agreement v2\n       ├─ Designated QHINs (HITRUST / SOC2 + QTF Compliance)\n       │    └─ Participants ({{sender.label}})\n       │         └─ Subparticipants (Ambulatory / LTPAC Sites)`,
              caption: "Participants and Subparticipants sign streamlined Terms of Participation with their QHIN—never needing bilateral agreements with other networks."
            }
          },
          {
            shortLabel: "mTLS PKI",
            title: "RCE PKI & Mutual TLS (mTLS) Between QHINs",
            protocol: "TEFCA PKI + TLS 1.3 mTLS",
            description:
              "At the transport layer, QHINs authenticate each other using X.509 certificates issued under the RCE's TEFCA Certificate Authority. Both client and server prove cryptographic identity before a single clinical query flows.",
            facts: [
              { label: "Root Authority", value: "RCE TEFCA PKI CA" },
              { label: "Handshake", value: "Mutual TLS (Client + Server Certs)" },
              { label: "Revocation", value: "CRL / OCSP verified in real time" },
              { label: "Scope", value: "Secures every QHIN-to-QHIN hop" }
            ],
            activeNodes: ["rce_gov", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "TEFCA X.509 Cert", packetType: "cert" },
              { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "Mutual TLS Handshake", packetType: "lock" }
            ],
            wire: {
              label: "QHIN-to-QHIN mTLS Verification",
              format: "TLS 1.3 Mutual Auth",
              code: `Peer Client Cert: CN=qhin-gateway.initiating-qhin.org\nIssuer:           CN=TEFCA RCE Production CA\nPeer Server Cert: CN=qhin-gateway.responding-qhin.org\nCipher Suite:     TLS_AES_256_GCM_SHA384\nResult:           MUTUAL IDENTITY VERIFIED`,
              caption: "Unlike standard web HTTPS (server-only auth), mTLS cryptographically proves BOTH QHIN identities on every connection."
            }
          },
          {
            shortLabel: "SAML & XP",
            title: "SAML 2.0 Assertion & Exact Exchange Purpose (`T-TRTMNT` vs. `T-TREAT`)",
            protocol: "SAML 2.0 + TEFCA XP OID",
            description:
              "Every TEFCA query carries a signed SAML 2.0 assertion declaring the Initiating Organization's HomeCommunityID and Exchange Purpose under OID `2.16.840.1.113883.3.7204.1.5.2.1`. Crucially, Level 2 **`T-TRTMNT`** (TEFCA Required Treatment) mandates an automated response, whereas Level 1 `T-TREAT` (General Treatment) is optional.",
            facts: [
              { label: "Mandatory Codes", value: "T-TRTMNT (Required Treatment) & T-IAS" },
              { label: "Optional Level 1", value: "T-TREAT (General), Payment, Operations, PH" },
              { label: "XP Code OID", value: "2.16.840.1.113883.3.7204.1.5.2.1" },
              { label: "Enforcement", value: "Prevents unauthorized data mining" }
            ],
            activeNodes: ["sender_org", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "trust", label: "Org Identity + T-TRTMNT", packetType: "token" },
              { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "Signed SAML Assertion", packetType: "token" }
            ],
            wire: {
              label: "SAML 2.0 Exchange Purpose Assertion",
              format: "WS-Security SAML 2.0 (Common Agreement v2.1)",
              code: `<PurposeOfUse code="T-TRTMNT"\n  codeSystem="2.16.840.1.113883.3.7204.1.5.2.1"\n  displayName="TEFCA Required Treatment"/>\n<saml:Attribute Name="urn:ihe:iti:xca:2010:homeCommunityId">\n  <Value>urn:oid:{{sender.oid}}</Value>\n</saml:Attribute>`,
              caption: "Level 2 `T-TRTMNT` requires upfront provider vetting and guarantees a mandatory automated response across QHINs."
            }
          },
          {
            shortLabel: "Policy Check",
            title: "Responding QHIN Validates Eligibility & Consent",
            protocol: "RCE Directory + Policy Gate",
            description:
              "The Responding QHIN cross-checks the Initiating Organization's OID against the RCE Directory to verify it is authorized for the claimed Exchange Purpose (e.g., confirmed healthcare provider for Treatment) and checks local patient opt-out / 42 CFR Part 2 consent flags.",
            facts: [
              { label: "Directory Gate", value: "Is Org authorized for this XP?" },
              { label: "Consent Guard", value: "Honors state opt-out & sensitive data" },
              { label: "Identity Proofing", value: "IAL2 / AAL2 required for IAS" },
              { label: "Fail-Closed", value: "Unauthorized XP returns SAML error" }
            ],
            activeNodes: ["resp_qhin", "rce_dir", "receiver_org"],
            activeEdges: [
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify Org XP Auth", packetType: "search" },
              { from: "resp_qhin", to: "receiver_org", flowType: "trust", label: "Consent & Release Gate", packetType: "lock" }
            ],
            wire: {
              label: "Responding Policy Enforcement",
              format: "QHIN Policy Decision",
              code: `Initiator OID: {{sender.oid}} ({{sender.label}})\nRCE Directory Status: ACTIVE Participant / Subparticipant\nAuthorized for T-TRTMNT: YES (OID 2.16.840.1.113883.3.7204.1.5.2.1)\nPatient Opt-Out Flag:    NONE\nDecision: ALLOW clinical document release`,
              caption: "Even if mTLS succeeds, the Responding QHIN enforces authorization per-organization and per-Exchange Purpose."
            }
          },
          {
            shortLabel: "Audit Trail",
            title: "Mandatory Audit Logging & RCE Oversight",
            protocol: "IHE ATNA / FHIR AuditEvent",
            description:
              "Both QHINs and connected organizations maintain immutable audit logs recording who queried which patient, under what Exchange Purpose, and what was disclosed—supporting HIPAA Accounting of Disclosures and RCE compliance audits.",
            facts: [
              { label: "Audit Standard", value: "IHE ATNA / FHIR AuditEvent" },
              { label: "Captured Fields", value: "Initiator OID, User, XP, Patient, Docs" },
              { label: "Oversight", value: "RCE monitoring & dispute resolution" },
              { label: "Accountability", value: "Misuse triggers QHIN/Org suspension" }
            ],
            activeNodes: ["init_qhin", "resp_qhin", "rce_gov"],
            activeEdges: [
              { from: "init_qhin", to: "rce_gov", flowType: "ack", label: "Compliance Metrics", packetType: "check" },
              { from: "resp_qhin", to: "rce_gov", flowType: "ack", label: "Audit & SLA Telemetry", packetType: "check" }
            ],
            wire: {
              label: "Immutable Exchange Audit Record",
              format: "FHIR AuditEvent / ATNA",
              code: `Event: TEFCA-XCA-Retrieve\nTimestamp: 2026-11-27T22:48:14Z\nSourceOrg: {{sender.label}} ({{sender.oid}})\nTargetOrg: {{receiver.label}} ({{receiver.oid}})\nPurposeOfUse: T-TRTMNT | Outcome: SUCCESS (3 docs)`,
              caption: "Continuous logging and RCE oversight enforce trust long after initial onboarding."
            }
          }
        ],
        directory: [
          {
            shortLabel: "QHIN Reg.",
            title: "RCE Registers Designated QHINs in Master Directory",
            protocol: "RCE Onboarding & Provisioning",
            description:
              "The RCE maintains the single authoritative national registry—the RCE Directory—containing every Designated QHIN's technical gateway URLs, X.509 certificates, and supported exchange profiles (XCA & Facilitated FHIR).",
            facts: [
              { label: "Authoritative Body", value: "The Sequoia Project (RCE)" },
              { label: "Root Entries", value: "All Designated QHIN gateways" },
              { label: "Tech Metadata", value: "SOAP/FHIR endpoints + Certs + OIDs" },
              { label: "Uniqueness", value: "Eliminates manual endpoint spreadsheets" }
            ],
            activeNodes: ["rce_gov", "rce_dir"],
            activeEdges: [
              { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Authorize QHINs", packetType: "cert" }
            ],
            wire: {
              label: "RCE Directory QHIN Entry",
              format: "FHIR Organization + Endpoint",
              code: `{\n  "resourceType": "Organization",\n  "name": "National Designated QHIN",\n  "identifier": [{"system": "urn:ietf:rfc:3986", "value": "urn:oid:2.16.840.1.113883.3.9900"}],\n  "endpoint": ["https://qhin-gw.example.org/xcpd", "https://qhin-gw.example.org/xca"]\n}`,
              caption: "The RCE Directory uses FHIR-based directory models to represent hierarchical network relationships cleanly."
            }
          },
          {
            shortLabel: "Hierarchy",
            title: "QHINs Publish Participants & Subparticipants",
            protocol: "QHIN -> RCE Directory Sync",
            description:
              "Each QHIN is authoritative for onboarding and maintaining its own downstream Participants (Health Systems, HIEs, EHR networks) and Subparticipants (Ambulatory clinics, LTPAC facilities) and pushing their OIDs and authorized Exchange Purposes up to the RCE Directory.",
            facts: [
              { label: "QHIN Duty", value: "Keep Participant/Subparticipant tree current" },
              { label: "LTPAC / Amb.", value: "Listed as Subparticipants under EHR/HIE" },
              { label: "Identifiers", value: "HomeCommunityID (OID) + NPI" },
              { label: "XP Flags", value: "Declares eligible Exchange Purposes" }
            ],
            activeNodes: ["sender_org", "init_qhin", "receiver_org", "resp_qhin", "rce_dir"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "dir", label: "Register Node", packetType: "search" },
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Publish Tree", packetType: "bundle" },
              { from: "receiver_org", to: "resp_qhin", flowType: "dir", label: "Register Node", packetType: "search" },
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Publish Tree", packetType: "bundle" }
            ],
            wire: {
              label: "Participant / Subparticipant Registration",
              format: "RCE Directory Hierarchy",
              code: `QHIN: Kno2 / Netsmart (Post-Acute Designated QHIN)\n └─ Participant: State HIE / LTPAC EHR Network\n      └─ Subparticipant: {{receiver.label}}\n           OID: {{receiver.oid}}\n           Authorized XPs: [T-TRTMNT, T-IAS]\n           FHIR Base: {{receiver.fhirEndpoint}}`,
              caption: "Small ambulatory and LTPAC organizations don't interact with the RCE directly—their QHIN or Participant registers them automatically."
            }
          },
          {
            shortLabel: "National Sync",
            title: "Every QHIN Mirrors the RCE Directory Locally",
            protocol: "Automated Directory Replication",
            description:
              "All Designated QHINs continuously replicate the RCE Directory to local high-speed caches so routing decisions and SAML authorization checks execute in milliseconds without depending on a live call to the RCE during every clinical query.",
            facts: [
              { label: "Architecture", value: "Central authority, distributed cache" },
              { label: "Resilience", value: "No single runtime failure point" },
              { label: "Sync Method", value: "Authenticated delta polling" },
              { label: "Usage", value: "Routing + XP authorization checks" }
            ],
            activeNodes: ["rce_dir", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "Sync Directory Cache", packetType: "bundle" },
              { from: "rce_dir", to: "resp_qhin", flowType: "dir", label: "Sync Directory Cache", packetType: "bundle" }
            ],
            wire: {
              label: "Local QHIN Directory Sync",
              format: "RCE Delta Sync Response",
              code: `GET /rce-directory/Bundle?_lastUpdated=gt2026-11-27T21:00:00Z\nStatus: 200 OK (mTLS Verified)\nUpdated Entries: 42 Organizations, 18 Endpoints, 0 Revocations\nLocal Routing Table Hash: sha256:88ac19f...`,
              caption: "Caching keeps clinical queries sub-second while ensuring newly onboarded hospitals or SNFs become discoverable nationwide within hours."
            }
          },
          {
            shortLabel: "Endpoint Map",
            title: "Resolving Organization OIDs to Technical Endpoints",
            protocol: "HomeCommunityID -> Gateway URL",
            description:
              "For classic XCPD/XCA exchange, the Initiating QHIN routes to peer QHIN endpoints; for Facilitated FHIR, the RCE Directory also resolves the Responding Participant's direct FHIR R4 base URL and OAuth token endpoint.",
            facts: [
              { label: "XCA Routing", value: "Routes to Peer QHIN Gateway" },
              { label: "Facilitated FHIR", value: "Resolves direct Participant FHIR URL" },
              { label: "Key Identifier", value: "HomeCommunityID (OID)" },
              { label: "Zero Hardcoding", value: "Dynamic endpoint resolution" }
            ],
            activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
            activeEdges: [
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Lookup HCID / URL", packetType: "search" },
              { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Resolved Gateway", packetType: "bundle" }
            ],
            wire: {
              label: "Resolved Technical Endpoints",
              format: "RCE Endpoint Resolution",
              code: `Target Organization: {{receiver.label}}\nHomeCommunityID:     {{receiver.oid}}\n  -> XCPD Endpoint:  https://qhin-b.tefca.org/iti55\n  -> XCA Endpoint:   https://qhin-b.tefca.org/iti38\n  -> FHIR R4 Base:   {{receiver.fhirEndpoint}}`,
              caption: "One unified directory supports both legacy SOAP/XCA gateways and modern Facilitated FHIR APIs."
            }
          },
          {
            shortLabel: "Record Locate",
            title: "Distributed Record Location via Local MPI / RLS",
            protocol: "Federated Patient Index",
            description:
              "Crucially, the RCE Directory knows *organizations*, not *patients*. Discovering which organizations actually have records for a specific patient happens dynamically via distributed MPI / Record Locator Services inside each QHIN.",
            facts: [
              { label: "Org Directory", value: "RCE Directory (Centralized)" },
              { label: "Patient Index", value: "Local MPI / RLS (Decentralized)" },
              { label: "Privacy Benefit", value: "No central federal PHI database" },
              { label: "Tradeoff", value: "Depends on demographic match quality" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Locate Patient Records", packetType: "search" },
              { from: "mpi_rls", to: "receiver_org", flowType: "dir", label: "Map to Local MRN", packetType: "search" }
            ],
            wire: {
              label: "Two-Layer Discovery Split",
              format: "Architecture Separation",
              code: `Layer 1 (Organization Discovery) -> RCE Directory\n  "Which QHINs & Participants exist and what are their endpoints?"\n\nLayer 2 (Patient Record Discovery) -> Distributed MPI / RLS\n  "Which local MRNs at {{receiver.label}} match Eleanor Doe?"`,
              caption: "Separating organization discovery from patient location is fundamental to TEFCA's privacy and federated scaling model."
            }
          }
        ]
      },
      patientLenses: {
        data: [
          {
            shortLabel: "IAS Trigger",
            title: "Patient Requests Records via IAS App (No Portals)",
            protocol: "TEFCA IAS • T-IAS",
            description:
              "Inside a TEFCA **Individual Access Services (IAS)** app, the IAL2-verified patient taps *Fetch My Records*—triggering a nationwide query with zero hospital portal logins.",
            facts: [
              { label: "Exchange Purpose", value: "T-IAS (Mandatory Response)" },
              { label: "Identity", value: "NIST IAL2 + AAL2 via CSP" },
              { label: "Payloads", value: "C-CDA R2.1 & Facilitated FHIR" }
            ],
            activeNodes: ["sender_org", "init_qhin"],
            nodeStamps: { sender_org: "IAL2 READY", init_qhin: "T-IAS" },
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "data", label: "IAS Query + IAL2 Proof", packetType: "token" }
            ],
            wire: {
              label: "IAS Request Submission",
              format: "TEFCA T-IAS Request",
              code: `IAS App: Consumer Health Wallet\nExchange Purpose: T-IAS (Individual Access Services)\nVerified Subject: Eleanor Doe | DOB: 1948-06-14 (NIST IAL2)`,
              caption: "One verified identity unlocks queries across every TEFCA-connected hospital, clinic, and LTPAC facility."
            }
          },
          {
            shortLabel: "QHIN Fan-Out",
            title: "QHIN-to-QHIN Patient Discovery (XCPD)",
            protocol: "IHE XCPD over mTLS",
            description:
              "The Initiating QHIN fans out the `T-IAS` Patient Discovery query over mutual TLS to Responding QHINs, including **{{careOrg.label}}**'s network.",
            facts: [
              { label: "Transport", value: "TEFCA PKI Mutual TLS (mTLS)" },
              { label: "Discovery", value: "IHE XCPD / FHIR $match" },
              { label: "Duty", value: "Responding Org MUST respond" }
            ],
            activeNodes: ["init_qhin", "resp_qhin"],
            radarNodes: ["resp_qhin"],
            nodeStamps: { resp_qhin: "mTLS OK" },
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCPD + T-IAS (mTLS)", packetType: "search" }
            ],
            wire: {
              label: "QHIN-to-QHIN IAS Query",
              format: "XCPD + SAML T-IAS",
              code: `<saml:Attribute Name="urn:tefca:exchange-purpose"><Value>T-IAS</Value></saml:Attribute>\n<livingSubjectName>Eleanor Doe</livingSubjectName>\n<livingSubjectBirthTime value="19480614"/>`,
              caption: "Under the Common Agreement, health systems and clinics are required to honor valid T-IAS requests."
            }
          },
          {
            shortLabel: "MPI & Fetch",
            title: "MPI Matches IAL2 Demographics & Fetches Chart",
            protocol: "MPI Match → XCA / FHIR",
            description:
              "The Responding MPI matches the patient's government-ID-verified demographics to {{careOrg.label}}'s local MRN and retrieves C-CDA summaries or FHIR bundles—even if the patient never activated a portal.",
            facts: [
              { label: "Match Quality", value: "High (Gov-ID verified demographics)" },
              { label: "Data Source", value: "{{careOrg.label}}" },
              { label: "Privacy", value: "Filters restricted/psychotherapy notes" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            radarNodes: ["mpi_rls"],
            nodeStamps: { mpi_rls: "MATCHED", receiver_org: "FETCHING" },
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Match IAL2 Fields", packetType: "search" },
              { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Retrieve Records", packetType: "bundle" }
            ],
            wire: {
              label: "MPI Match & Retrieval",
              format: "XCA Retrieve / Facilitated FHIR",
              code: `Source: {{careOrg.label}} (OID: {{careOrg.oid}})\nMPI Match: MRN-8841209 (99.8% confidence on IAL2 fields)\nAction: Release Discharge Summaries, Meds & Labs`,
              caption: "Demographics coming from an IAL2 government ID dramatically reduce patient-matching failures."
            }
          },
          {
            shortLabel: "App Delivery",
            title: "Longitudinal Records Delivered to Patient's Wallet",
            protocol: "Encrypted Return to IAS App",
            description:
              "Clinical documents and FHIR bundles return through the QHIN backbone into the patient's IAS app, consolidating acute, ambulatory, and post-acute records in one timeline.",
            facts: [
              { label: "Return Path", value: "{{careOrg.shortLabel}} → QHINs → Patient App" },
              { label: "User Control", value: "View, export, or delete anytime" },
              { label: "Audit", value: "ATNA / AuditEvent logged end-to-end" }
            ],
            activeNodes: ["receiver_org", "resp_qhin", "init_qhin", "sender_org"],
            nodeStamps: { sender_org: "SYNCED" },
            activeEdges: [
              { from: "receiver_org", to: "resp_qhin", flowType: "ack", label: "Clinical Docs", packetType: "envelope" },
              { from: "resp_qhin", to: "init_qhin", flowType: "ack", label: "Return IAS Bundle", packetType: "bundle" },
              { from: "init_qhin", to: "sender_org", flowType: "ack", label: "Consolidate Chart", packetType: "check" }
            ],
            wire: {
              label: "IAS Consolidated Response",
              format: "IAS App Summary",
              code: `Consolidated from {{careOrg.label}}:\n  [✓] Discharge / Transfer Summaries (C-CDA)\n  [✓] Active Medications & Lab Results\nConsent: Governed by TEFCA IAS SOP deletion & privacy rules`,
              caption: "Patients see a unified longitudinal chart without juggling separate clinic and hospital portals."
            }
          }
        ],
        trust: [
          {
            shortLabel: "IAL2 Proof",
            title: "NIST SP 800-63A IAL2 + AAL2 Proofing via CSP",
            protocol: "NIST IAL2 / AAL2 (CSP)",
            description:
              "Before querying any hospital, the patient verifies identity ONCE via an accredited **Credential Service Provider (CLEAR, ID.me, Login.gov)** using a government photo ID + biometric liveness check (**IAL2**) and MFA (**AAL2**).",
            facts: [
              { label: "Identity Proof", value: "NIST 800-63A IAL2 (Gov ID + Liveness)" },
              { label: "Auth Level", value: "NIST 800-63B AAL2 (MFA / Passkey)" },
              { label: "CSPs", value: "CLEAR, ID.me, Login.gov" }
            ],
            activeNodes: ["sender_org", "rce_gov"],
            radarNodes: ["rce_gov"],
            nodeStamps: { rce_gov: "IAL2 PASS", sender_org: "VERIFIED ID" },
            activeEdges: [
              { from: "sender_org", to: "rce_gov", flowType: "trust", label: "Gov ID + Biometric (IAL2)", packetType: "cert", curve: -125, labelDy: -34 },
              { from: "rce_gov", to: "sender_org", flowType: "ack", label: "Signed IAL2 / AAL2 Token", packetType: "token", curve: 45, labelDy: 24 }
            ],
            wire: {
              label: "CSP Verified Identity Assertion",
              format: "NIST IAL2 / AAL2 OIDC",
              code: `CSP: https://idp.accredited-csp.org\nIAL: http://idmanagement.gov/ns/assurance/ial/2\nAAL: http://idmanagement.gov/ns/assurance/aal/2\nEvidence: US_DRIVERS_LICENSE + BIOMETRIC_LIVENESS (PASS)`,
              caption: "Strict IAL2 proofing prevents identity theft across a nationwide query network."
            }
          },
          {
            shortLabel: "IAS Consent",
            title: "TEFCA IAS SOP Privacy & Plain-Language Consent",
            protocol: "TEFCA IAS SOP Governance",
            description:
              "Even if a consumer app is outside HIPAA, TEFCA's **IAS SOP** contractually binds the IAS Provider to plain-language privacy disclosures, explicit patient consent, no unauthorized data sale, and full deletion rights.",
            facts: [
              { label: "Legal Binding", value: "TEFCA IAS SOP Flow-Down Terms" },
              { label: "Non-HIPAA Guard", value: "Extends privacy rules to consumer apps" },
              { label: "Token", value: "SAML / OAuth carries `T-IAS` + IAL2" }
            ],
            activeNodes: ["sender_org", "init_qhin", "rce_gov"],
            nodeStamps: { init_qhin: "T-IAS SIGNED" },
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "trust", label: "Consent + IAL2 Proof", packetType: "token" },
              { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "IAS SOP Policy", packetType: "cert" }
            ],
            wire: {
              label: "Signed T-IAS Assertion",
              format: "SAML 2.0 TEFCA IAS",
              code: `<saml:Attribute Name="urn:tefca:exchange-purpose"><Value>T-IAS</Value></saml:Attribute>\n<saml:Attribute Name="urn:tefca:ial-level"><Value>NIST-800-63A-IAL2</Value></saml:Attribute>\n<saml:Attribute Name="urn:tefca:ias-consent"><Value>SIGNED</Value></saml:Attribute>`,
              caption: "The Initiating QHIN cryptographically attests that the IAS Provider enforced IAL2 proofing and IAS SOP consent."
            }
          },
          {
            shortLabel: "Mandatory Gate",
            title: "Responding QHIN Enforces mTLS & Mandatory IAS Duty",
            protocol: "TEFCA mTLS + RCE Gate",
            description:
              "Over TEFCA PKI mutual TLS, the Responding QHIN checks the RCE Directory to confirm the IAS Provider is active and approved—then enforces **mandatory disclosure** under the Common Agreement.",
            facts: [
              { label: "Transport", value: "QHIN-to-QHIN Mutual TLS (TEFCA PKI)" },
              { label: "Verification", value: "RCE Directory IAS Provider Flag" },
              { label: "Audit", value: "Logged as Patient Right of Access" }
            ],
            activeNodes: ["init_qhin", "resp_qhin", "rce_dir", "receiver_org"],
            nodeStamps: { resp_qhin: "MANDATORY OK", receiver_org: "AUDIT LOG" },
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "mTLS + T-IAS Assertion", packetType: "lock" },
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify IAS Auth", packetType: "search" },
              { from: "resp_qhin", to: "receiver_org", flowType: "ack", label: "Authorized Release", packetType: "check" }
            ],
            wire: {
              label: "Responding QHIN IAS Enforcement",
              format: "TEFCA Policy Decision",
              code: `Exchange Purpose: T-IAS | IAL2 Attestation: VALID\nRCE Directory: Initiator is APPROVED IAS Provider\nCommon Agreement Rule: RESPONSE MANDATORY -> PERMIT`,
              caption: "Mandatory response removes the friction of hospitals refusing consumer app connections."
            }
          }
        ],
        directory: [
          {
            shortLabel: "IAS Listing",
            title: "RCE Directory Registers Approved IAS Providers",
            protocol: "RCE Authoritative Registry",
            description:
              "Consumer apps cannot self-declare TEFCA IAS status—they must onboard through a QHIN and be flagged as an **authorized IAS Provider** inside the central **RCE Directory**.",
            facts: [
              { label: "Authoritative", value: "RCE Directory (The Sequoia Project)" },
              { label: "IAS Flag", value: "Explicitly authorizes `T-IAS` queries" },
              { label: "Revocation", value: "Non-compliant app cut off instantly" }
            ],
            activeNodes: ["rce_gov", "rce_dir", "init_qhin"],
            radarNodes: ["rce_dir"],
            nodeStamps: { rce_dir: "IAS APPROVED" },
            activeEdges: [
              { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Approve IAS Provider", packetType: "cert" },
              { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "Sync Directory", packetType: "bundle" }
            ],
            wire: {
              label: "RCE Directory IAS Flag",
              format: "FHIR Organization (RCE Dir)",
              code: `{\n  "name": "Consumer Health Wallet (IAS Provider)",\n  "active": true,\n  "authorizedExchangePurposes": ["T-IAS"],\n  "cspIdentityAssurance": "NIST-800-63A-IAL2"\n}`,
              caption: "The RCE Directory is the single source of truth for which consumer apps are permitted to query nationwide."
            }
          },
          {
            shortLabel: "Locate Orgs",
            title: "QHIN Resolves All Connected Care Organizations",
            protocol: "RCE Endpoint Table",
            description:
              "Unlike FHIR (where the patient must manually pick each hospital one by one), the Initiating QHIN uses the **RCE Directory** to resolve peer QHINs representing thousands of hospitals, clinics, and LTPAC sites.",
            facts: [
              { label: "Org Discovery", value: "Automatic across all QHINs" },
              { label: "LTPAC / Clinic", value: "Discoverable as Subparticipants" },
              { label: "Target", value: "{{careOrg.label}} ({{careOrg.oid}})" }
            ],
            activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
            nodeStamps: { init_qhin: "ROUTES READY" },
            activeEdges: [
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Peer QHINs", packetType: "search" },
              { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Target Gateway", packetType: "bundle" }
            ],
            wire: {
              label: "National QHIN Endpoint Resolution",
              format: "RCE Routing Table",
              code: `Target Org: {{careOrg.label}} (HCID: {{careOrg.oid}})\nResolved QHIN Gateway: https://qhin-resp.tefca.org/xcpd\nFacilitated FHIR Base: {{careOrg.fhirEndpoint}}`,
              caption: "Patients don't need to know which HIE or EHR vendor their doctor uses."
            }
          },
          {
            shortLabel: "MPI Locate",
            title: "Local MPI / RLS Locates Patient Without a Portal",
            protocol: "Federated MPI / RLS",
            description:
              "The RCE Directory stores organizations, never patient data. Each Responding QHIN's local **MPI / RLS** dynamically matches the patient's CSP-verified IAL2 demographics to local MRNs at {{careOrg.label}}.",
            facts: [
              { label: "Patient Index", value: "Decentralized MPI / RLS" },
              { label: "Input Keys", value: "IAL2 Gov-ID Name, DOB, Address" },
              { label: "Zero Portal", value: "Works even with no portal account" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            radarNodes: ["mpi_rls"],
            nodeStamps: { mpi_rls: "MRN FOUND" },
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Demographic Match", packetType: "search" },
              { from: "mpi_rls", to: "receiver_org", flowType: "dir", label: "Correlate MRN", packetType: "search" }
            ],
            wire: {
              label: "Decentralized Patient Location",
              format: "MPI Correlation",
              code: `RCE Directory -> Finds {{careOrg.label}} endpoint\nLocal MPI/RLS -> Matches Eleanor Doe (IAL2) to MRN-8841209`,
              caption: "Federated matching preserves privacy while locating records across unaffiliated facilities."
            }
          }
        ]
      }
    },

    /* ======================================================================
       NETWORK 3: FHIR APIs (REST / SMART / UDAP)
       ====================================================================== */
    fhir: {
      id: "fhir",
      name: "FHIR APIs",
      chip: "HL7 FHIR R4 • Direct REST APIs",
      headline: "Direct Discrete Resource Exchange via SMART / OAuth 2.0 & UDAP",
      summaries: {
        data: "Synchronous & event-driven RESTful JSON APIs (HL7 FHIR R4 / USCDI). Exchanges granular clinical resources (Patient, MedicationRequest, Condition, Observation, DocumentReference) directly between client and server—plus Bulk FHIR ($export) and Subscriptions.",
        trust: "TLS 1.3 transport plus OAuth 2.0 / SMART Backend Services (`client_credentials` + asymmetric `private_key_jwt`). Historically required per-vendor app registration; now scaling via UDAP Dynamic Client Registration & X.509 trust communities (including TEFCA Facilitated FHIR).",
        directory: "No single universal registry yet: endpoints are published across CMS NPPES, EHR vendor endpoint lists (ONC g(10) requirement), aggregators like ONC Lantern, and emerging HL7 FAST National Directory (NDH), while runtime capabilities self-describe at `.well-known/smart-configuration`.",
        patient: "Supported & MANDATED under ONC §170.315(g)(10) & CMS Patient Access rules. Patients connect consumer apps (Apple Health, CommonHealth) using their Patient Portal login (OAuth 2.0 Authorization Code + PKCE) — or via emerging UDAP Tiered OAuth with an IAL2 IdP."
      },
      patientAccess: {
        supported: true,
        shortBadge: "Patient Access: Portal OAuth g(10)",
        badge: "Patient Access: Mandated g(10) (Portal OAuth 2.0 + PKCE)",
        lensSub: "SMART OAuth + Portal Login",
        senderLabel: "Patient via Consumer FHIR App",
        miniChip: "Portal OAuth + PKCE",
        model: "SMART on FHIR Standalone Patient Launch",
        identity: "Patient Portal Auth (OIDC/MFA) or UDAP Tiered OAuth (IAL2)",
        credential: "Provider Patient Portal Login (e.g., MyChart) + Consent Screen",
        mandate: "ONC Cures Act §170.315(g)(10) & CMS Patient Access API",
        nodeOverrides: {
          sender_org: {
            icon: "person",
            pill: "Patient • Consumer App",
            title: "Patient (Consumer App)",
            subtitle: "Apple Health / CommonHealth",
            desc: "Patient choosing their provider inside a consumer health app (e.g., Apple Health Records, CommonHealth, b.well, MyLinks) and authorizing direct FHIR R4 API access using their Patient Portal credentials.",
            meta: {
              "Examples": "Apple Health Records, CommonHealth (Android), b.well, MyLinks, OneRecord",
              "User Credential": "Existing Patient Portal Username/Password + MFA (e.g., MyChart, athenaPatient)",
              "No IAL2 Required": "Provider already verified identity when activating the patient's portal account (UDAP Tiered OAuth adds optional IAL2 IdP reuse)"
            }
          },
          fhir_client: {
            pill: "SMART Patient App",
            title: "Patient FHIR App Client",
            subtitle: "OAuth 2.0 PKCE Public Client",
            desc: "Consumer application acting as a SMART on FHIR standalone public/confidential client. Uses OAuth 2.0 Authorization Code flow with PKCE (`S256` code challenge) and never sees the patient's raw portal password.",
            meta: {
              "Auth Flow": "SMART App Launch v2 (OAuth 2.0 Authorization Code + PKCE RFC 7636)",
              "Requested Scopes": "launch/patient openid fhirUser offline_access patient/*.rs",
              "Zero Password Exposure": "Login happens exclusively on the provider's hosted Portal IdP page"
            }
          },
          auth_server: {
            pill: "Patient Portal IdP",
            title: "Patient Portal OAuth IdP",
            subtitle: "Portal Login, MFA & Consent UI",
            desc: "The Source Organization's Patient Portal Identity Provider & OAuth 2.0 Authorization Server. Authenticates the patient (or legal proxy), displays granular USCDI data consent checkboxes, and issues a patient-compartment-locked Bearer token.",
            meta: {
              "Operated By": "Source Organization / Cloud EHR Portal (MyChart, Oracle, athena, PCC)",
              "Credential Used": "Patient Portal Login + MFA (or UDAP Tiered OAuth federated IAL2 IdP)",
              "Security Guarantee": "Token is strictly locked to the single authenticated `patient` ID"
            }
          }
        }
      },
      lanes: [
        { y: 14, h: 138, label: "Trust (PKI / UDAP), Endpoint Discovery & OAuth 2.0 Authorization Plane" },
        { y: 168, h: 152, label: "Direct HTTPS / TLS 1.3 REST Plane (No Mandatory Message Broker Hop)" },
        { y: 336, h: 162, label: "Consuming & Source Clinical Organization Plane" }
      ],
      nodes: [
        {
          id: "ca_udap",
          x: 230,
          y: 94,
          w: 194,
          h: 76,
          layer: "Trust & PKI Plane",
          icon: "shield",
          pill: "PKI / UDAP Trust",
          title: "PKI / UDAP Trust Anchor",
          subtitle: "X.509 Certs & Dynamic Reg",
          desc: "Provides TLS server certificates and—in scaled networks like FAST UDAP or TEFCA Facilitated FHIR—asymmetric X.509 client certificates that allow FHIR clients to dynamically register with FHIR servers without manual portal signups.",
          meta: {
            "Operated By": "Public Web CAs (TLS) + UDAP Trust Communities (e.g., TEFCA / FAST / EMR Direct)",
            "Authoritative For": "Cryptographic identity of FHIR API clients and servers",
            "Protocols": "X.509, UDAP Dynamic Client Registration (RFC 7591 + Signed Software Statement), JWKS",
            "Scaling Breakthrough": "Solves the 'N x M' manual EHR app-registration bottleneck."
          }
        },
        {
          id: "fhir_dir",
          x: 490,
          y: 94,
          w: 194,
          h: 76,
          layer: "Directory Plane",
          icon: "directory",
          pill: "Endpoint Directory",
          title: "FHIR Endpoint Directory",
          subtitle: "NPPES / Lantern / FAST NDH",
          desc: "Ecosystem of public FHIR service-base URL lists mandated under ONC HTI-1 / g(10), aggregated by ONC Lantern, CMS NPPES, and emerging HL7 FAST National Directory of Healthcare (NDH) implementations.",
          meta: {
            "Operated By": "EHR Vendors (authoritative lists), CMS NPPES, ONC Lantern, FAST NDH",
            "Authoritative For": "Mapping each health system / clinic / LTPAC org to its FHIR R4 Base URL",
            "Protocols": "FHIR R4 Endpoint Bundles, `.well-known/smart-configuration`, `/metadata`",
            "Self-Describing": "Once Base URL is known, server exposes its own Auth URLs & supported resources."
          }
        },
        {
          id: "auth_server",
          x: 750,
          y: 94,
          w: 194,
          h: 76,
          layer: "Authorization Plane",
          icon: "key",
          pill: "OAuth 2.0 / SMART",
          title: "OAuth 2.0 Auth Server",
          subtitle: "Token Issuer & Scope Guard",
          desc: "Authorization Server protecting the Source Organization's FHIR API. Validates the client's signed JWT (`private_key_jwt`) or user SMART launch context and mints short-lived, least-privilege Bearer access tokens.",
          meta: {
            "Operated By": "Source Organization or its Cloud EHR Vendor (Epic, Oracle, athenahealth, PCC)",
            "Authoritative For": "Issuing short-lived OAuth 2.0 Access Tokens & enforcing SMART scopes",
            "Protocols": "OAuth 2.0 (RFC 6749), SMART App Launch v2, SMART Backend Services (RFC 7523)",
            "Token Lifetime": "Typically 5–60 minutes; strictly scoped (e.g., `system/MedicationRequest.rs`)."
          }
        },
        {
          id: "fhir_client",
          x: 295,
          y: 256,
          w: 204,
          h: 78,
          layer: "Direct REST Plane",
          icon: "code",
          pill: "FHIR Client App",
          title: "FHIR Client / Engine",
          subtitle: "SMART App or Backend Service",
          desc: "Initiating software client (either embedded inside the EHR, a care-coordination app, or a backend integration engine) that handles OAuth 2.0 JWT signing, direct HTTPS REST calls, and discrete FHIR JSON parsing.",
          meta: {
            "Examples": "SMART on FHIR Care Apps, EHR Interop Engines, Population Health Platforms, PACIO Apps",
            "Protocols": "HTTPS / TLS 1.3, RESTful FHIR R4 (GET/POST/PUT), Bulk FHIR ($export), Subscriptions",
            "Auth Method": "Asymmetric `private_key_jwt` (Backend) or OAuth PKCE (User-facing SMART)",
            "Key Advantage": "Direct point-to-point speed and granular resource-level queries."
          }
        },
        {
          id: "fhir_server",
          x: 685,
          y: 256,
          w: 204,
          h: 78,
          layer: "Direct REST Plane",
          icon: "server",
          pill: "FHIR R4 Gateway",
          title: "FHIR R4 API Server",
          subtitle: "API Gateway & Resource Facade",
          desc: "Source Organization's certified FHIR R4 gateway. Verifies the OAuth 2.0 Bearer token and scopes on every HTTPS call, queries the underlying EHR database, and serializes USCDI / PACIO-compliant JSON responses.",
          meta: {
            "Examples": "Epic FHIR R4 / Interconnect, Oracle Ignite APIs, PointClickCare FHIR, HAPI / Azure FHIR",
            "Protocols": "HL7 FHIR R4, US Core IG (USCDI v3), PACIO Profiles, Bulk Data IG",
            "Security Duty": "Enforces token validity, rate limits, patient compartment & scope filters",
            "No Broker Hop": "Communicates directly over TLS 1.3 with the authorized FHIR Client."
          }
        },
        {
          id: "sender_org",
          x: 155,
          y: 430,
          w: 216,
          h: 80,
          layer: "Clinical Organization Plane",
          icon: "org",
          dynamicRole: "sender",
          pill: "API Consumer / Trigger",
          title: "Initiating Organization",
          subtitle: "Consuming EHR / Care App",
          desc: "Care organization initiating a direct FHIR API exchange—either querying discrete patient data from a partner's FHIR server or reacting to a real-time FHIR Subscription notification.",
          meta: {
            "Role": "FHIR API Consumer / Initiating Care Team",
            "Edge Interface": "Native EHR FHIR Client, SMART App Launch, or Cloud Integration Engine",
            "Value": "Gets discrete JSON fields (meds, labs, vitals) instead of monolithic PDFs."
          }
        },
        {
          id: "receiver_org",
          x: 825,
          y: 430,
          w: 216,
          h: 80,
          layer: "Clinical Organization Plane",
          icon: "org",
          dynamicRole: "receiver",
          pill: "FHIR Data Source",
          title: "Source Organization EHR",
          subtitle: "Clinical Data Store & USCDI",
          desc: "Clinical organization exposing structured patient data through its ONC-certified or vendor-hosted FHIR R4 API server (US Core, PACIO functional status, medication orders, encounters).",
          meta: {
            "Role": "Authoritative Source of Clinical Resources",
            "Edge Interface": "EHR Database -> FHIR Facade / Repository -> API Gateway",
            "Payloads": "Patient, Encounter, MedicationRequest, Condition, Observation, DocumentReference"
          }
        }
      ],
      edges: [
        { id: "e_sorg_fcli", from: "sender_org", to: "fhir_client", curve: -22 },
        { id: "e_fcli_fsrv", from: "fhir_client", to: "fhir_server", curve: 0, baseLabel: "Direct HTTPS / TLS 1.3 (No Broker)" },
        { id: "e_fsrv_rorg", from: "fhir_server", to: "receiver_org", curve: 22 },
        { id: "e_udap_fcli", from: "ca_udap", to: "fhir_client", curve: -18 },
        { id: "e_udap_auth", from: "ca_udap", to: "auth_server", curve: 124 },
        { id: "e_fcli_fdir", from: "fhir_client", to: "fhir_dir", curve: -16 },
        { id: "e_fsrv_fdir", from: "fhir_server", to: "fhir_dir", curve: 16 },
        { id: "e_fcli_auth", from: "fhir_client", to: "auth_server", curve: 42 },
        { id: "e_fsrv_auth", from: "fhir_server", to: "auth_server", curve: 18 }
      ],
      lenses: {
        data: [
          {
            shortLabel: "Trigger",
            title: "Clinical Workflow or Subscription Event Fires",
            protocol: "SMART Launch / FHIR Subscription",
            description:
              "A clinical trigger (chart open, discharge event, or FHIR R4/R5 Subscription webhook ping) prompts the Consuming Organization's FHIR Client to retrieve specific, discrete clinical resources rather than an entire monolithic document.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Exchange Pattern", value: "Direct RESTful Pull / Webhook Push" },
              { label: "Granularity", value: "Discrete USCDI / PACIO JSON" },
              { label: "Payloads", value: "{{scenario.payloads}}" }
            ],
            activeNodes: ["sender_org", "fhir_client"],
            activeEdges: [
              { from: "sender_org", to: "fhir_client", flowType: "data", label: "Trigger API Workflow", packetType: "json" }
            ],
            wire: {
              label: "Targeted Resource Scope",
              format: "FHIR R4 Resource Plan",
              code: `Initiator: {{sender.label}} ({{sender.edgeSystem}})\nTarget:    {{receiver.fhirEndpoint}}\nRequested Resources:\n  - Patient (demographics & identifiers)\n  - MedicationRequest?status=active\n  - Condition & AllergyIntolerance\n  - DocumentReference (Discharge / PACIO Summaries)`,
              caption: "Unlike DirectTrust's document-centric push, FHIR lets the app ask ONLY for the exact discrete fields it needs."
            }
          },
          {
            shortLabel: "Discover URL",
            title: "Resolve FHIR Base URL & OAuth Endpoints",
            protocol: "Directory + .well-known",
            description:
              "The FHIR Client looks up the target organization's FHIR R4 Base URL in the Endpoint Directory, then calls `/.well-known/smart-configuration` on the FHIR server to dynamically discover its OAuth 2.0 Token endpoint and supported scopes.",
            facts: [
              { label: "Base URL", value: "{{receiver.fhirEndpoint}}" },
              { label: "Discovery Call", value: "GET /.well-known/smart-configuration" },
              { label: "Capabilities", value: "GET /metadata (CapabilityStatement)" },
              { label: "No Hardcoding", value: "Auto-discovers token & auth URLs" }
            ],
            activeNodes: ["fhir_client", "fhir_dir", "fhir_server"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Find FHIR Base URL", packetType: "search" },
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: ".well-known/smart-config", packetType: "json" }
            ],
            wire: {
              label: "SMART Configuration Discovery",
              format: "HTTP 200 application/json",
              code: `GET {{receiver.fhirEndpoint}}/.well-known/smart-configuration\n\n{\n  "token_endpoint": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "grant_types_supported": ["client_credentials", "authorization_code"],\n  "token_endpoint_auth_methods_supported": ["private_key_jwt"],\n  "scopes_supported": ["system/Patient.rs", "system/MedicationRequest.rs"]\n}`,
              caption: "Self-describing endpoints allow modern FHIR clients to adapt automatically to different EHR vendors."
            }
          },
          {
            shortLabel: "OAuth Token",
            title: "Obtain Short-Lived Scoped Access Token",
            protocol: "OAuth 2.0 + private_key_jwt",
            description:
              "For system-to-system exchange (SMART Backend Services), the FHIR Client signs a short-lived JWT with its private key and posts it to the Source Organization's OAuth 2.0 Auth Server to receive a scoped Bearer access token.",
            facts: [
              { label: "Grant Type", value: "client_credentials (Backend)" },
              { label: "Client Auth", value: "Signed JWT (RS384 / ES384)" },
              { label: "Token Type", value: "Short-lived OAuth 2.0 Bearer" },
              { label: "Least Privilege", value: "Scoped to specific FHIR resources" }
            ],
            activeNodes: ["fhir_client", "auth_server"],
            nodeStamps: { auth_server: "TOKEN MINT", fhir_client: "JWT SIGNED" },
            activeEdges: [
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "POST /oauth2/token (JWT)", packetType: "token" },
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Bearer Access Token", packetType: "token" }
            ],
            wire: {
              label: "SMART Backend Services Token Exchange",
              format: "RFC 7523 OAuth 2.0",
              code: `POST /oauth2/token HTTP/1.1\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=client_credentials\n&scope=system/Patient.rs system/MedicationRequest.rs\n&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer\n&client_assertion=eyJhbGciOiJSUzM4NCIsImtpZCI6ImtleS0xIn0...`,
              caption: "No static passwords or shared client secrets are sent—only a cryptographic proof signed by the client's private key."
            }
          },
          {
            shortLabel: "Direct REST",
            title: "Direct HTTPS FHIR R4 API Query (No Broker Hop)",
            protocol: "HTTPS TLS 1.3 + FHIR R4",
            description:
              "The FHIR Client sends authenticated RESTful HTTPS requests directly to the Source Organization's FHIR R4 API Server—no intermediate HISP or QHIN message broker sits in the data path.",
            facts: [
              { label: "Connection", value: "Direct Client -> FHIR Server (TLS 1.3)" },
              { label: "Auth Header", value: "Authorization: Bearer <token>" },
              { label: "Query Style", value: "REST GET / Search / $export" },
              { label: "Latency", value: "Sub-second (~150–600ms)" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server"],
            nodeStamps: { fhir_server: "DIRECT TLS" },
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Direct HTTPS GET /FHIR/R4", packetType: "json" },
              { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Token & Scopes", packetType: "lock" }
            ],
            wire: {
              label: "Direct FHIR R4 Resource Query",
              format: "HTTP/2 REST Request",
              code: `GET {{receiver.fhirEndpoint}}/MedicationRequest?patient=pat-8841&status=active\nAuthorization: Bearer eyJraWQiOiJhdXRoLTEiLCJhbGciOiJSUzI1NiJ9...\nAccept: application/fhir+json; fhirVersion=4.0`,
              caption: "Direct API connections deliver sub-second latency and support rich query parameters, pagination, and Bulk FHIR exports."
            }
          },
          {
            shortLabel: "EHR Map",
            title: "Source EHR Maps Clinical Data to USCDI / FHIR",
            protocol: "EHR Facade -> US Core R4",
            description:
              "After verifying the Bearer token and resource scopes, the FHIR Server queries the Source Organization's EHR database and transforms proprietary internal tables into standardized US Core / PACIO FHIR R4 JSON resources.",
            facts: [
              { label: "Data Source", value: "{{receiver.label}} ({{receiver.edgeSystem}})" },
              { label: "Profiles", value: "US Core (USCDI) & PACIO IGs" },
              { label: "Terminologies", value: "RxNorm, SNOMED CT, LOINC, ICD-10" },
              { label: "Filtering", value: "Enforces patient compartment & scopes" }
            ],
            activeNodes: ["fhir_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Query EHR Store", packetType: "search" },
              { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "USCDI JSON Resources", packetType: "json" }
            ],
            wire: {
              label: "Standardized FHIR R4 Resource",
              format: "application/fhir+json",
              code: `{\n  "resourceType": "MedicationRequest",\n  "id": "medrx-5092",\n  "status": "active",\n  "medicationCodeableConcept": {\n    "coding": [{"system": "http://www.nlm.nih.gov/research/umls/rxnorm",\n                "code": "197361", "display": "Amlodipine 5 MG Oral Tablet"}]\n  },\n  "dosageInstruction": [{"text": "Take 1 tablet by mouth daily"}]\n}`,
              caption: "Standardized codes (RxNorm, LOINC, SNOMED) let the receiving system ingest medications directly into structured EHR fields."
            }
          },
          {
            shortLabel: "Ingest JSON",
            title: "Discrete Bundle Returned & Actioned in Workflow",
            protocol: "HTTP 200 FHIR Bundle",
            description:
              "The FHIR R4 API Server returns the structured JSON Bundle directly over the open TLS connection. The Consuming Organization renders it inside a SMART app or writes reconciled discrete data into its EHR.",
            facts: [
              { label: "Return Path", value: "FHIR Server -> Client -> EHR" },
              { label: "Format", value: "FHIR Bundle (JSON) or NDJSON (Bulk)" },
              { label: "Clinical Value", value: "Zero manual PDF re-keying" },
              { label: "Write-Back", value: "Optional POST/PUT where supported" }
            ],
            activeNodes: ["fhir_server", "fhir_client", "sender_org"],
            activeEdges: [
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "200 OK FHIR Bundle", packetType: "json" },
              { from: "fhir_client", to: "sender_org", flowType: "ack", label: "Populate Clinical UI", packetType: "check" }
            ],
            wire: {
              label: "FHIR Bundle Response",
              format: "HTTP 200 application/fhir+json",
              code: `HTTP/1.1 200 OK\nContent-Type: application/fhir+json\n\n{\n  "resourceType": "Bundle",\n  "type": "searchset",\n  "total": 6,\n  "entry": [ /* 6 active RxNorm MedicationRequest resources */ ]\n}`,
              caption: "Structured FHIR APIs power modern care-coordination apps, medication reconciliation, and population-level Bulk FHIR analytics."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Registration",
            title: "App Trust: Portal Registration vs. UDAP Dynamic Trust",
            protocol: "OAuth Reg / FAST UDAP",
            description:
              "Historically, FHIR required bilateral app registration on every EHR vendor's portal (O(N×M) friction). Modern scalable FHIR uses **UDAP (Unified Data Access Profiles)**—where an X.509 certificate from a shared Trust Community lets a client dynamically register with any participating FHIR server in seconds.",
            facts: [
              { label: "Legacy Model", value: "Manual vendor portal registration" },
              { label: "Scaled Model", value: "UDAP Dynamic Client Registration" },
              { label: "Trust Anchor", value: "X.509 Trust Community (e.g., TEFCA)" },
              { label: "Identity Proof", value: "Signed Software Statement (JWT)" }
            ],
            activeNodes: ["ca_udap", "fhir_client", "auth_server"],
            activeEdges: [
              { from: "ca_udap", to: "fhir_client", flowType: "trust", label: "Issue UDAP X.509 Cert", packetType: "cert" },
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "UDAP Dynamic Register", packetType: "token" }
            ],
            wire: {
              label: "UDAP Signed Software Statement",
              format: "POST /oauth2/register (UDAP)",
              code: `POST /oauth2/register\n{\n  "software_statement": "<JWS signed with UDAP X.509 Cert>",\n  "udap": "1",\n  "grant_types": ["client_credentials"],\n  "scope": "system/Patient.rs system/DocumentReference.rs"\n}\n// Auth Server verifies cert chains to trusted community anchor!`,
              caption: "UDAP bridges the gap between FHIR's direct REST speed and network-scale PKI trust (used in TEFCA Facilitated FHIR)."
            }
          },
          {
            shortLabel: "TLS 1.3",
            title: "Direct TLS 1.3 Encryption & Server Verification",
            protocol: "HTTPS / TLS 1.3 (Optional mTLS)",
            description:
              "Every API call runs over TLS 1.3, encrypting PHI in transit and verifying the FHIR Server's X.509 certificate. In high-assurance B2B profiles, mutual TLS (mTLS) binds the OAuth token to the client's transport certificate.",
            facts: [
              { label: "Transport", value: "TLS 1.2 / 1.3 Mandatory" },
              { label: "Server Proof", value: "Public CA or Trust Community X.509" },
              { label: "Token Binding", value: "Optional mTLS (RFC 8705)" },
              { label: "No Clear PHI", value: "Plain HTTP rejected immediately" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "ca_udap"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "trust", label: "TLS 1.3 Handshake", packetType: "lock" },
              { from: "ca_udap", to: "auth_server", flowType: "trust", label: "Trust Anchor Chain", packetType: "cert" }
            ],
            wire: {
              label: "Transport Layer Security",
              format: "TLS 1.3 Connection",
              code: `Endpoint: {{receiver.fhirEndpoint}}\nProtocol: TLSv1.3 (TLS_AES_256_GCM_SHA384)\nServer Cert: CN=fhir.{{receiver.id}}.org (Verified)\nHSTS: max-age=31536000; includeSubDomains`,
              caption: "Because FHIR connects directly between client and server, TLS protects the single hop end-to-end."
            }
          },
          {
            shortLabel: "Client Auth",
            title: "Asymmetric JWT Authentication (`private_key_jwt`)",
            protocol: "SMART Backend Services / JWKS",
            description:
              "Instead of transmitting reusable passwords, the FHIR Client signs a 5-minute JWT assertion with its private key. The Auth Server validates the signature against the client's published JWKS public key URL or UDAP X.509 certificate.",
            facts: [
              { label: "Mechanism", value: "Asymmetric RS384 / ES384 JWT" },
              { label: "Key Hosting", value: "Client JWKS URL or x5c header" },
              { label: "Replay Defense", value: "Unique `jti` + 5-minute `exp`" },
              { label: "User Mode", value: "SMART App Launch uses OIDC + PKCE" }
            ],
            activeNodes: ["fhir_client", "auth_server"],
            activeEdges: [
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Signed JWT Assertion", packetType: "token" }
            ],
            wire: {
              label: "Client Assertion JWT Claims",
              format: "JWT Payload (RFC 7523)",
              code: `{\n  "iss": "client-id-{{sender.id}}-app",\n  "sub": "client-id-{{sender.id}}-app",\n  "aud": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "jti": "9c2f8a1e-4b33-4a92-901a",\n  "exp": 1795838000\n}`,
              caption: "Short expiration and unique `jti` nonces prevent stolen-assertion replay attacks."
            }
          },
          {
            shortLabel: "Scoped Token",
            title: "Least-Privilege SMART Scopes & Purpose of Use",
            protocol: "SMART v2 Granular Scopes",
            description:
              "The OAuth 2.0 Auth Server issues a short-lived Bearer token encoding strictly granted SMART v2 scopes (e.g., `system/MedicationRequest.rs` — read & search only, no delete/write) and optional B2B Purpose of Use extensions.",
            facts: [
              { label: "Scope Syntax", value: "system/ or user/ or patient/<Res>.cruds" },
              { label: "Granularity", value: "Resource-level & category-level" },
              { label: "B2B Context", value: "UDAP B2B Extension carries PurposeOfUse" },
              { label: "Expiry", value: "Short TTL (5–60 mins)" }
            ],
            activeNodes: ["auth_server", "fhir_client"],
            activeEdges: [
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Mint Scoped Token", packetType: "token" }
            ],
            wire: {
              label: "Issued OAuth 2.0 Access Token",
              format: "SMART v2 Token Response",
              code: `{\n  "access_token": "eyJhbGciOiJSUzI1NiIs...",\n  "token_type": "Bearer",\n  "expires_in": 300,\n  "scope": "system/Patient.rs system/MedicationRequest.rs system/Condition.rs"\n}`,
              caption: "Granular scopes minimize blast radius—a med-rec app cannot read psychotherapy notes or modify orders."
            }
          },
          {
            shortLabel: "API Enforce",
            title: "API Gateway Enforces Scopes, Consent & Audit",
            protocol: "Policy Enforcement + AuditEvent",
            description:
              "On every incoming REST request, the FHIR R4 API Server validates the Bearer token signature/introspection, checks that the requested resource matches the granted scopes and patient consent, and writes a FHIR `AuditEvent`.",
            facts: [
              { label: "Gatekeeper", value: "FHIR API Gateway" },
              { label: "Checks", value: "Signature, Expiry, Scope, Patient Context" },
              { label: "Protection", value: "Rate limits & sensitive-data filters" },
              { label: "Audit", value: "Logs client, user, resource IDs, time" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + Request", packetType: "lock" },
              { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Validate Token", packetType: "cert" },
              { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Read", packetType: "check" }
            ],
            wire: {
              label: "FHIR Gateway Enforcement Decision",
              format: "Gateway Policy Log",
              code: `Request: GET /MedicationRequest?patient=pat-8841\nToken Valid: YES | Scope 'system/MedicationRequest.rs': MATCH\nConsent / Segmentation Check: PASS\nAuditEvent: Logged (Client={{sender.label}}, Source={{receiver.label}})`,
              caption: "Security is enforced at the exact resource level on every API call."
            }
          }
        ],
        directory: [
          {
            shortLabel: "Vendor Lists",
            title: "EHR Vendors Publish Certified FHIR Endpoint Lists",
            protocol: "ONC HTI-1 / §170.315(g)(10)",
            description:
              "Under ONC certification rules, every certified EHR vendor (Epic, Oracle Health, athenahealth, PointClickCare, etc.) is legally required to publish public, machine-readable JSON bundles listing the FHIR R4 Service Base URLs for all of their provider customers.",
            facts: [
              { label: "Authoritative Source", value: "EHR Vendor Endpoint Bundles" },
              { label: "Mandate", value: "ONC Cures Act / HTI-1 Rules" },
              { label: "Format", value: "FHIR Bundle of Endpoint + Organization" },
              { label: "Coverage", value: "Health Systems, Ambulatory & Cloud LTPAC" }
            ],
            activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
            activeEdges: [
              { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Host FHIR R4 Base", packetType: "server" },
              { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Service Base URL", packetType: "json" }
            ],
            wire: {
              label: "EHR Vendor Public Endpoint Bundle",
              format: "FHIR R4 Endpoint Resource",
              code: `{\n  "resourceType": "Endpoint",\n  "status": "active",\n  "connectionType": {"code": "hl7-fhir-rest"},\n  "name": "{{receiver.label}} Production FHIR R4",\n  "address": "{{receiver.fhirEndpoint}}"\n}`,
              caption: "Each EHR vendor is authoritative for the live URLs of the organizations hosted on its platform."
            }
          },
          {
            shortLabel: "Aggregators",
            title: "National Aggregation: NPPES, Lantern & FAST NDH",
            protocol: "Lantern / CMS NPPES / FAST NDH",
            description:
              "Because FHIR endpoints are scattered across hundreds of EHR vendor lists, ecosystem tools aggregate them: ONC Lantern monitors public endpoints, CMS NPPES collects provider endpoint URLs, and HL7 FAST National Directory (NDH) + TEFCA RCE Directory aim to unify verified national discovery.",
            facts: [
              { label: "Monitoring", value: "ONC Lantern (tracks 100k+ endpoints)" },
              { label: "Federal Registry", value: "CMS NPPES Endpoint File" },
              { label: "Future Standard", value: "HL7 FAST NDH & TEFCA RCE Dir" },
              { label: "Current Reality", value: "Still fragmented vs. TEFCA's RCE Dir" }
            ],
            activeNodes: ["fhir_dir"],
            activeEdges: [],
            wire: {
              label: "FHIR Directory Landscape",
              format: "Ecosystem Aggregators",
              code: `1. EHR Vendor Lists (Epic, Oracle, athena, etc.) -> Authoritative URLs\n2. CMS NPPES Endpoint File                      -> Provider NPI <-> URL\n3. ONC Lantern                                  -> Public health & capability index\n4. HL7 FAST NDH / TEFCA RCE Directory           -> Verified national directory`,
              caption: "FHIR directory maturity is rapidly converging around FAST NDH and TEFCA's RCE Directory for Facilitated FHIR."
            }
          },
          {
            shortLabel: "Find Base URL",
            title: "Client Resolves Target Organization's Base URL",
            protocol: "Directory Search by NPI / Name",
            description:
              "The Consuming Organization's FHIR Client queries the endpoint directory (by Organization NPI, name, or location) to retrieve the exact FHIR R4 Service Base URL for the Source Organization.",
            facts: [
              { label: "Search Keys", value: "Organization NPI, Name, Location" },
              { label: "Output", value: "{{receiver.fhirEndpoint}}" },
              { label: "Multi-Tenant Note", value: "Cloud EHRs use org-specific tenant paths" },
              { label: "Next Step", value: "Interrogate the endpoint directly" }
            ],
            activeNodes: ["fhir_client", "fhir_dir"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Query Org NPI -> URL", packetType: "search" },
              { from: "fhir_dir", to: "fhir_client", flowType: "ack", label: "Return FHIR Base URL", packetType: "json" }
            ],
            wire: {
              label: "Directory Resolution Result",
              format: "FAST NDH / Endpoint Lookup",
              code: `GET /ndh/Organization?identifier=http://hl7.org/fhir/sid/us-npi|1982736451&_include=Organization:endpoint\n\nResolved Base URL: {{receiver.fhirEndpoint}}`,
              caption: "Multi-tenant cloud EHRs (common in Ambulatory & LTPAC) often route via a tenant ID inside the Base URL."
            }
          },
          {
            shortLabel: "Well-Known",
            title: "Self-Discovery via `.well-known` Metadata",
            protocol: "SMART & UDAP .well-known",
            description:
              "A superpower of FHIR is runtime self-description: once the client has the Base URL, it calls `/.well-known/smart-configuration` and `/.well-known/udap` directly on the server to discover auth URLs, registration endpoints, and trust communities.",
            facts: [
              { label: "SMART Metadata", value: "/.well-known/smart-configuration" },
              { label: "UDAP Metadata", value: "/.well-known/udap" },
              { label: "Reveals", value: "Token, Auth, Registration & JWKS URLs" },
              { label: "Authoritative", value: "Live from the FHIR server itself" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /.well-known/udap", packetType: "search" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "Auth & Reg Metadata", packetType: "json" }
            ],
            wire: {
              label: "UDAP Well-Known Discovery",
              format: "GET /.well-known/udap",
              code: `{\n  "udap_versions_supported": ["1"],\n  "registration_endpoint": "{{receiver.fhirEndpoint}}/oauth2/register",\n  "token_endpoint": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "signed_metadata": "<JWS proving server belongs to trust community>"\n}`,
              caption: "Signed `.well-known/udap` metadata lets the client verify the server's trust community membership before registering."
            }
          },
          {
            shortLabel: "Capabilities",
            title: "Inspect `/metadata` (`CapabilityStatement`)",
            protocol: "GET /metadata (FHIR R4)",
            description:
              "Finally, the FHIR Client inspects `/metadata` to read the server's live `CapabilityStatement`—confirming FHIR version (R4), supported US Core / PACIO profiles, search parameters, and Bulk `$export` support.",
            facts: [
              { label: "Endpoint", value: "GET {{receiver.fhirEndpoint}}/metadata" },
              { label: "Resource", value: "FHIR CapabilityStatement" },
              { label: "Confirms", value: "Supported Resources & Search Params" },
              { label: "Patient Lookup", value: "Via GET /Patient?identifier or $match" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
            ],
            wire: {
              label: "FHIR CapabilityStatement Excerpt",
              format: "application/fhir+json",
              code: `{\n  "resourceType": "CapabilityStatement",\n  "fhirVersion": "4.0.1",\n  "instantiates": ["http://hl7.org/fhir/us/core/CapabilityStatement/us-core-server"],\n  "rest": [{\n    "resource": ["Patient", "MedicationRequest", "Condition", "Observation", "DocumentReference"]\n  }]\n}`,
              caption: "Because every FHIR server advertises its exact capabilities, clients know immediately whether PACIO or Bulk FHIR profiles are supported."
            }
          }
        ]
      },
      patientLenses: {
        data: [
          {
            shortLabel: "Link Portal",
            title: "Patient Connects Consumer App via Patient Portal",
            protocol: "SMART Patient Launch (g10)",
            description:
              "In Apple Health or CommonHealth, the patient picks **{{careOrg.label}}**, signs into **{{careOrg.patientPortalName}}** via OAuth 2.0 + PKCE, and grants granular `patient/*.rs` access.",
            facts: [
              { label: "App", value: "Apple Health / CommonHealth / PHR" },
              { label: "Credential", value: "{{careOrg.patientPortalName}} + MFA" },
              { label: "Mandate", value: "ONC §170.315(g)(10) Patient Access" }
            ],
            activeNodes: ["sender_org", "fhir_client", "auth_server"],
            nodeStamps: { auth_server: "CONSENT OK" },
            activeEdges: [
              { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Login + Consent", packetType: "token", curve: 54 },
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Patient Bearer Token", packetType: "token" }
            ],
            wire: {
              label: "Patient-Scoped OAuth Token",
              format: "SMART App Launch v2",
              code: `{\n  "access_token": "eyJhbGciOiJSUzI1NiIs...",\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/MedicationRequest.rs patient/Observation.rs"\n}`,
              caption: "The token is cryptographically locked to the authenticated patient's compartment."
            }
          },
          {
            shortLabel: "Direct Pull",
            title: "App Pulls Discrete USCDI JSON Directly (No Broker)",
            protocol: "Direct HTTPS TLS 1.3 REST",
            description:
              "Using the patient-scoped Bearer token, the consumer app queries **{{careOrg.label}}**'s FHIR R4 server directly over TLS 1.3 for structured Meds, Labs, Allergies, and Clinical Notes.",
            facts: [
              { label: "Connection", value: "Direct App → FHIR Server (TLS 1.3)" },
              { label: "Guard", value: "Locked to `patient=pat-8841`" },
              { label: "Latency", value: "Sub-second discrete JSON" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
            nodeStamps: { fhir_server: "DIRECT TLS" },
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "GET /Observation?patient=pat-8841", packetType: "json" },
              { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Read Patient Chart", packetType: "search" }
            ],
            wire: {
              label: "Direct Patient Compartment Query",
              format: "HTTP/2 FHIR R4 GET",
              code: `GET {{careOrg.fhirEndpoint}}/MedicationRequest?patient=pat-8841\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIs... (patient=pat-8841)\nAccept: application/fhir+json`,
              caption: "Any request for a different patient ID is rejected with HTTP 403 Forbidden."
            }
          },
          {
            shortLabel: "Device Sync",
            title: "Structured USCDI Resources Synced to Patient's Phone",
            protocol: "200 OK FHIR Bundle",
            description:
              "The FHIR server returns standardized RxNorm/LOINC JSON bundles directly to the app. Background refresh tokens keep records up to date—and the patient can revoke access in their portal anytime.",
            facts: [
              { label: "Payload", value: "US Core / PACIO FHIR JSON" },
              { label: "Auto-Sync", value: "offline_access refresh token" },
              { label: "Revocation", value: "1-click revoke in Patient Portal" }
            ],
            activeNodes: ["receiver_org", "fhir_server", "fhir_client", "sender_org"],
            nodeStamps: { sender_org: "SYNCED" },
            activeEdges: [
              { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "USCDI JSON", packetType: "json" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "200 OK Bundle", packetType: "json" },
              { from: "fhir_client", to: "sender_org", flowType: "ack", label: "Render Health Record", packetType: "check" }
            ],
            wire: {
              label: "Synced Consumer Record Summary",
              format: "application/fhir+json",
              code: `Synced from {{careOrg.label}}:\n  [✓] 6 Active Medications (RxNorm)\n  [✓] 18 Lab Results (LOINC)\n  [✓] Discharge DocumentReference`,
              caption: "FHIR delivers the richest discrete mobile UX today, though patients link each provider portal individually."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Portal OAuth",
            title: "OAuth 2.0 + PKCE Redirect to Patient Portal IdP",
            protocol: "OAuth 2.0 Auth Code + PKCE",
            description:
              "The app redirects to **{{careOrg.patientPortalName}}** with a SHA-256 PKCE `code_challenge`. The patient logs in with **Portal credentials + MFA**—the consumer app never sees their password.",
            facts: [
              { label: "Credential", value: "{{careOrg.patientPortalName}} + MFA" },
              { label: "Why No IAL2", value: "Provider already vetted portal account" },
              { label: "PKCE", value: "Prevents auth-code interception" }
            ],
            activeNodes: ["sender_org", "fhir_client", "auth_server"],
            nodeStamps: { auth_server: "PORTAL IDP", fhir_client: "PKCE S256" },
            activeEdges: [
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Redirect + PKCE", packetType: "lock" },
              { from: "sender_org", to: "auth_server", flowType: "trust", label: "Portal Login + MFA", packetType: "token", curve: 54 }
            ],
            wire: {
              label: "SMART Standalone Authorization Request",
              format: "OAuth 2.0 + PKCE (RFC 7636)",
              code: `GET /oauth2/authorize?response_type=code\n  &scope=launch/patient openid patient/MedicationRequest.rs\n  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\n  &code_challenge_method=S256`,
              caption: "Login happens strictly on the care organization's own trusted portal domain."
            }
          },
          {
            shortLabel: "Tiered OAuth",
            title: "Granular Consent & Optional UDAP Tiered OAuth (IAL2)",
            protocol: "SMART v2 Scopes / UDAP",
            description:
              "The portal displays plain-language USCDI consent checkboxes (`patient/*.rs`). Where **UDAP Tiered OAuth** is supported, patients can alternatively log in with a reusable **IAL2 external IdP** (e.g., CLEAR/ID.me).",
            facts: [
              { label: "Scopes", value: "patient/<Resource>.rs (Least Privilege)" },
              { label: "UDAP Option", value: "Reusable IAL2 IdP via Tiered OAuth" },
              { label: "Control", value: "Revocable 24/7 in Connected Apps" }
            ],
            activeNodes: ["ca_udap", "auth_server", "fhir_client"],
            nodeStamps: { auth_server: "SCOPED TOKEN", ca_udap: "UDAP IAL2" },
            activeEdges: [
              { from: "ca_udap", to: "auth_server", flowType: "trust", label: "Optional UDAP IAL2 IdP", packetType: "cert" },
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Mint Patient Token", packetType: "token" }
            ],
            wire: {
              label: "Patient Compartment Token Claims",
              format: "SMART v2 JWT",
              code: `{\n  "patient": "pat-8841",\n  "scope": "patient/Patient.rs patient/Observation.rs",\n  "amr": ["pwd", "mfa"],\n  "exp": 1795841600\n}`,
              caption: "Granular scopes ensure an app only receives the exact categories the patient checked."
            }
          },
          {
            shortLabel: "Compartment",
            title: "FHIR Gateway Enforces Single-Patient Compartment",
            protocol: "TLS 1.3 + Compartment Guard",
            description:
              "On every HTTPS call, the FHIR R4 API Gateway verifies the Bearer token and restricts queries strictly to `patient=pat-8841`, blocking any cross-patient access and logging an `AuditEvent`.",
            facts: [
              { label: "Transport", value: "Direct TLS 1.3 Encryption" },
              { label: "Enforcement", value: "Single-patient compartment isolation" },
              { label: "Audit", value: "FHIR AuditEvent per API call" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
            nodeStamps: { fhir_server: "COMPARTMENT OK" },
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + GET", packetType: "lock" },
              { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Scope & ID", packetType: "cert" },
              { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Read", packetType: "check" }
            ],
            wire: {
              label: "Gateway Compartment Enforcement",
              format: "Policy Log",
              code: `Token Patient Claim: pat-8841\nRequested Resource:  /Observation?patient=pat-8841\nCompartment Match:   PASS -> 200 OK`,
              caption: "Patient tokens can never leak another patient's chart even if query parameters are tampered with."
            }
          }
        ],
        directory: [
          {
            shortLabel: "g(10) Lists",
            title: "EHR Vendors Publish Public ONC g(10) Endpoint Bundles",
            protocol: "ONC §170.315(g)(10) Lists",
            description:
              "Under ONC Cures Act rules, certified EHR vendors publish public JSON bundles of every hospital, clinic, and cloud LTPAC facility's **FHIR R4 Base URL**—aggregated by ONC Lantern & consumer apps.",
            facts: [
              { label: "Authoritative", value: "EHR Vendor Public Endpoint Lists" },
              { label: "Aggregators", value: "ONC Lantern, CMS NPPES, FAST NDH" },
              { label: "Endpoint", value: "{{careOrg.fhirEndpoint}}" }
            ],
            activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
            nodeStamps: { fhir_dir: "g(10) INDEXED" },
            activeEdges: [
              { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Expose FHIR R4", packetType: "server" },
              { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Base URL", packetType: "json" }
            ],
            wire: {
              label: "Public g(10) Endpoint Entry",
              format: "FHIR Endpoint Resource",
              code: `{\n  "resourceType": "Endpoint",\n  "name": "{{careOrg.label}} Patient Access FHIR R4",\n  "address": "{{careOrg.fhirEndpoint}}"\n}`,
              caption: "Public endpoint lists let Apple Health and CommonHealth list thousands of care sites inside their search bar."
            }
          },
          {
            shortLabel: "Search Org",
            title: "Patient Searches Care Org Inside Consumer App",
            protocol: "App Provider Directory Search",
            description:
              "Inside the consumer app, the patient searches for **{{careOrg.label}}** by name or location, resolving the exact FHIR R4 Service Base URL automatically.",
            facts: [
              { label: "UX", value: "Search by Hospital / Clinic / Zip" },
              { label: "Output", value: "{{careOrg.fhirEndpoint}}" },
              { label: "Tradeoff", value: "Patient must link each org 1-by-1" }
            ],
            activeNodes: ["sender_org", "fhir_client", "fhir_dir"],
            radarNodes: ["fhir_dir"],
            nodeStamps: { fhir_dir: "URL FOUND" },
            activeEdges: [
              { from: "sender_org", to: "fhir_client", flowType: "dir", label: "Search Provider Name", packetType: "search" },
              { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Resolve Base URL", packetType: "search" }
            ],
            wire: {
              label: "Consumer App Directory Match",
              format: "Endpoint Lookup",
              code: `Search: "{{careOrg.label}}"\nMatch:  {{careOrg.fhirEndpoint}}\nPortal: {{careOrg.patientPortalName}}`,
              caption: "Unlike TEFCA IAS (which discovers unknown hospitals via MPI), FHIR requires the patient to select each provider."
            }
          },
          {
            shortLabel: "Well-Known",
            title: "Live Self-Discovery via `.well-known/smart-configuration`",
            protocol: "SMART .well-known + /metadata",
            description:
              "Once the Base URL is resolved, the consumer app calls `/.well-known/smart-configuration` and `/metadata` directly on **{{careOrg.label}}**'s FHIR server to auto-discover portal OAuth URLs and supported USCDI resources.",
            facts: [
              { label: "Auth Config", value: "/.well-known/smart-configuration" },
              { label: "Resources", value: "/metadata (CapabilityStatement)" },
              { label: "Authoritative", value: "Live from FHIR Server itself" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server"],
            nodeStamps: { fhir_server: "SELF-DESCRIBED" },
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /.well-known/smart-config", packetType: "search" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "Portal OAuth URLs", packetType: "json" }
            ],
            wire: {
              label: "Live SMART Discovery Response",
              format: "application/json",
              code: `{\n  "authorization_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{careOrg.fhirEndpoint}}/oauth2/token",\n  "code_challenge_methods_supported": ["S256"]\n}`,
              caption: "Self-describing endpoints allow consumer apps to integrate across Epic, Oracle, athenahealth, and PointClickCare seamlessly."
            }
          }
        ]
      }
    }
  };

  /* ==========================================================================
     Comparison Matrix (3 Core Networks) & 4 Core Actor Realities
     ========================================================================== */
  const COMPARISON = {
    rows: [
      {
        dimension: "Primary Exchange Pattern",
        direct: "<strong>Push (Store-and-Forward)</strong> — Sender pushes clinical documents to a known recipient address.",
        tefca: "<strong>Federated Pull + Push (QTF v2.1)</strong> — QHIN Query (XCPD/XCA), QHIN Message Delivery, and Facilitated FHIR.",
        fhir: "<strong>Direct RESTful API</strong> — Synchronous JSON GET/POST, Bulk Data (<code>$export</code>), and real-time Subscriptions."
      },
      {
        dimension: "Topology & Hops",
        direct: "Edge EHR &rarr; Sender HISP &rarr; Receiver HISP &rarr; Edge. Peer-to-peer via DNS MX; zero central hub.",
        tefca: "Org &rarr; Initiating QHIN &rarr; Responding QHIN &rarr; Org across <strong>11 Designated QHINs</strong> (or direct for Facilitated FHIR).",
        fhir: "FHIR Client &rarr; FHIR R4 Server directly over HTTPS / TLS 1.3. No mandatory message broker hop."
      },
      {
        dimension: "Typical Payloads",
        direct: "C-CDA R2.1 (CCD, Discharge, Referral), PDFs, XDM ZIPs; payload-agnostic encrypted envelope.",
        tefca: "C-CDA R2.1 Document Sets &amp; PDFs (IHE XCA) + discrete US Core FHIR R4 Resources (Facilitated FHIR).",
        fhir: "Granular USCDI v3 JSON Resources (Patient, MedicationRequest, Condition, Observation, PACIO profiles)."
      },
      {
        dimension: "Trust & Enforcement",
        direct: "<strong>DirectTrust ATAB PKI</strong>: X.509 certs + S/MIME Sign-then-Encrypt + OCSP/CRL + two-stage MDNs (<code>processed</code> &amp; <code>dispatched</code>).",
        tefca: "<strong>Common Agreement v2.1 + RCE PKI</strong>: Flow-down legal terms + mTLS + SAML Exchange Purposes (mandatory <code>T-TRTMNT</code> &amp; <code>T-IAS</code>).",
        fhir: "<strong>TLS 1.3 + OAuth 2.0 / SMART v2</strong>: <code>private_key_jwt</code> (Backend) or PKCE (User) + scoped tokens + <strong>UDAP Dynamic Trust</strong>."
      },
      {
        dimension: "Directory & Authority",
        direct: "<strong>Two-layer</strong>: HISPs publish addresses to DirectTrust Aggregated Directory; Receiver DNS CERT / LDAP is authoritative for X.509 keys.",
        tefca: "<strong>RCE Directory</strong> is the single national authority for 11 QHINs, Participants, Subparticipants &amp; OIDs; local MPIs handle patient matching.",
        fhir: "<strong>Vendor Lists &amp; Self-Discovery</strong>: ONC HTI-1/g(10) vendor endpoint bundles, NPPES, Lantern, FAST NDH + live <code>.well-known</code> &amp; <code>/metadata</code>."
      },
      {
        dimension: "Direct Patient Access & Identity",
        direct: "<strong>Supported (Portal VDT)</strong>: Patient logs into <strong>Patient Portal (MFA)</strong> to push C-CDA to an accredited personal Direct inbox under <strong>ATAB</strong> (legacy NATE NBB4C retired).",
        tefca: "<strong>Mandatory &amp; Fee-Free (T-IAS)</strong>: Patient verifies once to <strong>NIST 800-63-3 IAL2 + AAL2</strong> via an approved CSP (CLEAR, ID.me) minting an <strong>OIDC IAL2 Claims Token</strong> verified via CSP JWKS.",
        fhir: "<strong>Mandated (ONC g(10))</strong>: Consumer apps use <strong>OAuth 2.0 + PKCE</strong> via <strong>Patient Portal login</strong> (&ge;3-mo refresh token, <code>patient/*.rs</code>) or <strong>UDAP Tiered OAuth</strong>."
      },
      {
        dimension: "Role in the Ecosystem",
        direct: "Targeted transitions, referrals, SNF admission packets, and replacing fax with auditable delivery receipts.",
        tefca: "National trust &amp; governance floor—discovering unknown prior care sites today and scaling Facilitated FHIR nationwide.",
        fhir: "Modern discrete API experience for clinical apps, med reconciliation, PACIO post-acute workflows, and patient health wallets."
      }
    ],
    careSettings: [
      {
        title: "Health System (Acute / Hospital)",
        sub: "High IT maturity • Enterprise EHR & Interface Engine",
        bullets: [
          "<strong>TEFCA / QHIN:</strong> Direct Participant (Epic Nexus, Oracle, eHealth Exchange) honoring <code>T-TRTMNT</code> &amp; <code>T-IAS</code>.",
          "<strong>FHIR APIs:</strong> Operates ONC g(10) certified FHIR R4 gateways (USCDI v3), SMART apps, and Bulk FHIR.",
          "<strong>DirectTrust:</strong> Automated outbound discharge summaries &amp; inbound referral ingestion via Accredited HISP."
        ]
      },
      {
        title: "Ambulatory Clinic (Outpatient)",
        sub: "Cloud EHR-dependent • Lean local IT staff",
        bullets: [
          "<strong>TEFCA / QHIN:</strong> Turnkey <em>Subparticipant</em> via cloud EHR QHIN (eClinicalWorks, CommonWell) or regional HIE.",
          "<strong>FHIR APIs:</strong> Relies on vendor-hosted g(10) FHIR endpoints and embedded SMART apps.",
          "<strong>DirectTrust:</strong> Everyday channel for specialist referrals, consult notes, and 7-day TCM discharge summaries."
        ]
      },
      {
        title: "LTPAC (SNF, Home Health & Post-Acute)",
        sub: "Resource-constrained • High transition volume",
        bullets: [
          "<strong>TEFCA / QHIN:</strong> Onboarding as <em>Subparticipants</em> via post-acute Designated QHINs (<strong>Kno2</strong>, <strong>Netsmart</strong>) or state HIEs.",
          "<strong>FHIR APIs:</strong> Growing via HL7 PACIO profiles (Functional/Cognitive Status, Advance Directives) on cloud LTPAC EHRs.",
          "<strong>DirectTrust:</strong> Primary electronic bridge eliminating fax for SNF admissions, orders, and care transitions."
        ]
      },
      {
        title: "Patient / Consumer",
        sub: "Reusable NIST IAL2 (TEFCA T-IAS) vs. Portal Auth (FHIR / Direct)",
        bullets: [
          "<strong>TEFCA T-IAS:</strong> Verify identity once to NIST IAL2 via CLEAR/ID.me and pull charts nationwide—no hospital portal passwords required.",
          "<strong>FHIR g(10):</strong> Richest discrete data today via Apple Health / CommonHealth using Patient Portal OAuth 2.0 + PKCE.",
          "<strong>DirectTrust:</strong> Portal VDT push to an accredited personal Direct inbox when sending/receiving C-CDA packets."
        ]
      }
    ]
  };

  return {
    NETWORKS,
    COMPARISON
  };
})();
