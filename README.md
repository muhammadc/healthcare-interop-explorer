# Healthcare Interop Explorer

An interactive, animated visual guide explaining how clinical data moves, how cryptographic and legal trust are enforced, and how directories work across **TEFCA / QHIN**, **FHIR APIs**, and **DirectTrust**—tailored for **Health System**, **Ambulatory**, **LTPAC**, and **Patient / Consumer** workflows.

Made by **Muhammad C** ([interoperability.substack.com](https://interoperability.substack.com/)) with **Google Antigravity**.

---

## Running & Publishing

Zero build step and zero runtime dependencies—everything uses standard HTML, CSS, and deferred vanilla JS so it works both locally over `file://` and on any static web host.

- **Local preview:** Double-click `index.html` in Edge, Chrome, or Safari.
- **Static hosting:** Upload/deploy this folder directly to **Netlify Drop**, **GitHub Pages**, or **Cloudflare Pages** (with `index.html` at the site root).

### Shareable Deep-Link Query Parameters
Link directly into any network, lens, actor pairing, step, or theme:

- `?net=tefca|fhir|direct|compare`
- `?lens=data|trust|directory`
- `?sender=health_system|ambulatory|ltpac|patient`
- `?receiver=health_system|ambulatory|ltpac|patient`
- `?step=0` *(0-based step index)*
- `?theme=light|dark`
- `?fax=1` *(opens the Legacy Fax 404 Easter egg)*
- `?about=1` *(opens the About modal; add `&prompt=1` to expand the prompt drawer)*
- `?tour=1` *(replays the first-load orientation tour)*

Example: `index.html?net=tefca&lens=trust&sender=patient&receiver=health_system&theme=dark`

---

## Project Structure

```text
healthcare-interop-explorer/
├── index.html                  # App shell, toolbar, Compare view, Fax 404 & About modals
├── css/
│   └── styles.css              # Light & Dark clinical-tech design system + SVG animations
└── js/
    ├── data-scenarios.js       # 4 core actor profiles (Health System, Ambulatory, LTPAC, Patient) & clinical scenarios
    ├── data-networks.js        # Topologies, actors, Org-to-Org 3-lens flows, wire previews & Compare data
    ├── data-patient-lenses.js  # Dedicated 3-lens Patient Access walkthroughs across TEFCA, FHIR & DirectTrust
    ├── diagram.js              # Illustrated SVG canvas, 11-QHIN peer mesh, symmetric mirroring & rAF packet motion
    └── app.js                  # State management, playback, keyboard shortcuts, collapsible wire drawer & modals
```

---

## Key Capabilities & Design Decisions

- **Network Order:** **TEFCA / QHIN → FHIR APIs → DirectTrust → Compare** (with a subtle **Fax** 404 Easter egg and **Dark / Light** toggle in the top bar, plus **`[about]`** in the bottom-right corner).
- **Orthogonal Axes:**
  - **Participants (`FROM` / `TO`):** `Health System (Acute)`, `Ambulatory Clinic`, `LTPAC (SNF / Post-Acute)`, and `Patient / Consumer`. Selecting `Patient` highlights identity proofing specs and symmetrically mirrors the SVG diagram to match direction.
  - **Inspection Lenses:** `Data Movement`, `Trust & Security`, and `Directories`.
- **Progressive Disclosure:** Single-screen layout with the animated diagram as the hero; technical wire/payload snippets sit inside a collapsed `</> Under the Hood` drawer, and clicking any SVG actor node opens an in-place **Actor Inspector** (`← Back to Step`).
- **Complementary Framing:** The **Compare** view frames TEFCA, FHIR, and DirectTrust as complementary layers rather than an either-or choice, with a curated **Learn More & Authoritative Sources** section at the bottom.

---

## Technical Accuracy Baseline

- **TEFCA / QHIN:** Common Agreement v2.1 & QTF v2.1 (QHIN Query, QHIN Message Delivery, Facilitated FHIR); 11 Designated QHINs (including **Kno2** / **Netsmart** for LTPAC and **eClinicalWorks** / **CommonWell** for Ambulatory); Level 2 **`T-TRTMNT`** (mandatory automated response) vs. Level 1 `T-TREAT` (optional) under OID `2.16.840.1.113883.3.7204.1.5.2.1`; mandatory, fee-free **`T-IAS`** using **NIST SP 800-63-3 IAL2 + AAL2** via RCE-approved CSPs minting a signed **OIDC IAL2 Claims Token** validated by Responding Nodes against the CSP's public **JWKS**.
- **FHIR APIs:** ONC HTI-1 & `§170.315(g)(10)` SMART App Launch v2.0.0 (`S256` PKCE, `patient/*.rs` scopes, ≥3-month refresh token for native/confidential apps, USCDI v3, public vendor endpoint lists); SMART Backend Services (`client_credentials` + `private_key_jwt`); HL7 FAST **UDAP** (`/.well-known/udap`, Dynamic Client Registration, Tiered OAuth `idp` hint) & **FAST NDH**; **PACIO** profiles for LTPAC.
- **DirectTrust:** Production **Accredited Trust Anchor Bundle (ATAB)** (noting historical separate consumer bundles like NATE NBB4C were retired); Sign-then-Encrypt S/MIME (RFC 5751); DNS CERT (RFC 4398) / LDAP public key resolution & DNS MX routing; two-stage MDNs (**`processed`** at Receiver HISP custodianship vs. **`dispatched`** via `X-DIRECT-FINAL-DESTINATION-DELIVERY` at Receiver Edge).
