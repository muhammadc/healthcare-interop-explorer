/* ==========================================================================
   Interoperability Network Models: Direct / DirectTrust, TEFCA / QHIN, and FHIR APIs
   Each network defines actors, abstraction layers, topology edges,
   3 analytical lenses (data, trust, directory), illustrative wire previews,
   and comparison data. Patient-involved lenses live in js/data-patient-lenses.js.
   Note: Wire traces and named vendors/QHINs are illustrative, not normative specs.
   ========================================================================== */

window.INTEROP_NETWORKS = (function () {
  const NETWORKS = {
    direct: {
      id: "direct",
      name: "DirectTrust",
      chip: "Direct • DirectTrust Community",
      headline: "Direct Secure Messaging via HISP Infrastructure",
      summaries: {
        data: "Asynchronous push transport built on SMTP + wrapped S/MIME. Moves clinical documents (C-CDA, PDF, XDM zips, eICR, lab payloads) point-to-point with optional two-stage transport MDN notices (processed & dispatched).",
        trust: "PKI trust community anchored by DirectTrust Accredited CAs and the production Accredited Trust Anchor Bundle (ATAB). Messages use RFC 5751 message wrapping and Sign-then-Encrypt S/MIME with X.509 certificates.",
        directory: "Separates address discovery (DirectTrust Aggregated Directory of accredited HISP entries), certificate discovery (DNS CERT or LDAP depending on profile), and SMTP MX transport routing.",
        patient: "Supported via ONC View/Download/Transmit (VDT) from a patient portal to an accredited personal Direct address (anchored in ATAB; legacy NATE NBB4C retired). Real-world consumer Direct adoption is near zero as patient pull moved to FHIR and TEFCA."
      },
      patientAccess: {
        supported: true,
        shortBadge: "Patient Access: Portal VDT",
        badge: "Patient Access: Supported (Portal VDT + ATAB)",
        model: "Patient-Mediated Push (ONC VDT — Rare in Practice)",
        identity: "Provider Patient Portal Auth + Accredited Consumer HISP",
        credential: "Provider Portal Login + Accredited HISP X.509 Cert",
        mandate: "ONC View/Download/Transmit (VDT) & DirectTrust ATAB",
        nodeOverrides: {
          sender_org: {
            icon: "person",
            pill: "Patient • PHR / Portal",
            title: "Patient / Caregiver",
            subtitle: "Personal PHR or Portal VDT",
            desc: "Patient (or authorized family proxy) initiating a View/Download/Transmit (VDT) push from the provider's patient portal to an accredited personal Direct address, or forwarding records to a care team.",
            meta: {
              "Identity Mechanism": "Provider patient portal credentials for VDT; identity proofing via an accredited Consumer HISP for a personal inbox",
              "Personal Direct Address": "eleanor.doe@phr-accredited.direct.org (illustrative)",
              "Ecosystem Reality": "Legacy NATE NBB4C consumer bundle was retired; accredited consumer HISPs use production ATAB, though consumer Direct adoption is near zero today."
            }
          },
          dt_ca: {
            pill: "Accredited Bundle (ATAB)",
            title: "DirectTrust ATAB & CAs",
            subtitle: "Production Trust Anchor Bundle",
            desc: "DirectTrust's primary production trust bundle—the Accredited Trust Anchor Bundle (ATAB)—aggregates trust anchors for accredited HISPs, CAs, and RAs (including accredited consumer-facing HISPs). Legacy separate consumer bundles like NATE NBB4C were retired.",
            meta: {
              "Active Production Bundle": "DirectTrust Accredited Trust Anchor Bundle (ATAB)",
              "Testing Bundle": "Interoperability Testing / Validation Bundle",
              "Historical Context": "NATE Blue Button for Consumers (NBB4C) was phased out as consumer access shifted to FHIR and TEFCA IAS."
            }
          },
          sender_hisp: {
            pill: "Consumer / Patient HISP",
            title: "Patient / Consumer HISP",
            subtitle: "Accredited Personal Direct Inbox",
            desc: "DirectTrust-accredited consumer HISP that provisions a personal Direct address, manages X.509 S/MIME keys under ATAB, and receives VDT pushes from provider portals.",
            meta: {
              "Operated By": "DirectTrust-Accredited Consumer HISP / PHR Vendor",
              "User Credential": "PHR Login (X.509 keys managed by the HISP STA)",
              "Direction": "Receives VDT pushes from Provider HISP or forwards patient records to a provider"
            }
          },
          receiver_hisp: {
            pill: "Provider HISP / STA",
            title: "Provider HISP",
            subtitle: "Care Org STA & Portal Bridge",
            desc: "The care organization's accredited HISP bridging the patient portal VDT transmit workflow and clinical inbox with the DirectTrust community under the production ATAB.",
            meta: {
              "Operated By": "Care Org's EHR-embedded or contracted Accredited HISP",
              "Protocols": "Portal VDT / XDR Edge -> SMTP (Port 25) + STARTTLS + S/MIME",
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
          desc: "DirectTrust-accredited Certificate Authorities issue organizational (domain-bound) or address-bound X.509 certificates. HISPs synchronize the DirectTrust Accredited Trust Anchor Bundle (ATAB) to evaluate peer trust automatically.",
          meta: {
            "Operated By": "DirectTrust Accredited CAs (illustrative: DigiCert, EMR Direct, Surescripts, Updox)",
            "Authoritative For": "X.509 identity proofing, certificate issuance, and CRL / OCSP revocation status",
            "Protocols": "X.509 v3, PKIX, OCSP / CRL, DirectTrust Trust Bundle (PKCS#7)",
            "Why It Matters": "Replaces bilateral point-to-point key swaps with a shared accredited trust community."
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
          desc: "DirectTrust's Aggregated Directory combines permitted Direct-address entries contributed through accredited HISPs (refreshed periodically per DirectTrust policy), alongside CMS NPPES and local HISP directories.",
          meta: {
            "Operated By": "DirectTrust (Aggregated Directory) + each HISP's local directory",
            "Authoritative For": "National aggregated source for published Direct addresses (individual HISPs provision their own domains)",
            "Protocols": "REST / FHIR directory sync, batch feeds, EHR search APIs",
            "Operational Note": "Address accuracy depends on HISPs updating and pruning stale addresses."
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
          pill: "Cert & MX Lookup",
          title: "DNS CERT / LDAP Store",
          subtitle: "Recipient X.509 Public Certs",
          desc: "Certificate discovery layer specified by the Direct Applicability Statement. Depending on the Direct implementation profile, the Receiver HISP publishes its domain-bound or address-bound X.509 certificate in DNS CERT (RFC 4398) and/or LDAP, while DNS MX handles mail routing.",
          meta: {
            "Operated By": "Receiver's HISP (DNS zone &/or LDAP directory)",
            "Authoritative For": "Publishing the X.509 public certificate needed for trusted S/MIME encryption",
            "Protocols": "DNS CERT (Type 37, no _cert. prefix), LDAPv3, and DNS MX for routing",
            "Resolution Order": "Address-bound cert first (local.domain), then domain-bound cert fallback (domain)."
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
          desc: "Health Information Service Provider acting as the Security and Trust Agent (STA). Accepts payloads from the Sender's Edge EHR, verifies trust anchors, wraps and signs/encrypts S/MIME, and relays over SMTP (Port 25 + STARTTLS).",
          meta: {
            "Operated By": "EHR-embedded or standalone HISP (illustrative: Surescripts, MaxMD, EMR Direct, Updox, Kno2)",
            "Protocols": "Edge: IHE XDR / SMTP (Port 587) / REST; Relay: SMTP (Port 25) + STARTTLS + S/MIME",
            "Trust Duty": "Validates ATAB trust chain & revocation; rejects untrusted destinations",
            "Disposition Tracking": "Tracks RFC 3798 MDN 'processed' / 'dispatched' transport notices."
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
          desc: "Receives inbound SMTP on Port 25, validates the sender's X.509 signature against the DirectTrust ATAB, decrypts S/MIME, delivers to the receiving EHR or portal, and emits transport-level MDN notices.",
          meta: {
            "Operated By": "Receiver's HISP (illustrative: Kno2 for LTPAC, Surescripts/EHR HISP for Acute/Ambulatory)",
            "Protocols": "Inbound SMTP+S/MIME -> Edge IHE XDR, IMAP/POP3, or Secure Webmail",
            "Trust Duty": "Rejects unsigned, untrusted, or revoked certificates before PHI enters edge systems",
            "LTPAC Relevance": "Often provides browser-based secure inbox or EHR bridge for lean SNF teams."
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
          desc: "Originating clinical site where a care event (discharge, referral, transfer) triggers assembly of a clinical document (C-CDA, PDF, XDM) and submission to its HISP.",
          meta: {
            "Role": "Originating Clinical Entity & Edge System",
            "Edge Interface": "IHE XDR (SOAP/MTOM), Edge SMTP (Port 587 + TLS), or Vendor API",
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
          desc: "Receiving clinical organization where decrypted documents arrive in an EHR intake queue (for clinical review and reconciliation) or a secure HISP inbox.",
          meta: {
            "Role": "Destination Clinical Entity & Edge System",
            "Edge Interface": "IHE XDR, Edge IMAP/SMTP, EHR Inbox Integration, or HISP Web Portal",
            "Clinical Action": "Local patient matching, duplicate reconciliation, and clinician review."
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
              "A care transition event inside the Sender's Edge EHR triggers packaging of the patient's clinical summary (commonly a C-CDA R2.1 document plus optional PDF/XDM attachments) addressed to the Receiver's Direct address.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Payloads", value: "{{scenario.payloads}}" },
              { label: "Pattern", value: "Asynchronous Clinical Push" },
              { label: "Edge System", value: "{{sender.edgeSystem}}" }
            ],
            activeNodes: ["sender_org"],
            activeEdges: [],
            wire: {
              label: "Illustrative Edge Payload & Addressing Metadata",
              format: "C-CDA R2.1 + Edge Envelope",
              code: `// Illustrative clinical push payload\nTrigger: {{scenario.trigger}}\nFrom:    {{sender.directAddress}}\nTo:      {{receiver.directAddress}}\nSubject: Transition of Care — Discharge / Referral Packet\n\nAttachments:\n  [1] ClinicalSummary_CCDA_R21.xml  (application/xml)\n  [2] Active_MedList_And_Orders.pdf (application/pdf)`,
              caption: "Direct is payload-agnostic at the transport layer (C-CDA is a document format, not a network), though C-CDA R2.1 is common for clinical handoffs."
            }
          },
          {
            shortLabel: "Edge -> HISP",
            title: "Edge System Submits Message to Sender HISP",
            protocol: "IHE XDR / Edge SMTP (Port 587)",
            description:
              "The Sender's Edge EHR submits the clinical payload over a locally trusted, TLS-secured edge connection—commonly IHE XDR or authenticated SMTP submission (**Port 587**)—to its contracted Sender HISP.",
            facts: [
              { label: "Hop", value: "Sender Edge -> Sender HISP" },
              { label: "Edge Protocol", value: "IHE XDR or SMTP Submission (Port 587 + TLS)" },
              { label: "Security Boundary", value: "Local BAA / Org-to-HISP Auth" },
              { label: "Actor Role", value: "HISP takes custody as STA" }
            ],
            activeNodes: ["sender_org", "sender_hisp"],
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Edge XDR / SMTP 587", packetType: "envelope" }
            ],
            wire: {
              label: "Illustrative Edge-to-HISP Submission",
              format: "IHE XDR / Edge Submission",
              code: `// Illustrative edge submission (before S/MIME wrapping)\nPOST /hisp/xdr/provideAndRegister HTTP/1.1\nHost: sta.{{sender.id}}.hisp.example\nContent-Type: multipart/related; type="application/xop+xml"\n\n<DirectFrom>{{sender.directAddress}}</DirectFrom>\n<DirectTo>{{receiver.directAddress}}</DirectTo>`,
              caption: "The edge link connects the local EHR to its own HISP (Port 587 for SMTP submission or XDR); S/MIME wrapping happens inside the HISP STA."
            }
          },
          {
            shortLabel: "Cert & Wrap",
            title: "Certificate Discovery, Message Wrapping & S/MIME Encryption",
            protocol: "DNS CERT / LDAP + RFC 5751 S/MIME",
            description:
              "Before leaving the Sender HISP, the STA obtains the Receiver's X.509 certificate (via DNS CERT or LDAP), validates it against the DirectTrust ATAB, wraps the inner `message/rfc822` (so `Subject` headers don't leak PHI per Direct AS v1.2+), signs with the sender key, encrypts content with an approved symmetric cipher, and wraps that session key with the receiver's RSA public key.",
            facts: [
              { label: "Cert Discovery", value: "DNS CERT or LDAP (profile-dependent)" },
              { label: "Message Wrap", value: "RFC 5751 message/rfc822 hides Subject PHI" },
              { label: "Content Cipher", value: "Approved symmetric cipher (e.g., AES-CBC)" },
              { label: "Key Wrapping", value: "Session key encrypted w/ Receiver RSA pubkey" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
            radarNodes: ["dns_cert"],
            nodeStamps: { sender_hisp: "S/MIME SEAL", dt_ca: "VERIFIED" },
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Cert Lookup", packetType: "search" },
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Verify ATAB Anchor", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative RFC 5751 Wrapped S/MIME Envelope",
              format: "RFC 5751 S/MIME (Illustrative)",
              code: `// Outer S/MIME Envelope:\nMIME-Version: 1.0\nFrom: {{sender.directAddress}}\nTo:   {{receiver.directAddress}}\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data; name="smime.p7m"\n\n// Protected Inner Wrapped Message (message/rfc822 -> Signed -> Encrypted):\nSubject: Transition of Care Packet  (hidden from cleartext outer headers)\nDisposition-Notification-To: {{sender.directAddress}}\nDisposition-Notification-Options:\n  X-DIRECT-FINAL-DESTINATION-DELIVERY=optional,true`,
              caption: "Direct AS v1.2+ mandates RFC 5751 message wrapping so sensitive headers stay encrypted, and S/MIME combines symmetric content encryption with asymmetric RSA key wrapping."
            }
          },
          {
            shortLabel: "HISP -> HISP",
            title: "Server-to-Server Relay Over SMTP (Port 25 + STARTTLS)",
            protocol: "SMTP Port 25 + STARTTLS + S/MIME",
            description:
              "The Sender HISP connects server-to-server over **SMTP Port 25** (upgraded with STARTTLS) directly to the Receiver HISP's MX mail exchanger and transmits the encrypted S/MIME envelope.",
            facts: [
              { label: "Hop", value: "Sender HISP -> Receiver HISP" },
              { label: "MX Transport", value: "SMTP Port 25 + STARTTLS (server relay)" },
              { label: "Intermediaries", value: "No central message-routing hub" },
              { label: "Delivery Model", value: "Asynchronous Store & Forward" }
            ],
            activeNodes: ["sender_hisp", "receiver_hisp"],
            activeEdges: [
              { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "SMTP 25 + S/MIME", packetType: "lock" }
            ],
            wire: {
              label: "Illustrative HISP-to-HISP SMTP Relay (Port 25)",
              format: "ESMTP + STARTTLS (Illustrative)",
              code: `// Server-to-server MX relay on Port 25:\n> EHLO mail.sender-hisp.example\n< 250-STARTTLS\n> STARTTLS  [Modern TLS Tunnel Established]\n> MAIL FROM:<{{sender.directAddress}}>\n> RCPT TO:<{{receiver.directAddress}}>\n> DATA\n  [Encrypted smime.p7m payload — wrapped & unreadable on the wire]\n< 250 2.0.0 OK queued`,
              caption: "Port 25 (+ STARTTLS) is used for HISP-to-HISP MX relay, whereas Port 587 is for authenticated client/edge submission."
            }
          },
          {
            shortLabel: "Decrypt & Deliver",
            title: "Receiver HISP Validates, Decrypts & Hands Off to Edge",
            protocol: "S/MIME Decrypt -> Edge Delivery",
            description:
              "The Receiver HISP verifies the Sender's digital signature against the DirectTrust ATAB, unwraps and decrypts the S/MIME envelope, and delivers the clinical document into the Receiver's EHR intake queue or secure portal—where local patient matching and clinical reconciliation still happen.",
            facts: [
              { label: "Verification", value: "Signature + ATAB Anchor + Revocation" },
              { label: "Receiver Edge", value: "{{receiver.edgeSystem}}" },
              { label: "Delivery Mode", value: "EHR Intake Queue or Secure Webmail" },
              { label: "Workflow Step", value: "Local patient match, dedupe & clinician review" }
            ],
            activeNodes: ["receiver_hisp", "receiver_org", "dt_ca"],
            activeEdges: [
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Anchor Check", packetType: "cert" },
              { from: "receiver_hisp", to: "receiver_org", flowType: "data", label: "Decrypted C-CDA", packetType: "envelope" }
            ],
            wire: {
              label: "Illustrative Inbound EHR Delivery",
              format: "Edge XDR / IMAP / EHR Inbox",
              code: `// Illustrative inbound delivery trace\nStatus: S/MIME Signature VALID (DirectTrust ATAB)\nDecrypted Payload: ClinicalSummary_CCDA_R21.xml\nDestination: {{receiver.label}} ({{receiver.edgeSystem}})\nNext Step: Patient matching & clinician reconciliation (not auto-write-back)`,
              caption: "Transporting a document is only step one—receiving teams still match the patient, reconcile duplicates, and review items before filing into the chart."
            }
          },
          {
            shortLabel: "MDN Notices",
            title: "Two-Stage Transport MDNs: `processed` vs. `dispatched`",
            protocol: "RFC 3798 Signed MDN",
            description:
              "Under *Delivery Notification in Direct v1.0* (`§170.315(h)(2)`), the Receiver HISP emits a **`processed` MDN** upon accepting custody—and, where supported and requested inside `Disposition-Notification-Options`, emits a **`dispatched` MDN** upon delivery to the downstream EHR or mailbox. MDNs are technical disposition evidence, not proof a clinician read or acted on the message.",
            facts: [
              { label: "Processed MDN", value: "Custody accepted by Receiver HISP/STA" },
              { label: "Dispatched MDN", value: "Delivered to downstream EHR/mailbox" },
              { label: "Header Option", value: "Disposition-Notification-Options parameter" },
              { label: "Important Limit", value: "Transport evidence—not proof of clinical review" }
            ],
            activeNodes: ["receiver_hisp", "sender_hisp", "sender_org"],
            activeEdges: [
              { from: "receiver_hisp", to: "sender_hisp", flowType: "ack", label: "MDN Processed / Dispatched", packetType: "check" },
              { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Disposition Notice", packetType: "check" }
            ],
            wire: {
              label: "Illustrative Two-Stage MDN Trail",
              format: "multipart/report; report-type=disposition-notification",
              code: `// Stage 1 — Custodianship at Receiver HISP:\nDisposition: automatic-action/MDN-sent-automatically; processed\n\n// Stage 2 — Downstream Dispatch (when requested via Disposition-Notification-Options):\nOriginal-Recipient: rfc822;{{receiver.directAddress}}\nDisposition: automatic-action/MDN-sent-automatically; dispatched`,
              caption: "If a requested `dispatched` MDN is not received within the timeout window, the Sender HISP alerts the sender that edge delivery failed."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Accreditation",
            title: "DirectTrust Accreditation & X.509 Certificate Profiles",
            protocol: "DirectTrust Accreditation + X.509",
            description:
              "Before joining the DirectTrust production trust community, a HISP or Certificate Authority completes third-party accreditation (security, identity proofing, and key-management controls). Organizational (domain-bound) certificates bind a domain via `dNSName`, whereas address-bound certificates bind an individual inbox via `rfc822Name`.",
            facts: [
              { label: "Governance", value: "DirectTrust (ANSI Standards Org)" },
              { label: "Vetting", value: "Independent accreditation + identity proofing" },
              { label: "Org Cert SAN", value: "dNSName (domain-bound org cert)" },
              { label: "Addr Cert SAN", value: "rfc822Name (address-bound user cert)" }
            ],
            activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
            activeEdges: [
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Issue X.509 Cert", packetType: "cert" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Issue X.509 Cert", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative Domain-Bound Org X.509 Certificate Profile",
              format: "X.509 v3 Direct Certificate (Illustrative)",
              code: `// Domain-bound organizational cert (uses dNSName; address-bound certs use rfc822Name):\nSubject: O={{sender.label}}, CN=metrohealth.direct.org\nIssuer:  CN=DirectTrust Accredited Root CA\nKey Usage: Digital Signature, Key Encipherment\nSubjectAltName: dNSName=metrohealth.direct.org\nAIA / OCSP: http://ocsp.accredited-ca.example`,
              caption: "Private keys are managed inside the HISP's Security/Trust Agent (STA)—individual clinicians do not handle raw certificate files."
            }
          },
          {
            shortLabel: "Trust Bundles",
            title: "Production ATAB Trust Bundle Distribution",
            protocol: "Signed PKCS#7 ATAB",
            description:
              "DirectTrust distributes the signed **Accredited Trust Anchor Bundle (ATAB)** containing trust anchors for accredited CAs and HISPs (alongside an Interoperability Testing bundle). Accredited HISPs refresh the ATAB regularly to enforce community membership.",
            facts: [
              { label: "Production Artifact", value: "Accredited Trust Anchor Bundle (ATAB)" },
              { label: "Refresh", value: "Automated periodic bundle polling" },
              { label: "Policy Effect", value: "Shared trust across ATAB-accredited peers" },
              { label: "Revocation", value: "Removed anchor loses community trust" }
            ],
            activeNodes: ["dt_ca", "sender_hisp", "receiver_hisp"],
            activeEdges: [
              { from: "dt_ca", to: "sender_hisp", flowType: "trust", label: "Sync ATAB Bundle", packetType: "cert" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Sync ATAB Bundle", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative ATAB Synchronization",
              format: "HTTPS Signed PKCS#7 (.p7b)",
              code: `// Illustrative trust bundle sync\nGET https://bundles.directtrust.org/bundles/accredited.p7b\nSignature-Verified: DirectTrust Bundle Signing Cert (VALID)\n\nPolicy: Reject outbound/inbound certs that do not chain to a trusted anchor.`,
              caption: "The ATAB turns decentralized SMTP into a controlled healthcare trust community without one-off bilateral key exchanges."
            }
          },
          {
            shortLabel: "Sign & Bind",
            title: "Sender HISP Signs & Wraps the Message",
            protocol: "RFC 5751 Wrap + S/MIME Signature",
            description:
              "Once the Sender Edge hands off the message, the Sender HISP wraps the inner `message/rfc822` payload and generates a cryptographic S/MIME signature using an approved algorithm under the Direct security profile.",
            facts: [
              { label: "Assurance", value: "Sender authenticity & message integrity" },
              { label: "Tamper Check", value: "Altered bytes fail signature verification" },
              { label: "Cert Scope", value: "Domain-bound (dNSName) or Address-bound" },
              { label: "Edge Auth", value: "Local EHR-to-HISP trust boundary" }
            ],
            activeNodes: ["sender_org", "sender_hisp"],
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Authenticated Edge", packetType: "envelope" }
            ],
            wire: {
              label: "Illustrative S/MIME Signature Metadata",
              format: "CMS SignedData (RFC 5652)",
              code: `// Illustrative CMS SignedData block\nSignerInfo:\n  Signer: {{sender.directAddress}}\n  DigestAlgorithm: SHA-256 (per Direct security profile)\n  CertChain: [Leaf -> Intermediate CA -> DirectTrust ATAB Anchor]`,
              caption: "Sign-then-Encrypt lets the receiving STA verify sender identity and payload integrity after decrypting the outer envelope."
            }
          },
          {
            shortLabel: "Chain & OCSP",
            title: "Certificate Chain Validation, Revocation & Encryption",
            protocol: "PKIX Validation + OCSP / CRL",
            description:
              "The Sender HISP retrieves the Receiver's public certificate (via DNS CERT or LDAP) and checks validity dates, chain to the DirectTrust ATAB, domain/address binding, and revocation status via OCSP or CRL before encrypting.",
            facts: [
              { label: "Check 1", value: "Chains to DirectTrust ATAB anchor" },
              { label: "Check 2", value: "Valid dates & X.509 KeyUsage" },
              { label: "Check 3", value: "Not revoked (OCSP / CRL check)" },
              { label: "Fail-Closed", value: "Blocks delivery if cert is untrusted" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Public Cert", packetType: "cert" },
              { from: "sender_hisp", to: "dt_ca", flowType: "trust", label: "OCSP / CRL Check", packetType: "lock" }
            ],
            wire: {
              label: "Illustrative STA Trust Policy Decision",
              format: "PKIX Validation Log",
              code: `// Illustrative STA validation log\nTarget: {{receiver.directAddress}}\n[PASS] Certificate obtained via DNS CERT / LDAP\n[PASS] SubjectAltName matches domain/address\n[PASS] Chain verified against DirectTrust ATAB\n[PASS] Revocation Status: GOOD -> Encrypt S/MIME & Relay`,
              caption: "Direct STAs fail closed: if the recipient lacks a valid trusted certificate, PHI is not transmitted."
            }
          },
          {
            shortLabel: "Verify & Audit",
            title: "Receiver HISP Validates Sender & Logs Disposition",
            protocol: "Inbound Trust Check + Signed MDN",
            description:
              "On receipt, the Receiver HISP repeats PKIX validation on the Sender's certificate before decrypting and handing off PHI to the edge system, then returns signed transport-level MDNs and writes audit records.",
            facts: [
              { label: "Trust Boundary", value: "Controlled ATAB community (not open email)" },
              { label: "Decryption", value: "Receiver STA private key only" },
              { label: "Evidence", value: "Sender auth, integrity & MDN disposition" },
              { label: "Audit Records", value: "Supports monitoring & accountability" }
            ],
            activeNodes: ["sender_hisp", "receiver_hisp", "dt_ca", "receiver_org"],
            activeEdges: [
              { from: "sender_hisp", to: "receiver_hisp", flowType: "trust", label: "Encrypted + Signed", packetType: "lock" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Validate Sender CA", packetType: "cert" },
              { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Trusted Delivery", packetType: "check" }
            ],
            wire: {
              label: "Illustrative Receiver STA Audit Record",
              format: "Security Enforcement Log",
              code: `// Illustrative inbound audit log\nInbound Message ID: <20261127.8412@metrohealth.direct.org>\nDecryption: SUCCESS (Receiver STA Key)\nSender Signature: VALID (DirectTrust ATAB)\nHand-off: Delivered to {{receiver.label}} -> Signed MDN Queued`,
              caption: "Mutual verification against the shared ATAB creates a controlled clinical trust community separate from ordinary consumer email."
            }
          }
        ],
        directory: [
          {
            shortLabel: "Provision",
            title: "HISPs Provision Direct Addresses & Publish Certificates",
            protocol: "HISP Admin + DNS CERT / LDAP",
            description:
              "Each organization's HISP provisions its Direct addresses (individual clinician or departmental role addresses like `admissions@...`) and publishes the matching X.509 public certificate to DNS CERT (at the domain/address directly, with no `_cert.` prefix) and/or LDAP.",
            facts: [
              { label: "Provisioning", value: "HISP manages its Direct domain & inboxes" },
              { label: "Address Styles", value: "Role-based (admissions@) or NPI user" },
              { label: "LTPAC Practice", value: "Role inboxes survive staff turnover" },
              { label: "Cert Publish", value: "DNS CERT (RFC 4398) and/or LDAP" }
            ],
            activeNodes: ["receiver_org", "receiver_hisp", "dns_cert"],
            activeEdges: [
              { from: "receiver_org", to: "receiver_hisp", flowType: "dir", label: "Provision Inbox", packetType: "search" },
              { from: "receiver_hisp", to: "dns_cert", flowType: "dir", label: "Publish X.509 Cert", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative HISP Provisioning Record",
              format: "HISP Directory Record",
              code: `// Illustrative provisioning record (RFC 4398 DNS CERT uses domain directly — no _cert. prefix)\nOrganization: {{receiver.label}} (NPI: 1234567890)\nDirect Address: {{receiver.directAddress}}\nAddress Type: Organizational / Departmental Inbox\nDNS CERT Host: meadowbrooksnf.direct.care (domain-bound) or admissions.meadowbrooksnf.direct.care\nStatus: ACTIVE (Contributed to DirectTrust Aggregated Directory)`,
              caption: "Departmental addresses (such as admissions@ or referrals@) reduce workflow breaks when individual staff change roles."
            }
          },
          {
            shortLabel: "Aggregate",
            title: "Accredited HISPs Contribute to DirectTrust Aggregated Directory",
            protocol: "DirectTrust Aggregated Directory",
            description:
              "Under DirectTrust's data-sharing policy, accredited HISPs contribute permitted Direct-address entries (refreshed periodically—identified by DirectTrust as every 72 hours) into the **DirectTrust Aggregated Directory**, providing a national aggregated source for published addresses alongside CMS NPPES.",
            facts: [
              { label: "Aggregator", value: "DirectTrust Aggregated Directory" },
              { label: "Refresh Policy", value: "Periodic refresh (e.g., 72-hr policy)" },
              { label: "Authority Split", value: "HISPs provision; DirectTrust aggregates" },
              { label: "Key Challenge", value: "Pruning stale addresses on staff turnover" }
            ],
            activeNodes: ["receiver_hisp", "sender_hisp", "dt_dir"],
            activeEdges: [
              { from: "receiver_hisp", to: "dt_dir", flowType: "dir", label: "Contribute Entries", packetType: "search" },
              { from: "sender_hisp", to: "dt_dir", flowType: "dir", label: "Access Aggregated Dir", packetType: "search" }
            ],
            wire: {
              label: "Illustrative Aggregated Directory Entry",
              format: "Directory Record (Illustrative)",
              code: `// Illustrative DirectTrust Aggregated Directory entry\n{\n  "directAddress": "{{receiver.directAddress}}",\n  "organization": "{{receiver.label}}",\n  "npi": "1982736451",\n  "specialty": "Skilled Nursing / Post-Acute Care",\n  "trustCommunity": "DirectTrust Accredited Production (ATAB)"\n}`,
              caption: "Accredited HISPs contribute permitted directory entries and receive access to the aggregated directory for cross-HISP lookup."
            }
          },
          {
            shortLabel: "Discover Addr",
            title: "Layer 1 — Address Discovery: Which Direct Inbox?",
            protocol: "EHR Search / Directory API",
            description:
              "Direct messaging separates three discovery layers: (1) **Address discovery** (which Direct address?), (2) **Certificate discovery** (which trusted X.509 cert?), and (3) **Transport routing** (which SMTP MX server?). Here, the sender searches synced directory entries by org, practitioner, location, or workflow address.",
            facts: [
              { label: "Layer 1", value: "Address Discovery (org/practitioner/role)" },
              { label: "Search Keys", value: "NPI, Org Name, Location, Workflow" },
              { label: "Result", value: "{{receiver.directAddress}}" },
              { label: "Visibility", value: "Subject to HISP directory sharing policy" }
            ],
            activeNodes: ["sender_org", "dt_dir"],
            activeEdges: [
              { from: "sender_org", to: "dt_dir", flowType: "dir", label: "Search NPI / Org", packetType: "search" }
            ],
            wire: {
              label: "Illustrative EHR Directory Lookup",
              format: "Directory Search API",
              code: `// Layer 1: Address Discovery\nGET /directory/search?org={{receiver.shortLabel}}&capability=direct\n\n200 OK:\n  Name:    {{receiver.label}}\n  Address: {{receiver.directAddress}}\n  Source:  DirectTrust Aggregated Directory`,
              caption: "Address discovery identifies the target Direct address—certificate discovery and mail routing happen separately at the HISP."
            }
          },
          {
            shortLabel: "Resolve Cert",
            title: "Layer 2 — Certificate Discovery via DNS CERT or LDAP",
            protocol: "RFC 4398 DNS CERT / LDAPv3",
            description:
              "At send time, the Sender HISP resolves the trusted X.509 public certificate using DNS CERT (Type 37) and/or LDAP depending on the Direct implementation profile—checking an address-bound record (`local.domain`) first and falling back to a domain-bound org cert (`domain`).",
            facts: [
              { label: "Layer 2", value: "Certificate Discovery (X.509 public key)" },
              { label: "Lookup Order", value: "Address-bound -> Domain-bound fallback" },
              { label: "Mechanisms", value: "DNS CERT (Type 37) and/or LDAP" },
              { label: "Authoritative For", value: "Receiver HISP's encryption certificate" }
            ],
            activeNodes: ["sender_hisp", "dns_cert"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "DNS CERT / LDAP", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative DNS CERT Resolution (RFC 4398)",
              format: "DNS RFC 4398 Query",
              code: `;; Layer 2: Certificate Discovery (no _cert. prefix)\n;; QUESTION SECTION:\nmeadowbrooksnf.direct.care.   IN  CERT\n\n;; ANSWER SECTION:\nmeadowbrooksnf.direct.care. 3600 IN CERT PKIX 0 5 (\n  MIIG2DCCBcCgAwIBAgIQD9f2... [Base64 X.509 Public Cert]\n)`,
              caption: "Exact certificate-discovery mechanisms (DNS CERT vs. LDAP) depend on the Direct implementation and applicable profile."
            }
          },
          {
            shortLabel: "MX Routing",
            title: "Layer 3 — Transport Routing via DNS MX",
            protocol: "DNS MX -> SMTP Port 25",
            description:
              "Finally, standard DNS MX records identify the Receiver HISP's SMTP mail exchanger so the encrypted message routes peer-to-peer over Port 25 + STARTTLS. Direct discovers organization/inbox endpoints—not where a patient's unknown records live.",
            facts: [
              { label: "Layer 3", value: "Transport Routing (DNS MX -> Port 25)" },
              { label: "Destination", value: "Receiver HISP SMTP Gateway" },
              { label: "No Patient Index", value: "Routes to an inbox, not a national MPI" },
              { label: "Patient Match", value: "Handled locally by Receiver EHR/staff" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "receiver_hisp"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "DNS MX Lookup", packetType: "search" },
              { from: "sender_hisp", to: "receiver_hisp", flowType: "data", label: "Route to HISP MX", packetType: "envelope" }
            ],
            wire: {
              label: "Illustrative DNS MX Resolution",
              format: "DNS MX Record",
              code: `;; Layer 3: Transport Routing\n;; QUESTION SECTION:\nmeadowbrooksnf.direct.care.   IN  MX\n\n;; ANSWER SECTION:\nmeadowbrooksnf.direct.care. 300 IN MX 10 mx1.receiver-hisp.example.`,
              caption: "Direct messaging excels when you know the destination organization; TEFCA exists to discover where unknown prior records live."
            }
          }
        ]
      }
    },

    tefca: {
      id: "tefca",
      name: "TEFCA / QHIN",
      chip: "TEFCA / QHIN • Common Agreement v2.1",
      headline: "National Network-of-Networks via Designated QHINs (QTF v2.1)",
      ecosystemCallout: {
        title: "How Does TEFCA Relate to Carequality & CommonWell?",
        text: "TEFCA builds on the same IHE XCPD/XCA query foundations pioneered by Carequality and CommonWell—adding a voluntary national governance floor (ASTP/ONC + Sequoia RCE), contractual response duties for participating entities (T-TRTMNT & T-IAS), and QTF v2.1 Facilitated FHIR. Notably, Carequality itself is not a QHIN and still carries a large share of live nationwide query traffic during TEFCA's ramp-up, while CommonWell and several major Carequality implementers operate as Designated QHINs."
      },
      summaries: {
        data: "QTF v2.1 defines QHIN Query (IHE XCPD/XCA), Facilitated FHIR, and optional QHIN Message Delivery (XDR push, rarely used in production compared to Query). Helps participating orgs locate and retrieve records without knowing prior care sites.",
        trust: "Voluntary national governance overseen by ASTP/ONC & the RCE (The Sequoia Project) under Common Agreement v2.1. Enforces TEFCA PKI mTLS, SAML 2.0 assertions, and contractual response obligations for qualifying T-TRTMNT and T-IAS requests.",
        directory: "The RCE Directory Service holds required organizational and technical entries for TEFCA Nodes (including endpoints), distributed to QHINs per RCE requirements and paired with local QHIN/participant routing and MPI engines.",
        patient: "Contractually required (fee-free) for TEFCA-participating orgs answering qualifying T-IAS requests, subject to legal exceptions. IAS Providers verify individual identity under the TEFCA IAS SOP (NIST SP 800-63-3 IAL2 + AAL2 via CSPAO-accredited CSPs)."
      },
      patientAccess: {
        supported: true,
        shortBadge: "Patient Access: T-IAS (IAL2)",
        badge: "Patient Access: Contractual T-IAS (NIST IAL2 / IAS SOP)",
        model: "Individual Access Services (T-IAS) — Fee-Free for Qualifying Requests",
        identity: "NIST SP 800-63-3 IAL2 + AAL2 (per TEFCA IAS SOP)",
        credential: "CSPAO-Accredited CSP Proofing (Illustrative OIDC/JWKS Flow)",
        mandate: "Contractually required for TEFCA participants under Common Agreement v2.1 & IAS SOP",
        nodeOverrides: {
          sender_org: {
            icon: "person",
            pill: "Patient • IAS App",
            title: "Patient (IAS App)",
            subtitle: "Consumer Health App / IAS Provider",
            desc: "Patient using a TEFCA-connected Individual Access Services (IAS) Provider app to pull records from participating organizations without separate portal logins at each facility.",
            meta: {
              "Illustrative Examples": "Consumer IAS apps & health wallets (participation varies by product and time)",
              "TEFCA Role": "IAS Provider (Participant or Subparticipant bound by TEFCA IAS SOP)",
              "Privacy Rule": "IAS SOP contractually requires plain-language privacy notices, consent, and deletion rights even for non-HIPAA apps"
            }
          },
          rce_gov: {
            pill: "CSP • NIST IAL2 / IAS",
            title: "CSP & RCE IAS Policy",
            subtitle: "CSPAO-Accredited IAL2 Proofing",
            desc: "Credential Service Provider (CSP) accredited through an RCE-designated CSP Approval Organization (CSPAO, e.g., Kantara or DirectTrust) to verify identity at NIST SP 800-63-3 IAL2 + AAL2 under the TEFCA IAS SOP. Exact token and verification mechanics vary by implementation.",
            meta: {
              "Identity Assurance": "NIST SP 800-63-3 IAL2 (accredited via RCE-designated CSPAOs)",
              "Auth Assurance": "NIST SP 800-63-3 AAL2 (MFA / Passkey)",
              "Illustrative CSPs": "Commercial CSPAO-accredited CSPs (e.g., CLEAR, ID.me — subject to current accreditation)",
              "Implementation Note": "OIDC IAL2 Claims Token + JWKS verification is shown as an illustrative implementation."
            }
          },
          init_qhin: {
            pill: "IAS Initiating QHIN",
            title: "Initiating QHIN (IAS)",
            subtitle: "Asserts T-IAS + Proofing Evidence",
            desc: "Designated QHIN connecting the patient's IAS Provider app to the TEFCA network. Attaches T-IAS (OID 2.16.840.1.113883.3.7204.1.5.2.1) alongside verified IAS identity evidence.",
            meta: {
              "Exchange Purpose": "T-IAS (Individual Access Services — Fee-Free for Qualifying Requests)",
              "Validation": "Confirms IAS Provider is listed in RCE Directory & meets IAS SOP checks",
              "Protocols": "TEFCA mTLS + SAML 2.0 + IAS identity proof + XCPD/XCA or Facilitated FHIR"
            }
          }
        }
      },
      lanes: [
        { y: 14, h: 138, label: "RCE Governance, Directory Service & Patient Discovery Plane" },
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
          subtitle: "Common Agreement v2.1 & CA",
          desc: "The Recognized Coordinating Entity (The Sequoia Project), designated by ASTP/ONC, governs Common Agreement v2.1, the QHIN Technical Framework (QTF v2.1), Standard Operating Procedures (SOPs), and the TEFCA PKI.",
          meta: {
            "Operated By": "The Sequoia Project (ASTP/ONC-designated RCE)",
            "Authoritative For": "QHIN designation, Common Agreement v2.1 terms, QTF v2.1, SOPs, and TEFCA PKI",
            "Protocols": "X.509 PKI (mTLS), QTF v2.1, Exchange Purpose SOPs (T-TRTMNT, T-IAS, etc.)",
            "Why It Matters": "One voluntary contractual governance floor reduces bilateral HIE contract friction."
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
          pill: "Node Directory",
          title: "RCE Directory",
          subtitle: "TEFCA Nodes & Endpoints",
          desc: "The RCE Directory Service holds required organizational and technical entries for TEFCA Nodes (QHINs, Participants, Subparticipants, endpoints, and authorized exchange purposes), distributed to QHINs per RCE requirements and complemented by local routing and MPI data.",
          meta: {
            "Operated By": "The Sequoia Project (RCE)",
            "Authoritative For": "Required TEFCA Node entries, endpoints, and authorized exchange purposes",
            "Protocols": "FHIR-based RCE Directory Service distributed to QHINs per RCE requirements",
            "Scope Note": "Not a complete public registry of every clinician, care location, or local routing rule."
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
          desc: "Master Patient Index (MPI) and Record Locator Service operated at the Responding QHIN or Responding Organization level. Matches incoming demographics (name, DOB, administrative sex, address, etc.) against local patient records.",
          meta: {
            "Operated By": "Responding QHIN, regional HIE, or Participating Organization MPI",
            "Authoritative For": "Patient identity matching within its local domain",
            "Protocols": "IHE XCPD (HL7 v3 PRPA_IN201305UV02) or FHIR $match",
            "Matching Reality": "No central patient DB; false positives, false negatives & demographic drift remain challenges."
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
          subtitle: "Designated QHIN Gateway",
          desc: "Designated national broker node connecting the Initiating Participant or Subparticipant to the TEFCA network. Validates local credentials, enforces SAML 2.0 Exchange Purpose assertions, and routes queries to appropriate peer QHINs.",
          meta: {
            "Designated QHINs (as of 2026)": "11 Designated QHINs (illustrative examples: CommonWell, eClinicalWorks, eHealth Exchange, Epic Nexus, Health Gorilla, Kno2, KONZA, MedAllies, Netsmart, Oracle Health Info Network, Surescripts — list evolves)",
            "QTF v2.1 Modalities": "QHIN Query (XCPD/XCA), Facilitated FHIR, and optional QHIN Message Delivery (rarely used in production)",
            "Security Requirement": "HITRUST CSF r2 certification required under TEFCA Security SOP",
            "Contractual Duty": "Signed Common Agreement v2.1; flows down Terms of Participation"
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
          subtitle: "Peer Designated QHIN",
          desc: "Peer Designated QHIN that verifies mTLS and SAML Exchange Purpose assertions from the Initiating QHIN, queries its connected Participants/Subparticipants (or local RLS), and returns permitted clinical records.",
          meta: {
            "Illustrative Care-Setting Reach": "Multiple QHINs serve Acute, Ambulatory, and LTPAC organizations (membership varies by customer)",
            "Protocols": "Mutual TLS (TEFCA PKI), SAML 2.0 + XCPD/XCA / Facilitated FHIR R4",
            "Policy Role": "Checks Exchange Purpose authorization (T-TRTMNT, T-IAS, Payment, Operations, Public Health)",
            "Response Duty": "Contractually required to respond to qualifying T-TRTMNT & T-IAS requests, subject to exceptions."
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
          desc: "TEFCA-connected organization initiating a query (or responding in reverse). Large health systems often connect as Participants; ambulatory clinics and LTPAC facilities frequently connect as Subparticipants via an EHR vendor or HIE.",
          meta: {
            "Role": "TEFCA Participant or Subparticipant",
            "Edge Interface": "EHR Gateway -> QHIN API / XCA / Facilitated FHIR",
            "Supported Payloads": "C-CDA R2.1 Document Sets, PDFs, FHIR R4 Clinical Bundles"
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
          desc: "TEFCA-connected organization holding prior encounters, discharge summaries, labs, or medication records. Responds through its QHIN gateway for qualifying queries, subject to applicable federal/state privacy exceptions.",
          meta: {
            "Role": "TEFCA Participant or Subparticipant",
            "Edge Interface": "Local EHR Repository / HIE Edge Gateway -> Responding QHIN",
            "Contractual Duty": "Required to respond to qualifying T-TRTMNT & T-IAS requests under Common Agreement v2.1, subject to legal exceptions."
          }
        }
      ],
      edges: [
        { id: "e_sorg_iqhin", from: "sender_org", to: "init_qhin", curve: -22 },
        { id: "e_iqhin_rqhin", from: "init_qhin", to: "resp_qhin", curve: 0, baseLabel: "Multi-QHIN mTLS Mesh" },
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
            title: "Point-of-Care Event Initiates Longitudinal Query",
            protocol: "ADT Check-In / Chart Open",
            description:
              "When a patient arrives or is admitted, a TEFCA-connected Initiating Organization's EHR triggers a query using patient demographics—helping locate prior records even when the care team does not know every facility the patient visited.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Exchange Pattern", value: "Federated Pull (Query / Response)" },
              { label: "Initiator Role", value: "{{sender.tefcaRole}}" },
              { label: "Payloads", value: "{{scenario.payloads}}" }
            ],
            activeNodes: ["sender_org"],
            activeEdges: [],
            wire: {
              label: "Illustrative EHR Query Trigger Context",
              format: "TEFCA Exchange Request",
              code: `// Illustrative TEFCA query context\nInitiating Org:   {{sender.label}} (Community ID: {{sender.oid}})\nTEFCA Tier:       {{sender.tefcaRole}}\nExchange Purpose: T-TRTMNT (TEFCA Required Treatment)\nXP Code System:   2.16.840.1.113883.3.7204.1.5.2.1\nDemographics:     Doe, Eleanor | DOB: 1948-06-14 | Zip: 44106`,
              caption: "TEFCA excels when prior care sites are unknown—such as ED arrivals, hospital admissions, or SNF intakes."
            }
          },
          {
            shortLabel: "Edge -> QHIN",
            title: "Initiating Org Submits Query to Its QHIN",
            protocol: "XCPD/XCA or QHIN API",
            description:
              "The Initiating Edge Gateway sends the authenticated query to its contracted Initiating QHIN, which uses RCE Directory Service and local routing information to route the request to one or more appropriate responding QHINs or Nodes.",
            facts: [
              { label: "Hop", value: "Edge Gateway -> Initiating QHIN" },
              { label: "Routing Source", value: "RCE Directory + local QHIN routing" },
              { label: "Security Token", value: "SAML 2.0 Assertion Attached" },
              { label: "Routing Scope", value: "Targeted or multi-QHIN (not always global)" }
            ],
            activeNodes: ["sender_org", "init_qhin", "rce_dir"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "data", label: "Query + SAML", packetType: "bundle" },
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Target QHINs", packetType: "search" }
            ],
            wire: {
              label: "Illustrative QHIN Routing Plan",
              format: "RCE Directory Routing Lookup",
              code: `// Illustrative routing examples (participation varies by organization)\nInitiating QHIN: Participating Designated QHIN\nTarget Peer QHINs Resolved via RCE Directory & Local Routing:\n  -> Peer QHIN A (Community ID: 2.16.840.1.113883.3.4200)\n  -> Peer QHIN B (Community ID: {{receiver.oid}})`,
              caption: "Connecting through one Designated QHIN lets participating organizations reach peer QHINs across TEFCA without bilateral contracts."
            }
          },
          {
            shortLabel: "Patient Disc.",
            title: "QHIN-to-QHIN Patient Discovery (XCPD)",
            protocol: "IHE XCPD over mTLS",
            description:
              "The Initiating QHIN sends a Cross-Community Patient Discovery (XCPD) request over mutual TLS to target Responding QHINs, asking whether connected organizations hold records matching the patient's demographics.",
            facts: [
              { label: "Hop", value: "Initiating QHIN -> Responding QHIN" },
              { label: "Standard", value: "IHE XCPD (or FHIR $match)" },
              { label: "Transport", value: "SOAP / HTTPS over TEFCA mTLS" },
              { label: "Payload", value: "Demographics + SAML XP=T-TRTMNT" }
            ],
            activeNodes: ["init_qhin", "resp_qhin"],
            radarNodes: ["resp_qhin"],
            nodeStamps: { init_qhin: "XCPD QUERY", resp_qhin: "mTLS OK" },
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCPD Patient Discovery", packetType: "search" }
            ],
            wire: {
              label: "Illustrative Simplified IHE XCPD + SAML Snippet",
              format: "Simplified PRPA_IN201305UV02 (Illustrative)",
              code: `<!-- Simplified / illustrative SOAP + SAML snippet -->\n<saml:Attribute Name="urn:oasis:names:tc:xspa:1.0:subject:purposeofuse">\n  <saml:AttributeValue>\n    <PurposeOfUse code="T-TRTMNT"\n      codeSystem="2.16.840.1.113883.3.7204.1.5.2.1"/>\n  </saml:AttributeValue>\n</saml:Attribute>\n<PRPA_IN201305UV02 xmlns="urn:hl7-org:v3">\n  <parameterList>\n    <livingSubjectName><given>Eleanor</given><family>Doe</family></livingSubjectName>\n    <livingSubjectBirthTime value="19480614"/>\n    <livingSubjectAdministrativeGender code="F"/>\n  </parameterList>\n</PRPA_IN201305UV02>`,
              caption: "Classic XCPD/XCA exchange runs in 3 stages: (1) Patient Discovery -> (2) Document Query -> (3) Document Retrieve."
            }
          },
          {
            shortLabel: "MPI Match",
            title: "Responding MPI / RLS Matches Local Patient ID",
            protocol: "Local MPI Match -> Local MRN",
            description:
              "The Responding QHIN or participating organization queries its Record Locator Service (RLS) or Master Patient Index (MPI) using demographic attributes (name, DOB, administrative sex, address). If match confidence meets local policy, it returns the correlated local Patient ID and Community ID.",
            facts: [
              { label: "Actor", value: "Responding MPI / RLS" },
              { label: "Match Rule", value: "Local patient-matching policy & thresholds" },
              { label: "Returned Key", value: "HomeCommunityID + Local Patient ID" },
              { label: "Unmatched", value: "Response limited per matching rules" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            radarNodes: ["mpi_rls"],
            nodeStamps: { mpi_rls: "MRN MATCH" },
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Demographic Match", packetType: "search" },
              { from: "mpi_rls", to: "resp_qhin", flowType: "ack", label: "MRN + HCID Found", packetType: "check" }
            ],
            wire: {
              label: "Illustrative XCPD Correlation Response",
              format: "PRPA_IN201306UV02 (Illustrative)",
              code: `// Illustrative MPI correlation result\nMatch Result: Sufficient confidence under responding entity's patient-matching policy\nCorrelated Patient ID: MRN-8841209\nHomeCommunityID:       {{receiver.oid}}\nSource Organization:   {{receiver.label}}`,
              caption: "Patient matching remains an active real-world challenge—false positives, false negatives, incomplete attributes, and name/address changes all affect recall."
            }
          },
          {
            shortLabel: "Doc Query",
            title: "Cross-Community Document Query & Retrieve (XCA)",
            protocol: "IHE XCA / Facilitated FHIR (QTF v2.1)",
            description:
              "Using the correlated Patient ID, the Initiating QHIN issues an XCA Document Query & Retrieve (or Facilitated FHIR GET under **QTF v2.1**) to fetch permitted C-CDA Discharge Summaries, Encounter Notes, or FHIR Resources from the participating Responding Org.",
            facts: [
              { label: "Standards", value: "IHE XCA (Query+Retrieve) / Facilitated FHIR" },
              { label: "Payloads", value: "C-CDA R2.1, PDFs, FHIR R4 Resources" },
              { label: "Brokered vs Direct", value: "XCA via QHINs; Facilitated FHIR can go direct" },
              { label: "Response Duty", value: "Contractual for qualifying T-TRTMNT & T-IAS" }
            ],
            activeNodes: ["init_qhin", "resp_qhin", "receiver_org"],
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCA Retrieve Request", packetType: "bundle" },
              { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Fetch Clinical Docs", packetType: "bundle" }
            ],
            wire: {
              label: "Illustrative XCA Retrieve / Facilitated FHIR (QTF v2.1)",
              format: "IHE ITI-39 / FHIR R4 (Illustrative)",
              code: `// Classic QHIN-Brokered XCA:\nRetrieveDocumentSetRequest:\n  HomeCommunityId: {{receiver.oid}}\n  RepositoryUniqueId: 2.16.840.1.113883.3.3088.1\n  DocumentUniqueId: 1.2.840.114350.1.13.5519\n\n// Or Facilitated FHIR (TEFCA QTF v2.1):\nGET {{receiver.fhirEndpoint}}/DocumentReference?patient=MRN-8841209`,
              caption: "QTF v2.1 bridges widespread IHE XCA document exchange today with emerging Facilitated FHIR APIs (note: optional QHIN Message Delivery push is rarely used in production)."
            }
          },
          {
            shortLabel: "Deliver Chart",
            title: "Clinical Records Returned & Reconciled in Workflow",
            protocol: "C-CDA / FHIR Bundle Return",
            description:
              "The Responding Organization returns permitted clinical payloads through the QHIN chain to the Initiating EHR, where the receiving system still parses, deduplicates, and presents items for clinician reconciliation into the chart.",
            facts: [
              { label: "Return Path", value: "Responding Org -> QHINs -> Initiator" },
              { label: "Clinical UX", value: "External Records view + reconciliation" },
              { label: "Audit Trail", value: "ATNA / AuditEvent records maintained" },
              { label: "Typical Response Time", value: "Interactive (varies by QHINs & payload)" }
            ],
            activeNodes: ["receiver_org", "resp_qhin", "init_qhin", "sender_org"],
            activeEdges: [
              { from: "receiver_org", to: "resp_qhin", flowType: "ack", label: "C-CDA / FHIR Docs", packetType: "envelope" },
              { from: "resp_qhin", to: "init_qhin", flowType: "ack", label: "Return Clinical Bundle", packetType: "bundle" },
              { from: "init_qhin", to: "sender_org", flowType: "ack", label: "Display in EHR", packetType: "check" }
            ],
            wire: {
              label: "Illustrative Returned Clinical Bundle",
              format: "MTOM XCA Response / FHIR Bundle",
              code: `// Illustrative response summary\nStatus: urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Success\nDocuments Returned: 3\n  [1] Discharge Summary (C-CDA R2.1) — {{receiver.label}}\n  [2] Medication & Allergy Summary\n  [3] Diagnostic / Lab Results Panel\nEHR Step: Parse, deduplicate & surface for clinician reconciliation`,
              caption: "Retrieving documents is distinct from semantic interoperability—safe integration into a clinical record requires parsing, deduplication, and clinician review."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Common Agmt",
            title: "Contractual Trust: Common Agreement v2.1 & Flow-Down Terms",
            protocol: "TEFCA Common Agreement v2.1",
            description:
              "TEFCA participation is voluntary, not a statutory mandate. Each Designated QHIN signs **Common Agreement v2.1** with the RCE (The Sequoia Project) and holds **HITRUST CSF r2** certification; mandatory Terms of Participation flow down contractually to Participants and Subparticipants. Separately, federal **Information Blocking (45 CFR Part 171)** is an independent rule (with HTI-1 adding the TEFCA Manner Exception).",
            facts: [
              { label: "Contractual Spine", value: "Common Agreement v2.1 + SOPs (voluntary)" },
              { label: "QHIN Security", value: "HITRUST CSF r2 required (Security SOP)" },
              { label: "Flow-Down", value: "QHIN -> Participant -> Subparticipant" },
              { label: "Info Blocking Note", value: "45 CFR Part 171 is separate; HTI-1 TEFCA Exception" }
            ],
            activeNodes: ["rce_gov", "init_qhin", "resp_qhin", "sender_org", "receiver_org"],
            activeEdges: [
              { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "Common Agreement v2.1", packetType: "cert" },
              { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "Common Agreement v2.1", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative TEFCA Contractual Trust Hierarchy",
              format: "Governance & Flow-Down",
              code: `ASTP / ONC (Federal Oversight — distinct from 45 CFR Part 171 Info Blocking)\n  └─ RCE (The Sequoia Project) — Common Agreement v2.1 (Voluntary Framework)\n       ├─ Designated QHINs (HITRUST CSF r2 + QTF v2.1 Compliance)\n       │    └─ Participants ({{sender.label}})\n       │         └─ Subparticipants (e.g., Ambulatory / LTPAC Sites)`,
              caption: "Participants and Subparticipants sign flow-down Terms of Participation with their QHIN rather than negotiating bilateral contracts with every network."
            }
          },
          {
            shortLabel: "mTLS PKI",
            title: "RCE PKI & Mutual TLS (mTLS) Between QHINs",
            protocol: "TEFCA PKI + Modern mTLS",
            description:
              "At the transport layer, QHINs authenticate each other over HTTPS using a modern TLS configuration with **Mutual TLS (mTLS)** and X.509 certificates anchored in the TEFCA PKI—proving both client and server identity before clinical queries flow.",
            facts: [
              { label: "Root Authority", value: "TEFCA PKI (RCE governed)" },
              { label: "Handshake", value: "Mutual TLS (Client + Server X.509)" },
              { label: "Revocation", value: "CRL / OCSP certificate status checks" },
              { label: "Scope", value: "Secures QHIN-to-QHIN transport hops" }
            ],
            activeNodes: ["rce_gov", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "TEFCA X.509 Cert", packetType: "cert" },
              { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "Mutual TLS Handshake", packetType: "lock" }
            ],
            wire: {
              label: "Illustrative QHIN-to-QHIN mTLS Handshake",
              format: "Mutual TLS (Illustrative Trace)",
              code: `// Illustrative mTLS trace (approved cipher per current QTF security profile)\nPeer Client Cert: CN=qhin-gateway.initiating-qhin.example\nIssuer:           CN=TEFCA RCE Production CA\nPeer Server Cert: CN=qhin-gateway.responding-qhin.example\nResult:           MUTUAL IDENTITY VERIFIED`,
              caption: "Unlike typical server-only web HTTPS, mutual TLS authenticates both peer QHIN gateways on every connection."
            }
          },
          {
            shortLabel: "SAML & XP",
            title: "SAML 2.0 Assertion & Exchange Purpose (`T-TRTMNT` vs. `T-TREAT`)",
            protocol: "SAML 2.0 + TEFCA XP OID",
            description:
              "Every TEFCA query carries a signed SAML 2.0 assertion declaring the initiating organization's Community ID and Exchange Purpose under OID `2.16.840.1.113883.3.7204.1.5.2.1`. Level 2 **`T-TRTMNT`** (TEFCA Required Treatment) contractually requires participating entities to respond to qualifying requests (subject to exceptions), whereas Level 1 `T-TREAT` is optional.",
            facts: [
              { label: "Required XPs", value: "T-TRTMNT & T-IAS (qualifying requests)" },
              { label: "Optional XPs", value: "T-TREAT, Payment, Operations, Public Health" },
              { label: "XP Code OID", value: "2.16.840.1.113883.3.7204.1.5.2.1" },
              { label: "Enforcement", value: "Helps prevent unauthorized secondary queries" }
            ],
            activeNodes: ["sender_org", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "trust", label: "Org Identity + T-TRTMNT", packetType: "token" },
              { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "Signed SAML Assertion", packetType: "token" }
            ],
            wire: {
              label: "Illustrative Simplified SAML 2.0 XP Assertion",
              format: "Simplified SAML 2.0 (Common Agreement v2.1)",
              code: `<!-- Illustrative simplified SAML Attributes -->\n<saml:Attribute Name="urn:oasis:names:tc:xspa:1.0:subject:purposeofuse">\n  <saml:AttributeValue>\n    <PurposeOfUse code="T-TRTMNT"\n      codeSystem="2.16.840.1.113883.3.7204.1.5.2.1"\n      displayName="TEFCA Required Treatment"/>\n  </saml:AttributeValue>\n</saml:Attribute>\n<saml:Attribute Name="urn:ihe:iti:xca:2010:homeCommunityId">\n  <saml:AttributeValue>urn:oid:{{sender.oid}}</saml:AttributeValue>\n</saml:Attribute>`,
              caption: "Participating entities must respond to qualifying Level 2 T-TRTMNT requests, subject to applicable TEFCA requirements, permissions, and legal exceptions."
            }
          },
          {
            shortLabel: "Policy Check",
            title: "Responding Node Validates Eligibility, Consent & Exceptions",
            protocol: "RCE Directory + Local Policy Gate",
            description:
              "The Responding QHIN/Node verifies the initiating organization's RCE Directory entry for the claimed Exchange Purpose and applies applicable federal and state privacy laws. Consent, segmentation, redisclosure, and sensitive-data handling (e.g., 42 CFR Part 2, state laws, psychotherapy notes) vary by jurisdiction, data type, and technical capability.",
            facts: [
              { label: "Directory Gate", value: "Confirms node is authorized for this XP" },
              { label: "Legal Exceptions", value: "42 CFR Part 2, state laws, psychotherapy notes" },
              { label: "Consent Nuance", value: "Varies by law, policy & technical capability" },
              { label: "Fail-Closed", value: "Unauthorized XP returns error response" }
            ],
            activeNodes: ["resp_qhin", "rce_dir", "receiver_org"],
            activeEdges: [
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify Org XP Auth", packetType: "search" },
              { from: "resp_qhin", to: "receiver_org", flowType: "trust", label: "Consent & Exception Gate", packetType: "lock" }
            ],
            wire: {
              label: "Illustrative Responding Policy Evaluation",
              format: "QHIN / Node Policy Decision",
              code: `// Illustrative policy evaluation\nInitiator ID: {{sender.oid}} ({{sender.label}})\nRCE Directory Status: ACTIVE Participant / Subparticipant\nAuthorized for T-TRTMNT: YES\nLegal / Consent Screen: Apply federal, state & sensitive-data rules\nDecision: Release permitted clinical records`,
              caption: "TEFCA participation does not override federal or state privacy laws—consent and sensitive-data segmentation remain complex operational requirements."
            }
          },
          {
            shortLabel: "Audit Trail",
            title: "Audit Records & RCE Compliance Oversight",
            protocol: "IHE ATNA / FHIR AuditEvent",
            description:
              "Participating QHINs and organizations maintain audit records capturing who queried which patient, under what Exchange Purpose, and what was returned—supporting security monitoring, investigation, and RCE compliance oversight.",
            facts: [
              { label: "Audit Standard", value: "IHE ATNA / FHIR AuditEvent" },
              { label: "Captured Fields", value: "Initiator ID, User, XP, Patient, Outcome" },
              { label: "Oversight", value: "RCE monitoring & dispute resolution" },
              { label: "Accountability", value: "Policy violations risk suspension" }
            ],
            activeNodes: ["init_qhin", "resp_qhin", "rce_gov"],
            activeEdges: [
              { from: "init_qhin", to: "rce_gov", flowType: "ack", label: "Compliance Telemetry", packetType: "check" },
              { from: "resp_qhin", to: "rce_gov", flowType: "ack", label: "Audit & Oversight", packetType: "check" }
            ],
            wire: {
              label: "Illustrative Exchange Audit Record",
              format: "FHIR AuditEvent / ATNA",
              code: `// Illustrative audit record\nEvent: TEFCA-XCA-Retrieve\nTimestamp: 2026-11-27T22:48:14Z\nSourceOrg: {{sender.label}} ({{sender.oid}})\nTargetOrg: {{receiver.label}} ({{receiver.oid}})\nPurposeOfUse: T-TRTMNT | Outcome: SUCCESS`,
              caption: "Consistent audit records support ongoing monitoring, investigation, and accountability across TEFCA."
            }
          }
        ],
        directory: [
          {
            shortLabel: "QHIN Reg.",
            title: "RCE Directory Service Lists Designated QHIN Nodes",
            protocol: "RCE Directory Service",
            description:
              "The RCE Directory Service contains required organizational and technical entries for TEFCA Nodes—including Designated QHIN gateway endpoints, identifiers, and supported profiles (XCPD/XCA and Facilitated FHIR)—to support TEFCA exchange.",
            facts: [
              { label: "Operated By", value: "The Sequoia Project (RCE)" },
              { label: "Core Entries", value: "Required TEFCA Node & endpoint metadata" },
              { label: "Tech Metadata", value: "SOAP/FHIR endpoints, identifiers & XP flags" },
              { label: "Scope Note", value: "Not a complete registry of every clinician/site" }
            ],
            activeNodes: ["rce_gov", "rce_dir"],
            activeEdges: [
              { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Register QHIN Nodes", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative RCE Directory QHIN Entry",
              format: "FHIR Organization + Endpoint",
              code: `// Illustrative RCE Directory entry\n{\n  "resourceType": "Organization",\n  "name": "Example Designated QHIN",\n  "identifier": [{"system": "urn:ietf:rfc:3986", "value": "urn:oid:2.16.840.1.113883.3.9900"}],\n  "endpoint": ["https://qhin-gw.example.org/xcpd", "https://qhin-gw.example.org/xca"]\n}`,
              caption: "The RCE Directory Service uses FHIR-based models to represent TEFCA Node entries and routing endpoints."
            }
          },
          {
            shortLabel: "Hierarchy",
            title: "QHINs Maintain Participant & Subparticipant Node Entries",
            protocol: "QHIN -> RCE Directory Updates",
            description:
              "Each QHIN onboards and maintains required directory entries for its connected Participants and Subparticipants (including participating ambulatory and LTPAC nodes), alongside local routing and operational data maintained inside each QHIN.",
            facts: [
              { label: "QHIN Duty", value: "Maintain Participant/Subparticipant entries" },
              { label: "LTPAC / Amb.", value: "Often listed as Subparticipants via EHR/HIE" },
              { label: "Identifiers", value: "Organization/Community ID + NPI" },
              { label: "XP Flags", value: "Declares authorized Exchange Purposes" }
            ],
            activeNodes: ["sender_org", "init_qhin", "receiver_org", "resp_qhin", "rce_dir"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "dir", label: "Register Node", packetType: "search" },
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Publish Entries", packetType: "bundle" },
              { from: "receiver_org", to: "resp_qhin", flowType: "dir", label: "Register Node", packetType: "search" },
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Publish Entries", packetType: "bundle" }
            ],
            wire: {
              label: "Illustrative Participant / Subparticipant Entry",
              format: "RCE Directory Hierarchy",
              code: `// Illustrative hierarchy\nQHIN: Participating Post-Acute / Regional QHIN\n └─ Participant: Regional HIE / EHR Network\n      └─ Subparticipant: {{receiver.label}}\n           Community ID: {{receiver.oid}}\n           Authorized XPs: [T-TRTMNT, T-IAS]`,
              caption: "Smaller ambulatory and LTPAC organizations typically onboard through a Participant or QHIN rather than integrating with the RCE directly."
            }
          },
          {
            shortLabel: "Distribution",
            title: "Directory Entries Distributed to QHINs for Local Routing",
            protocol: "RCE Directory Distribution",
            description:
              "RCE Directory Service entries are distributed or made available to Designated QHINs in accordance with current RCE Directory Service requirements, allowing QHINs to combine shared directory data with local routing tables without relying on a live RCE call during every clinical query.",
            facts: [
              { label: "Architecture", value: "Shared RCE directory + local QHIN routing" },
              { label: "Resilience", value: "No live RCE bottleneck per clinical query" },
              { label: "Distribution", value: "Per current RCE Directory Service SOP" },
              { label: "Usage", value: "Peer routing + XP authorization checks" }
            ],
            activeNodes: ["rce_dir", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "Distribute Entries", packetType: "bundle" },
              { from: "rce_dir", to: "resp_qhin", flowType: "dir", label: "Distribute Entries", packetType: "bundle" }
            ],
            wire: {
              label: "Illustrative QHIN Directory Update",
              format: "RCE Directory Sync (Illustrative)",
              code: `// Illustrative directory sync\nGET /rce-directory/Bundle?_lastUpdated=gt2026-11-27T21:00:00Z\nStatus: 200 OK (mTLS Verified)\nResult: Updated Node entries applied to local QHIN routing cache`,
              caption: "Local caching keeps clinical queries resilient while propagating updated Node entries per RCE Directory Service requirements."
            }
          },
          {
            shortLabel: "Endpoint Map",
            title: "Resolving Node Identifiers to Technical Endpoints",
            protocol: "Community ID -> Gateway / FHIR URL",
            description:
              "For XCPD/XCA exchange, the Initiating QHIN routes to target peer QHIN endpoints; for QTF v2.1 Facilitated FHIR, directory entries can also resolve participating FHIR R4 service base URLs.",
            facts: [
              { label: "XCA Routing", value: "Routes to target Peer QHIN Gateway" },
              { label: "Facilitated FHIR", value: "Resolves participating FHIR Base URL" },
              { label: "Key Identifier", value: "HomeCommunityID (OID)" },
              { label: "Benefit", value: "Reduces manual endpoint configuration" }
            ],
            activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
            activeEdges: [
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Lookup Node / URL", packetType: "search" },
              { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Resolved Gateway", packetType: "bundle" }
            ],
            wire: {
              label: "Illustrative Resolved Technical Endpoints",
              format: "RCE Endpoint Resolution",
              code: `// Illustrative endpoint resolution\nTarget Node: {{receiver.label}}\nHomeCommunityID: {{receiver.oid}}\n  -> XCPD Endpoint: https://qhin-b.tefca.example/iti55\n  -> XCA Endpoint:  https://qhin-b.tefca.example/iti38\n  -> FHIR R4 Base:  {{receiver.fhirEndpoint}} (where Facilitated FHIR enabled)`,
              caption: "One shared Node directory supports both established XCPD/XCA gateways and emerging Facilitated FHIR endpoints."
            }
          },
          {
            shortLabel: "Record Locate",
            title: "Distributed Record Location via Local MPI / RLS",
            protocol: "Federated Patient Index",
            description:
              "The RCE Directory stores *Node* entries, not *patient* records. Discovering which participating organizations hold records for a specific patient happens dynamically via local MPI / Record Locator Services inside responding networks.",
            facts: [
              { label: "Node Directory", value: "RCE Directory Service (Shared)" },
              { label: "Patient Index", value: "Local MPI / RLS (Decentralized)" },
              { label: "Privacy Model", value: "No central federal patient database" },
              { label: "Tradeoff", value: "Subject to demographic matching limits" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Locate Patient Records", packetType: "search" },
              { from: "mpi_rls", to: "receiver_org", flowType: "dir", label: "Map to Local MRN", packetType: "search" }
            ],
            wire: {
              label: "Two-Layer Discovery Split",
              format: "Architecture Separation",
              code: `Layer 1 (Node Discovery) -> RCE Directory Service\n  "Which TEFCA Nodes exist, what are their endpoints, and which XPs are authorized?"\n\nLayer 2 (Patient Record Discovery) -> Distributed Local MPI / RLS\n  "Which local patient records at {{receiver.label}} match Eleanor Doe?"`,
              caption: "Separating Node discovery from local patient matching avoids a centralized national PHI database while introducing demographic matching trade-offs."
            }
          }
        ]
      }
    },

    fhir: {
      id: "fhir",
      name: "FHIR APIs",
      chip: "HL7 FHIR R4 • RESTful APIs",
      headline: "Discrete Resource Exchange via FHIR R4, US Core, SMART & UDAP",
      summaries: {
        data: "RESTful JSON API framework (HL7 FHIR R4 base standard, profiled by US Core for USCDI data classes, plus Bulk FHIR $export and Subscriptions). Operates independently or within governed networks like TEFCA Facilitated FHIR.",
        trust: "HTTPS (modern TLS) with OAuth 2.0 / SMART App Launch v2 and SMART Backend Services (note: ONC §170.315(g)(10) certifies Backend Services for Bulk FHIR $export; cross-org single-patient queries require bilateral registration or a UDAP trust network).",
        directory: "Developers of §170.315(g)(10) certified APIs publish service base URLs (surfaced via CHPL and monitored by ONC Lantern), alongside CMS NPPES, emerging HL7 FAST NDH, and live server self-discovery at /.well-known and /metadata.",
        patient: "Supported under ONC §170.315(g)(10) for certified acute/ambulatory EHRs (and separately for payers under CMS rules). Patients authorize consumer apps via the provider's portal login (OAuth 2.0 + PKCE) or emerging UDAP Tiered OAuth."
      },
      patientAccess: {
        supported: true,
        shortBadge: "Patient Access: Portal OAuth g(10)",
        badge: "Patient Access: ONC g(10) (Portal OAuth 2.0 + PKCE)",
        lensSub: "SMART OAuth + Portal Login",
        senderLabel: "Patient via Consumer FHIR App",
        miniChip: "Portal OAuth + PKCE",
        model: "SMART on FHIR Standalone Patient Launch",
        identity: "Provider Portal Auth or Emerging UDAP Tiered OAuth",
        credential: "Provider Patient-Facing Login + OAuth Authorization",
        mandate: "ONC §170.315(g)(10) (certified EHRs; excludes LTPAC)",
        nodeOverrides: {
          sender_org: {
            icon: "person",
            pill: "Patient • Consumer App",
            title: "Patient (Consumer App)",
            subtitle: "SMART Standalone Health App",
            desc: "Patient choosing a care organization inside a consumer health app (illustrative examples: Apple Health Records, CommonHealth, b.well, MyLinks) and authorizing FHIR R4 API access through the provider's patient-facing login.",
            meta: {
              "Illustrative Examples": "Apple Health Records, CommonHealth (Android), b.well, MyLinks (illustrative)",
              "User Credential": "Provider's patient-facing authentication experience (portal login + MFA where enabled)",
              "Matching Advantage": "Portal login links directly to the local record—no cross-org MPI matching required"
            }
          },
          fhir_client: {
            pill: "SMART Patient App",
            title: "Patient FHIR App Client",
            subtitle: "OAuth 2.0 PKCE Client",
            desc: "Consumer application acting as a SMART App Launch v2 standalone client. Uses OAuth 2.0 Authorization Code flow with PKCE (S256); the app does not receive the user's password during a standard redirect flow.",
            meta: {
              "Auth Flow": "SMART App Launch v2 (OAuth 2.0 Authorization Code + PKCE RFC 7636)",
              "Requested Scopes": "launch/patient openid fhirUser offline_access patient/*.rs (subject to server policy)",
              "Redirect Auth": "Authentication occurs on the provider's hosted authorization page"
            }
          },
          auth_server: {
            pill: "Patient Portal IdP",
            title: "Patient Portal OAuth IdP",
            subtitle: "Portal Auth & Scope Consent",
            desc: "The Source Organization's authorization server. Authenticates the patient (or authorized proxy), presents an authorization experience, and issues a patient-scoped Bearer token (with >=3-month refresh token for confidential and capable native apps under ONC g(10)).",
            meta: {
              "Operated By": "Source Organization or its Certified API Developer",
              "Credential Used": "Provider's patient-facing portal login (or emerging UDAP Tiered OAuth external IdP)",
              "Scope Enforcement": "Restricts API access to the authorized single-patient compartment"
            }
          }
        }
      },
      lanes: [
        { y: 14, h: 138, label: "Trust (PKI / UDAP), Endpoint Discovery & OAuth 2.0 Authorization Plane" },
        { y: 168, h: 152, label: "RESTful HTTPS / Modern TLS Plane (No HISP-Style Mail Relay)" },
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
          desc: "Provides TLS server certificates and—in scaled trust networks such as HL7 FAST UDAP or TEFCA Facilitated FHIR—asymmetric X.509 certificates enabling UDAP Dynamic Client Registration without manual per-EHR portal registration.",
          meta: {
            "Operated By": "Public Web CAs (TLS) + UDAP Trust Communities (e.g., TEFCA / FAST)",
            "Authoritative For": "Cryptographic identity of participating FHIR clients and servers",
            "Protocols": "X.509, HL7 FAST UDAP Dynamic Client Registration (signed software_statement JWT), JWKS",
            "Why It Matters": "Addresses the N x M bilateral app-registration bottleneck for cross-org FHIR."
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
          subtitle: "CHPL / Lantern / FAST NDH",
          desc: "Developers of §170.315(g)(10) certified API technology publish applicable FHIR service base URLs (surfaced via CHPL and monitored by ONC Lantern), alongside CMS NPPES and emerging HL7 FAST National Directory (NDH) services.",
          meta: {
            "Sources": "Certified API developers (via CHPL), ONC Lantern, CMS NPPES, emerging FAST NDH",
            "Authoritative For": "Published FHIR R4 service base URLs for certified API modules",
            "Protocols": "Service base URL lists, /.well-known/smart-configuration, /metadata",
            "Self-Describing": "Once a service base URL is known, the server advertises live auth URLs & capabilities."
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
          desc: "Authorization Server protecting the Source Organization's FHIR API. Validates signed client assertions (private_key_jwt) or user SMART launch flows and mints short-lived, least-privilege Bearer tokens.",
          meta: {
            "Operated By": "Source Organization or its EHR / API Developer",
            "Authoritative For": "Issuing OAuth 2.0 access tokens & enforcing SMART scopes",
            "Protocols": "OAuth 2.0 (RFC 6749), SMART App Launch v2, SMART Backend Services (RFC 7523)",
            "Important Scope Note": "ONC g(10) certifies Backend Services for Bulk FHIR ($export); cross-org single-patient API access requires bilateral registration or UDAP."
          }
        },
        {
          id: "fhir_client",
          x: 295,
          y: 256,
          w: 204,
          h: 78,
          layer: "RESTful API Plane",
          icon: "code",
          pill: "FHIR Client App",
          title: "FHIR Client / Engine",
          subtitle: "SMART App or Backend Service",
          desc: "Initiating software client (embedded SMART app, care-coordination tool, or backend integration service) that handles OAuth 2.0 authentication, patient matching, HTTPS REST calls, and discrete FHIR JSON parsing.",
          meta: {
            "Illustrative Examples": "SMART on FHIR Care Apps, EHR Interop Engines, Population Health Platforms, PACIO Apps",
            "Protocols": "HTTPS (modern TLS), RESTful FHIR R4 (GET/POST/PUT), Bulk FHIR ($export), Subscriptions",
            "Auth Method": "Asymmetric private_key_jwt (Backend) or OAuth PKCE (User-facing SMART)",
            "Read vs Write": "Production cross-org FHIR today is overwhelmingly read/pull; cross-org write-back is rare."
          }
        },
        {
          id: "fhir_server",
          x: 685,
          y: 256,
          w: 204,
          h: 78,
          layer: "RESTful API Plane",
          icon: "server",
          pill: "FHIR R4 Gateway",
          title: "FHIR R4 API Server",
          subtitle: "API Gateway & Resource Facade",
          desc: "Source Organization's FHIR R4 endpoint (which may sit behind cloud API gateways, proxies, or Facilitated FHIR infrastructure). Validates Bearer tokens and scopes on every request and serializes US Core / optional PACIO JSON responses.",
          meta: {
            "Illustrative Examples": "EHR-hosted FHIR R4 gateways (Epic, Oracle, athenahealth, select cloud LTPAC EHRs) & HAPI/cloud FHIR servers",
            "Standards Stack": "HL7 FHIR R4 (base), US Core (profiles for USCDI), SMART App Launch, Bulk Data IG, optional PACIO",
            "Security Duty": "Enforces token validity, rate limits, patient compartment & scope policies",
            "Transport Note": "Logically client-to-endpoint over HTTPS without requiring a HISP-style mail relay."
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
          desc: "Care organization initiating a FHIR API request—matching the patient on the target server and pulling discrete clinical resources (where bilateral registration or UDAP/Facilitated FHIR trust exists).",
          meta: {
            "Role": "FHIR API Consumer / Initiating Care Team",
            "Edge Interface": "Native EHR FHIR Client, SMART App Launch, or Integration Engine",
            "Value": "Retrieves discrete coded JSON fields (meds, labs, allergies) rather than monolithic documents."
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
          subtitle: "Clinical Data Store & US Core",
          desc: "Clinical organization exposing structured data through its EHR developer's FHIR R4 service base URL (US Core for USCDI data classes, plus emerging PACIO profiles in select LTPAC deployments).",
          meta: {
            "Role": "Source of Clinical FHIR Resources",
            "Edge Interface": "EHR Database -> FHIR Facade / Repository -> API Gateway",
            "US Core Resources": "Patient, Encounter, MedicationRequest, Condition, Observation, DocumentReference"
          }
        }
      ],
      edges: [
        { id: "e_sorg_fcli", from: "sender_org", to: "fhir_client", curve: -22 },
        { id: "e_fcli_fsrv", from: "fhir_client", to: "fhir_server", curve: 0, baseLabel: "RESTful HTTPS / Modern TLS" },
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
              "A clinical trigger (chart open, care transition, or FHIR Subscription notification) prompts the Consuming Organization's FHIR Client to pull targeted, discrete **FHIR R4** resources profiled by **US Core** (for **USCDI** data classes) rather than a monolithic document.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Exchange Pattern", value: "RESTful Pull / Bulk $export / Subscriptions" },
              { label: "Standards Stack", value: "FHIR R4 + US Core (USCDI) / opt. PACIO" },
              { label: "Payloads", value: "{{scenario.payloads}}" }
            ],
            activeNodes: ["sender_org", "fhir_client"],
            activeEdges: [
              { from: "sender_org", to: "fhir_client", flowType: "data", label: "Trigger API Workflow", packetType: "json" }
            ],
            wire: {
              label: "Illustrative Targeted Resource Plan",
              format: "FHIR R4 Resource Scope",
              code: `// Illustrative FHIR R4 clinical retrieval plan\nInitiator: {{sender.label}} ({{sender.edgeSystem}})\nTarget:    {{receiver.fhirEndpoint}}\nRequested US Core Resources:\n  - Patient (cross-org match / local ID resolution)\n  - MedicationRequest?status=active  (US Core R4 uses MedicationRequest)\n  - Condition & AllergyIntolerance\n  - DocumentReference (Discharge / Clinical Summaries)`,
              caption: "Note: US Core R4 uses MedicationRequest (not MedicationStatement) for active and historical medications."
            }
          },
          {
            shortLabel: "Discover URL",
            title: "Resolve Service Base URL & OAuth Discovery Metadata",
            protocol: "Service Base URL + .well-known",
            description:
              "The FHIR Client resolves the target organization's FHIR R4 service base URL from published endpoint lists or a directory, then calls `/.well-known/smart-configuration` (or `/.well-known/udap`) to discover live authorization and token URLs.",
            facts: [
              { label: "Service Base URL", value: "{{receiver.fhirEndpoint}}" },
              { label: "Discovery Call", value: "GET /.well-known/smart-configuration" },
              { label: "Capabilities", value: "GET /metadata (CapabilityStatement)" },
              { label: "Benefit", value: "Self-describing live OAuth metadata" }
            ],
            activeNodes: ["fhir_client", "fhir_dir", "fhir_server"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Resolve Base URL", packetType: "search" },
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: ".well-known/smart-config", packetType: "json" }
            ],
            wire: {
              label: "Illustrative SMART Configuration Discovery",
              format: "HTTP 200 application/json",
              code: `// Illustrative /.well-known/smart-configuration response\nGET {{receiver.fhirEndpoint}}/.well-known/smart-configuration\n\n{\n  "token_endpoint": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "grant_types_supported": ["client_credentials", "authorization_code"],\n  "token_endpoint_auth_methods_supported": ["private_key_jwt"],\n  "scopes_supported": ["system/Patient.rs", "system/MedicationRequest.rs"]\n}`,
              caption: "Self-describing endpoints let FHIR clients discover live OAuth endpoints across different API developers."
            }
          },
          {
            shortLabel: "OAuth Token",
            title: "Obtain Scoped Access Token (Bilateral or UDAP Trust Required)",
            protocol: "OAuth 2.0 + private_key_jwt",
            description:
              "For system-to-system exchange (SMART Backend Services), the client signs a short-lived JWT with its private key to obtain a Bearer token. **Key reality:** ONC `§170.315(g)(10)` certifies `client_credentials` for **Bulk FHIR (`$export`)**, not turnkey ad-hoc cross-org single-patient queries—outside bilateral EHR app registration or a UDAP trust network (like TEFCA Facilitated FHIR), two unaffiliated orgs cannot simply call each other's FHIR APIs.",
            facts: [
              { label: "Grant Type", value: "client_credentials (SMART Backend)" },
              { label: "g(10) Reality", value: "Certified for Bulk $export; B2B needs bilateral/UDAP" },
              { label: "Client Auth", value: "Asymmetric signed JWT (private_key_jwt)" },
              { label: "Least Privilege", value: "Scoped to permitted FHIR resources" }
            ],
            activeNodes: ["fhir_client", "auth_server"],
            nodeStamps: { auth_server: "TOKEN MINT", fhir_client: "JWT SIGNED" },
            activeEdges: [
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "POST /oauth2/token (JWT)", packetType: "token" },
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Bearer Access Token", packetType: "token" }
            ],
            wire: {
              label: "Illustrative SMART Backend Services Token Exchange",
              format: "RFC 7523 OAuth 2.0 (Illustrative)",
              code: `// Requires prior bilateral app registration OR UDAP dynamic trust:\nPOST /oauth2/token HTTP/1.1\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=client_credentials\n&scope=system/Patient.rs system/MedicationRequest.rs\n&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer\n&client_assertion=<short-lived asymmetric JWT signed by client private key>`,
              caption: "Because ONC g(10) only mandates Backend Services for Bulk FHIR ($export), scalable cross-org single-patient FHIR depends on UDAP or TEFCA Facilitated FHIR."
            }
          },
          {
            shortLabel: "Match & Query",
            title: "Cross-Org Patient Match (`$match`) Then RESTful Resource Query",
            protocol: "HTTPS (Modern TLS) + FHIR R4",
            description:
              "Before fetching clinical records, the initiating org must first discover the target server's **local `Patient.id`** via `GET /Patient?...` or `POST /Patient/$match`—a major operational gap in direct cross-org FHIR (and a core reason TEFCA XCPD / Facilitated FHIR exists). Once matched, the client calls the FHIR service base URL over HTTPS (unlike HISP relays, though API gateways or proxies may sit in front).",
            facts: [
              { label: "Step 1 (Match)", value: "GET /Patient or POST /Patient/$match" },
              { label: "Step 2 (Query)", value: "GET /MedicationRequest?patient=<localId>" },
              { label: "Transport", value: "RESTful HTTPS (modern TLS)" },
              { label: "Performance", value: "Interactive (varies by server & payload)" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server"],
            nodeStamps: { fhir_server: "MATCH + GET" },
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Patient/$match -> GET", packetType: "json" },
              { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Verify Token & Scopes", packetType: "lock" }
            ],
            wire: {
              label: "Illustrative Two-Step Cross-Org Match & Query",
              format: "HTTPS FHIR R4 (Illustrative)",
              code: `// Step 1 — Resolve target server's local Patient.id (cross-org identity gap):\nPOST {{receiver.fhirEndpoint}}/Patient/$match\nAuthorization: Bearer <access_token>\n// -> Returns local Patient.id = "pat-8841" (if match meets server policy)\n\n// Step 2 — Query discrete US Core clinical resources for that local ID:\nGET {{receiver.fhirEndpoint}}/MedicationRequest?patient=pat-8841&status=active\nAuthorization: Bearer <access_token>\nAccept: application/fhir+json; fhirVersion=4.0`,
              caption: "Without a shared national patient ID, cross-org FHIR requires demographic search or $match before querying clinical resources."
            }
          },
          {
            shortLabel: "EHR Map",
            title: "Source EHR Maps Clinical Data to US Core / FHIR R4",
            protocol: "EHR Facade -> US Core R4",
            description:
              "After verifying the Bearer token, scopes, and local privacy policies, the FHIR server queries the Source Organization's EHR and serializes internal tables into **FHIR R4** resources conforming to **US Core** (and emerging **PACIO** profiles where supported in LTPAC).",
            facts: [
              { label: "Data Source", value: "{{receiver.label}} ({{receiver.edgeSystem}})" },
              { label: "Profiles", value: "US Core (for USCDI) & optional PACIO" },
              { label: "Terminologies", value: "RxNorm, SNOMED CT, LOINC, ICD-10" },
              { label: "Policy Filter", value: "Enforces scopes & sensitive-data rules" }
            ],
            activeNodes: ["fhir_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Query EHR Store", packetType: "search" },
              { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "US Core JSON Resources", packetType: "json" }
            ],
            wire: {
              label: "Illustrative Standardized FHIR R4 Resource",
              format: "application/fhir+json",
              code: `// Illustrative US Core MedicationRequest\n{\n  "resourceType": "MedicationRequest",\n  "id": "medrx-5092",\n  "status": "active",\n  "medicationCodeableConcept": {\n    "coding": [{"system": "http://www.nlm.nih.gov/research/umls/rxnorm",\n                "code": "197361", "display": "Amlodipine 5 MG Oral Tablet"}]\n  },\n  "dosageInstruction": [{"text": "Take 1 tablet by mouth daily"}]\n}`,
              caption: "Coded terminologies (RxNorm, LOINC, SNOMED) enable structured display and reconciliation—though mapping local EHR data cleanly still requires care."
            }
          },
          {
            shortLabel: "Ingest JSON",
            title: "Discrete Bundle Returned for Clinical Review",
            protocol: "HTTP 200 FHIR Bundle",
            description:
              "The FHIR R4 server returns the structured JSON Bundle over HTTPS. The Consuming Organization displays it in a SMART app or reconciliation workflow—reducing manual PDF re-entry, though true cross-org structured write-back into another EHR remains rare in production.",
            facts: [
              { label: "Return Path", value: "FHIR Server -> Client -> Clinical UI" },
              { label: "Format", value: "FHIR Bundle (JSON) or NDJSON (Bulk)" },
              { label: "Clinical Value", value: "Can reduce manual PDF re-entry" },
              { label: "Write-Back Reality", value: "Cross-org write-back is rare; mostly read/pull" }
            ],
            activeNodes: ["fhir_server", "fhir_client", "sender_org"],
            activeEdges: [
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "200 OK FHIR Bundle", packetType: "json" },
              { from: "fhir_client", to: "sender_org", flowType: "ack", label: "Populate Clinical UI", packetType: "check" }
            ],
            wire: {
              label: "Illustrative FHIR Bundle Response",
              format: "HTTP 200 application/fhir+json",
              code: `// Illustrative searchset Bundle\nHTTP/1.1 200 OK\nContent-Type: application/fhir+json\n\n{\n  "resourceType": "Bundle",\n  "type": "searchset",\n  "total": 6,\n  "entry": [ /* 6 active RxNorm MedicationRequest resources */ ]\n}`,
              caption: "Structured FHIR APIs power modern care apps, med reconciliation, and Bulk FHIR analytics, while clinical safety still demands deduplication and review."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Registration",
            title: "App Trust: Bilateral Registration vs. HL7 FAST UDAP",
            protocol: "OAuth Reg / HL7 FAST UDAP",
            description:
              "Historically, cross-org FHIR required bilateral app registration on each EHR vendor's portal (O(N×M) friction). **HL7 FAST UDAP Dynamic Client Registration** uses an X.509 certificate from a shared Trust Community to sign a `software_statement` JWT (carrying `grant_types`, `scope`, and client metadata inside the JWT) for automated registration.",
            facts: [
              { label: "Bilateral Model", value: "Manual per-vendor portal registration" },
              { label: "Scaled Model", value: "UDAP Dynamic Client Registration" },
              { label: "Trust Anchor", value: "X.509 Trust Community (e.g., TEFCA)" },
              { label: "Signed Claims", value: "grant_types & scope live inside software_statement" }
            ],
            activeNodes: ["ca_udap", "fhir_client", "auth_server"],
            activeEdges: [
              { from: "ca_udap", to: "fhir_client", flowType: "trust", label: "Issue UDAP X.509 Cert", packetType: "cert" },
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "UDAP Dynamic Register", packetType: "token" }
            ],
            wire: {
              label: "Illustrative HL7 FAST UDAP Registration Request",
              format: "POST /oauth2/register (HL7 FAST UDAP)",
              code: `// Outer JSON body carries ONLY software_statement, udap, & optional certifications:\nPOST /oauth2/register\nContent-Type: application/json\n\n{\n  "software_statement": "<JWS signed with UDAP X.509 cert (x5c header)>",\n  "udap": "1",\n  "certifications": []\n}\n\n// Decoded claims INSIDE the signed software_statement JWT:\n// { "iss": "...", "sub": "...", "aud": ".../oauth2/register",\n//   "grant_types": ["client_credentials"],\n//   "scope": "system/Patient.rs system/DocumentReference.rs" }`,
              caption: "In HL7 FAST UDAP, registration metadata such as grant_types and scope must be signed inside the software_statement JWT—not left unsigned in the outer body."
            }
          },
          {
            shortLabel: "HTTPS / TLS",
            title: "HTTPS Encryption (Modern TLS) & Optional mTLS",
            protocol: "HTTPS (Modern TLS) / Optional mTLS",
            description:
              "Every FHIR API call runs over **HTTPS using a currently supported secure TLS configuration**, protecting PHI in transit and authenticating the server's X.509 certificate. Some high-assurance B2B profiles add mutual TLS (mTLS) to bind tokens to a client certificate.",
            facts: [
              { label: "Transport", value: "HTTPS (currently supported secure TLS)" },
              { label: "Server Proof", value: "Public CA or Trust Community X.509" },
              { label: "Token Binding", value: "Optional mTLS (RFC 8705)" },
              { label: "Plaintext Block", value: "Unencrypted HTTP rejected" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "ca_udap"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "trust", label: "HTTPS / TLS Handshake", packetType: "lock" },
              { from: "ca_udap", to: "auth_server", flowType: "trust", label: "Trust Anchor Chain", packetType: "cert" }
            ],
            wire: {
              label: "Illustrative Transport Layer Security Trace",
              format: "HTTPS / TLS (Illustrative)",
              code: `// Illustrative HTTPS connection (exact TLS version/cipher per security profile)\nEndpoint:    {{receiver.fhirEndpoint}}\nTransport:   HTTPS (e.g., TLS 1.3 with approved AEAD cipher)\nServer Cert: Verified against trusted CA\nHSTS:        Enabled`,
              caption: "HTTPS protects client-to-endpoint transport while OAuth 2.0 handles application authorization and resource scoping."
            }
          },
          {
            shortLabel: "Client Auth",
            title: "Asymmetric JWT Authentication (`private_key_jwt`)",
            protocol: "SMART Backend Services / JWKS",
            description:
              "Rather than sending reusable shared secrets, SMART Backend Services clients sign a short-lived JWT assertion with an asymmetric private key (using an approved algorithm under the applicable profile). The Auth Server verifies it against the client's JWKS URL or UDAP X.509 certificate.",
            facts: [
              { label: "Mechanism", value: "Asymmetric private_key_jwt (RFC 7523)" },
              { label: "Key Hosting", value: "Client JWKS URL or UDAP x5c cert" },
              { label: "Replay Defense", value: "Unique `jti` + short expiration `exp`" },
              { label: "User Mode", value: "SMART App Launch uses Auth Code + PKCE" }
            ],
            activeNodes: ["fhir_client", "auth_server"],
            activeEdges: [
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Signed JWT Assertion", packetType: "token" }
            ],
            wire: {
              label: "Illustrative Client Assertion JWT Claims",
              format: "JWT Payload (RFC 7523)",
              code: `// Illustrative client_assertion claims\n{\n  "iss": "client-id-{{sender.id}}-app",\n  "sub": "client-id-{{sender.id}}-app",\n  "aud": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "jti": "9c2f8a1e-4b33-4a92-901a",\n  "exp": 1795838000\n}`,
              caption: "Short lifetimes and unique `jti` identifiers help mitigate replay of stolen authentication assertions."
            }
          },
          {
            shortLabel: "Scoped Token",
            title: "Least-Privilege SMART v2 Scopes & B2B Context",
            protocol: "SMART v2 Granular Scopes",
            description:
              "The OAuth 2.0 Auth Server issues a short-lived Bearer token (which may be a JWT or an opaque token) scoped to permitted resources (e.g., `system/MedicationRequest.rs` — read & search) plus optional UDAP B2B Purpose of Use extensions.",
            facts: [
              { label: "Scope Syntax", value: "system/ or user/ or patient/<Res>.cruds" },
              { label: "Granularity", value: "Resource- & category-level, policy-gated" },
              { label: "B2B Context", value: "Optional UDAP B2B PurposeOfUse extension" },
              { label: "Token Format", value: "Short-lived opaque or JWT Bearer token" }
            ],
            activeNodes: ["auth_server", "fhir_client"],
            activeEdges: [
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Mint Scoped Token", packetType: "token" }
            ],
            wire: {
              label: "Illustrative OAuth 2.0 Access Token Response",
              format: "SMART v2 Token Response (Illustrative)",
              code: `// Illustrative token response (access_token format is server-defined)\n{\n  "access_token": "tok_example_backend_scoped...",\n  "token_type": "Bearer",\n  "expires_in": 300,\n  "scope": "system/Patient.rs system/MedicationRequest.rs system/Condition.rs"\n}`,
              caption: "Resource-scoped tokens limit what an application can query—subject to underlying server authorization and privacy policies."
            }
          },
          {
            shortLabel: "API Enforce",
            title: "API Gateway Enforces Scopes, Privacy Rules & Audit",
            protocol: "Policy Enforcement + AuditEvent",
            description:
              "On every request, the FHIR R4 server validates the Bearer token, enforces granted scopes and applicable consent or sensitive-data rules (e.g., 42 CFR Part 2, state laws), and logs an audit record.",
            facts: [
              { label: "Gatekeeper", value: "FHIR API Gateway" },
              { label: "Checks", value: "Token validity, Expiry, Scope, Context" },
              { label: "Privacy Rules", value: "Rate limits & sensitive-data segmentation" },
              { label: "Audit Records", value: "Supports monitoring & accountability" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + Request", packetType: "lock" },
              { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Validate Token", packetType: "cert" },
              { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Read", packetType: "check" }
            ],
            wire: {
              label: "Illustrative FHIR Gateway Enforcement Log",
              format: "Gateway Policy Decision",
              code: `// Illustrative API policy decision\nRequest: GET /MedicationRequest?patient=pat-8841\nToken Valid: YES | Scope 'system/MedicationRequest.rs': MATCH\nConsent / Segmentation Check: Applied per org policy & law\nAuditEvent: Recorded`,
              caption: "API-level authorization enforces least-privilege access on each resource query."
            }
          }
        ],
        directory: [
          {
            shortLabel: "g(10) Lists",
            title: "Certified API Developers Publish Service Base URLs",
            protocol: "ONC §170.315(g)(10) Maintenance",
            description:
              "Under ONC's API Maintenance of Certification requirements, developers of Health IT Modules certified to `§170.315(g)(10)` must publicly publish applicable FHIR R4 service base URLs (surfaced via **CHPL**). Note: LTPAC facilities were excluded from HITECH and have no federal `g(10)` mandate, so LTPAC FHIR endpoints remain emerging.",
            facts: [
              { label: "Published By", value: "Certified API developers (via CHPL)" },
              { label: "Regulatory Scope", value: "ONC §170.315(g)(10) certified modules" },
              { label: "LTPAC Caveat", value: "No federal g(10) mandate; early adoption" },
              { label: "Example URL", value: "{{receiver.fhirEndpoint}}" }
            ],
            activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
            activeEdges: [
              { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Host FHIR R4 Base", packetType: "server" },
              { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Service Base URL", packetType: "json" }
            ],
            wire: {
              label: "Illustrative Published Service Base URL Entry",
              format: "Illustrative FHIR Endpoint",
              code: `// Illustrative service base URL listing\n{\n  "resourceType": "Endpoint",\n  "status": "active",\n  "connectionType": {"code": "hl7-fhir-rest"},\n  "name": "{{receiver.label}} FHIR R4 Service Base URL",\n  "address": "{{receiver.fhirEndpoint}}"\n}`,
              caption: "Certified API developers publish service base URLs for their hosted modules; CHPL and ONC Lantern help surface and track availability."
            }
          },
          {
            shortLabel: "Aggregators",
            title: "Ecosystem Aggregation: CHPL, Lantern, NPPES & FAST NDH",
            protocol: "CHPL / Lantern / NPPES / FAST NDH",
            description:
              "Because FHIR service base URLs are published across many certified API developers, ecosystem tools aggregate them: **CHPL** and **ONC Lantern** monitor certified endpoints, CMS NPPES collects provider URLs, and **HL7 FAST NDH** plus the **TEFCA RCE Directory** aim to unify verified discovery.",
            facts: [
              { label: "Public Trackers", value: "CHPL & ONC Lantern" },
              { label: "Federal File", value: "CMS NPPES Endpoint File" },
              { label: "Emerging Standards", value: "HL7 FAST NDH & TEFCA RCE Directory" },
              { label: "Current Reality", value: "Still more fragmented than TEFCA's RCE Dir" }
            ],
            activeNodes: ["fhir_dir"],
            activeEdges: [],
            wire: {
              label: "FHIR Endpoint Discovery Landscape",
              format: "Ecosystem Overview",
              code: `1. Certified API Developers (via CHPL) -> Published service base URLs\n2. ONC Lantern                         -> Public monitoring & capability index\n3. CMS NPPES Endpoint File             -> Provider NPI <-> Endpoint listings\n4. HL7 FAST NDH / TEFCA RCE Directory  -> Emerging unified directory layer`,
              caption: "FHIR endpoint discovery is gradually converging around HL7 FAST NDH and TEFCA's RCE Directory for Facilitated FHIR."
            }
          },
          {
            shortLabel: "Find Base URL",
            title: "Client Resolves Target Organization's Service Base URL",
            protocol: "Directory Search by NPI / Name",
            description:
              "The Consuming Organization's FHIR Client looks up the target organization (by NPI, name, or tenant) to obtain its FHIR R4 service base URL.",
            facts: [
              { label: "Search Keys", value: "Organization NPI, Name, Location" },
              { label: "Output", value: "{{receiver.fhirEndpoint}}" },
              { label: "Multi-Tenant Note", value: "Cloud EHRs often use tenant-specific paths" },
              { label: "Next Step", value: "Query .well-known & /metadata directly" }
            ],
            activeNodes: ["fhir_client", "fhir_dir"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_dir", flowType: "dir", label: "Query Org NPI -> URL", packetType: "search" },
              { from: "fhir_dir", to: "fhir_client", flowType: "ack", label: "Return Service Base URL", packetType: "json" }
            ],
            wire: {
              label: "Illustrative Directory Resolution Result",
              format: "FAST NDH / Endpoint Lookup",
              code: `// Illustrative directory lookup\nGET /ndh/Organization?identifier=http://hl7.org/fhir/sid/us-npi|1982736451&_include=Organization:endpoint\n\nResolved Service Base URL: {{receiver.fhirEndpoint}}`,
              caption: "Multi-tenant cloud EHRs (common in ambulatory and LTPAC settings) often distinguish organizations via a tenant segment in the service base URL."
            }
          },
          {
            shortLabel: "Well-Known",
            title: "Self-Discovery via `.well-known` Metadata",
            protocol: "SMART & UDAP .well-known",
            description:
              "Once the client has the service base URL, it calls `/.well-known/smart-configuration` (and `/.well-known/udap` where supported) directly on the FHIR server to retrieve live OAuth, registration, and trust metadata.",
            facts: [
              { label: "SMART Metadata", value: "/.well-known/smart-configuration" },
              { label: "UDAP Metadata", value: "/.well-known/udap (where supported)" },
              { label: "Reveals", value: "Token, Auth, Registration & JWKS URLs" },
              { label: "Authoritative For", value: "Live runtime config of this FHIR server" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /.well-known/udap", packetType: "search" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "Auth & Reg Metadata", packetType: "json" }
            ],
            wire: {
              label: "Illustrative UDAP Well-Known Discovery",
              format: "GET /.well-known/udap",
              code: `// Illustrative /.well-known/udap response\n{\n  "udap_versions_supported": ["1"],\n  "registration_endpoint": "{{receiver.fhirEndpoint}}/oauth2/register",\n  "token_endpoint": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "signed_metadata": "<JWS proving server belongs to trust community>"\n}`,
              caption: "Signed `.well-known/udap` metadata lets clients verify the server's trust community membership before dynamically registering."
            }
          },
          {
            shortLabel: "Capabilities",
            title: "Inspect `/metadata` (`CapabilityStatement`) & Match Patient",
            protocol: "GET /metadata (FHIR R4)",
            description:
              "Finally, the FHIR Client inspects `/metadata` (`CapabilityStatement`) to check FHIR version (`4.0.1`), supported **US Core** or **PACIO** profiles, search parameters, and Bulk `$export` support—before matching a patient via `/Patient` search or `$match`.",
            facts: [
              { label: "Endpoint", value: "GET {{receiver.fhirEndpoint}}/metadata" },
              { label: "Resource", value: "FHIR CapabilityStatement" },
              { label: "Confirms", value: "Supported Resources, Profiles & $export" },
              { label: "Patient Lookup", value: "GET /Patient?... or POST /Patient/$match" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
            ],
            wire: {
              label: "Illustrative FHIR CapabilityStatement Excerpt",
              format: "application/fhir+json",
              code: `// Illustrative /metadata response\n{\n  "resourceType": "CapabilityStatement",\n  "fhirVersion": "4.0.1",\n  "instantiates": ["http://hl7.org/fhir/us/core/CapabilityStatement/us-core-server"],\n  "rest": [{\n    "resource": ["Patient", "MedicationRequest", "Condition", "Observation", "DocumentReference"]\n  }]\n}`,
              caption: "A server's CapabilityStatement advertises which FHIR R4 resources, US Core / PACIO profiles, and search parameters are live."
            }
          }
        ]
      }
    }
  };

  const COMPARISON = {
    rows: [
      {
        dimension: "Primary Exchange Pattern",
        direct: "<strong>Addressed Push (Store-and-Forward)</strong> — Sender pushes clinical documents (such as C-CDA or PDF) to a known recipient Direct address.",
        tefca: "<strong>Governed Network-to-Network (QTF v2.1)</strong> — Primarily QHIN Query (XCPD/XCA) and Facilitated FHIR; optional QHIN Message Delivery (XDR push) is rarely used in production.",
        fhir: "<strong>RESTful API &amp; Data Model</strong> — Synchronous JSON GET/search, Bulk Data (<code>$export</code>), and Subscriptions. Production cross-org use is mostly read/pull (write-back is rare)."
      },
      {
        dimension: "Topology & Hops",
        direct: "Edge EHR &rarr; Sender HISP (Port 587/XDR) &rarr; Receiver HISP (SMTP Port 25 MX) &rarr; Edge. Peer-to-peer; no central message hub.",
        tefca: "Org &rarr; Initiating QHIN &rarr; Responding QHIN &rarr; Org across <strong>Designated QHINs</strong> (11 as of 2026) — or direct client-to-endpoint for Facilitated FHIR.",
        fhir: "Client calls the FHIR R4 service base URL over HTTPS (modern TLS). Does not require a HISP-style mail relay, though API gateways/proxies or Facilitated FHIR may sit in front."
      },
      {
        dimension: "Typical Payloads",
        direct: "C-CDA R2.1 (CCD, Discharge, Referral), PDFs, XDM ZIPs inside RFC 5751 wrapped S/MIME. (C-CDA is a document format, not a network.)",
        tefca: "C-CDA R2.1 Document Sets &amp; PDFs (IHE XCA) plus discrete US Core FHIR R4 Resources (Facilitated FHIR). Document receipt still requires local parsing &amp; reconciliation.",
        fhir: "Discrete FHIR R4 JSON resources profiled by US Core (USCDI data classes), optional PACIO profiles for post-acute care, and payer-only CARIN Blue Button EOBs under CMS rules."
      },
      {
        dimension: "Trust & Governance",
        direct: "<strong>DirectTrust ATAB PKI</strong>: Accredited CAs/HISPs + X.509 certs (<code>dNSName</code> org / <code>rfc822Name</code> addr) + wrapped S/MIME + transport-level MDNs (<code>processed</code>/<code>dispatched</code>; not proof of clinician review).",
        tefca: "<strong>Voluntary Common Agreement v2.1 + TEFCA PKI</strong>: HITRUST CSF r2 QHINs + flow-down terms + mTLS + SAML XPs. Contractual duty for qualifying <code>T-TRTMNT</code> &amp; <code>T-IAS</code> (subject to legal exceptions). Separate from 45 CFR Part 171 Info Blocking.",
        fhir: "<strong>HTTPS (modern TLS) + OAuth 2.0 / SMART v2</strong>: PKCE (user/patient) or <code>private_key_jwt</code> (Backend Bulk <code>$export</code>). Cross-org single-patient APIs require bilateral registration or <strong>HL7 FAST UDAP</strong> trust."
      },
      {
        dimension: "Directory & Discovery",
        direct: "<strong>Three layers</strong>: (1) Address lookup via DirectTrust Aggregated Directory (accredited HISP contributions, refreshed periodically), (2) Cert lookup via DNS CERT (no <code>_cert.</code> prefix) or LDAP, (3) DNS MX routing.",
        tefca: "<strong>RCE Directory Service</strong> holds required TEFCA Node &amp; endpoint entries distributed to QHINs; local QHIN/org MPIs handle distributed patient matching (with real-world matching trade-offs).",
        fhir: "<strong>Certified API Lists &amp; Self-Discovery</strong>: ONC <code>§170.315(g)(10)</code> developers publish service base URLs (surfaced via CHPL &amp; Lantern), plus NPPES, emerging FAST NDH, and live <code>.well-known</code> &amp; <code>/metadata</code>."
      },
      {
        dimension: "Direct Patient Access & Identity",
        direct: "<strong>ONC VDT (Near-Zero Real-World Adoption)</strong>: Patient portal push to an accredited personal Direct inbox under ATAB (legacy NATE NBB4C retired).",
        tefca: "<strong>Contractual &amp; Fee-Free (T-IAS)</strong>: Patient-initiated pull via IAS Provider apps using CSPAO-accredited CSP proofing (NIST IAL2 + AAL2 per IAS SOP; exact token/JWKS flow varies by implementation).",
        fhir: "<strong>ONC §170.315(g)(10) Certified EHRs</strong>: Patient-initiated pull via provider portal OAuth 2.0 + PKCE (≥3-mo refresh token for confidential &amp; capable native apps, supported <code>patient/*.rs</code> scopes) or emerging UDAP Tiered OAuth."
      },
      {
        dimension: "Role in the Ecosystem",
        direct: "Targeted transitions, referrals, SNF admission packets, and replacing fax when the recipient organization is known.",
        tefca: "Voluntary national trust &amp; governance floor—locating prior records when care sites are unknown and scaling Facilitated FHIR (alongside Carequality's ongoing live volume).",
        fhir: "Discrete API and data-model layer for SMART clinical apps, med reconciliation, Bulk analytics, and consumer health apps (emerging in LTPAC)."
      }
    ],
    careSettings: [
      {
        title: "Health System (Acute / Hospital)",
        sub: "High IT maturity • Enterprise EHR & Interface Engine",
        bullets: [
          "<strong>TEFCA / QHIN:</strong> TEFCA-connected systems often join as direct Participants (illustrative: Epic Nexus, Oracle, eHealth Exchange), answering qualifying <code>T-TRTMNT</code> &amp; <code>T-IAS</code> queries.",
          "<strong>FHIR APIs:</strong> Typically runs ONC <code>§170.315(g)(10)</code> certified FHIR R4 gateways (US Core / USCDI), SMART apps, and Bulk FHIR (<code>$export</code>).",
          "<strong>Direct &amp; HL7 v2:</strong> High-volume Direct discharge pushes plus CMS-mandated HL7 v2 ADT event notifications (42 CFR §482.24(d))."
        ]
      },
      {
        title: "Ambulatory Clinic (Outpatient)",
        sub: "Cloud EHR-dependent • Lean local IT staff",
        bullets: [
          "<strong>TEFCA / QHIN:</strong> Participating clinics commonly onboard as <em>Subparticipants</em> via an EHR vendor QHIN or regional HIE.",
          "<strong>FHIR APIs:</strong> Relies on certified API developer-hosted FHIR service base URLs and embedded SMART apps.",
          "<strong>Direct Messaging:</strong> Everyday channel for specialist referrals, consult notes, and 7-day TCM discharge summaries."
        ]
      },
      {
        title: "LTPAC (SNF, Home Health & Post-Acute)",
        sub: "Excluded from HITECH • No federal g(10) FHIR mandate",
        bullets: [
          "<strong>Direct Messaging:</strong> Primary electronic bridge replacing fax for SNF admissions, orders, and care transitions.",
          "<strong>TEFCA / QHIN:</strong> Growing Subparticipant onboarding via post-acute Designated QHINs (illustrative: Kno2, Netsmart) or state HIEs.",
          "<strong>FHIR APIs (Emerging):</strong> Early-adoption HL7 PACIO profiles (Functional/Cognitive Status, Advance Directives) on select cloud LTPAC EHRs."
        ]
      },
      {
        title: "Patient / Consumer",
        sub: "TEFCA IAS Proofing vs. Provider Portal Auth (FHIR / Direct)",
        bullets: [
          "<strong>FHIR g(10) (Pull):</strong> Most widely used today for discrete clinical data from certified acute/ambulatory EHRs via provider portal OAuth 2.0 + PKCE (payer EOBs come separately from CMS payer APIs).",
          "<strong>TEFCA T-IAS (Pull):</strong> Patient-initiated pull across TEFCA-connected organizations using CSPAO-accredited NIST IAL2 proofing—reducing separate portal logins.",
          "<strong>Direct VDT (Push):</strong> Portal transmit to an accredited personal Direct inbox; supported for VDT but near-zero consumer adoption in practice."
        ]
      }
    ]
  };

  return {
    NETWORKS,
    COMPARISON
  };
})();
