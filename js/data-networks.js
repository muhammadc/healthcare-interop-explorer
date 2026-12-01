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
        data: "Asynchronous push transport built on SMTP + wrapped S/MIME. Moves clinical documents (C-CDA, PDF, XDM zips, eICR, lab payloads) point-to-point with two-stage transport MDN notices (processed & dispatched) and optional IHE 360X closed-loop referral accept/reject status updates.",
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
          desc: "DirectTrust's Aggregated Directory combines permitted Direct-address entries contributed through accredited HISPs (mandatory 72-hour refresh policy) into a FHIR-backed directory, paired with a public Aggregated Directory Search tool (NPI & geographic coverage lookup), CMS NPPES, and local HISP directories.",
          meta: {
            "Operated By": "DirectTrust (Aggregated Directory) + each HISP's local directory",
            "Scale (DirectTrust FY 2025)": "~1.2M published addresses (3.1M+ trusted network-wide), 196,517 orgs served, 1.89B+ msgs in 2025",
            "Protocols": "FHIR API model (Organization/Location/Practitioner/Endpoint), 72-hr HISP sync, public NPI search",
            "Operational Note": "Not all 3.1M+ trusted addresses are published, and a published address does not guarantee active human monitoring."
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
            protocol: "EHR Event -> C-CDA R2.1 / XDM",
            description:
              "A care transition event inside the Sender's Edge EHR triggers packaging of the patient's clinical summary (commonly a C-CDA R2.1 `ClinicalDocument` plus optional PDF/XDM attachments) addressed to the Receiver's Direct address.",
            facts: [
              { label: "Trigger", value: "{{scenario.trigger}}" },
              { label: "Payloads", value: "{{scenario.payloads}}" },
              { label: "Pattern", value: "Asynchronous Clinical Push" },
              { label: "Edge System", value: "{{sender.edgeSystem}}" }
            ],
            activeNodes: ["sender_org"],
            activeEdges: [],
            wire: {
              label: "C-CDA R2.1 ClinicalDocument Header (Redacted)",
              format: "HL7 CDA R2 XML (C-CDA R2.1)",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<ClinicalDocument xmlns="urn:hl7-org:v3" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\n  <realmCode code="US"/>\n  <typeId root="2.16.840.1.113883.1.3" extension="POCD_HD000040"/>\n  <templateId root="2.16.840.1.113883.10.20.22.1.1" extension="2015-08-01"/>\n  <templateId root="2.16.840.1.113883.10.20.22.1.2" extension="2015-08-01"/>\n  <id root="2.16.840.1.113883.3.1001.1" extension="ccd-20261127-8841"/>\n  <code code="34133-9" codeSystem="2.16.840.1.113883.6.1" displayName="Summarization of Episode Note"/>\n  <title>Transition of Care — {{sender.shortLabel}} to {{receiver.shortLabel}}</title>\n  <effectiveTime value="20261127224500+0000"/>\n  <confidentialityCode code="N" codeSystem="2.16.840.1.113883.5.25"/>\n  <recordTarget><patientRole><id root="{{sender.oid}}" extension="MRN-8841209"/></patientRole></recordTarget>\n  <component><structuredBody><component><section><code code="10160-0" codeSystem="2.16.840.1.113883.6.1" displayName="History of Medication Use"/></section></component></structuredBody></component>\n</ClinicalDocument>`,
              caption: "Direct is payload-agnostic at the transport layer (C-CDA is a document format, not a network), though C-CDA R2.1 structuredBody summaries are standard for §170.315(b)(1) transitions of care."
            },
            failureMode: {
              title: "C-CDA-Wrapped Scanned PDF (nonXMLBody)",
              symptom: "Sender EHR emits a technically valid C-CDA container whose clinical body is merely a base64-encoded scanned PDF (`nonXMLBody`) instead of discrete coded `structuredBody` entries, breaking automated medication/allergy reconciliation at the receiving EHR.",
              owner: "Sender EHR Vendor & Clinical Informatics Team",
              format: "HL7 CDA R2 XML (nonXMLBody anti-pattern)",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<ClinicalDocument xmlns="urn:hl7-org:v3">\n  <templateId root="2.16.840.1.113883.10.20.22.1.10" extension="2015-08-01"/>\n  <component>\n    <nonXMLBody>\n      <text mediaType="application/pdf" representation="B64">JVBERi0xLjQK... [Unstructured Scanned Fax PDF]</text>\n    </nonXMLBody>\n  </component>\n</ClinicalDocument>`,
              remediation: "Audit outbound C-CDA templates with ONC SITE / C-CDA Scorecard; require discrete `structuredBody` sections with RxNorm/LOINC/SNOMED codes rather than Unstructured Document wrappers."
            }
          },
          {
            shortLabel: "Edge -> HISP",
            title: "Edge System Submits Message to Sender HISP",
            protocol: "IHE ITI-41 XDR / Edge SMTP (Port 587)",
            description:
              "The Sender's Edge EHR submits the clinical payload over a locally trusted, TLS-secured edge connection—commonly IHE ITI-41 XDR (with the Direct *XDR & XDM for Direct Messaging* `<direct:addressBlock>` SOAP header in `urn:direct:addressing`) or authenticated SMTP submission (Port 587)—to its contracted Sender HISP.",
            facts: [
              { label: "Hop", value: "Sender Edge -> Sender HISP" },
              { label: "Edge Protocol", value: "IHE ITI-41 XDR or SMTP Submission (Port 587)" },
              { label: "Direct Header", value: "urn:direct:addressing (direct:addressBlock)" },
              { label: "Actor Role", value: "HISP takes custody as STA" }
            ],
            activeNodes: ["sender_org", "sender_hisp"],
            activeEdges: [
              { from: "sender_org", to: "sender_hisp", flowType: "data", label: "Edge XDR / SMTP 587", packetType: "envelope" }
            ],
            wire: {
              label: "IHE ITI-41 XDR SOAP Envelope w/ Direct Address Block",
              format: "SOAP 1.2 + urn:direct:addressing XML",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"\n               xmlns:wsa="http://www.w3.org/2005/08/addressing"\n               xmlns:direct="urn:direct:addressing"\n               xmlns:xdsb="urn:ihe:iti:xds-b:2007"\n               xmlns:lcm="urn:oasis:names:tc:ebxml-regrep:xsd:lcm:3.0">\n  <soap:Header>\n    <wsa:Action soap:mustUnderstand="1">urn:ihe:iti:2007:ProvideAndRegisterDocumentSet-b</wsa:Action>\n    <wsa:MessageID>urn:uuid:7a8f2c10-91b4-4e2d-a611-002611270001</wsa:MessageID>\n    <wsa:To>https://sta.sender-hisp.example/xdr/provideAndRegister</wsa:To>\n    <direct:addressBlock soap:role="urn:direct:addressing:destination" soap:relay="true">\n      <direct:from>{{sender.directAddress}}</direct:from>\n      <direct:to>{{receiver.directAddress}}</direct:to>\n    </direct:addressBlock>\n  </soap:Header>\n  <soap:Body>\n    <xdsb:ProvideAndRegisterDocumentSetRequest>\n      <lcm:SubmitObjectsRequest/>\n      <xdsb:Document id="urn:uuid:550e8400-e29b-41d4-a716-446655448841">PD94bWwgdmVyc2lvbj0iMS4wIj8+... [Base64 C-CDA]</xdsb:Document>\n    </xdsb:ProvideAndRegisterDocumentSetRequest>\n  </soap:Body>\n</soap:Envelope>`,
              caption: "Under XDR & XDM for Direct Messaging (45 CFR §170.315(h)(2) Edge Protocol), addressing rides in the `urn:direct:addressing` SOAP header; S/MIME wrapping occurs inside the Sender HISP STA."
            }
          },
          {
            shortLabel: "Cert & Wrap",
            title: "Certificate Discovery, Message Wrapping & S/MIME Encryption",
            protocol: "DNS CERT / LDAP + RFC 5751 S/MIME",
            description:
              "Before leaving the Sender HISP, the STA obtains the Receiver's X.509 certificate (via DNS CERT or LDAP), validates it against the DirectTrust ATAB, wraps the inner `message/rfc822` (so `Subject` headers cannot leak PHI per Direct Applicability Statement v1.2+), signs with the sender key, encrypts content with an approved symmetric cipher (AES-128/256-CBC), and wraps the session key with the receiver's RSA public key.",
            facts: [
              { label: "Cert Discovery", value: "DNS CERT (RFC 4398) or LDAP" },
              { label: "Message Wrap", value: "RFC 5751 message/rfc822 hides Subject PHI" },
              { label: "Content Cipher", value: "AES-128-CBC / AES-256-CBC (CMS)" },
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
              label: "RFC 5751 Wrapped S/MIME Outer + Inner MIME Structure",
              format: "RFC 5322 + RFC 5751 S/MIME",
              badge: "Illustrative (Abbreviated)",
              code: `MIME-Version: 1.0\nDate: Fri, 27 Nov 2026 22:45:12 +0000\nMessage-ID: <20261127224512.8841@metrohealth.direct.org>\nFrom: {{sender.directAddress}}\nTo: {{receiver.directAddress}}\nContent-Type: application/pkcs7-mime; smime-type=enveloped-data; name="smime.p7m"\nContent-Disposition: attachment; filename="smime.p7m"\nContent-Transfer-Encoding: base64\n\nMIAGCSqGSIb3DQEHA6CAMIACAQAxggGQMIIBjAIBADCB... [Abbreviated CMS EnvelopedData]\n\n# --- Inner Decrypted & Verified message/rfc822 (RFC 5751 §3.1) ---\n# MIME-Version: 1.0\n# From: {{sender.directAddress}}\n# To: {{receiver.directAddress}}\n# Subject: Transition of Care Summary (Protected Inside S/MIME Wrapper)\n# Disposition-Notification-To: {{sender.directAddress}}\n# Disposition-Notification-Options: X-DIRECT-FINAL-DESTINATION-DELIVERY=optional,true\n# Content-Type: multipart/mixed; boundary="direct-part-8841"`,
              caption: "Direct Applicability Statement v1.2+ mandates RFC 5751 message wrapping so `Subject` and inner headers are never exposed in outer SMTP cleartext."
            },
            failureMode: {
              title: "Unwrapped MIME Header Leak or Strict AS v1.2+ STA Rejection",
              symptom: "A misconfigured edge bridge or legacy STA places patient names in the outer cleartext `Subject:` header or omits RFC 5751 `message/rfc822` wrapping; strict AS v1.2+/v1.3 receiving STAs reject the message or trigger a HIPAA security incident.",
              owner: "Sender HISP / STA Operator",
              format: "RFC 3798 Failed MDN",
              artifact: `MIME-Version: 1.0\nContent-Type: multipart/report; report-type=disposition-notification; boundary="mdn-err-01"\n\n--mdn-err-01\nContent-Type: message/disposition-notification\n\nReporting-UA: sta.receiver-hisp.example; DirectSTA 4.2\nFinal-Recipient: rfc822;{{receiver.directAddress}}\nOriginal-Message-ID: <20261127224512.8841@metrohealth.direct.org>\nDisposition: automatic-action/MDN-sent-automatically; failed\nFailure: Message does not conform to Direct Applicability Statement v1.2+ RFC 5751 wrapping\n--mdn-err-01--`,
              remediation: "Enforce RFC 5751 `message/rfc822` wrapping at the Sender STA and validate outbound samples against NIST ETT Message Validators."
            }
          },
          {
            shortLabel: "HISP -> HISP",
            title: "Server-to-Server Relay Over SMTP (Port 25 + STARTTLS)",
            protocol: "SMTP Port 25 + STARTTLS + S/MIME",
            description:
              "The Sender HISP connects server-to-server over SMTP Port 25 (upgraded with STARTTLS) directly to the Receiver HISP's MX mail exchanger and transmits the encrypted S/MIME envelope.",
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
              label: "ESMTP Port 25 + STARTTLS Transcript",
              format: "RFC 5321 ESMTP + RFC 3207 STARTTLS",
              badge: "Illustrative (Abbreviated)",
              code: `S: 220 mx1.receiver-hisp.example ESMTP DirectSTA\nC: EHLO mx1.sender-hisp.example\nS: 250-mx1.receiver-hisp.example\nS: 250-SIZE 52428800\nS: 250-STARTTLS\nS: 250 ENHANCEDSTATUSCODES\nC: STARTTLS\nS: 220 2.0.0 Ready to start TLS\n# [TLS 1.3 handshake completed: TLS_AES_256_GCM_SHA384]\nC: EHLO mx1.sender-hisp.example\nS: 250 mx1.receiver-hisp.example\nC: MAIL FROM:<{{sender.directAddress}}>\nS: 250 2.1.0 Ok\nC: RCPT TO:<{{receiver.directAddress}}>\nS: 250 2.1.5 Ok\nC: DATA\nS: 354 End data with <CR><LF>.<CR><LF>\nC: [RFC 5751 application/pkcs7-mime payload]\nC: .\nS: 250 2.0.0 Ok: queued as 9F4C21A084`,
              caption: "Port 25 (+ STARTTLS) is used for HISP-to-HISP MX relay, whereas Port 587 is reserved for authenticated client/edge submission."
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
              label: "Inbound Edge XDR Delivery Confirmation (IHE ITI-41 Response)",
              format: "ebXML RegistryResponse (urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0)",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"\n               xmlns:wsa="http://www.w3.org/2005/08/addressing"\n               xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0">\n  <soap:Header>\n    <wsa:Action>urn:ihe:iti:2007:ProvideAndRegisterDocumentSet-bResponse</wsa:Action>\n    <wsa:RelatesTo>urn:uuid:7a8f2c10-91b4-4e2d-a611-002611270001</wsa:RelatesTo>\n  </soap:Header>\n  <soap:Body>\n    <rs:RegistryResponse status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Success"/>\n  </soap:Body>\n</soap:Envelope>`,
              caption: "Transporting a document is only step one—receiving EHRs still match the patient locally, deduplicate allergies/meds, and route to a clinician review queue."
            },
            failureMode: {
              title: "Ghost Direct Address — Live Inbox & Valid MDN, Nobody Checking",
              symptom: "The target Direct address is technically live with a valid X.509 certificate and returns both `processed` and `dispatched` MDNs—giving the sender a false green light—while the referral or discharge packet sits indefinitely in an unmonitored 'ghost' mailbox (e.g., an abandoned HISP webmail portal, unrouted catch-all inbox, or former coordinator's still-active account).",
              owner: "Receiver Organization Clinical Operations & HISP Mailbox Admin",
              format: "RFC 3798 MDN (False Green Light — Unmonitored Inbox)",
              artifact: `Content-Type: message/disposition-notification\n\nReporting-UA: hisp.meadowbrooksnf.direct.care; DirectHISP-STA/4.2\nFinal-Recipient: rfc822;{{receiver.directAddress}}\nOriginal-Message-ID: <20261127.001@metrohealth.direct.org>\nDisposition: automatic-action/MDN-sent-automatically; dispatched\n\n# Operational Reality: Transport succeeded (dispatched MDN returned in 3s),\n# but mailbox queue has 0 human opens in 90+ days — urgent referral missed.`,
              remediation: "Audit Direct inboxes for active EHR queue routing and unread-message aging alerts, deprovision unused personal accounts, and confirm live human workflow monitoring before publishing addresses in the Aggregated Directory."
            }
          },
          {
            shortLabel: "MDN Notices",
            title: "Two-Stage Transport MDNs: `processed` vs. `dispatched`",
            protocol: "RFC 3798 Signed MDN (§170.315(h)(2))",
            description:
              "Under *Implementation Guide for Delivery Notification in Direct v1.0* (`45 CFR §170.315(h)(2)`), the Receiver HISP emits a `processed` MDN upon accepting custody—and, when requested via `Disposition-Notification-Options`, emits a `dispatched` MDN upon delivery to the downstream EHR or mailbox. MDNs are technical disposition evidence, not proof a clinician read or acted on the message.",
            facts: [
              { label: "Processed MDN", value: "Custody accepted by Receiver HISP/STA" },
              { label: "Dispatched MDN", value: "Delivered to downstream EHR/mailbox" },
              { label: "IG Standard", value: "Delivery Notification in Direct v1.0" },
              { label: "Important Limit", value: "Transport evidence—not proof of clinical review" }
            ],
            activeNodes: ["receiver_hisp", "sender_hisp", "sender_org"],
            activeEdges: [
              { from: "receiver_hisp", to: "sender_hisp", flowType: "ack", label: "MDN Processed / Dispatched", packetType: "check" },
              { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Disposition Notice", packetType: "check" }
            ],
            wire: {
              label: "RFC 3798 Dispatched MDN (multipart/report)",
              format: "RFC 3798 + Direct Delivery Notification IG v1.0",
              badge: "Schema-Valid (Redacted)",
              code: `MIME-Version: 1.0\nDate: Fri, 27 Nov 2026 22:45:19 +0000\nMessage-ID: <mdn-20261127224519.8841@meadowbrooksnf.direct.care>\nFrom: {{receiver.directAddress}}\nTo: {{sender.directAddress}}\nSubject: Dispatched: Transition of Care Summary\nContent-Type: multipart/report; report-type=disposition-notification; boundary="mdn-bound-8841"\n\n--mdn-bound-8841\nContent-Type: text/plain; charset=us-ascii\n\nYour Direct message was dispatched to the destination EHR inbox.\n--mdn-bound-8841\nContent-Type: message/disposition-notification\n\nReporting-UA: sta.receiver-hisp.example; DirectSTA 4.2\nFinal-Recipient: rfc822;{{receiver.directAddress}}\nOriginal-Message-ID: <20261127224512.8841@metrohealth.direct.org>\nDisposition: automatic-action/MDN-sent-automatically; dispatched\nX-DIRECT-FINAL-DESTINATION-DELIVERY:\n--mdn-bound-8841--`,
              caption: "Stage 1 (`processed`) confirms Receiving HISP custody; Stage 2 (`dispatched` + `X-DIRECT-FINAL-DESTINATION-DELIVERY:`) confirms downstream edge delivery."
            },
            failureMode: {
              title: "Missing `dispatched` MDN Timeout (Silent Black-Hole Risk)",
              symptom: "Receiver HISP sends a `processed` MDN (taking custody), but the downstream XDR/IMAP edge bridge to the SNF/Clinic EHR hangs or drops the payload and never emits a `dispatched` MDN within the configured Delivery Notification timeout window (commonly 1 hour).",
              owner: "Receiver HISP & Receiving Org Edge Administrator (alerted by Sender HISP)",
              format: "RFC 3464 Delivery Status Notification (DSN)",
              artifact: `MIME-Version: 1.0\nContent-Type: multipart/report; report-type=delivery-status; boundary="dsn-timeout-8841"\n\n--dsn-timeout-8841\nContent-Type: message/delivery-status\n\nReporting-MTA: dns; mx1.sender-hisp.example\nArrival-Date: Fri, 27 Nov 2026 22:45:12 +0000\n\nFinal-Recipient: rfc822;{{receiver.directAddress}}\nAction: failed\nStatus: 5.4.7\nDiagnostic-Code: X-Direct; Timed out awaiting dispatched MDN after processed MDN\n--dsn-timeout-8841--`,
              remediation: "Sender HISP must surface the `5.4.7` timeout failure back to the clinical sender (never assume `processed` equals EHR delivery); Receiver HISP investigates its edge XDR/IMAP connector queue."
            }
          },
          {
            shortLabel: "360X Accept",
            title: "360X Response 1: Receiver Must Accept or Decline Referral",
            protocol: "IHE PCC 360X (OSU^O51 Accept / Decline)",
            description:
              "To go beyond transport-only MDNs, *IHE PCC 360X* (and *360XL* for post-acute transfers) requires {{receiver.label}} to respond to an outbound referral with an explicit **Accept** or **Decline** (`OSU^O51` tied to persistent Referral ID `ORC-2`). Declining ends the referral cleanly with a reason code; accepting triggers an obligation to send a final status update later (with an optional interim status beforehand).",
            facts: [
              { label: "Response 1 (Required)", value: "Accept (IP) or Decline (CA) w/ reason" },
              { label: "If Declined", value: "Loop ends cleanly; sender can re-route" },
              { label: "If Accepted", value: "Obligates receiver to send final update" },
              { label: "Correlation Key", value: "Persistent Referral ID (ORC-2 Placer #)" }
            ],
            activeNodes: ["receiver_org", "receiver_hisp", "sender_hisp", "sender_org"],
            nodeStamps: { receiver_org: "ACCEPT / DECLINE", sender_org: "ACCEPTED" },
            activeEdges: [
              { from: "receiver_org", to: "receiver_hisp", flowType: "ack", label: "360X Accept / Decline", packetType: "check" },
              { from: "receiver_hisp", to: "sender_hisp", flowType: "ack", label: "OSU^O51 (S/MIME)", packetType: "lock" },
              { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Update Status: Accepted", packetType: "check" }
            ],
            wire: {
              label: "IHE PCC 360X Response 1 — Accept or Decline (HL7 v2.5.1 OSU^O51)",
              format: "HL7 v2.5.1 OSU^O51 (urn:ihe:pcc:360x:hl7:OSU:O51:2017)",
              badge: "Illustrative (Redacted)",
              code: `# Carried inside RFC 5751 S/MIME Direct message (IHE XDM / XDR)\n# From: {{receiver.directAddress}}  ->  To: {{sender.directAddress}}\n# XDS FormatCode: urn:ihe:pcc:360x:hl7:OSU:O51:2017\n\nMSH|^~\\&|RECEIVER_EHR|{{receiver.shortLabel}}|SENDER_EHR|{{sender.shortLabel}}|20261127231000+0000||OSU^O51^OSU_O51|MSG-360X-8841-02|P|2.5.1\nPID|1||MRN-8841209^^^&{{sender.oid}}&ISO||DOE^ELEANOR||19480614|F\nORC|SC|REF-20261127-8841^{{sender.oid}}^ISO|FILL-99201^{{receiver.oid}}^ISO||IP||||20261127231000+0000||||||||||^^^Referral Accepted — Final Update Obligated\n\n# --- Or if Receiver Declines instead (ends referral loop cleanly) ---\n# ORC|SC|REF-20261127-8841^{{sender.oid}}^ISO|FILL-99201^{{receiver.oid}}^ISO||CA||||20261127231000+0000||||||20261127231000+0000|NO_CAP^No Capacity / Out of Scope^L`,
              caption: "Response 1 (`OSU^O51`) fulfills the mandatory accept/decline step. Only an acceptance obligates a subsequent final status update."
            },
            failureMode: {
              title: "Asymmetric 360X Support — Closed-Loop Referral Falls Back to One-Way Direct",
              symptom: "{{sender.label}}'s EHR transmits a 360X referral expecting an automated Accept or Decline response, but {{receiver.label}}'s EHR or HISP webmail does not support IHE PCC 360X—the C-CDA arrives and an MDN fires, yet no `OSU^O51` reply ever returns, leaving the sender's referral queue stuck in 'Sent / Pending' indefinitely.",
              owner: "EHR Vendors & Care Coordination Ops (Both Sending & Receiving Orgs)",
              format: "Referral Tracker State (Missing 360X OSU^O51)",
              artifact: `Referral-ID:   REF-20261127-8841\nFrom:          {{sender.directAddress}}\nTo:            {{receiver.directAddress}}\nDirect MDN:    dispatched (2026-11-27T22:45:19Z)  [Transport OK]\n360X Status:   NONE RECEIVED after 72h             [No Accept/Decline]\nFallback:      Manual phone/fax follow-up required to confirm acceptance or decline`,
              remediation: "Confirm 360X partner readiness before relying on automated status updates, configure SLA aging alerts for unanswered referrals, and maintain a clear manual escalation path for non-360X recipients."
            }
          },
          {
            shortLabel: "360X Update",
            title: "360X Response 2: Optional Interim & Final Status Update",
            protocol: "IHE PCC 360X (Optional Interim + Final Outcome)",
            description:
              "Because {{receiver.label}} accepted the referral, 360X triggers an obligation to send a **final status update** (`OSU^O51` completed + closing consult/outcome summary via `PCC-57`) back over Direct to close the loop. Before that final update, {{receiver.label}} may also send **optional interim status** messages—such as appointment scheduled (`SIU^S12`), in-progress notes, or no-show/cancellation notices.",
            facts: [
              { label: "Optional Interim", value: "Scheduled (SIU^S12), in-progress, no-show" },
              { label: "Required Final Update", value: "Completed (CM) + consult outcome note" },
              { label: "Triggered By", value: "Prior Accept response on ORC-2 ID" },
              { label: "Sender Result", value: "Referral loop closed in sender EHR" }
            ],
            activeNodes: ["receiver_org", "receiver_hisp", "sender_hisp", "sender_org"],
            nodeStamps: { receiver_org: "FINAL UPDATE", sender_org: "LOOP CLOSED" },
            activeEdges: [
              { from: "receiver_org", to: "receiver_hisp", flowType: "ack", label: "Final Status + Outcome", packetType: "check" },
              { from: "receiver_hisp", to: "sender_hisp", flowType: "ack", label: "360X Final (S/MIME)", packetType: "lock" },
              { from: "sender_hisp", to: "sender_org", flowType: "ack", label: "Close Referral Loop", packetType: "check" }
            ],
            wire: {
              label: "IHE PCC 360X Response 2 — Final Status Update & Outcome (OSU^O51 CM)",
              format: "HL7 v2.5.1 OSU^O51 + Consult Summary (PCC-57)",
              badge: "Illustrative (Redacted)",
              code: `# Carried inside RFC 5751 S/MIME Direct message (IHE XDM / XDR)\n# From: {{receiver.directAddress}}  ->  To: {{sender.directAddress}}\n# Preceded optionally by SIU^S12 (scheduled) or interim OSU^O51 status\n\nMSH|^~\\&|RECEIVER_EHR|{{receiver.shortLabel}}|SENDER_EHR|{{sender.shortLabel}}|20261204163000+0000||OSU^O51^OSU_O51|MSG-360X-8841-04|P|2.5.1\nPID|1||MRN-8841209^^^&{{sender.oid}}&ISO||DOE^ELEANOR||19480614|F\nORC|SC|REF-20261127-8841^{{sender.oid}}^ISO|FILL-99201^{{receiver.oid}}^ISO||CM||||20261204163000+0000||||||||||^^^Referral Completed — Consult Summary Attached\n\n# Attached in same XDM/XDR package: C-CDA Consultation Note (XDS-MS / XPHR)`,
              caption: "Response 2 closes the referral loop (`ORC-5=CM` Completed + consult summary), fulfilling the obligation created when the receiver accepted."
            },
            failureMode: {
              title: "Accepted Referral Never Receives Final Outcome Update (Orphaned Loop)",
              symptom: "{{receiver.label}} returns an `OSU^O51` Accept (and even an interim appointment update), but after the visit or stay concludes, no final `CM` status update or consult summary is sent back—leaving {{sender.label}}'s referral marked 'Accepted / Open' with no clinical closure.",
              owner: "Receiving Org Clinical Workflow & EHR Referral Closure Config",
              format: "Referral Tracker State (Missing Final 360X Outcome)",
              artifact: `Referral-ID:   REF-20261127-8841\nAccept Sent:   2026-11-27T23:10:00Z  [OSU^O51 IP]\nInterim Appt:  2026-11-29T14:00:00Z  [SIU^S12 Scheduled]\nFinal Update:  MISSING after visit   [Obligation Unfulfilled]`,
              remediation: "Bind clinician sign-off of the consult or discharge note to automatically emit the final 360X `CM` status update + C-CDA summary back to `ORC-2`."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Accreditation",
            title: "DirectTrust Accreditation & X.509 Certificate Profiles",
            protocol: "DirectTrust Accreditation + X.509 v3",
            description:
              "Before joining the DirectTrust production trust community, a HISP or Certificate Authority completes third-party accreditation (EHNAC/DirectTrust security, identity proofing, and key-management controls). Organizational (domain-bound) certificates bind a domain via `dNSName`, whereas address-bound certificates bind an individual inbox via `rfc822Name`.",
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
              label: "OpenSSL X.509 v3 Domain-Bound Direct Certificate Output",
              format: "openssl x509 -noout -text (RFC 5280)",
              badge: "Illustrative (Abbreviated)",
              code: `Certificate:\n    Data:\n        Version: 3 (0x2)\n        Serial Number: 4a:9f:12:08:cc:31:7e:44:b1:02\n        Signature Algorithm: sha256WithRSAEncryption\n        Issuer: C=US, O=DirectTrust Accredited CA, CN=DirectTrust Production SubCA G2\n        Validity\n            Not Before: Jan  1 00:00:00 2026 GMT\n            Not After : Jan  1 23:59:59 2028 GMT\n        Subject: C=US, O={{sender.label}}, CN=metrohealth.direct.org\n        X509v3 extensions:\n            X509v3 Key Usage: critical\n                Digital Signature, Key Encipherment\n            X509v3 Subject Alternative Name:\n                DNS:metrohealth.direct.org\n            Authority Information Access:\n                OCSP - URI:http://ocsp.accredited-ca.example\n            X509v3 CRL Distribution Points:\n                URI:http://crl.accredited-ca.example/subca-g2.crl`,
              caption: "Domain-bound certificates use `SAN: DNS:` (`dNSName`); address-bound certificates use `SAN: email:` (`rfc822Name`). Private keys remain inside the HISP STA."
            }
          },
          {
            shortLabel: "Trust Bundles",
            title: "Production ATAB Trust Bundle Distribution",
            protocol: "Signed PKCS#7 ATAB (.p7b)",
            description:
              "DirectTrust distributes the signed Accredited Trust Anchor Bundle (ATAB) containing trust anchors for accredited CAs and HISPs (alongside an Interoperability Testing bundle). Accredited HISPs refresh the ATAB regularly to enforce community membership.",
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
              label: "ATAB Bundle Retrieval & OpenSSL CMS Signature Verification",
              format: "HTTPS + OpenSSL CMS/PKCS#7 Verification",
              badge: "Illustrative (Abbreviated)",
              code: `GET /bundles/accredited.p7m HTTP/1.1\nHost: bundles.directtrust.org\n\n# STA verification command before loading anchors:\n$ openssl cms -verify -inform DER -in accredited.p7m \\\n    -CAfile directtrust-bundle-signer-root.pem -out accredited.p7b\nVerification successful\n$ openssl pkcs7 -inform DER -in accredited.p7b -print_certs -noout | head -n 4\nsubject=C=US, O=DirectTrust Accredited CA 1, CN=Direct Root G2\nissuer=C=US, O=DirectTrust Accredited CA 1, CN=Direct Root G2`,
              caption: "The ATAB turns decentralized SMTP into a controlled healthcare trust community without one-off bilateral key exchanges."
            }
          },
          {
            shortLabel: "Sign & Bind",
            title: "Sender HISP Signs & Wraps the Message",
            protocol: "RFC 5751 Wrap + CMS SignedData (RFC 5652)",
            description:
              "Once the Sender Edge hands off the message, the Sender HISP wraps the inner `message/rfc822` payload and generates a cryptographic S/MIME signature (`SHA-256` + RSA) using an approved algorithm under the Direct Applicability Statement.",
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
              label: "S/MIME Multipart/Signed Inner Envelope (RFC 5751)",
              format: "RFC 5751 + CMS SignedData",
              badge: "Illustrative (Abbreviated)",
              code: `MIME-Version: 1.0\nContent-Type: multipart/signed;\n  protocol="application/pkcs7-signature";\n  micalg=sha-256;\n  boundary="signed-part-8841"\n\n--signed-part-8841\nContent-Type: message/rfc822\n\n[Wrapped Inner Direct Message with Subject & C-CDA Attachment]\n--signed-part-8841\nContent-Type: application/pkcs7-signature; name="smime.p7s"\nContent-Transfer-Encoding: base64\n\nMIAGCSqGSIb3DQEHAqCAMIACAQExDzANBglghkgBZQMEAgEFAD... [Abbreviated CMS SignedData]\n--signed-part-8841--`,
              caption: "Sign-then-Encrypt lets the receiving STA verify sender identity and payload integrity after decrypting the outer `application/pkcs7-mime` envelope."
            }
          },
          {
            shortLabel: "Chain & OCSP",
            title: "Certificate Chain Validation, Revocation & Encryption",
            protocol: "PKIX Validation (RFC 5280) + OCSP / CRL",
            description:
              "The Sender HISP retrieves the Receiver's public certificate (via DNS CERT or LDAP) and checks validity dates, chain to the DirectTrust ATAB, domain/address SAN binding, and revocation status via OCSP (RFC 6960) or CRL before encrypting.",
            facts: [
              { label: "Check 1", value: "Chains to DirectTrust ATAB anchor" },
              { label: "Check 2", value: "Valid dates, SAN & X.509 KeyUsage" },
              { label: "Check 3", value: "Not revoked (OCSP / CRL check)" },
              { label: "Fail-Closed", value: "Blocks delivery if cert is untrusted" }
            ],
            activeNodes: ["sender_hisp", "dns_cert", "dt_ca"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "Fetch Public Cert", packetType: "cert" },
              { from: "sender_hisp", to: "dt_ca", flowType: "trust", label: "OCSP / CRL Check", packetType: "lock" }
            ],
            wire: {
              label: "OpenSSL PKIX Chain & OCSP Revocation Check",
              format: "RFC 5280 + RFC 6960 OCSP",
              badge: "Illustrative (Abbreviated)",
              code: `$ openssl verify -CAfile accredited-atab.pem -untrusted intermediate.pem receiver-leaf.pem\nreceiver-leaf.pem: OK\n\n$ openssl ocsp -issuer intermediate.pem -cert receiver-leaf.pem \\\n    -url http://ocsp.accredited-ca.example -resp_text -noverify\nResponse verify OK\nreceiver-leaf.pem: good\n    This Update: Nov 27 22:00:00 2026 GMT\n    Next Update: Nov 28 22:00:00 2026 GMT`,
              caption: "Direct STAs fail closed: if the recipient certificate fails ATAB chaining or returns OCSP `revoked`, PHI is never encrypted or transmitted."
            },
            failureMode: {
              title: "OCSP Revoked Certificate or ATAB Trust-Chain Failure",
              symptom: "The Receiver HISP rotates or revokes a compromised domain certificate without updating DNS CERT/LDAP—or operates outside the production ATAB (e.g., expired DirectTrust accreditation or test-bundle anchor). The Sender STA fails closed before transmission.",
              owner: "Receiver HISP PKI Operations & Certificate Authority",
              format: "RFC 6960 OCSP Revoked + RFC 3464 DSN Bounce",
              artifact: `# OCSP Responder Output:\nreceiver-leaf.pem: revoked\n    Revocation Time: Nov 26 18:14:02 2026 GMT\n    Revocation Reason: keyCompromise (1)\n\n# Sender STA Bounce to Originating Edge:\nFinal-Recipient: rfc822;{{receiver.directAddress}}\nAction: failed\nStatus: 5.7.1\nDiagnostic-Code: X-Direct; Untrusted or revoked recipient X.509 certificate (ATAB/OCSP fail-closed)`,
              remediation: "Receiver HISP publishes the newly issued ATAB-chained certificate to DNS CERT/LDAP and flushes stale TTL caches; Sender HISP refreshes ATAB bundle and retries."
            }
          },
          {
            shortLabel: "Verify & Audit",
            title: "Receiver HISP Validates Sender & Logs Disposition",
            protocol: "Inbound Trust Check + FHIR AuditEvent / ATNA",
            description:
              "On receipt, the Receiver HISP repeats PKIX validation on the Sender's certificate against the ATAB before decrypting and handing off PHI to the edge system, then returns signed transport-level MDNs and records a security audit event.",
            facts: [
              { label: "Trust Boundary", value: "Controlled ATAB community (not open email)" },
              { label: "Decryption", value: "Receiver STA private key only" },
              { label: "Evidence", value: "Sender auth, integrity & MDN disposition" },
              { label: "Audit Records", value: "Supports HIPAA §164.312(b) audit controls" }
            ],
            activeNodes: ["sender_hisp", "receiver_hisp", "dt_ca", "receiver_org"],
            activeEdges: [
              { from: "sender_hisp", to: "receiver_hisp", flowType: "trust", label: "Encrypted + Signed", packetType: "lock" },
              { from: "dt_ca", to: "receiver_hisp", flowType: "trust", label: "Validate Sender CA", packetType: "cert" },
              { from: "receiver_hisp", to: "receiver_org", flowType: "ack", label: "Trusted Delivery", packetType: "check" }
            ],
            wire: {
              label: "FHIR R4 AuditEvent for Inbound Direct Receipt",
              format: "application/fhir+json (AuditEvent)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "AuditEvent",\n  "id": "direct-rx-8841",\n  "type": {\n    "system": "http://dicom.nema.org/resources/ontology/DCM",\n    "code": "110107",\n    "display": "Import"\n  },\n  "action": "C",\n  "recorded": "2026-11-27T22:45:19Z",\n  "outcome": "0",\n  "outcomeDesc": "S/MIME signature verified against DirectTrust ATAB; dispatched MDN queued",\n  "agent": [\n    {\n      "who": { "display": "{{sender.directAddress}}" },\n      "requestor": true\n    }\n  ],\n  "source": {\n    "observer": { "display": "Receiver HISP STA ({{receiver.shortLabel}})" }\n  }\n}`,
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
              "Each organization's HISP provisions its Direct addresses (individual clinician or departmental role addresses like `admissions@...`) and publishes the matching X.509 public certificate to DNS CERT (RFC 4398) at the domain/address directly (with no `_cert.` prefix) and/or LDAP.",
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
              label: "FHIR R4 Endpoint Resource for Provisioned Direct Inbox",
              format: "application/fhir+json (Endpoint)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Endpoint",\n  "id": "direct-{{receiver.slug}}-01",\n  "status": "active",\n  "connectionType": {\n    "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type",\n    "code": "direct-project",\n    "display": "Direct Project"\n  },\n  "name": "{{receiver.label}} Clinical Intake Direct Inbox",\n  "payloadType": [\n    {\n      "coding": [\n        {\n          "system": "urn:oid:1.3.6.1.4.1.19376.1.2.3",\n          "code": "urn:hl7-org:sdwg:ccda-structuredBody:2.1"\n        }\n      ]\n    }\n  ],\n  "payloadMimeType": ["application/xml", "application/pdf"],\n  "address": "mailto:{{receiver.directAddress}}"\n}`,
              caption: "Departmental addresses (`admissions@`, `referrals@`) reduce workflow breaks when individual clinicians change jobs."
            }
          },
          {
            shortLabel: "Aggregate",
            title: "Accredited HISPs Contribute to DirectTrust Aggregated Directory",
            protocol: "DirectTrust Aggregated Directory (FHIR API)",
            description:
              "Under DirectTrust's mandatory Directory policy, eligible accredited HISPs contribute permitted Direct-address entries (refreshed every 72 hours) into a FHIR-backed Aggregated Directory (Organization, Location, Practitioner, Endpoint). As of FY 2025, DirectTrust reported 3.1M+ trusted Direct addresses across 196,517 organizations (1.89B+ messages in 2025), with ~1.2M addresses published in the Aggregated Directory after quality cleanup—illustrating that not every live address is published and published listings still require active pruning.",
            facts: [
              { label: "Published vs. Trusted", value: "~1.2M published / 3.1M+ trusted (FY 2025)" },
              { label: "Network Reach", value: "196,517 orgs · 1.89B+ msgs in 2025" },
              { label: "Refresh Policy", value: "Mandatory 72-hr HISP sync (FHIR model)" },
              { label: "Knowability Gap", value: "Published ≠ actively monitored inbox" }
            ],
            activeNodes: ["receiver_hisp", "sender_hisp", "dt_dir"],
            activeEdges: [
              { from: "receiver_hisp", to: "dt_dir", flowType: "dir", label: "Contribute Entries", packetType: "search" },
              { from: "sender_hisp", to: "dt_dir", flowType: "dir", label: "Access Aggregated Dir", packetType: "search" }
            ],
            wire: {
              label: "FHIR R4 Organization + Endpoint Directory Reference",
              format: "application/fhir+json (Organization)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Organization",\n  "id": "org-{{receiver.slug}}",\n  "active": true,\n  "identifier": [\n    { "system": "http://hl7.org/fhir/sid/us-npi", "value": "1982736451" }\n  ],\n  "name": "{{receiver.label}}",\n  "telecom": [\n    { "system": "email", "value": "{{receiver.directAddress}}", "use": "work" }\n  ],\n  "endpoint": [\n    { "reference": "Endpoint/direct-{{receiver.slug}}-01", "display": "{{receiver.directAddress}}" }\n  ]\n}`,
              caption: "Accredited HISPs contribute permitted directory entries and receive access to the aggregated directory for cross-HISP lookup."
            },
            failureMode: {
              title: "Address Proliferation — Too Many Direct Addresses for One Provider",
              symptom: "Searching the Aggregated Directory or NPPES by a single provider NPI returns 4–10 simultaneous `active` Direct addresses spanning former hospitals, retired EHR vendors, personal inboxes, and departmental queues—leaving sending staff guessing which inbox is actually monitored.",
              owner: "Provider Organization Directory Steward & Legacy HISP Vendors",
              format: "FHIR R4 Bundle (Ambiguous Multi-Endpoint Searchset)",
              artifact: `{\n  "resourceType": "Bundle",\n  "id": "dir-npi-sprawl-1982736451",\n  "type": "searchset",\n  "total": 4,\n  "entry": [\n    {\n      "fullUrl": "https://directory.directtrust.example/fhir/r4/Endpoint/ep-legacy-ehr-01",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "ep-legacy-ehr-01",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "mailto:slin@old-clinic-2021.direct.example"\n      },\n      "search": { "mode": "match" }\n    },\n    {\n      "fullUrl": "https://directory.directtrust.example/fhir/r4/Endpoint/ep-hosp-personal-02",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "ep-hosp-personal-02",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "mailto:sarah.lin.md@regionalhosp.direct.example"\n      },\n      "search": { "mode": "match" }\n    },\n    {\n      "fullUrl": "https://directory.directtrust.example/fhir/r4/Endpoint/ep-clinic-dept-03",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "ep-clinic-dept-03",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "mailto:referrals@oakridgeclinic.direct.net"\n      },\n      "search": { "mode": "match" }\n    },\n    {\n      "fullUrl": "https://directory.directtrust.example/fhir/r4/Endpoint/ep-hie-portal-04",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "ep-hie-portal-04",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "mailto:drlin-inbox@statehie-webmail.direct.example"\n      },\n      "search": { "mode": "match" }\n    }\n  ]\n}`,
              remediation: "Decommission orphaned HISP entries during EHR migrations and provider offboarding, flag preferred organizational workflow addresses (`referrals@`, `admissions@`), and maintain curated EHR favorite lists validated with local referral partners."
            }
          },
          {
            shortLabel: "Discover Addr",
            title: "Layer 1 — Address Discovery: Which Direct Inbox?",
            protocol: "EHR Search / Public Directory Search",
            description:
              "Direct messaging separates three discovery layers: (1) Address discovery (which Direct address?), (2) Certificate discovery (which trusted X.509 cert?), and (3) Transport routing (which SMTP MX server?). Clinicians search synced HISP directory feeds inside their EHR—or verify published entries and local coverage radius via DirectTrust's public Aggregated Directory Search (`directorysearch.directtrust.org`) using Type 1/Type 2 NPIs.",
            facts: [
              { label: "Layer 1", value: "Address Discovery (org/practitioner/role)" },
              { label: "Search Keys", value: "Type 1/2 NPI, Org Name, Location, Role" },
              { label: "Public Lookup", value: "directorysearch.directtrust.org (verify/map)" },
              { label: "Result", value: "{{receiver.directAddress}}" }
            ],
            activeNodes: ["sender_org", "dt_dir"],
            activeEdges: [
              { from: "sender_org", to: "dt_dir", flowType: "dir", label: "Search NPI / Org", packetType: "search" }
            ],
            wire: {
              label: "FHIR Directory Search Request & Searchset Bundle",
              format: "HTTP GET + application/fhir+json",
              badge: "Schema-Valid (Redacted)",
              code: `GET /directory/fhir/r4/Endpoint?connection-type=direct-project&status=active&name={{receiver.shortLabel}} HTTP/1.1\nHost: directory.directtrust.example\nAccept: application/fhir+json\n\n{\n  "resourceType": "Bundle",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "https://directory.directtrust.example/fhir/r4/Endpoint/direct-{{receiver.slug}}-01",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "direct-{{receiver.slug}}-01",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "direct-project" },\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "mailto:{{receiver.directAddress}}"\n      }\n    }\n  ]\n}`,
              caption: "Address discovery identifies the target Direct address—certificate discovery and mail routing happen separately at the HISP."
            },
            failureMode: {
              title: "Stale Directory Entry / Decommissioned Staff Direct Address",
              symptom: "Sender selects an outdated individual clinician Direct address still cached in the Aggregated Directory or EHR favorites after staff turnover, causing an immediate SMTP `550 5.1.1` rejection or delivery into an unmonitored mailbox.",
              owner: "Receiver Organization Admin & Receiver HISP Directory Steward",
              format: "RFC 5321 SMTP 550 Permanent Failure",
              artifact: `C: RCPT TO:<former.nurse@meadowbrooksnf.direct.care>\nS: 550 5.1.1 <former.nurse@meadowbrooksnf.direct.care>: Recipient address rejected: User unknown in Direct domain\n\n# Action: Sender EHR logs failed delivery; nurse falls back to phone/fax unless role inbox exists.`,
              remediation: "Provision departmental role addresses (`admissions@`, `referrals@`) instead of relying solely on personal clinician inboxes, and prune terminated accounts within the 72-hour directory sync cycle."
            }
          },
          {
            shortLabel: "Resolve Cert",
            title: "Layer 2 — Certificate Discovery via DNS CERT or LDAP",
            protocol: "RFC 4398 DNS CERT (TYPE37) / LDAPv3",
            description:
              "At send time, the Sender HISP resolves the trusted X.509 public certificate using DNS CERT (TYPE37) and/or LDAP depending on the Direct implementation profile—checking an address-bound record (`local.domain`) first and falling back to a domain-bound org cert (`domain`), with no `_cert.` prefix.",
            facts: [
              { label: "Layer 2", value: "Certificate Discovery (X.509 public key)" },
              { label: "Lookup Order", value: "Address-bound -> Domain-bound fallback" },
              { label: "RFC 4398 Fields", value: "Type=PKIX (1), KeyTag=0, Alg=0" },
              { label: "Authoritative For", value: "Receiver HISP's encryption certificate" }
            ],
            activeNodes: ["sender_hisp", "dns_cert"],
            activeEdges: [
              { from: "sender_hisp", to: "dns_cert", flowType: "dir", label: "DNS CERT / LDAP", packetType: "cert" }
            ],
            wire: {
              label: "Real-Format `dig` DNS CERT (TYPE37) Output (RFC 4398)",
              format: "dig +noall +answer +comments TYPE37",
              badge: "Illustrative (Abbreviated)",
              code: `; <<>> DiG 9.18.28 <<>> meadowbrooksnf.direct.care TYPE37\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 48219\n;; flags: qr rd ra ad; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1\n\n;; QUESTION SECTION:\n;meadowbrooksnf.direct.care.    IN      CERT\n\n;; ANSWER SECTION:\nmeadowbrooksnf.direct.care. 3600 IN     CERT    PKIX 0 0 (\n    MIIG2DCCBcCgAwIBAgIQD9f2K8m1pQ3x9R... [Abbreviated DER-encoded X.509 Cert]\n    )`,
              caption: "Per RFC 4398 §2.2 and the Direct Applicability Statement, PKIX CERT records use `PKIX 0 0` (KeyTag=0, Alg=0) directly on the domain/address label—never a `_cert.` subdomain."
            },
            failureMode: {
              title: "DNS CERT Missing (`NXDOMAIN`/Empty) or `_cert.` Zone Misconfiguration",
              symptom: "A newly onboarded HISP publishes its X.509 certificate under a non-standard `_cert.domain` record or exceeds UDP 512-byte EDNS0 fragmentation limits without TCP fallback, causing Sender STAs to fail certificate discovery.",
              owner: "Receiver HISP DNS / PKI Engineer",
              format: "dig TYPE37 Empty Answer / Truncation Failure",
              artifact: `; <<>> DiG 9.18.28 <<>> meadowbrooksnf.direct.care TYPE37\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 51042\n;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1\n;; QUESTION SECTION:\n;meadowbrooksnf.direct.care.    IN      CERT\n;; AUTHORITY SECTION:\nmeadowbrooksnf.direct.care. 300 IN SOA ns1.receiver-hisp.example. hostmaster.receiver-hisp.example. 2026112701 3600 600 86400 300`,
              remediation: "Publish the PKIX TYPE37 record directly at the domain (`domain`) or address (`local.domain`), ensure authoritative DNS supports TCP fallback (`dig +tcp TYPE37`), and verify with NIST ETT Certificate Discovery tool."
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
              label: "Real-Format `dig` DNS MX Resolution Output",
              format: "dig MX (RFC 5321)",
              badge: "Schema-Valid (Redacted)",
              code: `; <<>> DiG 9.18.28 <<>> meadowbrooksnf.direct.care MX\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 19304\n;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1\n\n;; QUESTION SECTION:\n;meadowbrooksnf.direct.care.    IN      MX\n\n;; ANSWER SECTION:\nmeadowbrooksnf.direct.care. 300 IN      MX      10 mx1.receiver-hisp.example.\nmeadowbrooksnf.direct.care. 300 IN      MX      20 mx2.receiver-hisp.example.`,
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
          desc: "The RCE Directory Service holds required organizational and technical entries for TEFCA Nodes (QHINs, Participants, Subparticipants, endpoints, and authorized exchange purposes), distributed to QHINs per RCE requirements and complemented by the public TEFCA Map, ONC's monthly TEFCA by the Numbers dashboard, and local MPI data.",
          meta: {
            "Operated By": "The Sequoia Project (RCE)",
            "Scale (RCE / ONC Nov 2026)": "11 Designated QHINs, 24,500+ live orgs (incl. 5 federal agencies), 107,000+ unique connections, 2B+ docs shared since Dec 2023",
            "Protocols": "FHIR-based RCE Directory Service distributed to QHINs per RCE requirements",
            "Scope Note": "Organizational Node directory—not a clinician-level directory (no specialties, insurance panels, or Direct addresses)."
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
              label: "FHIR R4 Patient Demographics Context (Input to XCPD / $match)",
              format: "application/fhir+json (Parameters)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Parameters",\n  "parameter": [\n    {\n      "name": "resource",\n      "resource": {\n        "resourceType": "Patient",\n        "name": [{ "use": "official", "family": "Doe", "given": ["Eleanor"] }],\n        "gender": "female",\n        "birthDate": "1948-06-14",\n        "address": [{ "postalCode": "44106", "country": "US" }]\n      }\n    },\n    { "name": "onlyCertainMatches", "valueBoolean": true }\n  ]\n}`,
              caption: "TEFCA excels when prior care sites are unknown—such as ED arrivals, hospital admissions, or SNF intakes. Demographic completeness directly drives XCPD recall."
            }
          },
          {
            shortLabel: "Edge -> QHIN",
            title: "Initiating Org Submits Query to Its QHIN",
            protocol: "IHE XCPD/XCA or QHIN API",
            description:
              "The Initiating Edge Gateway sends the authenticated query to its contracted Initiating QHIN, which uses RCE Directory Service and local routing information to route the request to one or more appropriate responding QHINs or Nodes.",
            facts: [
              { label: "Hop", value: "Edge Gateway -> Initiating QHIN" },
              { label: "Routing Source", value: "RCE Directory + local QHIN routing" },
              { label: "Security Token", value: "IHE ITI-40 SAML 2.0 Assertion Attached" },
              { label: "Routing Scope", value: "Targeted or multi-QHIN (not always global)" }
            ],
            activeNodes: ["sender_org", "init_qhin", "rce_dir"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "data", label: "Query + SAML", packetType: "bundle" },
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Resolve Target QHINs", packetType: "search" }
            ],
            wire: {
              label: "RCE Directory Search for Active Peer QHIN Endpoints",
              format: "application/fhir+json (Bundle)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Bundle",\n  "id": "rce-qhin-route-01",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "https://directory.rce.sequoiaproject.org/fhir/Endpoint/qhin-b-iti55",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "qhin-b-iti55",\n        "status": "active",\n        "connectionType": {\n          "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type",\n          "code": "ihe-xcpd"\n        },\n        "name": "Peer Designated QHIN XCPD Gateway",\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "https://qhin-b.tefca.example/iti55"\n      }\n    }\n  ]\n}`,
              caption: "Connecting through one Designated QHIN lets participating organizations reach peer QHINs across TEFCA without negotiating bilateral contracts."
            }
          },
          {
            shortLabel: "Patient Disc.",
            title: "QHIN-to-QHIN Patient Discovery (IHE ITI-55 XCPD)",
            protocol: "IHE ITI-55 XCPD + ITI-40 SAML over mTLS",
            description:
              "The Initiating QHIN sends a Cross-Community Patient Discovery (IHE ITI-55 `PRPA_IN201305UV02`) request over mutual TLS to target Responding QHINs, embedding a signed IHE ITI-40 SAML 2.0 assertion declaring `T-TRTMNT` under TEFCA XP OID `2.16.840.1.113883.3.7204.1.5.2.1`.",
            facts: [
              { label: "Hop", value: "Initiating QHIN -> Responding QHIN" },
              { label: "Standard", value: "IHE ITI-55 XCPD (PRPA_IN201305UV02)" },
              { label: "Transport", value: "SOAP 1.2 / HTTPS over TEFCA mTLS" },
              { label: "Payload", value: "Demographics + SAML XP=T-TRTMNT" }
            ],
            activeNodes: ["init_qhin", "resp_qhin"],
            radarNodes: ["resp_qhin"],
            nodeStamps: { init_qhin: "XCPD QUERY", resp_qhin: "mTLS OK" },
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCPD Patient Discovery", packetType: "search" }
            ],
            wire: {
              label: "IHE ITI-55 XCPD SOAP Envelope + ITI-40 SAML PurposeOfUse",
              format: "SOAP 1.2 + HL7 v3 PRPA_IN201305UV02 XML",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"\n               xmlns:wsa="http://www.w3.org/2005/08/addressing"\n               xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd"\n               xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"\n               xmlns:hl7="urn:hl7-org:v3"\n               xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\n  <soap:Header>\n    <wsa:Action soap:mustUnderstand="1">urn:hl7-org:v3:PRPA_IN201305UV02:CrossGatewayPatientDiscovery</wsa:Action>\n    <wsa:MessageID>urn:uuid:9b21e400-1a2b-4c3d-8e4f-202611270055</wsa:MessageID>\n    <wsse:Security>\n      <saml:Assertion ID="_tefca-xcpd-01" IssueInstant="2026-11-27T22:45:00Z" Version="2.0">\n        <saml:Issuer>urn:oid:{{sender.oid}}</saml:Issuer>\n        <saml:AttributeStatement>\n          <saml:Attribute Name="urn:oasis:names:tc:xspa:1.0:subject:purposeofuse">\n            <saml:AttributeValue>\n              <hl7:PurposeOfUse xsi:type="hl7:CE" code="T-TRTMNT" codeSystem="2.16.840.1.113883.3.7204.1.5.2.1" codeSystemName="TEFCA Exchange Purpose" displayName="TEFCA Required Treatment"/>\n            </saml:AttributeValue>\n          </saml:Attribute>\n          <saml:Attribute Name="urn:ihe:iti:xca:2010:homeCommunityId">\n            <saml:AttributeValue>urn:oid:{{sender.oid}}</saml:AttributeValue>\n          </saml:Attribute>\n        </saml:AttributeStatement>\n      </saml:Assertion>\n    </wsse:Security>\n  </soap:Header>\n  <soap:Body>\n    <hl7:PRPA_IN201305UV02 ITSVersion="XML_1.0">\n      <hl7:id root="2.16.840.1.113883.3.1001" extension="xcpd-req-8841"/>\n      <hl7:creationTime value="20261127224500"/>\n      <hl7:interactionId root="2.16.840.1.113883.1.6" extension="PRPA_IN201305UV02"/>\n      <hl7:processingCode code="P"/>\n      <hl7:processingModeCode code="T"/>\n      <hl7:acceptAckCode code="AL"/>\n      <hl7:controlActProcess classCode="CACT" moodCode="EVN">\n        <hl7:queryByParameter>\n          <hl7:queryId root="{{sender.oid}}" extension="q-8841"/>\n          <hl7:statusCode code="new"/>\n          <hl7:parameterList>\n            <hl7:livingSubjectAdministrativeGender><hl7:value code="F"/></hl7:livingSubjectAdministrativeGender>\n            <hl7:livingSubjectBirthTime><hl7:value value="19480614"/></hl7:livingSubjectBirthTime>\n            <hl7:livingSubjectName><hl7:value><hl7:family>Doe</hl7:family><hl7:given>Eleanor</hl7:given></hl7:value></hl7:livingSubjectName>\n          </hl7:parameterList>\n        </hl7:queryByParameter>\n      </hl7:controlActProcess>\n    </hl7:PRPA_IN201305UV02>\n  </soap:Body>\n</soap:Envelope>`,
              caption: "Classic XCPD/XCA exchange runs in 3 IHE transactions: (1) ITI-55 Patient Discovery -> (2) ITI-38 Document Query -> (3) ITI-39 Document Retrieve."
            }
          },
          {
            shortLabel: "MPI Match",
            title: "Responding MPI / RLS Matches Local Patient ID",
            protocol: "IHE ITI-55 PRPA_IN201306UV02",
            description:
              "The Responding QHIN or participating organization queries its Record Locator Service (RLS) or Master Patient Index (MPI) using demographic attributes (name, DOB, administrative sex, address). If match confidence meets local policy, it returns `PRPA_IN201306UV02` with `queryResponseCode=\"OK\"` and the correlated local Patient ID and HomeCommunityID.",
            facts: [
              { label: "Actor", value: "Responding MPI / RLS" },
              { label: "Match Rule", value: "Local patient-matching policy & thresholds" },
              { label: "Returned Key", value: "HomeCommunityID + Local Patient ID" },
              { label: "Unmatched", value: "queryResponseCode=\"NF\" (No Match Found)" }
            ],
            activeNodes: ["resp_qhin", "mpi_rls", "receiver_org"],
            radarNodes: ["mpi_rls"],
            nodeStamps: { mpi_rls: "MRN MATCH" },
            activeEdges: [
              { from: "resp_qhin", to: "mpi_rls", flowType: "dir", label: "Demographic Match", packetType: "search" },
              { from: "mpi_rls", to: "resp_qhin", flowType: "ack", label: "MRN + HCID Found", packetType: "check" }
            ],
            wire: {
              label: "IHE ITI-55 XCPD Correlation Response (PRPA_IN201306UV02)",
              format: "HL7 v3 PRPA_IN201306UV02 XML",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<hl7:PRPA_IN201306UV02 xmlns:hl7="urn:hl7-org:v3" ITSVersion="XML_1.0">\n  <hl7:id root="{{receiver.oid}}" extension="xcpd-resp-8841"/>\n  <hl7:creationTime value="20261127224501"/>\n  <hl7:interactionId root="2.16.840.1.113883.1.6" extension="PRPA_IN201306UV02"/>\n  <hl7:processingCode code="P"/>\n  <hl7:processingModeCode code="T"/>\n  <hl7:acceptAckCode code="NE"/>\n  <hl7:acknowledgement><hl7:typeCode code="AA"/></hl7:acknowledgement>\n  <hl7:controlActProcess classCode="CACT" moodCode="EVN">\n    <hl7:subject typeCode="SUBJ">\n      <hl7:registrationEvent classCode="REG" moodCode="EVN">\n        <hl7:statusCode code="active"/>\n        <hl7:subject1 typeCode="SBJ">\n          <hl7:patient classCode="PAT">\n            <hl7:id root="{{receiver.oid}}" extension="MRN-8841209"/>\n            <hl7:statusCode code="active"/>\n          </hl7:patient>\n        </hl7:subject1>\n      </hl7:registrationEvent>\n    </hl7:subject>\n    <hl7:queryAck>\n      <hl7:queryId root="{{sender.oid}}" extension="q-8841"/>\n      <hl7:queryResponseCode code="OK"/>\n      <hl7:resultTotalQuantity value="1"/>\n    </hl7:queryAck>\n  </hl7:controlActProcess>\n</hl7:PRPA_IN201306UV02>`,
              caption: "Patient matching remains an active real-world bottleneck—name changes, nickname/middle-initial drift, missing phone/address, and strict auto-link thresholds routinely reduce recall."
            },
            failureMode: {
              title: "XCPD Zero-Match (`NF`) or False-Match Overlay Suppression",
              symptom: "Minor demographic drift (e.g., maiden name, transposed ZIP, or missing street address) causes the Responding MPI to fall below its conservative auto-match threshold and return `queryResponseCode=\"NF\"` (zero records), or return multiple candidates that QTF policy suppresses to prevent a fatal wrong-patient overlay.",
              owner: "Initiating Org Registration Desk (demographic quality) & Responding Org HIM / EMPI Team",
              format: "HL7 v3 PRPA_IN201306UV02 (queryResponseCode=NF)",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<hl7:PRPA_IN201306UV02 xmlns:hl7="urn:hl7-org:v3" ITSVersion="XML_1.0">\n  <hl7:acknowledgement><hl7:typeCode code="AA"/></hl7:acknowledgement>\n  <hl7:controlActProcess classCode="CACT" moodCode="EVN">\n    <hl7:queryAck>\n      <hl7:queryId root="{{sender.oid}}" extension="q-8841"/>\n      <hl7:queryResponseCode code="NF"/>\n      <hl7:resultTotalQuantity value="0"/>\n    </hl7:queryAck>\n  </hl7:controlActProcess>\n</hl7:PRPA_IN201306UV02>`,
              remediation: "Enrich outbound XCPD parameters with USPS-standardized addresses (Project US@), phone, and prior names; avoid treating `NF` as clinical proof that no external records exist."
            }
          },
          {
            shortLabel: "Doc Query",
            title: "Cross-Community Document Query (ITI-38) & Retrieve (ITI-39)",
            protocol: "IHE ITI-38/39 XCA or QTF v2.1 Facilitated FHIR",
            description:
              "Using the correlated Patient ID, the Initiating QHIN issues an IHE ITI-38 `AdhocQueryRequest` (FindDocuments) followed by IHE ITI-39 `RetrieveDocumentSetRequest` (or Facilitated FHIR under QTF v2.1 / Facilitated FHIR SOP v2.0) to fetch permitted C-CDA or FHIR records from the Responding Org.",
            facts: [
              { label: "Standards", value: "IHE ITI-38 + ITI-39 / Facilitated FHIR" },
              { label: "Payloads", value: "C-CDA R2.1, PDFs, FHIR R4 Resources" },
              { label: "Brokered vs Direct", value: "XCA via QHINs; Facilitated FHIR can go direct" },
              { label: "Push Caveat", value: "QHIN Message Delivery (XDR push) is NOT mandatory to receive" }
            ],
            activeNodes: ["init_qhin", "resp_qhin", "receiver_org"],
            activeEdges: [
              { from: "init_qhin", to: "resp_qhin", flowType: "data", label: "XCA Retrieve Request", packetType: "bundle" },
              { from: "resp_qhin", to: "receiver_org", flowType: "data", label: "Fetch Clinical Docs", packetType: "bundle" }
            ],
            wire: {
              label: "IHE ITI-39 RetrieveDocumentSetRequest SOAP Body",
              format: "SOAP 1.2 + urn:ihe:iti:xds-b:2007 XML",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"\n               xmlns:wsa="http://www.w3.org/2005/08/addressing"\n               xmlns:xdsb="urn:ihe:iti:xds-b:2007">\n  <soap:Header>\n    <wsa:Action soap:mustUnderstand="1">urn:ihe:iti:2007:CrossGatewayRetrieve</wsa:Action>\n    <wsa:MessageID>urn:uuid:3c14a901-7e5f-4b2c-9a10-202611270039</wsa:MessageID>\n  </soap:Header>\n  <soap:Body>\n    <xdsb:RetrieveDocumentSetRequest>\n      <xdsb:DocumentRequest>\n        <xdsb:HomeCommunityId>urn:oid:{{receiver.oid}}</xdsb:HomeCommunityId>\n        <xdsb:RepositoryUniqueId>{{receiver.oid}}.1</xdsb:RepositoryUniqueId>\n        <xdsb:DocumentUniqueId>1.2.840.114350.1.13.5519.2.7.8.688883</xdsb:DocumentUniqueId>\n      </xdsb:DocumentRequest>\n    </xdsb:RetrieveDocumentSetRequest>\n  </soap:Body>\n</soap:Envelope>`,
              caption: "QTF v2.1 bridges widespread IHE XCA document exchange today with Facilitated FHIR APIs (mandating HL7 FAST Security / SSRAA IG 1.1.0 for FHIR registration/auth by Q1 2027 per Facilitated FHIR SOP v2.0)."
            },
            failureMode: {
              title: "XCA Document Query / Retrieve Timeout (`PartialSuccess`)",
              symptom: "During a multi-QHIN fan-out, a slow downstream EHR C-CDA generator or overloaded hospital gateway exceeds the QTF v2.1 response timeout window. The Initiating QHIN returns `PartialSuccess` so the clinician sees records from faster responders while missing a critical recent hospital chart—often without an obvious UI alert.",
              owner: "Responding QHIN Operations & Responding Organization EHR Gateway Team",
              format: "IHE XCA ebXML RegistryResponse (PartialSuccess / Timeout)",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<query:AdhocQueryResponse xmlns:query="urn:oasis:names:tc:ebxml-regrep:xsd:query:3.0"\n                          xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0"\n                          status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:PartialSuccess">\n  <rs:RegistryErrorList highestSeverity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error">\n    <rs:RegistryError errorCode="XDSUnavailableCommunity"\n                      severity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error"\n                      location="urn:oid:{{receiver.oid}}"\n                      codeContext="Responding Gateway timed out after 30s assembling ITI-38/39 C-CDA document set"/>\n  </rs:RegistryErrorList>\n</query:AdhocQueryResponse>`,
              remediation: "Surface `PartialSuccess` community timeout warnings in the EHR external-records banner (never silently treat partial results as complete), pre-cache recent discharge C-CDAs at the responding edge, and enforce asynchronous retry / QTF v2.1 SLA monitoring."
            }
          },
          {
            shortLabel: "Deliver Chart",
            title: "Clinical Records Returned & Reconciled in Workflow",
            protocol: "IHE ITI-39 RetrieveDocumentSetResponse",
            description:
              "The Responding Organization returns permitted clinical payloads inside an MTOM/XOP `RetrieveDocumentSetResponse` through the QHIN chain to the Initiating EHR, where the receiving system must still parse, deduplicate, and surface items for clinician reconciliation into the chart.",
            facts: [
              { label: "Return Path", value: "Responding Org -> QHINs -> Initiator" },
              { label: "Clinical UX", value: "External Records view + reconciliation" },
              { label: "Audit Trail", value: "IHE ATNA / FHIR AuditEvent logged" },
              { label: "Response SLA", value: "Interactive (varies by QHINs & payload)" }
            ],
            activeNodes: ["receiver_org", "resp_qhin", "init_qhin", "sender_org"],
            activeEdges: [
              { from: "receiver_org", to: "resp_qhin", flowType: "ack", label: "C-CDA / FHIR Docs", packetType: "envelope" },
              { from: "resp_qhin", to: "init_qhin", flowType: "ack", label: "Return Clinical Bundle", packetType: "bundle" },
              { from: "init_qhin", to: "sender_org", flowType: "ack", label: "Display in EHR", packetType: "check" }
            ],
            wire: {
              label: "IHE ITI-39 RetrieveDocumentSetResponse (ebXML Success)",
              format: "urn:ihe:iti:xds-b:2007 + ebXML rs:3.0 XML",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<xdsb:RetrieveDocumentSetResponse xmlns:xdsb="urn:ihe:iti:xds-b:2007"\n                                    xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0">\n  <rs:RegistryResponse status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Success"/>\n  <xdsb:DocumentResponse>\n    <xdsb:HomeCommunityId>urn:oid:{{receiver.oid}}</xdsb:HomeCommunityId>\n    <xdsb:RepositoryUniqueId>{{receiver.oid}}.1</xdsb:RepositoryUniqueId>\n    <xdsb:DocumentUniqueId>1.2.840.114350.1.13.5519.2.7.8.688883</xdsb:DocumentUniqueId>\n    <xdsb:mimeType>text/xml</xdsb:mimeType>\n    <xdsb:Document>PD94bWwgdmVyc2lvbj0iMS4wIj8+... [Base64 C-CDA R2.1]</xdsb:Document>\n  </xdsb:DocumentResponse>\n</xdsb:RetrieveDocumentSetResponse>`,
              caption: "Retrieving documents is distinct from semantic interoperability—safe integration into a clinical chart requires deduplication and clinician review."
            },
            failureMode: {
              title: "42 CFR Part 2 / Sensitive-Data Suppression & PartialSuccess",
              symptom: "A behavioral health or SUD encounter protected under 42 CFR Part 2 or state privacy law cannot be released without explicit consent (`Exchange Purposes SOP v5.1 §4.5(a)(i)`). Responding gateways either silently omit the sensitive document or return `PartialSuccess` with a `RegistryError` (causing clinicians to miss critical addiction/psych meds).",
              owner: "Responding Org Privacy Officer & Consent Management / HIE Team",
              format: "IHE ITI-39 PartialSuccess + RegistryError XML",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<xdsb:RetrieveDocumentSetResponse xmlns:xdsb="urn:ihe:iti:xds-b:2007"\n                                    xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0">\n  <rs:RegistryResponse status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:PartialSuccess">\n    <rs:RegistryErrorList highestSeverity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Warning">\n      <rs:RegistryError errorCode="XDSMissingDocument" codeContext="Document withheld per 42 CFR Part 2 / Exchange Purposes SOP §4.5(a)(i) consent policy" severity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Warning"/>\n    </rs:RegistryErrorList>\n  </rs:RegistryResponse>\n</xdsb:RetrieveDocumentSetResponse>`,
              remediation: "Obtain patient 42 CFR Part 2 consent through EHR consent capture workflows and treat TEFCA query results as potentially incomplete for SUD/behavioral health records."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Common Agmt",
            title: "Contractual Trust: Common Agreement v2.1 & 45 CFR Part 172",
            protocol: "Common Agreement v2.1 + 45 CFR Part 172",
            description:
              "TEFCA participation is voluntary, not a universal statutory mandate. 45 CFR Part 172 (HTI-2 TEFCA final rule, effective Jan 15, 2025) codifies federal QHIN governance and appeal procedures, while each Designated QHIN signs Common Agreement v2.1 with the RCE (The Sequoia Project) and maintains HITRUST CSF r2 certification. Separately, 45 CFR §171.403 (TEFCA Manner Exception) cannot be used to divert requests made via 45 CFR §170.215 FHIR APIs.",
            facts: [
              { label: "Federal Reg.", value: "45 CFR Part 172 (QHIN governance; voluntary)" },
              { label: "Contractual Spine", value: "Common Agreement v2.1 §9 + SOPs" },
              { label: "QHIN Security", value: "HITRUST CSF r2 required (Security SOP)" },
              { label: "§171.403(c) Limit", value: "Cannot divert §170.215 FHIR requests to TEFCA" }
            ],
            activeNodes: ["rce_gov", "init_qhin", "resp_qhin", "sender_org", "receiver_org"],
            activeEdges: [
              { from: "rce_gov", to: "init_qhin", flowType: "trust", label: "Common Agreement v2.1", packetType: "cert" },
              { from: "rce_gov", to: "resp_qhin", flowType: "trust", label: "Common Agreement v2.1", packetType: "cert" }
            ],
            wire: {
              label: "Normative Legal & Contractual Layering (45 CFR Parts 171 & 172)",
              format: "Statutory vs. Contractual Governance Map",
              badge: "Illustrative (Abbreviated)",
              code: `STATUTORY / REGULATORY LAYER (Federal Law — Applies by Statute/Rule):\n  - 45 CFR Part 172 (HTI-2): Codifies TEFCA RCE oversight & QHIN designation/appeals\n  - 45 CFR Part 171: Information Blocking Rule (separate from Common Agreement)\n    └─ §171.403 TEFCA Manner Exception: Valid ONLY if (a) both in TEFCA, (b) capable,\n       (c) request is NOT via 45 CFR §170.215 FHIR APIs, (d) fees meet §171.302/303\n\nCONTRACTUAL FLOW-DOWN LAYER (Voluntary — Binds Signatories Only):\n  - RCE (The Sequoia Project) <-> Designated QHINs (Common Agreement v2.1 + QTF v2.1)\n      └─ Flow-down Terms of Participation -> Participants ({{sender.label}}) -> Subparticipants`,
              caption: "Distinguishing federal regulation (45 CFR Parts 171/172) from voluntary contractual flow-downs prevents common compliance misstatements."
            }
          },
          {
            shortLabel: "mTLS PKI",
            title: "RCE PKI & Mutual TLS (mTLS) Between QHINs",
            protocol: "TEFCA PKI + TLS 1.2/1.3 mTLS",
            description:
              "At the transport layer, QHINs authenticate each other over HTTPS using Mutual TLS (mTLS) and X.509 certificates anchored in the TEFCA PKI (QTF v2.1)—proving both client and server identity before clinical queries flow.",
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
              label: "OpenSSL mTLS Handshake Verification (QHIN-to-QHIN)",
              format: "openssl s_client mTLS (TLS 1.3)",
              badge: "Illustrative (Abbreviated)",
              code: `$ openssl s_client -connect qhin-b.tefca.example:443 \\\n    -cert qhin-a-client.pem -key qhin-a-client.key -CAfile tefca-rce-root.pem\n...\nSSL-Session:\n    Protocol  : TLSv1.3\n    Cipher    : TLS_AES_256_GCM_SHA384\n    Peer certificate: CN=qhin-b.tefca.example, O=Peer Designated QHIN\n    Verify return code: 0 (ok)\n    Client Certificate Request: Acceptable client certificate CA names -> CN=TEFCA RCE Production CA`,
              caption: "Unlike typical server-only web HTTPS, mutual TLS authenticates both peer QHIN gateways on every connection."
            }
          },
          {
            shortLabel: "SAML & XP",
            title: "SAML 2.0 Assertion & Exchange Purpose (`T-TRTMNT` vs. `T-TREAT`)",
            protocol: "IHE ITI-40 SAML 2.0 + XP SOP v5.1",
            description:
              "Every TEFCA query carries a signed SAML 2.0 assertion declaring the initiating organization's Community ID and Exchange Purpose under OID `2.16.840.1.113883.3.7204.1.5.2.1`. Under Exchange Purposes SOP v5.1 and Vetting Process XP SOP v2.0, vetted Level 2 `T-TRTMNT` (TEFCA Required Treatment) mandates response (subject to §4.5 exceptions), whereas Level 1 `T-TREAT` is optional.",
            facts: [
              { label: "Required XPs", value: "T-TRTMNT (vetted) & T-IAS (SOP v5.1 Table 1)" },
              { label: "Optional XPs", value: "T-TREAT, Payment, Operations, Public Health" },
              { label: "XP Code OID", value: "2.16.840.1.113883.3.7204.1.5.2.1" },
              { label: "Vetting Rule", value: "Vetting SOP v2.0 (X12/NCPDP evidence by 2027)" }
            ],
            activeNodes: ["sender_org", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "trust", label: "Org Identity + T-TRTMNT", packetType: "token" },
              { from: "init_qhin", to: "resp_qhin", flowType: "trust", label: "Signed SAML Assertion", packetType: "token" }
            ],
            wire: {
              label: "IHE ITI-40 SAML 2.0 Assertion w/ TEFCA T-TRTMNT PurposeOfUse",
              format: "OASIS SAML 2.0 XML (urn:oasis:names:tc:SAML:2.0:assertion)",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"\n                xmlns:hl7="urn:hl7-org:v3"\n                xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n                ID="_saml-tefca-8841" IssueInstant="2026-11-27T22:45:00Z" Version="2.0">\n  <saml:Issuer>urn:oid:{{sender.oid}}</saml:Issuer>\n  <saml:Subject>\n    <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:X509SubjectName">CN=dr.lin,O={{sender.label}}</saml:NameID>\n  </saml:Subject>\n  <saml:Conditions NotBefore="2026-11-27T22:44:00Z" NotOnOrAfter="2026-11-27T22:50:00Z"/>\n  <saml:AuthnStatement AuthnInstant="2026-11-27T22:44:30Z">\n    <saml:AuthnContext><saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:TLSClient</saml:AuthnContextClassRef></saml:AuthnContext>\n  </saml:AuthnStatement>\n  <saml:AttributeStatement>\n    <saml:Attribute Name="urn:oasis:names:tc:xspa:1.0:subject:purposeofuse">\n      <saml:AttributeValue>\n        <hl7:PurposeOfUse xsi:type="hl7:CE" code="T-TRTMNT" codeSystem="2.16.840.1.113883.3.7204.1.5.2.1" displayName="TEFCA Required Treatment"/>\n      </saml:AttributeValue>\n    </saml:Attribute>\n    <saml:Attribute Name="urn:ihe:iti:xca:2010:homeCommunityId">\n      <saml:AttributeValue>urn:oid:{{sender.oid}}</saml:AttributeValue>\n    </saml:Attribute>\n  </saml:AttributeStatement>\n</saml:Assertion>`,
              caption: "Per Vetting Process XP SOP v2.0, `T-TRTMNT` requires QHIN vetting (including X12/NCPDP transaction evidence mandatory Jan 1, 2027) so non-clinical entities cannot abuse mandatory treatment queries."
            },
            failureMode: {
              title: "`T-TRTMNT` vs. `T-TREAT` or Unvetted Exchange Purpose Rejection",
              symptom: "An Initiating Subparticipant asserts `T-TRTMNT` before completing QHIN vetting (not flagged for `T-TRTMNT` in the RCE Directory), or sends legacy HL7 `TREAT` / optional `T-TREAT` when querying a responder configured to honor only vetted `T-TRTMNT`.",
              owner: "Initiating QHIN Onboarding Team & Initiating Org Compliance Lead",
              format: "IHE XCA ebXML RegistryError (Failure)",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<rs:RegistryResponse xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0"\n                     status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Failure">\n  <rs:RegistryErrorList highestSeverity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error">\n    <rs:RegistryError errorCode="XDSRegistryError" codeContext="Initiating node urn:oid:{{sender.oid}} is not authorized for Exchange Purpose T-TRTMNT in RCE Directory" severity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error"/>\n  </rs:RegistryErrorList>\n</rs:RegistryResponse>`,
              remediation: "Complete QHIN `T-TRTMNT` vetting (X12/NCPDP evidence per Vetting SOP v2.0), update the RCE Directory node entry, and configure the EHR gateway to emit OID `2.16.840.1.113883.3.7204.1.5.2.1` code `T-TRTMNT`."
            }
          },
          {
            shortLabel: "Policy Check",
            title: "Responding Node Validates Eligibility, Consent & §4.5 Exceptions",
            protocol: "RCE Directory + XP SOP v5.1 §4.5 Gate",
            description:
              "The Responding QHIN/Node verifies the initiating organization's RCE Directory entry for the claimed Exchange Purpose and applies Exchange Purposes SOP v5.1 §4.5 exceptions (such as `§4.5(a)(i)` prohibited by Applicable Law—42 CFR Part 2, state laws, psychotherapy notes—or `§4.5(a)(vii)` federal CUI restrictions).",
            facts: [
              { label: "Directory Gate", value: "Confirms node is vetted for this XP" },
              { label: "SOP §4.5(a)(i)", value: "42 CFR Part 2, state laws, psychotherapy notes" },
              { label: "Consent Nuance", value: "Varies by law, policy & technical capability" },
              { label: "Fail-Closed", value: "Unauthorized XP returns RegistryError" }
            ],
            activeNodes: ["resp_qhin", "rce_dir", "receiver_org"],
            activeEdges: [
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Verify Org XP Auth", packetType: "search" },
              { from: "resp_qhin", to: "receiver_org", flowType: "trust", label: "Consent & Exception Gate", packetType: "lock" }
            ],
            wire: {
              label: "FHIR R4 AuditEvent Recording Policy Gate Evaluation",
              format: "application/fhir+json (AuditEvent)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "AuditEvent",\n  "id": "tefca-gate-8841",\n  "type": { "system": "http://terminology.hl7.org/CodeSystem/audit-event-type", "code": "rest", "display": "RESTful Operation" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:01Z",\n  "outcome": "0",\n  "outcomeDesc": "RCE Directory verified T-TRTMNT; SOP v5.1 §4.5 privacy screen passed",\n  "purposeOfEvent": [{ "coding": [{ "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-TRTMNT" }] }],\n  "agent": [{ "who": { "identifier": { "system": "urn:ietf:rfc:3986", "value": "urn:oid:{{sender.oid}}" }, "display": "{{sender.label}}" }, "requestor": true }],\n  "source": { "observer": { "display": "Responding QHIN Policy Gate ({{receiver.shortLabel}})" } }\n}`,
              caption: "TEFCA contractual obligations never override federal or state privacy laws—consent and sensitive-data segmentation remain operational requirements at the edge."
            }
          },
          {
            shortLabel: "Audit Trail",
            title: "Audit Records & RCE Compliance Oversight",
            protocol: "IHE ATNA / FHIR AuditEvent",
            description:
              "Participating QHINs and organizations maintain audit records capturing who queried which patient, under what Exchange Purpose, and what was returned—supporting security monitoring, investigation, and RCE compliance oversight under Common Agreement v2.1.",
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
              label: "FHIR R4 AuditEvent for Completed TEFCA Retrieve",
              format: "application/fhir+json (AuditEvent)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "AuditEvent",\n  "id": "tefca-xca-8841",\n  "type": { "system": "http://dicom.nema.org/resources/ontology/DCM", "code": "110106", "display": "Export" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:02Z",\n  "outcome": "0",\n  "purposeOfEvent": [{ "coding": [{ "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-TRTMNT" }] }],\n  "agent": [{ "who": { "display": "{{sender.label}} ({{sender.oid}})" }, "requestor": true }],\n  "source": { "observer": { "display": "{{receiver.label}} ({{receiver.oid}})" } },\n  "entity": [{ "what": { "reference": "Patient/MRN-8841209" } }]\n}`,
              caption: "Consistent audit records support ongoing monitoring, security investigation, and RCE dispute resolution across TEFCA."
            }
          }
        ],
        directory: [
          {
            shortLabel: "QHIN Reg.",
            title: "RCE Directory Service Lists Designated QHIN Nodes",
            protocol: "RCE Directory Service (FHIR R4)",
            description:
              "The RCE Directory Service contains required organizational and technical entries for TEFCA Nodes—including 11 Designated QHINs (as of Nov 2026), gateway endpoints, HomeCommunityID OIDs, and supported profiles (XCPD/XCA and Facilitated FHIR)—modeled as standard FHIR R4 `Organization` and `Endpoint` resources. Unlike clinician directories, the RCE Directory is strictly an organizational Node directory (no provider specialties, insurance panels, or Direct addresses).",
            facts: [
              { label: "Live Scale (Nov 2026)", value: "11 QHINs · 24,500+ orgs · 107,000+ connections" },
              { label: "Cumulative Volume", value: "2B+ documents shared since Dec 2023" },
              { label: "Core Entries", value: "FHIR Organization + Endpoint + XP extensions" },
              { label: "Scope Caveat", value: "Org Node directory—not a clinician directory" }
            ],
            activeNodes: ["rce_gov", "rce_dir"],
            activeEdges: [
              { from: "rce_gov", to: "rce_dir", flowType: "dir", label: "Register QHIN Nodes", packetType: "cert" }
            ],
            wire: {
              label: "FHIR R4 Organization Resource (RCE Directory QHIN Node)",
              format: "application/fhir+json (Organization)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Organization",\n  "id": "qhin-example-01",\n  "active": true,\n  "identifier": [\n    { "system": "urn:ietf:rfc:3986", "value": "urn:oid:2.16.840.1.113883.3.9900" }\n  ],\n  "type": [\n    {\n      "coding": [\n        { "system": "http://terminology.hl7.org/CodeSystem/organization-type", "code": "bus", "display": "Non-Healthcare Business or Corporation" }\n      ],\n      "text": "Qualified Health Information Network"\n    }\n  ],\n  "name": "Example Designated QHIN",\n  "endpoint": [\n    { "reference": "Endpoint/qhin-xcpd-01", "display": "IHE ITI-55 XCPD Gateway" },\n    { "reference": "Endpoint/qhin-xca-01", "display": "IHE ITI-38/39 XCA Gateway" }\n  ]\n}`,
              caption: "In valid FHIR R4 `Organization`, `endpoint` holds `Reference(Endpoint)` objects rather than raw URL strings, and TEFCA role/XP flags use standard `type` or `extension` elements."
            }
          },
          {
            shortLabel: "Hierarchy",
            title: "QHINs Maintain Participant & Subparticipant Node Entries",
            protocol: "QHIN -> RCE Directory Updates",
            description:
              "Each QHIN onboards and maintains required directory entries for its connected Participants and Subparticipants (linking child nodes via `Organization.partOf` and declaring vetted Exchange Purposes). As of Nov 2026, RCE & ASTP/ONC report 24,500+ live organizations (including 5 federal agencies such as VA and DoW) spanning 107,000+ unique connections across hospitals, clinics, LTPAC facilities, and public health authorities—tracked publicly via the TEFCA Map and ONC's monthly TEFCA by the Numbers dashboard.",
            facts: [
              { label: "Live Footprint", value: "24,500+ orgs (incl. 5 federal agencies)" },
              { label: "Unique Connections", value: "107,000+ sites (acute, amb., LTPAC, PH)" },
              { label: "Hierarchy Link", value: "FHIR Organization.partOf + HCID OID / NPI" },
              { label: "Public Trackers", value: "RCE TEFCA Map & ONC TEFCA by the Numbers" }
            ],
            activeNodes: ["sender_org", "init_qhin", "receiver_org", "resp_qhin", "rce_dir"],
            activeEdges: [
              { from: "sender_org", to: "init_qhin", flowType: "dir", label: "Register Node", packetType: "search" },
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Publish Entries", packetType: "bundle" },
              { from: "receiver_org", to: "resp_qhin", flowType: "dir", label: "Register Node", packetType: "search" },
              { from: "resp_qhin", to: "rce_dir", flowType: "dir", label: "Publish Entries", packetType: "bundle" }
            ],
            wire: {
              label: "FHIR R4 Subparticipant Organization Entry (partOf + XP Extension)",
              format: "application/fhir+json (Organization)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Organization",\n  "id": "subpart-{{receiver.slug}}",\n  "active": true,\n  "extension": [\n    {\n      "url": "https://rce.sequoiaproject.org/fhir/StructureDefinition/tefca-exchange-purpose",\n      "valueCodeableConcept": {\n        "coding": [\n          { "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-TRTMNT" },\n          { "system": "urn:oid:2.16.840.1.113883.3.7204.1.5.2.1", "code": "T-IAS" }\n        ]\n      }\n    }\n  ],\n  "identifier": [\n    { "system": "urn:ietf:rfc:3986", "value": "urn:oid:{{receiver.oid}}" },\n    { "system": "http://hl7.org/fhir/sid/us-npi", "value": "1982736451" }\n  ],\n  "name": "{{receiver.label}}",\n  "partOf": { "reference": "Organization/qhin-example-01" }\n}`,
              caption: "Smaller ambulatory and LTPAC organizations typically onboard as Subparticipants (`partOf`) through an EHR vendor QHIN or regional HIE rather than integrating with the RCE directly."
            }
          },
          {
            shortLabel: "Distribution",
            title: "Directory Entries Distributed to QHINs for Local Routing",
            protocol: "RCE Directory Service Requirements Policy SOP",
            description:
              "RCE Directory Service entries are distributed to Designated QHINs in accordance with the RCE Directory Service Requirements Policy SOP, allowing QHINs to combine shared directory data with local routing caches without introducing a live single point of failure on every clinical query.",
            facts: [
              { label: "Architecture", value: "Shared RCE directory + local QHIN cache" },
              { label: "Resilience", value: "No live RCE bottleneck per clinical query" },
              { label: "Distribution", value: "Delta sync per RCE Directory Policy SOP" },
              { label: "Usage", value: "Peer routing + XP authorization checks" }
            ],
            activeNodes: ["rce_dir", "init_qhin", "resp_qhin"],
            activeEdges: [
              { from: "rce_dir", to: "init_qhin", flowType: "dir", label: "Distribute Entries", packetType: "bundle" },
              { from: "rce_dir", to: "resp_qhin", flowType: "dir", label: "Distribute Entries", packetType: "bundle" }
            ],
            wire: {
              label: "Delta Directory Sync Request & Bundle Response",
              format: "HTTP GET + application/fhir+json",
              badge: "Schema-Valid (Redacted)",
              code: `GET /rce-directory/fhir/Organization?_lastUpdated=gt2026-11-27T21:00:00Z&_include=Organization:endpoint HTTP/1.1\nHost: directory.rce.sequoiaproject.org\nAccept: application/fhir+json\n\n{\n  "resourceType": "Bundle",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "https://directory.rce.sequoiaproject.org/fhir/Organization/subpart-{{receiver.slug}}",\n      "resource": { "resourceType": "Organization", "id": "subpart-{{receiver.slug}}", "active": true, "name": "{{receiver.label}}" }\n    }\n  ]\n}`,
              caption: "Local caching keeps clinical queries fast and resilient while propagating updated Node entries and revocations."
            },
            failureMode: {
              title: "Stale RCE Directory Cache or Revoked Node Certificate",
              symptom: "A Responding QHIN rotates its endpoint URL or revokes a suspended Subparticipant, but an Initiating QHIN continues routing against a stale local directory cache—causing an `XDSUnknownCommunity` error or mTLS certificate rejection.",
              owner: "Initiating QHIN Operations & RCE Directory Service Desk",
              format: "IHE XCA ebXML RegistryError (XDSUnknownCommunity)",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<rs:RegistryResponse xmlns:rs="urn:oasis:names:tc:ebxml-regrep:xsd:rs:3.0"\n                     status="urn:oasis:names:tc:ebxml-regrep:ResponseStatusType:Failure">\n  <rs:RegistryErrorList highestSeverity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error">\n    <rs:RegistryError errorCode="XDSUnknownCommunity" codeContext="Target HomeCommunityId urn:oid:{{receiver.oid}} is inactive or unrecognized at peer gateway" severity="urn:oasis:names:tc:ebxml-regrep:ErrorSeverityType:Error"/>\n  </rs:RegistryErrorList>\n</rs:RegistryResponse>`,
              remediation: "Enforce automated RCE Directory delta polling within SOP SLA windows and alert on repeated `XDSUnknownCommunity` or TLS handshake errors."
            }
          },
          {
            shortLabel: "Endpoint Map",
            title: "Resolving Node Identifiers to Technical Endpoints",
            protocol: "HomeCommunityID -> XCA / Facilitated FHIR URL",
            description:
              "For XCPD/XCA exchange, the Initiating QHIN routes to target peer QHIN endpoints; for QTF v2.1 Facilitated FHIR, RCE Directory `Endpoint` entries resolve participating FHIR R4 service base URLs (using HL7 FAST Security / SSRAA IG 1.1.0 for trust and registration).",
            facts: [
              { label: "XCA Routing", value: "Routes to target Peer QHIN Gateway" },
              { label: "Facilitated FHIR", value: "Resolves participating FHIR Base URL" },
              { label: "Key Identifier", value: "HomeCommunityID (OID)" },
              { label: "SOP Alignment", value: "Facilitated FHIR SOP v2.0 (SSRAA 1.1.0)" }
            ],
            activeNodes: ["init_qhin", "rce_dir", "resp_qhin"],
            activeEdges: [
              { from: "init_qhin", to: "rce_dir", flowType: "dir", label: "Lookup Node / URL", packetType: "search" },
              { from: "init_qhin", to: "resp_qhin", flowType: "dir", label: "Resolved Gateway", packetType: "bundle" }
            ],
            wire: {
              label: "FHIR R4 Endpoint Resource (Facilitated FHIR Base URL)",
              format: "application/fhir+json (Endpoint)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Endpoint",\n  "id": "tefca-fhir-{{receiver.slug}}",\n  "status": "active",\n  "connectionType": {\n    "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type",\n    "code": "hl7-fhir-rest"\n  },\n  "name": "{{receiver.label}} TEFCA Facilitated FHIR R4 Endpoint",\n  "payloadType": [\n    { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }\n  ],\n  "payloadMimeType": ["application/fhir+json"],\n  "address": "{{receiver.fhirEndpoint}}"\n}`,
              caption: "One shared Node directory models both established XCPD/XCA gateways and emerging Facilitated FHIR endpoints."
            }
          },
          {
            shortLabel: "Record Locate",
            title: "Distributed Record Location via Local MPI / RLS",
            protocol: "Federated Patient Index (No Central PHI DB)",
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
              label: "IHE ITI-38 AdhocQueryRequest (FindDocuments After MPI Match)",
              format: "ebXML query:3.0 XML (IHE ITI-38)",
              badge: "Schema-Valid (Redacted)",
              code: `<?xml version="1.0" encoding="UTF-8"?>\n<query:AdhocQueryRequest xmlns:query="urn:oasis:names:tc:ebxml-regrep:xsd:query:3.0"\n                         xmlns:rim="urn:oasis:names:tc:ebxml-regrep:xsd:rim:3.0">\n  <query:ResponseOption returnComposedObjects="true" returnType="LeafClass"/>\n  <rim:AdhocQuery id="urn:uuid:14d4debf-8f97-4251-9a74-a90016b0af0d" home="urn:oid:{{receiver.oid}}">\n    <rim:Slot name="$XDSDocumentEntryPatientId">\n      <rim:ValueList><rim:Value>'MRN-8841209^^^&amp;{{receiver.oid}}&amp;ISO'</rim:Value></rim:ValueList>\n    </rim:Slot>\n    <rim:Slot name="$XDSDocumentEntryStatus">\n      <rim:ValueList><rim:Value>('urn:oasis:names:tc:ebxml-regrep:StatusType:Approved')</rim:Value></rim:ValueList>\n    </rim:Slot>\n  </rim:AdhocQuery>\n</query:AdhocQueryRequest>`,
              caption: "Separating Node discovery (RCE Directory) from local patient matching (MPI/RLS -> ITI-38 FindDocuments) avoids a centralized national PHI database while introducing demographic matching trade-offs."
            },
            failureMode: {
              title: "Pediatric & Low-Demographic Match Failure (Newborns, Twins & Sparse Profiles)",
              symptom: "Cross-org XCPD/MPI matching fails at disproportionately high rates for pediatric and low-signal charts: newborns registered under placeholder names (`Baby Boy`/`Baby Girl`), twins sharing DOB + surname + address + guardian phone, minors without independent phone/SSN, or children in foster/blended households with changing surnames. Responding MPIs intentionally suppress ambiguous multi-candidate matches (`NF`/`QE`) to avoid catastrophic sibling chart overlays.",
              owner: "Initiating & Responding Organization HIM / EMPI Governance Teams",
              format: "HL7 v3 PRPA_IN201306UV02 (XCPD Pediatric Ambiguity / No Match)",
              artifact: `<?xml version="1.0" encoding="UTF-8"?>\n<PRPA_IN201306UV02 xmlns="urn:hl7-org:v3" ITSVersion="XML_1.0">\n  <id root="2.16.840.1.113883.3.1001.99" extension="xcpd-peds-nomatch-409"/>\n  <acknowledgement>\n    <typeCode code="AA"/>\n    <acknowledgementDetail typeCode="W">\n      <code code="AMBIGUOUS_PEDIATRIC_MATCH"/>\n      <text>Suppressed: 2 twin/newborn candidates share DOB, surname, and guardian address (placeholder given name 'Baby Boy'); manual HIM verification required</text>\n    </acknowledgementDetail>\n  </acknowledgement>\n  <controlActProcess classCode="CACT" moodCode="EVN">\n    <queryAck>\n      <queryResponseCode code="NF"/>\n      <resultTotalQuantity value="0"/>\n    </queryAck>\n  </controlActProcess>\n</PRPA_IN201306UV02>`,
              remediation: "Adopt HL7 Pediatric/Newborn naming updates promptly after birth registration, transmit birth-order (`multipleBirthInd`/`multipleBirthOrder`), mother's maiden name, and guardian contact traits where supported, and fall back to Direct or verified phone/HIM release for newborn/twin transfers."
            }
          }
        ]
      }
    },

    fhir: {
      id: "fhir",
      name: "FHIR APIs",
      chip: "HL7 FHIR R4 • App-to-EHR REST",
      headline: "Discrete Resource APIs (Mostly 3rd-Party Apps & Patient Access → EHR)",
      summaries: {
        data: "RESTful JSON API framework (HL7 FHIR R4 + US Core for USCDI, Bulk $export, Subscriptions). In production today, FHIR is overwhelmingly App-to-EHR (3rd-party clinical point solutions, SMART apps, patient apps)—direct EHR-to-EHR exchange remains rare until TEFCA Facilitated FHIR matures.",
        trust: "HTTPS (modern TLS) with OAuth 2.0 / SMART App Launch v2 and SMART Backend Services (note: ONC §170.315(g)(10) certifies Backend Services for Bulk FHIR $export; cross-org single-patient queries require bilateral app marketplace registration or a UDAP trust network).",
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
          desc: "Developers of §170.315(g)(10) certified API technology publish FHIR R4 service base URLs (surfaced via CHPL and polled every 24 hours by ONC Lantern), alongside CMS NPPES and emerging HL7 FAST National Directory (NDH) services.",
          meta: {
            "Lantern Scale (Nov 2026)": "~80,550 CHPL-listed endpoints across 201 certified EHR developers (99.3% HTTP 200, 99.0% FHIR R4, 66.8% SMART config)",
            "Count Caveat": "Reflects publishing architecture (per-practice vs. per-health-system URLs), not EHR market share",
            "Protocols": "45 CFR §170.404(b)(2) FHIR Bundles, /.well-known/smart-configuration, /metadata",
            "Knowability Gap": "Lantern HTTP 200 proves /metadata responds—not that OAuth app approval or B2B access is open."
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
          pill: "3rd-Party FHIR App",
          title: "3rd-Party App / Point Solution",
          subtitle: "SMART / Care-Coord / AI / Middleware",
          desc: "In real-world production, most FHIR traffic originates from 3rd-party clinical apps and point solutions (care coordination, ambient AI, prior auth, CDS, population health, or embedded SMART apps registered in an EHR vendor marketplace like Epic Showroom, Oracle Code, or athenahealth Marketplace)—not direct EHR-to-EHR calls.",
          meta: {
            "Common Point Solutions": "Care-Coordination Platforms, Ambient AI Scribes, Prior Auth / CDS, Population Health & Embedded SMART Apps",
            "How They Connect": "Bilateral registration in EHR vendor app marketplaces (or emerging HL7 FAST UDAP / TEFCA Facilitated FHIR)",
            "Protocols": "HTTPS (modern TLS), RESTful FHIR R4 (GET/POST/PUT), Bulk FHIR ($export), Subscriptions",
            "Read vs Write": "Production FHIR is overwhelmingly App-to-EHR read/pull; direct cross-org EHR write-back is rare."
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
          pill: "Care Team (via App)",
          title: "Consuming Care Team",
          subtitle: "Using 3rd-Party App / SMART View",
          desc: "Direct EHR-to-EHR FHIR between unaffiliated care organizations is rare today. Instead, clinicians typically consume another EHR's FHIR data through a 3rd-party point solution, care-coordination platform, or embedded SMART app registered with the target EHR developer.",
          meta: {
            "Real-World Pattern": "App-to-EHR (via 3rd-party point solution), NOT native EHR-to-EHR FHIR",
            "Org-to-Org Alternative": "TEFCA / Carequality (XCPD/XCA), DirectTrust, and HL7 v2 ADTs carry most direct org-to-org traffic today",
            "Value": "Surfaces discrete coded JSON fields (meds, labs, allergies) inside point solutions."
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
              "A clinical trigger (chart open, care transition, or FHIR Subscription notification) prompts the Consuming Organization's FHIR Client to pull targeted, discrete FHIR R4 resources profiled by US Core (for USCDI data classes) rather than a monolithic document.",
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
              label: "FHIR R4 Parameters Request for Cross-Org Patient/$match",
              format: "application/fhir+json (Parameters)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Parameters",\n  "parameter": [\n    {\n      "name": "resource",\n      "resource": {\n        "resourceType": "Patient",\n        "name": [{ "use": "official", "family": "Doe", "given": ["Eleanor"] }],\n        "gender": "female",\n        "birthDate": "1948-06-14",\n        "address": [{ "postalCode": "44106", "country": "US" }]\n      }\n    },\n    { "name": "onlyCertainMatches", "valueBoolean": true },\n    { "name": "count", "valueInteger": 5 }\n  ]\n}`,
              caption: "Note: US Core R4 uses `MedicationRequest` (not `MedicationStatement`) for active and historical medications, and cross-org queries must first resolve the target server's local `Patient.id`."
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
              label: "SMART App Launch v2 `.well-known/smart-configuration` JSON",
              format: "HTTP 200 application/json",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "issuer": "{{receiver.fhirEndpoint}}",\n  "authorization_endpoint": "{{receiver.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "jwks_uri": "{{receiver.fhirEndpoint}}/.well-known/jwks.json",\n  "grant_types_supported": ["authorization_code", "client_credentials"],\n  "code_challenge_methods_supported": ["S256"],\n  "token_endpoint_auth_methods_supported": ["private_key_jwt"],\n  "token_endpoint_auth_signing_alg_values_supported": ["RS384", "ES384"],\n  "scopes_supported": ["openid", "fhirUser", "launch/patient", "offline_access", "patient/*.rs", "system/Patient.rs", "system/MedicationRequest.rs"],\n  "capabilities": ["launch-standalone", "client-confidential-asymmetric", "permission-v2", "permission-patient", "permission-user"]\n}`,
              caption: "Self-describing `.well-known/smart-configuration` documents let clients verify live OAuth endpoints, PKCE support, and asymmetric signing algorithms (`RS384`/`ES384`)."
            }
          },
          {
            shortLabel: "OAuth Token",
            title: "Obtain Scoped Access Token (Bilateral or UDAP Trust Required)",
            protocol: "OAuth 2.0 + private_key_jwt (RFC 7523)",
            description:
              "For system-to-system exchange (SMART Backend Services), the client signs a short-lived JWT with its private key to obtain a Bearer token. Key reality: ONC `45 CFR §170.315(g)(10)` certifies `client_credentials` for Bulk FHIR (`$export`), NOT turnkey ad-hoc cross-org single-patient queries—outside bilateral EHR app registration or a UDAP trust network (like TEFCA Facilitated FHIR), two unaffiliated orgs cannot simply call each other's FHIR APIs.",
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
              label: "RFC 7523 SMART Backend Services Token Request",
              format: "HTTP POST application/x-www-form-urlencoded",
              badge: "Illustrative (Abbreviated)",
              code: `POST /oauth2/token HTTP/1.1\nHost: fhir.receiver.example\nContent-Type: application/x-www-form-urlencoded\nAccept: application/json\n\ngrant_type=client_credentials\n&scope=system%2FPatient.rs%20system%2FMedicationRequest.rs\n&client_assertion_type=urn%3Aietf%3Aparams%3Aoauth%3Aclient-assertion-type%3Ajwt-bearer\n&client_assertion=eyJhbGciOiJSUzM4NCIsInR5cCI6IkpXVCIsImtpZCI6ImtleS0xIn0.eyJpc3MiOiJjbGllbnQtMDEiLCJzdWIiOiJjbGllbnQtMDEiLCJhdWQiOiJodHRwczovL2ZoaXIucmVjZWl2ZXIuZXhhbXBsZS9vYXV0aDIvdG9rZW4iLCJqdGkiOiI5YzJmOGExZSIsImV4cCI6MTc5NTgzODAwMH0.[AbbreviatedSig]`,
              caption: "Because ONC §170.315(g)(10) only mandates Backend Services for Bulk FHIR (`$export`), scalable cross-org single-patient FHIR depends on bilateral registration or UDAP / TEFCA Facilitated FHIR."
            },
            failureMode: {
              title: "N×M Bilateral Registration Wall & `g(10)` B2B Scope Rejection",
              symptom: "An unaffiliated clinic or LTPAC platform attempts to request single-patient `system/MedicationRequest.rs` scopes against a Health System's `§170.315(g)(10)` endpoint without prior bilateral vendor-portal approval or UDAP trust—or requests single-patient B2B scopes from a Bulk-only backend client.",
              owner: "Initiating Org Integration Team & Receiving EHR Developer / App Marketplace",
              format: "RFC 6749 OAuth 2.0 Error JSON (HTTP 400/401)",
              artifact: `HTTP/1.1 400 Bad Request\nContent-Type: application/json\nCache-Control: no-store\n\n{\n  "error": "invalid_scope",\n  "error_description": "Client is not bilaterally registered or UDAP-authorized for cross-org single-patient system/*.rs scopes; g(10) backend client_credentials limited to Bulk $export."\n}`,
              remediation: "Register bilaterally in the target EHR developer's marketplace (often incurring vendor fees/BAA review), or onboard into a UDAP trust community such as TEFCA Facilitated FHIR (SSRAA IG 1.1.0)."
            }
          },
          {
            shortLabel: "Match & Query",
            title: "Cross-Org Patient Match (`$match`) Then RESTful Resource Query",
            protocol: "HTTPS (Modern TLS) + FHIR R4",
            description:
              "Before fetching clinical records, the initiating org must first discover the target server's local `Patient.id` via `GET /Patient?...` or `POST /Patient/$match`—a major operational gap in direct cross-org FHIR (and a core reason TEFCA XCPD / Facilitated FHIR exists). Once matched, the client calls the FHIR service base URL over HTTPS.",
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
              label: "FHIR R4 `$match` Response Bundle Followed by Clinical Query",
              format: "HTTP GET + application/fhir+json",
              badge: "Schema-Valid (Redacted)",
              code: `GET {{receiver.fhirEndpoint}}/MedicationRequest?patient=pat-8841&intent=order&status=active HTTP/1.1\nAuthorization: Bearer tok_example_backend_scoped\nAccept: application/fhir+json; fhirVersion=4.0\n\n{\n  "resourceType": "Bundle",\n  "id": "match-resp-8841",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "{{receiver.fhirEndpoint}}/Patient/pat-8841",\n      "resource": {\n        "resourceType": "Patient",\n        "id": "pat-8841",\n        "name": [{ "family": "Doe", "given": ["Eleanor"] }],\n        "gender": "female",\n        "birthDate": "1948-06-14"\n      },\n      "search": { "mode": "match", "score": 0.98 }\n    }\n  ]\n}`,
              caption: "Without a shared national patient ID, cross-org FHIR requires demographic search or `Patient/$match` (which many `g(10)` servers do not even implement) before querying clinical resources."
            },
            failureMode: {
              title: "FHIR Cross-Org `Patient/$match` Unsupported or Zero-Match Gap",
              symptom: "Target EHR server does not implement `POST /Patient/$match` (not mandatory under `§170.315(g)(10)`) and returns `404`/`501`, or demographic search returns zero results / ambiguous multiple matches (`total: 0` or `total > 1`), stalling the clinical query.",
              owner: "Target EHR Developer (API capability) & Initiating Org Integration Architect",
              format: "FHIR R4 OperationOutcome (HTTP 404/422)",
              artifact: `{\n  "resourceType": "OperationOutcome",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "not-supported",\n      "diagnostics": "Operation Patient/$match is not implemented on this §170.315(g)(10) server; cross-org MPI correlation requires TEFCA XCPD or Facilitated FHIR IDI profile."\n    }\n  ]\n}`,
              remediation: "Inspect `CapabilityStatement.rest.resource[Patient].operation` before calling `$match`, fall back to `GET /Patient?family=&given=&birthdate=` with strict disambiguation, or use TEFCA XCPD / HL7 Identity Matching (IDI) IG."
            }
          },
          {
            shortLabel: "EHR Map",
            title: "Source EHR Maps Clinical Data to US Core / FHIR R4",
            protocol: "EHR Facade -> US Core R4",
            description:
              "After verifying the Bearer token, scopes, and local privacy policies, the FHIR server queries the Source Organization's EHR and serializes internal tables into FHIR R4 resources conforming to US Core (and rare early-adoption PACIO profiles in select LTPAC pilots).",
            facts: [
              { label: "Data Source", value: "{{receiver.label}} ({{receiver.edgeSystem}})" },
              { label: "Profiles", value: "US Core (for USCDI) & opt. PACIO" },
              { label: "Terminologies", value: "RxNorm, SNOMED CT, LOINC, ICD-10" },
              { label: "Policy Filter", value: "Enforces scopes & sensitive-data rules" }
            ],
            activeNodes: ["fhir_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_server", to: "receiver_org", flowType: "data", label: "Query EHR Store", packetType: "search" },
              { from: "receiver_org", to: "fhir_server", flowType: "ack", label: "US Core JSON Resources", packetType: "json" }
            ],
            wire: {
              label: "Validator-Grade US Core R4 `MedicationRequest` Resource",
              format: "application/fhir+json (US Core MedicationRequest)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "MedicationRequest",\n  "id": "medrx-5092",\n  "meta": {\n    "profile": ["http://hl7.org/fhir/us/core/StructureDefinition/us-core-medicationrequest"]\n  },\n  "status": "active",\n  "intent": "order",\n  "medicationCodeableConcept": {\n    "coding": [\n      {\n        "system": "http://www.nlm.nih.gov/research/umls/rxnorm",\n        "code": "197361",\n        "display": "Amlodipine 5 MG Oral Tablet"\n      }\n    ],\n    "text": "Amlodipine 5 MG Oral Tablet"\n  },\n  "subject": { "reference": "Patient/pat-8841", "display": "Eleanor Doe" },\n  "authoredOn": "2026-11-20T14:30:00Z",\n  "requester": { "reference": "Practitioner/prac-104", "display": "Dr. Sarah Lin, MD" },\n  "dosageInstruction": [{ "text": "Take 1 tablet by mouth once daily" }]\n}`,
              caption: "Includes all mandatory US Core R4 `MedicationRequest` elements (`status`, `intent`, `medication[x]`, `subject`, `authoredOn`, `requester`) so it passes HL7 FHIR Validator checks."
            },
            failureMode: {
              title: "Requested Clinical Data Domain Not Available or Unsupported",
              symptom: "Even on an ONC `§170.315(g)(10)` certified server, requesting clinical domains outside the EHR's certified USCDI baseline—such as PACIO Functional/Cognitive Status, Advance Directives, specialty oncology staging, SDOH assessments, or local EHR flowsheet rows—returns `HTTP 404` (`not-supported`) or a deceptive `HTTP 200` empty searchset (`total: 0`) indistinguishable from 'patient has no history in this domain.'",
              owner: "Source EHR Vendor Product Team & Consuming App Architect",
              format: "HTTP 404 FHIR OperationOutcome (Unsupported Domain / Profile)",
              artifact: `{\n  "resourceType": "OperationOutcome",\n  "id": "domain-not-supported-404",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "not-supported",\n      "details": {\n        "text": "Requested FHIR resource or profile domain is not implemented by this EHR gateway"\n      },\n      "diagnostics": "GET {{receiver.fhirEndpoint}}/Observation?patient=pat-8841&category=functioning (PACIO Functional Status) is not supported under this server's current US Core / USCDI release"\n    }\n  ]\n}`,
              remediation: "Inspect `/metadata` (`CapabilityStatement.rest.resource` + `supportedProfile`) before querying specialty domains, distinguish 'domain unsupported' from 'no clinical data recorded' in the app UI, and fall back to `DocumentReference` C-CDA notes when discrete resources are absent."
            }
          },
          {
            shortLabel: "Ingest JSON",
            title: "Discrete Bundle Returned for Clinical Review",
            protocol: "HTTP 200 FHIR Bundle (searchset)",
            description:
              "The FHIR R4 server returns the structured JSON `Bundle` (`type: \"searchset\"`) over HTTPS. The Consuming Organization displays it in a SMART app or reconciliation workflow—reducing manual PDF re-entry, though true cross-org structured write-back into another EHR remains rare in production.",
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
              label: "Validator-Grade FHIR R4 `Bundle` (`searchset`) Response",
              format: "HTTP 200 application/fhir+json",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Bundle",\n  "id": "medrx-search-8841",\n  "type": "searchset",\n  "total": 1,\n  "link": [\n    { "relation": "self", "url": "{{receiver.fhirEndpoint}}/MedicationRequest?patient=pat-8841&status=active" }\n  ],\n  "entry": [\n    {\n      "fullUrl": "{{receiver.fhirEndpoint}}/MedicationRequest/medrx-5092",\n      "resource": {\n        "resourceType": "MedicationRequest",\n        "id": "medrx-5092",\n        "status": "active",\n        "intent": "order",\n        "medicationCodeableConcept": {\n          "coding": [{ "system": "http://www.nlm.nih.gov/research/umls/rxnorm", "code": "197361", "display": "Amlodipine 5 MG Oral Tablet" }]\n        },\n        "subject": { "reference": "Patient/pat-8841" },\n        "authoredOn": "2026-11-20T14:30:00Z",\n        "requester": { "reference": "Practitioner/prac-104" }\n      },\n      "search": { "mode": "match" }\n    }\n  ]\n}`,
              caption: "Structured FHIR APIs power modern care apps, med reconciliation, and Bulk FHIR analytics, while clinical safety still demands deduplication and clinician review."
            },
            failureMode: {
              title: "No Write-Back Support (`HTTP 405` / Read-Only `g(10)` Gateway)",
              symptom: "A 3rd-party care-coordination, ambient AI, or referral app attempts to `POST` or `PUT` a reconciled `MedicationRequest`, `CarePlan`, or `ServiceRequest` back into the source EHR. Because ONC `§170.315(g)(10)` only requires read/search (`*.rs`), most production EHR FHIR gateways reject structured clinical writes with `HTTP 405 Method Not Allowed` or `HTTP 403` (`insufficient_scope`), leaving clinicians stuck copying data manually.",
              owner: "Source EHR Developer Marketplace & Provider IT Governance",
              format: "HTTP 405 FHIR OperationOutcome (Write-Back Rejected)",
              artifact: `{\n  "resourceType": "OperationOutcome",\n  "id": "writeback-not-allowed-405",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "not-supported",\n      "details": {\n        "text": "HTTP 405 Method Not Allowed — Structured FHIR write-back is disabled on this read-only g(10) gateway"\n      },\n      "diagnostics": "POST {{receiver.fhirEndpoint}}/MedicationRequest rejected: only read/search interactions are enabled; clinical write-back requires vendor-proprietary API approval or DocumentReference intake"\n    }\n  ]\n}`,
              remediation: "Check `CapabilityStatement.rest.resource.interaction` for `create`/`update` support upfront; where structured write-back is unavailable, target vendor-approved `DocumentReference` note-filing APIs, Direct inbox handoff, or embedded SMART review workflows."
            }
          }
        ],
        trust: [
          {
            shortLabel: "Registration",
            title: "App Trust: Bilateral Registration vs. HL7 FAST UDAP",
            protocol: "OAuth Reg / HL7 FAST UDAP Security IG",
            description:
              "Historically, cross-org FHIR required bilateral app registration on each EHR vendor's portal (O(N×M) friction). HL7 FAST UDAP Dynamic Client Registration (mandated for TEFCA Facilitated FHIR by Q1 2027 per Facilitated FHIR SOP v2.0 / SSRAA IG 1.1.0) uses an X.509 certificate (`x5c`) from a shared Trust Community to sign a `software_statement` JWT carrying all required client metadata.",
            facts: [
              { label: "Bilateral Model", value: "Manual per-vendor portal registration (N×M)" },
              { label: "Scaled Model", value: "HL7 FAST UDAP Dynamic Client Registration" },
              { label: "Trust Anchor", value: "X.509 Trust Community (e.g., TEFCA SSRAA)" },
              { label: "Normative Rule", value: "Outer body carries ONLY software_statement, udap, certifications" }
            ],
            activeNodes: ["ca_udap", "fhir_client", "auth_server"],
            activeEdges: [
              { from: "ca_udap", to: "fhir_client", flowType: "trust", label: "Issue UDAP X.509 Cert", packetType: "cert" },
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "UDAP Dynamic Register", packetType: "token" }
            ],
            wire: {
              label: "HL7 FAST UDAP `POST /oauth2/register` Body + Full `software_statement` Claims",
              format: "HL7 FAST UDAP Security IG (SSRAA 1.1.0)",
              badge: "Illustrative (Abbreviated)",
              code: `# Outer JSON body (HL7 FAST UDAP §3.1 — NO unsigned client metadata here):\n{\n  "software_statement": "eyJhbGciOiJSUzI1NiIsIng1YyI6WyJNSUlHLi4uIl19.eyJpc3MiOiJodHRwczovL2FwcC5zZW5kZXIuZXhhbXBsZSJ9.[AbbreviatedSig]",\n  "certifications": [],\n  "udap": "1"\n}\n\n# Decoded JSON payload INSIDE software_statement JWS (all required claims):\n{\n  "iss": "https://app.{{sender.slug}}.example",\n  "sub": "https://app.{{sender.slug}}.example",\n  "aud": "{{receiver.fhirEndpoint}}/oauth2/register",\n  "exp": 1795838300,\n  "iat": 1795838000,\n  "jti": "udap-reg-9c2f8a1e-4b33-4a92",\n  "client_name": "{{sender.label}} Care Coordination Client",\n  "contacts": ["mailto:interop-ops@{{sender.slug}}.example"],\n  "grant_types": ["client_credentials"],\n  "token_endpoint_auth_method": "private_key_jwt",\n  "scope": "system/Patient.rs system/MedicationRequest.rs"\n}`,
              caption: "Per HL7 FAST UDAP Security IG, `iss` MUST equal `sub` and match a `uniformResourceIdentifier` SAN in the leaf X.509 certificate carried in the JWS `x5c` header."
            },
            failureMode: {
              title: "UDAP `invalid_software_statement` / Untrusted `x5c` Anchor",
              symptom: "Client submits a UDAP registration whose `x5c` certificate does not chain to the server's Trust Community anchor, omits a required claim (`jti`, `contacts`, `token_endpoint_auth_method`), or mismatches `iss`/`sub` against the certificate's URI SAN.",
              owner: "Initiating Client App Developer & Trust Community CA Admin",
              format: "RFC 7591 / HL7 FAST UDAP Error JSON (HTTP 400)",
              artifact: `HTTP/1.1 400 Bad Request\nContent-Type: application/json\n\n{\n  "error": "invalid_software_statement",\n  "error_description": "x5c leaf certificate SAN URI does not match software_statement iss/sub or fails Trust Community PKIX anchor validation."\n}`,
              remediation: "Verify the leaf cert contains a matching URI SAN (`openssl x509 -noout -ext subjectAltName`), include all mandatory UDAP §3.1 claims, and confirm the anchor is published in `/.well-known/udap`."
            }
          },
          {
            shortLabel: "HTTPS / TLS",
            title: "HTTPS Encryption (Modern TLS) & Optional mTLS",
            protocol: "HTTPS (TLS 1.2 / 1.3) / RFC 8705 mTLS",
            description:
              "Every FHIR API call runs over HTTPS using a currently supported secure TLS configuration (TLS 1.2+ / 1.3 per NIST SP 800-52r2), protecting PHI in transit and authenticating the server's X.509 certificate. High-assurance B2B profiles can add mTLS (RFC 8705) to bind access tokens to a client certificate.",
            facts: [
              { label: "Transport", value: "HTTPS (TLS 1.2+ / TLS 1.3)" },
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
              label: "OpenSSL TLS 1.3 Verification Against FHIR Endpoint",
              format: "openssl s_client -tls1_3",
              badge: "Illustrative (Abbreviated)",
              code: `$ openssl s_client -connect fhir.receiver.example:443 -servername fhir.receiver.example -tls1_3\n...\nSSL-Session:\n    Protocol  : TLSv1.3\n    Cipher    : TLS_AES_256_GCM_SHA384\n    Verify return code: 0 (ok)\n# Strict-Transport-Security: max-age=31536000; includeSubDomains`,
              caption: "HTTPS protects client-to-endpoint transport while OAuth 2.0 handles application authorization and resource scoping."
            }
          },
          {
            shortLabel: "Client Auth",
            title: "Asymmetric JWT Authentication (`private_key_jwt`)",
            protocol: "SMART Backend Services / RFC 7523",
            description:
              "Rather than sending reusable shared secrets, SMART Backend Services clients sign a short-lived JWT assertion (`<=5 min`) with an asymmetric private key (`RS384` or `ES384` required by SMART Backend Services v2). The Auth Server verifies it against the client's registered JWKS URL or UDAP X.509 certificate.",
            facts: [
              { label: "Mechanism", value: "Asymmetric private_key_jwt (RFC 7523)" },
              { label: "Signing Algs", value: "RS384 / ES384 (SMART Backend v2)" },
              { label: "Replay Defense", value: "Unique `jti` + short `exp` (<=5 min)" },
              { label: "User Mode", value: "SMART App Launch uses Auth Code + PKCE" }
            ],
            activeNodes: ["fhir_client", "auth_server"],
            activeEdges: [
              { from: "fhir_client", to: "auth_server", flowType: "trust", label: "Signed JWT Assertion", packetType: "token" }
            ],
            wire: {
              label: "RFC 7523 `client_assertion` JWT Claims Payload",
              format: "application/json (JWT Claims)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "iss": "client-id-{{sender.slug}}-app",\n  "sub": "client-id-{{sender.slug}}-app",\n  "aud": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "jti": "9c2f8a1e-4b33-4a92-901a-20261127",\n  "iat": 1795837700,\n  "exp": 1795838000\n}`,
              caption: "Short lifetimes (`exp - iat <= 300s`) and unique `jti` identifiers prevent replay of intercepted client authentication assertions."
            }
          },
          {
            shortLabel: "Scoped Token",
            title: "Least-Privilege SMART v2 Scopes & B2B Context",
            protocol: "SMART App Launch v2 Granular Scopes",
            description:
              "The OAuth 2.0 Auth Server issues a short-lived Bearer token (which may be a JWT or an opaque token) scoped to permitted resources (e.g., `system/MedicationRequest.rs` — read & search) plus optional HL7 FAST UDAP `hl7-b2b` Purpose of Use extensions.",
            facts: [
              { label: "Scope Syntax", value: "system/ or user/ or patient/<Res>.cruds" },
              { label: "Granularity", value: "Resource- & category-level, policy-gated" },
              { label: "B2B Context", value: "Optional UDAP hl7-b2b PurposeOfUse" },
              { label: "Token Format", value: "Short-lived opaque or JWT Bearer token" }
            ],
            activeNodes: ["auth_server", "fhir_client"],
            activeEdges: [
              { from: "auth_server", to: "fhir_client", flowType: "ack", label: "Mint Scoped Token", packetType: "token" }
            ],
            wire: {
              label: "OAuth 2.0 Access Token Response (RFC 6749 + SMART v2)",
              format: "HTTP 200 application/json",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "access_token": "tok_example_backend_scoped_9f2a1c",\n  "token_type": "Bearer",\n  "expires_in": 300,\n  "scope": "system/Patient.rs system/MedicationRequest.rs system/Condition.rs"\n}`,
              caption: "Resource-scoped tokens limit what an application can query—subject to underlying server authorization and privacy policies."
            }
          },
          {
            shortLabel: "API Enforce",
            title: "API Gateway Enforces Scopes, Privacy Rules & Audit",
            protocol: "Policy Enforcement + FHIR AuditEvent",
            description:
              "On every request, the FHIR R4 server validates the Bearer token, enforces granted scopes and applicable consent or sensitive-data rules (e.g., 42 CFR Part 2, state laws), and logs a FHIR `AuditEvent`.",
            facts: [
              { label: "Gatekeeper", value: "FHIR API Gateway" },
              { label: "Checks", value: "Token validity, Expiry, Scope, Context" },
              { label: "Privacy Rules", value: "Rate limits & sensitive-data segmentation" },
              { label: "Audit Records", value: "Supports HIPAA §164.312(b) audit controls" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "auth_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "data", label: "Bearer Token + Request", packetType: "lock" },
              { from: "fhir_server", to: "auth_server", flowType: "trust", label: "Validate Token", packetType: "cert" },
              { from: "fhir_server", to: "receiver_org", flowType: "ack", label: "Authorized Read", packetType: "check" }
            ],
            wire: {
              label: "FHIR R4 AuditEvent for Authorized API Resource Read",
              format: "application/fhir+json (AuditEvent)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "AuditEvent",\n  "id": "fhir-read-5092",\n  "type": { "system": "http://terminology.hl7.org/CodeSystem/audit-event-type", "code": "rest", "display": "RESTful Operation" },\n  "action": "R",\n  "recorded": "2026-11-27T22:45:05Z",\n  "outcome": "0",\n  "agent": [{ "who": { "display": "client-id-{{sender.slug}}-app" }, "requestor": true }],\n  "source": { "observer": { "display": "{{receiver.label}} FHIR R4 Gateway" } },\n  "entity": [{ "what": { "reference": "Patient/pat-8841" } }]\n}`,
              caption: "API-level authorization enforces least-privilege access and immutable audit logging on every resource query."
            },
            failureMode: {
              title: "Expired/Revoked Token or Compartment Violation (`HTTP 403`)",
              symptom: "A cached Bearer token expires (`401`), or an application requests a resource type outside its granted SMART scopes or outside the authorized `patient` compartment (`403`), causing the FHIR gateway to reject the call with an `OperationOutcome`.",
              owner: "FHIR Client App Developer (token refresh & scope alignment)",
              format: "FHIR R4 OperationOutcome (HTTP 403 Forbidden)",
              artifact: `{\n  "resourceType": "OperationOutcome",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "forbidden",\n      "diagnostics": "Access denied: Bearer token lacks scope 'system/Observation.rs' or target Patient ID is outside authorized compartment."\n    }\n  ]\n}`,
              remediation: "Handle `401` by refreshing/re-minting assertions (`client_credentials` or `refresh_token`), and align queried resource types strictly with the `scope` returned in the token response."
            }
          }
        ],
        directory: [
          {
            shortLabel: "g(10) Lists",
            title: "Certified API Developers Publish Service Base URLs",
            protocol: "45 CFR §170.404(b)(2) / §170.315(g)(10)",
            description:
              "Under ONC's API Condition & Maintenance of Certification (`45 CFR §170.404(b)(2)`), developers of Health IT Modules certified to `§170.315(g)(10)` must publicly publish FHIR R4 service base URLs in a machine-readable `Bundle` of `Endpoint` + `Organization` resources (surfaced via CHPL). As of Nov 2026, 201 certified EHR developers publish ~80,550 endpoints—though raw endpoint counts reflect vendor publishing architecture rather than market share (some cloud vendors publish one URL per practice while enterprise EHRs like Epic publish ~779 system-level URLs covering thousands of hospitals and clinics). Asymmetry: LTPAC facilities have no federal `g(10)` mandate, so outside select certified vendors, LTPAC endpoints remain uneven.",
            facts: [
              { label: "Certified Publishers", value: "201 EHR developers · ~80,550 URLs (Nov 2026)" },
              { label: "Count Nuance", value: "Per-practice vs. per-system URLs (≠ market share)" },
              { label: "Top-3 Share", value: "53% of URLs come from top 3 cloud publishers" },
              { label: "LTPAC Caveat", value: "No federal g(10) mandate; uneven coverage" }
            ],
            activeNodes: ["receiver_org", "fhir_server", "fhir_dir"],
            activeEdges: [
              { from: "receiver_org", to: "fhir_server", flowType: "dir", label: "Host FHIR R4 Base", packetType: "server" },
              { from: "fhir_server", to: "fhir_dir", flowType: "dir", label: "Publish Service Base URL", packetType: "json" }
            ],
            wire: {
              label: "Validator-Grade FHIR R4 `Endpoint` Resource (g(10) Service Base URL)",
              format: "application/fhir+json (Endpoint)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Endpoint",\n  "id": "fhir-r4-{{receiver.slug}}",\n  "status": "active",\n  "connectionType": {\n    "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type",\n    "code": "hl7-fhir-rest",\n    "display": "HL7 FHIR"\n  },\n  "name": "{{receiver.label}} FHIR R4 Service Base URL",\n  "payloadType": [\n    {\n      "coding": [\n        { "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }\n      ]\n    }\n  ],\n  "payloadMimeType": ["application/fhir+json"],\n  "address": "{{receiver.fhirEndpoint}}"\n}`,
              caption: "Includes mandatory FHIR R4 `Endpoint` elements (`status`, `connectionType`, `payloadType`, `address`) required to pass `validator_cli.jar`."
            }
          },
          {
            shortLabel: "Aggregators",
            title: "Ecosystem Aggregation: CHPL, ONC Lantern, NPPES & FAST NDH",
            protocol: "CHPL / ONC Lantern (24-hr Poll) / FAST NDH",
            description:
              "Because FHIR service base URLs are spread across 200+ certified API developers, ONC Lantern (`lantern.healthit.gov`) polls CHPL-registered lists every 24 hours to verify `/metadata` CapabilityStatements and SMART configs. In Lantern's Nov 2026 CHPL snapshot (~80,550 endpoints), 99.3% returned HTTP 200 and 99.0% ran FHIR R4, while 66.8% published a valid `/.well-known/smart-configuration`—and availability still varied sharply by vendor (e.g., ~70–71% at some legacy hospital vendors). Crucially, Lantern proves an endpoint answers `/metadata`, not that an app has OAuth approval or B2B access.",
            facts: [
              { label: "ONC Lantern (Nov 2026)", value: "99.3% HTTP 200 · 99.0% FHIR R4 (24-hr poll)" },
              { label: "SMART Discovery", value: "66.8% publish /.well-known/smart-configuration" },
              { label: "Knowability Gap", value: "HTTP 200 /metadata ≠ open OAuth or B2B access" },
              { label: "Unifying Effort", value: "CMS NPPES, HL7 FAST NDH & TEFCA RCE Dir" }
            ],
            activeNodes: ["fhir_dir"],
            activeEdges: [],
            wire: {
              label: "FHIR R4 `Bundle` (`collection`) of Published Endpoint Lists",
              format: "application/fhir+json (Bundle)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "Bundle",\n  "id": "chpl-endpoint-list-01",\n  "type": "collection",\n  "entry": [\n    {\n      "fullUrl": "https://chpl.healthit.gov/fhir/Endpoint/fhir-r4-{{receiver.slug}}",\n      "resource": {\n        "resourceType": "Endpoint",\n        "id": "fhir-r4-{{receiver.slug}}",\n        "status": "active",\n        "connectionType": { "system": "http://terminology.hl7.org/CodeSystem/endpoint-connection-type", "code": "hl7-fhir-rest" },\n        "payloadType": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/endpoint-payload-type", "code": "any" }] }],\n        "address": "{{receiver.fhirEndpoint}}"\n      }\n    }\n  ]\n}`,
              caption: "HTI-1 (`45 CFR §170.404(b)(2)`) standardized developer service base URL publications as FHIR R4 `Bundle`s of `Endpoint` + `Organization` resources."
            }
          },
          {
            shortLabel: "Find Base URL",
            title: "Client Resolves Target Organization's Service Base URL",
            protocol: "HL7 FAST NDH / Endpoint Search",
            description:
              "The Consuming Organization's FHIR Client looks up the target organization (by US NPI, name, or tenant) to obtain its FHIR R4 service base URL.",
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
              label: "FAST NDH Organization-to-Endpoint Lookup Bundle",
              format: "HTTP GET + application/fhir+json",
              badge: "Schema-Valid (Redacted)",
              code: `GET /ndh/Organization?identifier=http://hl7.org/fhir/sid/us-npi|1982736451&_include=Organization:endpoint HTTP/1.1\nHost: directory.fast-ndh.example\nAccept: application/fhir+json\n\n{\n  "resourceType": "Bundle",\n  "type": "searchset",\n  "total": 1,\n  "entry": [\n    {\n      "fullUrl": "https://directory.fast-ndh.example/Organization/org-{{receiver.slug}}",\n      "resource": {\n        "resourceType": "Organization",\n        "id": "org-{{receiver.slug}}",\n        "active": true,\n        "identifier": [{ "system": "http://hl7.org/fhir/sid/us-npi", "value": "1982736451" }],\n        "name": "{{receiver.label}}",\n        "endpoint": [{ "reference": "Endpoint/fhir-r4-{{receiver.slug}}" }]\n      }\n    }\n  ]\n}`,
              caption: "Multi-tenant cloud EHRs (common in ambulatory settings) distinguish individual clinics via tenant path segments inside the service base URL."
            }
          },
          {
            shortLabel: "Well-Known",
            title: "Self-Discovery via `.well-known` Metadata",
            protocol: "SMART & HL7 FAST UDAP .well-known",
            description:
              "Once the client has the service base URL, it calls `/.well-known/smart-configuration` (and `/.well-known/udap` where supported) directly on the FHIR server to retrieve live OAuth, registration, and trust community metadata.",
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
              label: "HL7 FAST UDAP `/.well-known/udap` Metadata Document",
              format: "HTTP 200 application/json (HL7 FAST UDAP)",
              badge: "Illustrative (Abbreviated)",
              code: `{\n  "udap_versions_supported": ["1"],\n  "udap_profiles_supported": ["udap_dcr", "udap_authn", "udap_authz"],\n  "udap_authorization_extensions_supported": ["hl7-b2b"],\n  "udap_certifications_supported": [],\n  "grant_types_supported": ["client_credentials", "authorization_code"],\n  "scopes_supported": ["system/Patient.rs", "system/MedicationRequest.rs"],\n  "authorization_endpoint": "{{receiver.fhirEndpoint}}/oauth2/authorize",\n  "token_endpoint": "{{receiver.fhirEndpoint}}/oauth2/token",\n  "token_endpoint_auth_methods_supported": ["private_key_jwt"],\n  "token_endpoint_auth_signing_alg_values_supported": ["RS256", "RS384"],\n  "registration_endpoint": "{{receiver.fhirEndpoint}}/oauth2/register",\n  "registration_endpoint_jwt_signing_alg_values_supported": ["RS256", "RS384"],\n  "signed_metadata": "eyJhbGciOiJSUzI1NiIsIng1YyI6WyJNSUlHLi4uIl19.eyJpc3MiOiJodHRwczovL2ZoaXIucmVjZWl2ZXIuZXhhbXBsZSJ9.[AbbreviatedSig]"\n}`,
              caption: "Signed `.well-known/udap` metadata (`signed_metadata` JWS with `x5c`) lets clients verify the server's trust community membership before dynamically registering."
            },
            failureMode: {
              title: "Stale CHPL Endpoint, Broken `.well-known`, or Missing LTPAC FHIR Server",
              symptom: "A listed CHPL/NPPES service base URL returns `404`/`503` (decommissioned tenant or broken reverse-proxy path), omits `/.well-known/udap`, or—for most LTPAC facilities—no public FHIR R4 endpoint exists at all because LTPAC is outside `§170.315(g)(10)`.",
              owner: "Certified API Developer (CHPL maintenance) or Uncertified EHR Vendor (LTPAC)",
              format: "HTTP 404 / FHIR OperationOutcome",
              artifact: `HTTP/1.1 404 Not Found\nContent-Type: application/fhir+json\n\n{\n  "resourceType": "OperationOutcome",\n  "issue": [\n    {\n      "severity": "error",\n      "code": "not-found",\n      "diagnostics": "Endpoint /.well-known/smart-configuration or /.well-known/udap not hosted at published service base URL."\n    }\n  ]\n}`,
              remediation: "Cross-check live availability on ONC Lantern; for certified developers, report persistent outage via ONC CHPL / ACB complaint; for LTPAC facilities without FHIR, fall back to Direct or TEFCA XCPD/XCA."
            }
          },
          {
            shortLabel: "Capabilities",
            title: "Inspect `/metadata` (`CapabilityStatement`) & Match Patient",
            protocol: "GET /metadata (FHIR R4)",
            description:
              "Finally, the FHIR Client inspects `/metadata` (`CapabilityStatement`) to verify FHIR version (`4.0.1`), supported US Core or PACIO profiles, search parameters, and Bulk `$export` support—before matching a patient via `/Patient` search or `$match`.",
            facts: [
              { label: "Endpoint", value: "GET {{receiver.fhirEndpoint}}/metadata" },
              { label: "Resource", value: "FHIR R4 CapabilityStatement" },
              { label: "Confirms", value: "Resources, US Core Profiles & $export" },
              { label: "Patient Lookup", value: "GET /Patient?... or POST /Patient/$match" }
            ],
            activeNodes: ["fhir_client", "fhir_server", "receiver_org"],
            activeEdges: [
              { from: "fhir_client", to: "fhir_server", flowType: "dir", label: "GET /metadata", packetType: "search" },
              { from: "fhir_server", to: "fhir_client", flowType: "ack", label: "CapabilityStatement", packetType: "json" }
            ],
            wire: {
              label: "Validator-Grade FHIR R4 `CapabilityStatement` (`/metadata`)",
              format: "application/fhir+json (CapabilityStatement)",
              badge: "Schema-Valid (Redacted)",
              code: `{\n  "resourceType": "CapabilityStatement",\n  "id": "us-core-server-instance",\n  "status": "active",\n  "date": "2026-11-01",\n  "kind": "instance",\n  "implementation": {\n    "description": "{{receiver.label}} FHIR R4 Production Server",\n    "url": "{{receiver.fhirEndpoint}}"\n  },\n  "instantiates": ["http://hl7.org/fhir/us/core/CapabilityStatement/us-core-server"],\n  "fhirVersion": "4.0.1",\n  "format": ["application/fhir+json"],\n  "rest": [\n    {\n      "mode": "server",\n      "security": {\n        "service": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/restful-security-service", "code": "SMART-on-FHIR" }] }]\n      },\n      "resource": [\n        { "type": "Patient", "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-patient", "interaction": [{ "code": "read" }, { "code": "search-type" }] },\n        { "type": "MedicationRequest", "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-medicationrequest", "interaction": [{ "code": "read" }, { "code": "search-type" }] },\n        { "type": "DocumentReference", "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-documentreference", "interaction": [{ "code": "read" }, { "code": "search-type" }] }\n      ]\n    }\n  ]\n}`,
              caption: "Includes all mandatory FHIR R4 `CapabilityStatement` fields (`status`, `date`, `kind`, `fhirVersion`, `format`, `rest[].mode`, and structured `rest[].resource[]` objects)."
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
        direct: "Addressed Push (Store-and-Forward) — Sender pushes clinical documents (C-CDA, PDF, XDM) to a known recipient Direct address.",
        tefca: "Governed Network-to-Network (QTF v2.1) — Primarily QHIN Query (IHE ITI-55/38/39) and Facilitated FHIR; optional QHIN Message Delivery (XDR push) is NOT mandatory to receive and is rarely used.",
        fhir: "RESTful API &amp; Data Model — Synchronous JSON GET/search, Bulk Data (<code>$export</code>), and Subscriptions. Production cross-org use is mostly read/pull (write-back is rare)."
      },
      {
        dimension: "Topology & Hops",
        direct: "Edge EHR &rarr; Sender HISP (ITI-41 XDR w/ <code>urn:direct:addressing</code> or Port 587) &rarr; Receiver HISP (SMTP Port 25 MX) &rarr; Edge. Peer-to-peer; no central message hub.",
        tefca: "Org &rarr; Initiating QHIN &rarr; Responding QHIN &rarr; Org across Designated QHINs (11 as of 2026) — or direct client-to-endpoint for Facilitated FHIR (SSRAA IG 1.1.0).",
        fhir: "Client calls the FHIR R4 service base URL over HTTPS (TLS 1.2+/1.3). No HISP-style mail relay, though API gateways/proxies or Facilitated FHIR may sit in front."
      },
      {
        dimension: "Typical Payloads",
        direct: "C-CDA R2.1 (CCD, Discharge, Referral), PDFs, XDM ZIPs inside RFC 5751 wrapped S/MIME. Watch for <code>nonXMLBody</code> scanned-PDF anti-pattern.",
        tefca: "C-CDA R2.1 Document Sets &amp; PDFs (IHE XCA) plus discrete US Core FHIR R4 Resources (Facilitated FHIR). Document receipt still requires local parsing &amp; reconciliation.",
        fhir: "Discrete FHIR R4 JSON resources profiled by US Core (USCDI data classes), early-adoption PACIO profiles for post-acute care, and payer-only CARIN Blue Button EOBs under CMS rules."
      },
      {
        dimension: "Trust, Legal & Governance",
        direct: "DirectTrust ATAB PKI (Voluntary Community + §170.315(h)(2) Cert): Accredited CAs/HISPs + X.509 certs (<code>dNSName</code>/<code>rfc822Name</code>) + wrapped S/MIME + RFC 3798 MDNs (<code>processed</code>/<code>dispatched</code>; not proof of clinical review).",
        tefca: "45 CFR Part 172 + Voluntary Common Agreement v2.1: HITRUST CSF r2 QHINs + flow-down terms + mTLS + SAML XPs. Contractual duty for vetted <code>T-TRTMNT</code> &amp; <code>T-IAS</code> (subject to SOP §4.5 exceptions). 45 CFR §171.403(c) bars diverting <code>§170.215</code> FHIR requests into TEFCA.",
        fhir: "45 CFR §170.315(g)(10) + SMART v2 / HL7 FAST UDAP: PKCE (user/patient) or <code>private_key_jwt</code> (certified for Bulk <code>$export</code>). Cross-org single-patient B2B APIs require bilateral registration (N×M wall) or HL7 FAST UDAP trust."
      },
      {
        dimension: "Directory & Discovery",
        direct: "Three layers: (1) DirectTrust Aggregated Directory (~1.2M published / 3.1M+ trusted addresses across 196,517 orgs, FY 2025; 72-hr sync + public NPI search), (2) RFC 4398 DNS CERT (<code>TYPE37</code>, <code>PKIX 0 0</code>, no <code>_cert.</code> prefix) or LDAP, (3) DNS MX routing.",
        tefca: "RCE Directory Service distributes organizational FHIR <code>Organization</code> + <code>Endpoint</code> Node entries to 11 Designated QHINs (24,500+ live orgs, 107,000+ connections, 2B+ docs since Dec 2023; RCE/ONC Nov 2026); local MPIs handle distributed patient matching.",
        fhir: "45 CFR §170.404(b)(2) Lists &amp; Self-Discovery: 201 certified EHR developers publish ~80,550 CHPL service base URLs polled every 24 hrs by ONC Lantern (99.3% HTTP 200, 99.0% FHIR R4, 66.8% SMART config; Nov 2026 — per-practice vs. per-system counts ≠ market share), plus NPPES, FAST NDH &amp; live <code>.well-known</code> / <code>/metadata</code>."
      },
      {
        dimension: "Direct Patient Access & Identity",
        direct: "ONC §170.315(e)(1) VDT (Emerging / Rare — Near-Zero Adoption): Patient portal push to an accredited personal Direct inbox under ATAB (legacy NATE NBB4C retired).",
        tefca: "Contractual &amp; Fee-Free T-IAS (Emerging / Rare in Practice): Patient-initiated pull via IAS Provider apps using CSPAO-accredited CSP proofing (NIST IAL2 + AAL2 per IAS XP SOP v3.0).",
        fhir: "ONC §170.315(g)(10) Patient Access (Ubiquitous in Acute/Amb.): Patient-initiated pull via provider portal OAuth 2.0 + PKCE (≥3-mo refresh token for confidential &amp; capable native apps, <code>patient/*.rs</code> scopes) or emerging UDAP Tiered OAuth."
      },
      {
        dimension: "Role in the Ecosystem",
        direct: "Targeted transitions, referrals, SNF admission packets, and replacing fax when the recipient organization is known.",
        tefca: "Voluntary national trust &amp; governance floor—locating prior records when care sites are unknown and scaling Facilitated FHIR (alongside Carequality's ongoing live volume).",
        fhir: "Primarily App-to-EHR today: connects 3rd-party clinical point solutions (care coordination, ambient AI, prior auth, embedded SMART apps), patient apps, and Bulk <code>$export</code> analytics to an EHR. Direct org-to-org EHR-to-EHR FHIR remains rare until TEFCA Facilitated FHIR + UDAP matures."
      }
    ],
    maturityMatrix: [
      {
        actor: "Health System (Acute / Hospital)",
        tefca: { level: "Vendor-Gated", detail: "High momentum via Epic Nexus, Oracle & eHealth Exchange; Carequality still carries large parallel volume." },
        fhir: { level: "Ubiquitous", detail: "App-to-EHR & Patient g(10): Ubiquitous via 3rd-party SMART/marketplace point solutions & Bulk $export. Direct EHR-to-EHR org exchange: Rare (bilateral or UDAP-gated)." },
        direct: { level: "Ubiquitous", detail: "Production workhorse for discharge summaries & referrals alongside 42 CFR §482.24(d) HL7 v2 ADT notifications." }
      },
      {
        actor: "Ambulatory Clinic (Outpatient)",
        tefca: { level: "Vendor-Gated", detail: "Depends on cloud EHR vendor QHIN (e.g., eClinicalWorks, CommonWell) or regional HIE Subparticipant enablement." },
        fhir: { level: "Vendor-Gated", detail: "App-to-EHR & Patient g(10): Hosted via cloud EHR developer marketplaces & point solutions. Direct clinic-to-hospital EHR-to-EHR FHIR: Rare today." },
        direct: { level: "Ubiquitous", detail: "Core daily clinical inbox for referrals, consult notes, lab results, and 7-day TCM discharge handoffs." }
      },
      {
        actor: "LTPAC (SNF / Home Health / Rehab)",
        tefca: { level: "Vendor-Gated", detail: "Growing Subparticipant access via post-acute QHINs (Kno2, Netsmart) & state HIEs, but still trails acute coverage." },
        fhir: { level: "Emerging / Rare", detail: "Excluded from HITECH (no §170.315(g)(10) mandate); both App-to-EHR and direct EHR-to-EHR LTPAC FHIR servers & PACIO endpoints remain rare." },
        direct: { level: "Ubiquitous", detail: "Primary electronic channel replacing fax for SNF admissions, medication orders, and care transitions." }
      },
      {
        actor: "Payer (Health Plan)",
        tefca: { level: "Emerging / Rare", detail: "Payment (T-PYMT) & Health Care Operations (T-HCO) are optional XPs (not mandatory to answer like T-TRTMNT; Payment not yet reported & HCO near zero per ONC Nov 2026). Payers cannot assert T-TRTMNT." },
        fhir: { level: "Vendor-Gated", detail: "CMS-9115-F mandates Patient Access (CARIN Blue Button) & Directory APIs; CMS-0057-F adds Provider Access, Payer-to-Payer & Da Vinci Prior Auth (CRD/DTR/PAS) by Jan 2027 (ERISA plans exempt)." },
        direct: { level: "Vendor-Gated", detail: "Used for clinical chart attachments (prior auth, HEDIS, risk adjustment), while X12 EDI (837/835/278/275) and fax still carry major volume." }
      },
      {
        actor: "3rd-Party App / Digital Health",
        tefca: { level: "Vendor-Gated", detail: "Onboards as a Subparticipant—either as a vetted consumer IAS Provider (T-IAS) or as a Business Associate/delegate for a vetted provider (cannot assert T-TRTMNT independently per Vetting SOP v2.0)." },
        fhir: { level: "Ubiquitous", detail: "FHIR's #1 production use case: provider apps connect via EHR marketplaces (SMART v2 / Backend Services) & consumer apps via §170.315(g)(10) OAuth; scaling still faces the N×M bilateral registration wall." },
        direct: { level: "Vendor-Gated", detail: "Care-coordination & e-referral platforms integrate with an accredited HISP API (or earn HISP accreditation) to push/receive C-CDAs for clinics." }
      },
      {
        actor: "Patient / Consumer",
        tefca: { level: "Emerging / Rare", detail: "Contractually fee-free T-IAS (IAS SOP v3.0) is live in early apps, but IAL2 proofing friction & responder rollout limit volume." },
        fhir: { level: "Ubiquitous", detail: "Dominant consumer pull channel today via §170.315(g)(10) portal OAuth + PKCE (Apple Health, CommonHealth) for acute/amb., plus CMS CARIN Blue Button for payer EOBs." },
        direct: { level: "Emerging / Rare", detail: "Near-zero real-world consumer adoption (~643K enabled vs. FHIR apps) despite §170.315(e)(1) VDT support; legacy NATE NBB4C bundle retired." }
      }
    ],
    careSettings: [
      {
        title: "Health System (Acute / Hospital)",
        sub: "High IT maturity • Enterprise EHR & Interface Engine",
        bullets: [
          "<strong>TEFCA / QHIN (Vendor-Gated):</strong> TEFCA-connected systems often join as direct Participants (illustrative: Epic Nexus, Oracle, eHealth Exchange), answering qualifying vetted <code>T-TRTMNT</code> &amp; <code>T-IAS</code> queries.",
          "<strong>FHIR APIs (Ubiquitous for Apps / Rare EHR-to-EHR):</strong> Runs ONC <code>§170.315(g)(10)</code> gateways powering 3rd-party SMART/marketplace point solutions, patient apps, and Bulk <code>$export</code>—while direct org-to-org EHR exchange still runs on TEFCA/Carequality, Direct, and HL7 v2.",
          "<strong>Direct &amp; HL7 v2 (Ubiquitous):</strong> High-volume Direct discharge pushes plus CMS-mandated HL7 v2 ADT event notifications (42 CFR §482.24(d))."
        ]
      },
      {
        title: "Ambulatory Clinic (Outpatient)",
        sub: "Cloud EHR-dependent • Lean local IT staff",
        bullets: [
          "<strong>TEFCA / QHIN (Vendor-Gated):</strong> Participating clinics onboard as <em>Subparticipants</em> only where their EHR vendor QHIN or regional HIE enables TEFCA.",
          "<strong>FHIR APIs (Vendor-Gated App-to-EHR):</strong> Connects to 3rd-party point solutions (ambient AI, care coordination, patient apps) through the cloud EHR vendor's FHIR gateway &amp; marketplace—not direct EHR-to-EHR queries.",
          "<strong>Direct Messaging (Ubiquitous):</strong> Everyday channel for specialist referrals, consult notes, and 7-day TCM discharge summaries."
        ]
      },
      {
        title: "LTPAC (SNF, Home Health & Post-Acute)",
        sub: "Excluded from HITECH • No federal g(10) FHIR mandate",
        bullets: [
          "<strong>Direct Messaging (Ubiquitous):</strong> Primary electronic bridge replacing fax for SNF admissions, orders, and care transitions via EHR add-ons or HISP webmail.",
          "<strong>TEFCA / QHIN (Vendor-Gated):</strong> Growing Subparticipant onboarding via post-acute Designated QHINs (illustrative: Kno2, Netsmart) or state HIEs.",
          "<strong>FHIR APIs (Emerging / Rare):</strong> No federal <code>§170.315(g)(10)</code> mandate; HL7 PACIO profiles (Functional/Cognitive Status, Advance Directives) exist mainly in early pilots."
        ]
      },
      {
        title: "Payer (Health Plan)",
        sub: "Driven by CMS-9115-F & CMS-0057-F (Jan 2027) • ERISA plans exempt",
        bullets: [
          "<strong>FHIR APIs (Vendor-Gated / CMS-Mandated):</strong> Medicare Advantage, Medicaid, CHIP, and QHP plans must expose Patient Access (<code>CARIN Blue Button</code>), Provider Access, Payer-to-Payer, and Da Vinci Prior Auth (<code>CRD/DTR/PAS</code>) APIs by Jan 2027.",
          "<strong>TEFCA / QHIN (Emerging / Rare):</strong> Payment (<code>T-PYMT</code>) and Operations (<code>T-HCO</code>) are optional Exchange Purposes (responders are not required to answer them, and payers cannot assert vetted <code>T-TRTMNT</code>).",
          "<strong>Direct &amp; X12 EDI (Vendor-Gated):</strong> Uses Direct for clinical chart attachments (prior auth, HEDIS, risk adjustment) alongside core X12 EDI (<code>837/835/278/275</code>)."
        ]
      },
      {
        title: "3rd-Party App / Digital Health Vendor",
        sub: "Primary driver of production FHIR API traffic • Marketplace & UDAP gated",
        bullets: [
          "<strong>FHIR APIs (Ubiquitous — App-to-EHR):</strong> Ambient AI, care coordination, prior auth, and consumer wallets connect via EHR vendor marketplaces (SMART v2 / Backend Services) and <code>§170.315(g)(10)</code> OAuth—facing N×M registration walls until HL7 FAST UDAP scales.",
          "<strong>TEFCA / QHIN (Vendor-Gated Subparticipant):</strong> Connects either as a vetted consumer IAS Provider (<code>T-IAS</code>) or as a provider's Business Associate/delegate; standalone vendors cannot query <code>T-TRTMNT</code> under Vetting SOP v2.0.",
          "<strong>Direct Messaging (Vendor-Gated):</strong> Integrates via accredited HISP APIs to push referrals or notes when EHR FHIR write-back is unavailable."
        ]
      },
      {
        title: "Patient / Consumer",
        sub: "FHIR Portal OAuth leads today • TEFCA IAS emerging • Direct VDT near-zero",
        bullets: [
          "<strong>FHIR g(10) &amp; CMS Pull (Ubiquitous):</strong> Dominant consumer path today via provider portal OAuth 2.0 + PKCE (US Core clinical data) and CMS Payer Patient Access APIs (CARIN Blue Button EOBs).",
          "<strong>TEFCA T-IAS Pull (Emerging / Rare):</strong> Fee-free contractual pull across TEFCA-connected orgs using CSPAO-accredited NIST IAL2 proofing (IAS SOP v3.0).",
          "<strong>Direct VDT Push (Emerging / Rare):</strong> Portal transmit (<code>§170.315(e)(1)</code>) to an accredited personal Direct inbox; near-zero consumer adoption in practice."
        ]
      }
    ]
  };

  return {
    NETWORKS,
    COMPARISON
  };
})();
