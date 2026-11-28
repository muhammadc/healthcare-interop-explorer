# Healthcare Interop Explorer

An interactive, animated visual guide explaining how clinical data moves, how cryptographic and legal trust are enforced, and how directories work across **TEFCA / QHIN**, **FHIR APIs**, and **DirectTrust**—with both a **Basic** plain-English view and an **Advanced** practitioner view tailored for **Health System**, **Ambulatory**, **LTPAC**, and **Patient / Consumer** workflows.

**Live site:** [muhammadc.github.io/healthcare-interop-explorer](https://muhammadc.github.io/healthcare-interop-explorer/)

Made by **Muhammad C** ([x.com/muhammadc](https://x.com/muhammadc)) with **Google Antigravity**.

---

## Running & Publishing

Zero build step and zero runtime dependencies—everything uses standard HTML, CSS, and deferred vanilla JS so it works both locally over `file://` and on any static web host.

- **Local preview:** Double-click `index.html` in Edge, Chrome, or Safari.
- **Static hosting:** Upload/deploy this folder directly to **Netlify Drop**, **GitHub Pages**, or **Cloudflare Pages** (with `index.html` at the site root).

### Shareable Deep-Link Query Parameters
Link directly into any view depth, network, lens, actor pairing, step, or theme:

- `?mode=basic|advanced` *(Basic plain-English view vs. Advanced practitioner view)*
- `?net=tefca|fhir|direct|compare`
- `?lens=data|trust|directory`
- `?sender=health_system|ambulatory|ltpac|patient`
- `?receiver=health_system|ambulatory|ltpac|patient`
- `?step=0` *(0-based step index)*
- `?theme=light|dark`
- `?fax=1` *(opens the Legacy Fax 404 Easter egg)*
- `?about=1` *(opens the About modal; add `&prompt=1` to expand the prompt drawer)*
- `?tour=1` *(replays the first-load orientation tour)*

Example: `index.html?mode=advanced&net=tefca&lens=trust&sender=patient&receiver=health_system&theme=dark`

---

## Project Structure

```text
healthcare-interop-explorer/
├── index.html                  # App shell, toolbar, Compare view, Fax 404 & About modals
├── css/
│   └── styles.css              # Light & Dark clinical-tech design system + SVG animations
├── js/
│   ├── data-scenarios.js       # 4 core actor profiles (Health System, Ambulatory, LTPAC, Patient) & clinical scenarios
│   ├── data-networks.js        # Topologies, actors, Org-to-Org 3-lens flows, wire previews, failure modes & Compare data
│   ├── data-patient-lenses.js  # Dedicated 3-lens Patient Access walkthroughs across TEFCA, FHIR & DirectTrust
│   ├── data-basic.js           # Zero-jargon, zero-acronym Basic plain-English layer across all 87 steps & Compare view
│   ├── diagram.js              # Illustrated SVG canvas, multi-QHIN peer mesh, symmetric mirroring & rAF packet motion
│   └── app.js                  # State management, Basic/Advanced mode, playback, keyboard shortcuts & modals
├── scripts/
│   └── verify-wire-artifacts.mjs # Automated JSON/FHIR/XML/MDN/DNS & operational coverage verifier
└── LICENSE                     # Creative Commons Attribution 4.0 International (CC BY 4.0)
```

---

## Key Capabilities & Design Decisions

- **Basic & Advanced Views:** A top-bar segmented slider switches between a zero-jargon **Basic** view for everyday readers and a practitioner **Advanced** view with schema-valid wire artifacts and 26 real-world failure modes.
- **Orthogonal Axes:**
  - **Participants (`FROM` / `TO`):** `Health System (Acute)`, `Ambulatory Clinic`, `LTPAC (SNF / Post-Acute)`, and `Patient / Consumer`. Selecting `Patient` highlights identity proofing specs and symmetrically mirrors the SVG diagram to match direction.
  - **Inspection Lenses:** `Data Movement`, `Trust & Security`, and `Directories`.
- **Progressive Disclosure:** Single-screen layout with the animated diagram as the hero, in-context Play/Pause/Prev/Next controls inside the step card, collapsed `</> Under the Hood` and `Real-World Failure Mode` drawers in Advanced mode, and an in-place **Actor Inspector** (`← Back to Step`).
- **Complementary Framing:** The **Compare** view frames TEFCA, FHIR, and DirectTrust as complementary layers rather than an either-or choice, with a 4×3 Production Maturity Matrix and curated **Learn More & Authoritative Sources** in both Basic and Advanced modes.

---

## Technical Accuracy Baseline

- **TEFCA / QHIN:** Voluntary governance under Common Agreement v2.1 & QTF v2.1 (QHIN Query, Facilitated FHIR, and optional QHIN Message Delivery) alongside 45 CFR Part 172 federal QHIN rules; Designated QHINs (11 as of 2026, HITRUST CSF r2 required under the Security SOP) operating alongside Carequality; contractual response duties for participating entities on qualifying **`T-TRTMNT`** and fee-free **`T-IAS`** requests under OID `2.16.840.1.113883.3.7204.1.5.2.1` (subject to SOP §4.5 legal exceptions); NIST SP 800-63-3 IAL2 + AAL2 proofing via CSPAO-accredited CSPs; distinct from federal Information Blocking (`45 CFR Part 171`, where `§171.403(c)` bars diverting `§170.215` FHIR requests into TEFCA).
- **FHIR APIs:** Base **FHIR R4** standard paired with **US Core** (USCDI data classes), **SMART App Launch v2** (`S256` PKCE, `patient/*.rs` scopes, ≥3-month refresh token for confidential and capable native apps under ONC `§170.315(g)(10)`), and **SMART Backend Services** (certified under `g(10)` for Bulk FHIR `$export`; cross-org single-patient queries require bilateral registration or **HL7 FAST UDAP** Dynamic Client Registration with claims signed inside `software_statement` JWT, plus `/Patient/$match`); predominantly App-to-EHR in production today; service base URLs published by certified API developers (CHPL / Lantern); emerging **PACIO** profiles for LTPAC (excluded from HITECH/`g(10)`).
- **Direct / DirectTrust:** Production **Accredited Trust Anchor Bundle (ATAB)** (legacy NATE NBB4C retired); RFC 5751 message wrapping (`message/rfc822` inside S/MIME), symmetric content encryption + RSA key wrapping; `dNSName` (domain-bound) vs. `rfc822Name` (address-bound) certs; Port 587 edge submission vs. Port 25 + STARTTLS HISP-to-HISP MX relay; separate Address Discovery (DirectTrust Aggregated Directory), Certificate Discovery (DNS CERT without `_cert.` prefix or LDAP), and DNS MX routing; transport-level **`processed`** / **`dispatched`** MDNs requested via `Disposition-Notification-Options: X-DIRECT-FINAL-DESTINATION-DELIVERY=optional,true`.

---

## License

This project is licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/) — see [LICENSE](LICENSE) for details. You are free to share and adapt the material for any purpose with appropriate attribution.
