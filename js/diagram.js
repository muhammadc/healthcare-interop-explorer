/* ==========================================================================
   Choreographed Protocol Motion Engine — Illustrated SVG Architecture Canvas
   - Distinct vector silhouettes per actor archetype (Hospital, Clinic, LTPAC,
     Patient, CA Vault, Directory Cylinder, HISP Relay, QHIN Hub, FHIR Server)
   - Blueprint micro-dot stage grid + per-plane illumination (Trust / Discovery /
     OAuth plane vs. Clinical Routing / Data plane)
   - Spotlight focus: elevated participants, receded (but still clickable) bystanders
   - Orthogonal 90° Manhattan bus router with 12px quadratic corners, cardinal
     ports, gutter channels, and collision-aware action-pill placement
   - 3-beat step choreography (origin pulse → energized transit → receiver
     confirmation) with Round-Trip vs. One-Way classification and return chips
   - GSAP 3 timeline runtime (vendored, file:// safe) with kill/seek/replay;
     snaps to the settled end-state for prefers-reduced-motion or missing GSAP
   - Symmetric horizontal mirroring when Patient is selected as Receiver
   - Full Light & Dark theme support
   ========================================================================== */

window.InteropDiagram = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const THEMES = {
    light: {
      laneBg: "rgba(255, 255, 255, 0.58)",
      laneStroke: "#e2e8f0",
      laneLabel: "#94a3b8",
      laneLitLabel: "#334155",
      gridDot: "#d3dce9",
      edgeBase: "#cbd5e1",
      baseLabelBg: "#f8fafc",
      baseLabelStroke: "#dce4f0",
      baseLabelText: "#64748b",
      cardBg: "#ffffff",
      cardStroke: "#d8e1ee",
      titleColor: "#0f172a",
      subColor: "#64748b",
      iconIdleBg: "#f1f5f9",
      iconIdleStroke: "#475569",
      badgeBg: "#ffffff",
      packetStroke: "#ffffff",
      stampBg: "#0f172a",
      stampText: "#ffffff",
      trackOpacity: 0.12,
      flow: {
        direct: { data: "#0d9488", trust: "#7c3aed", dir: "#0284c7", ack: "#16a34a", error: "#dc2626" },
        tefca: { data: "#4f46e5", trust: "#7c3aed", dir: "#0284c7", ack: "#16a34a", error: "#dc2626" },
        fhir: { data: "#ea580c", trust: "#7c3aed", dir: "#0284c7", ack: "#16a34a", error: "#dc2626" },
        adt: { data: "#db2777", trust: "#7c3aed", dir: "#0284c7", ack: "#16a34a", error: "#dc2626" }
      }
    },
    dark: {
      laneBg: "rgba(20, 29, 46, 0.56)",
      laneStroke: "#233148",
      laneLabel: "#64748b",
      laneLitLabel: "#cbd5e1",
      gridDot: "#1c2a42",
      edgeBase: "#334563",
      baseLabelBg: "#151f31",
      baseLabelStroke: "#2c3d59",
      baseLabelText: "#94a3b8",
      cardBg: "#131c2e",
      cardStroke: "#2c3d59",
      titleColor: "#f1f5f9",
      subColor: "#94a3b8",
      iconIdleBg: "#1c283e",
      iconIdleStroke: "#94a3b8",
      badgeBg: "#0f172a",
      packetStroke: "#0c1322",
      stampBg: "#f1f5f9",
      stampText: "#080d18",
      trackOpacity: 0.16,
      flow: {
        direct: { data: "#2dd4bf", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" },
        tefca: { data: "#818cf8", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" },
        fhir: { data: "#fb923c", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" },
        adt: { data: "#f472b6", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" }
      }
    }
  };

  /* Choreography constants (seconds at 1x). Beat 1 + Beat 2 + Beat 3 = 2.2s for a single hop. */
  const BEAT_1 = 0.45;
  const BEAT_2 = 0.9;
  const BEAT_3 = 0.85;
  const RETURN_DUR = 0.45;

  /* Router constants (SVG user units) */
  const CORNER_R = 12;
  const ROUTE_MARGIN = 14;
  const PORT_INSET = 24;
  const PAIR_OFFSET = 4.5;
  const VIEW_W = 980;
  const VIEW_H = 526;
  const LANE_LABEL_CHAR_W = 7.0; /* swimlane header: 10px uppercase, tracked */

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function r1(n) {
    return Math.round(n * 10) / 10;
  }

  /* Expressive 30x30 custom vector actor illustrations */
  function drawActorIllustration(group, kind, color, softFill) {
    const g = el("g", {
      transform: "translate(-15, -15)",
      stroke: color,
      fill: "none",
      "stroke-width": "1.65",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }, group);

    switch (kind) {
      case "health_system":
        // Multi-story acute hospital campus with cross
        el("rect", { x: "8", y: "4", width: "14", height: "22", rx: "2", fill: softFill }, g);
        el("rect", { x: "3", y: "12", width: "5", height: "14", rx: "1" }, g);
        el("rect", { x: "22", y: "12", width: "5", height: "14", rx: "1" }, g);
        el("path", { d: "M15 8.5v5.6M12.2 11.3h5.6", "stroke-width": "2" }, g);
        el("path", { d: "M12.5 26v-4.5h5V26" }, g);
        break;

      case "ambulatory":
        // Outpatient clinic storefront with awning & medical cross
        el("path", { d: "M4 11.5h22l-1.8-5.5H5.8L4 11.5Z", fill: softFill }, g);
        el("rect", { x: "5.5", y: "11.5", width: "19", height: "14.5", rx: "1.5" }, g);
        el("path", { d: "M15 15v5M12.5 17.5h5" }, g);
        el("path", { d: "M10 26v-3.5M20 26v-3.5" }, g);
        break;

      case "ltpac":
        // Care residence / rehab home with pitched roof & care heart
        el("path", { d: "M3.5 14 15 4.8 26.5 14", "stroke-width": "1.9" }, g);
        el("path", { d: "M6.5 12.2V25.5h17V12.2", fill: softFill }, g);
        el("path", { d: "M15 21.5s-4.2-2.5-4.2-5.1a2.3 2.3 0 0 1 4.2-1.2 2.3 2.3 0 0 1 4.2 1.2c0 2.6-4.2 5.1-4.2 5.1Z", fill: color, stroke: "none", opacity: "0.85" }, g);
        break;

      case "patient":
      case "person":
        // Person silhouette + smartphone health app
        el("circle", { cx: "11.5", cy: "9.5", r: "4", fill: softFill }, g);
        el("path", { d: "M4 24.5a7.5 7.5 0 0 1 15 0", fill: softFill }, g);
        el("rect", { x: "19.5", y: "10.5", width: "7.5", height: "13", rx: "1.8", fill: softFill }, g);
        el("path", { d: "M22.2 21h2.1" }, g);
        break;

      case "payer":
        // Health Plan ID card + coverage shield
        el("rect", { x: "3.5", y: "6.5", width: "23", height: "17", rx: "2.8", fill: softFill }, g);
        el("path", { d: "M3.5 11.8h23", "stroke-width": "1.8" }, g);
        el("path", { d: "M7.5 16.5h6M7.5 19.6h4" }, g);
        el("circle", { cx: "21", cy: "18", r: "2.6", fill: color, stroke: "none", opacity: "0.85" }, g);
        break;

      case "third_party_app":
        // Modern Digital Health App grid + plug-in spark badge
        el("rect", { x: "4.5", y: "4.5", width: "9", height: "9", rx: "2.2", fill: softFill }, g);
        el("rect", { x: "16.5", y: "4.5", width: "9", height: "9", rx: "2.2", fill: softFill }, g);
        el("rect", { x: "4.5", y: "16.5", width: "9", height: "9", rx: "2.2", fill: softFill }, g);
        el("circle", { cx: "21", cy: "21", r: "4.4", fill: color, stroke: "none", opacity: "0.9" }, g);
        el("path", { d: "M19.2 21h3.6M21 19.2v3.6", stroke: "#ffffff", "stroke-width": "1.5" }, g);
        break;

      case "public_health":
        // Public Health agency columns + civic roof
        el("path", { d: "M3.5 11.5 15 4.5l11.5 7H3.5Z", fill: softFill }, g);
        el("path", { d: "M5 24.5h20M7.5 11.5v13M12.5 11.5v13M17.5 11.5v13M22.5 11.5v13", "stroke-width": "1.7" }, g);
        break;

      case "bell":
        // Real-time ADT Event Broadcast Bell + signal arcs
        el("path", { d: "M15 5.2a6.2 6.2 0 0 0-6.2 6.2c0 5-2 6.8-2 6.8h16.4s-2-1.8-2-6.8A6.2 6.2 0 0 0 15 5.2Z", fill: softFill }, g);
        el("path", { d: "M12.8 21.8a2.3 2.3 0 0 0 4.4 0" }, g);
        el("path", { d: "M5 8.5a11 11 0 0 1 2.2-3.5M25 8.5a11 11 0 0 0-2.2-3.5" }, g);
        break;

      case "shield":
        // Cryptographic Vault / Accredited CA Seal
        el("path", { d: "M15 3.2 5.2 7.2v6.6c0 5.8 3.9 10.6 9.8 12.6 5.9-2 9.8-6.8 9.8-12.6V7.2L15 3.2Z", fill: softFill }, g);
        el("path", { d: "M10.8 14.8 13.8 17.8 19.6 11.6", "stroke-width": "2.1" }, g);
        break;

      case "directory":
        // 3D Stacked Directory / Database Cylinder
        el("ellipse", { cx: "15", cy: "7.5", rx: "9.5", ry: "3.3", fill: softFill }, g);
        el("path", { d: "M5.5 7.5v14c0 1.8 4.3 3.3 9.5 3.3s9.5-1.5 9.5-3.3v-14" }, g);
        el("path", { d: "M5.5 14.5c0 1.8 4.3 3.3 9.5 3.3s9.5-1.5 9.5-3.3" }, g);
        break;

      case "key":
        // Cryptographic Key / OAuth Auth Vault
        el("circle", { cx: "10.5", cy: "18.5", r: "5.2", fill: softFill }, g);
        el("circle", { cx: "10.5", cy: "18.5", r: "1.6", fill: color, stroke: "none" }, g);
        el("path", { d: "M14.5 14.5 24.5 4.5M20.5 8.5l3.2 3.2M23 6l2.5 2.5", "stroke-width": "1.9" }, g);
        break;

      case "router":
        // Secure HISP Mail-Relay Envelope + Lock Badge
        el("rect", { x: "3.5", y: "7.5", width: "20", height: "14", rx: "2.4", fill: softFill }, g);
        el("path", { d: "M4.5 9 13.5 15.5 22.5 9" }, g);
        el("circle", { cx: "23.2", cy: "20.2", r: "4.6", fill: color, stroke: "none" }, g);
        el("path", { d: "M21.8 20.2h2.8M23.2 18.8v2.8", stroke: "#ffffff", "stroke-width": "1.4" }, g);
        break;

      case "hub":
        // Federated QHIN Mesh Node Constellation
        el("circle", { cx: "15", cy: "15", r: "4.4", fill: softFill, "stroke-width": "1.9" }, g);
        el("circle", { cx: "5.5", cy: "7.5", r: "2.2", fill: color, stroke: "none" }, g);
        el("circle", { cx: "24.5", cy: "7.5", r: "2.2", fill: color, stroke: "none" }, g);
        el("circle", { cx: "5.5", cy: "22.5", r: "2.2", fill: color, stroke: "none" }, g);
        el("circle", { cx: "24.5", cy: "22.5", r: "2.2", fill: color, stroke: "none" }, g);
        el("path", { d: "M11.6 12.2 7.2 8.8M18.4 12.2l4.4-3.4M11.6 17.8 7.2 21.2M18.4 17.8l4.4 3.4" }, g);
        break;

      case "search":
        // MPI Identity Correlation Radar
        el("circle", { cx: "13", cy: "13", r: "8", fill: softFill }, g);
        el("circle", { cx: "13", cy: "11.2", r: "2.3" }, g);
        el("path", { d: "M9.3 17.2a3.9 3.9 0 0 1 7.4 0" }, g);
        el("path", { d: "m19 19 6.2 6.2", "stroke-width": "2.2" }, g);
        break;

      case "code":
        // Modern REST JSON FHIR App
        el("rect", { x: "3.5", y: "5.5", width: "23", height: "19", rx: "3.5", fill: softFill }, g);
        el("path", { d: "M10.8 11.2 7.2 15l3.6 3.8M19.2 11.2 22.8 15l-3.6 3.8M16.4 10.2 13.6 19.8", "stroke-width": "1.8" }, g);
        break;

      case "server":
        // Cloud FHIR R4 API Server Stack
        el("rect", { x: "4.5", y: "5", width: "21", height: "8.2", rx: "2.2", fill: softFill }, g);
        el("rect", { x: "4.5", y: "16.8", width: "21", height: "8.2", rx: "2.2", fill: softFill }, g);
        el("circle", { cx: "9", cy: "9.1", r: "1.3", fill: color, stroke: "none" }, g);
        el("circle", { cx: "9", cy: "20.9", r: "1.3", fill: color, stroke: "none" }, g);
        el("path", { d: "M14 9.1h7.5M14 20.9h7.5" }, g);
        break;

      default:
        el("rect", { x: "5", y: "5", width: "20", height: "20", rx: "3", fill: softFill }, g);
        break;
    }
  }

  /* Traveling packet glyph (compact comet head — crisp, no halo glow) */
  function createPacketGlyph(packetType, color, strokeColor, iconStroke) {
    const g = el("g", { class: "packet-glyph" });
    el("circle", { r: "8.6", fill: color, stroke: strokeColor, "stroke-width": "1.6" }, g);

    const icon = el("g", {
      transform: "scale(0.8)",
      stroke: iconStroke,
      fill: "none",
      "stroke-width": "1.7",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }, g);

    switch (packetType) {
      case "lock":
        el("rect", { x: "-3.8", y: "-1", width: "7.6", height: "5.4", rx: "1.1" }, icon);
        el("path", { d: "M-2.2 -1v-1.8a2.2 2.2 0 0 1 4.4 0V-1" }, icon);
        break;
      case "cert":
        el("path", { d: "M0 -4.6 3.8 -2.8v2.6c0 2.3-1.6 4.1-3.8 4.8-2.2-.7-3.8-2.5-3.8-4.8v-2.6L0 -4.6Z" }, icon);
        break;
      case "search":
        el("circle", { cx: "-0.8", cy: "-0.8", r: "3" }, icon);
        el("path", { d: "M1.5 1.5 4.1 4.1" }, icon);
        break;
      case "token":
        el("circle", { cx: "-2.2", cy: "0", r: "2.2" }, icon);
        el("path", { d: "M0.1 0h4.5M3 0v2.1M4.4 0v1.6" }, icon);
        break;
      case "json":
        el("path", { d: "M-2.3 -3.8c-1.2 0-1.2 1.3-1.2 1.9s-.8 1.9-1.2 1.9c.4 0 1.2 1.3 1.2 1.9s0 1.9 1.2 1.9M2.3 -3.8c1.2 0 1.2 1.3 1.2 1.9s.8 1.9 1.2 1.9c-.4 0-1.2 1.3-1.2 1.9s0 1.9-1.2 1.9" }, icon);
        break;
      case "alert":
        el("path", { d: "M0 -3.8v4.3" }, icon);
        el("circle", { cx: "0", cy: "3.1", r: "0.75", fill: iconStroke, stroke: "none" }, icon);
        break;
      case "check":
        el("path", { d: "M-3.8 0.3 -1 3.1 4.1 -2.7" }, icon);
        break;
      case "server":
        el("rect", { x: "-4.4", y: "-3.8", width: "8.8", height: "3.1", rx: "0.8" }, icon);
        el("rect", { x: "-4.4", y: "0.7", width: "8.8", height: "3.1", rx: "0.8" }, icon);
        break;
      case "bundle":
        el("rect", { x: "-4.4", y: "-3.4", width: "8.8", height: "6.8", rx: "1.1" }, icon);
        el("path", { d: "M-2.2 -0.9h4.4M-2.2 1.4h2.8" }, icon);
        break;
      case "envelope":
      default:
        el("rect", { x: "-4.8", y: "-3.3", width: "9.6", height: "6.6", rx: "1" }, icon);
        el("path", { d: "M-4.5 -2.9 0 0.7 4.5 -2.9" }, icon);
        break;
    }
    return g;
  }

  /* 10x10 contextual micro-icons for Beat-1 origin badges & local action badges */
  function drawMicroIcon(parent, kind, color) {
    const g = el("g", {
      stroke: color,
      fill: "none",
      "stroke-width": "1.35",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }, parent);
    switch (kind) {
      case "key":
        el("circle", { cx: "-2.2", cy: "1.6", r: "2.2" }, g);
        el("path", { d: "M-0.6 0 3.6 -4.2M2 -2.6l1.4 1.4M3 -3.6l1.2 1.2" }, g);
        break;
      case "lock":
        el("rect", { x: "-3.4", y: "-0.6", width: "6.8", height: "4.6", rx: "1" }, g);
        el("path", { d: "M-2 -0.6v-1.6a2 2 0 0 1 4 0v1.6" }, g);
        break;
      case "reticle":
        el("circle", { cx: "0", cy: "0", r: "2.9" }, g);
        el("path", { d: "M0 -4.6v1.4M0 3.2v1.4M-4.6 0h1.4M3.2 0h1.4" }, g);
        el("circle", { cx: "0", cy: "0", r: "0.6", fill: color, stroke: "none" }, g);
        break;
      case "check":
        el("path", { d: "M-3.4 0.2 -1 2.6 3.6 -2.4" }, g);
        break;
      case "local":
        el("path", { d: "M0.8 -4.4 -2.6 0.6h2.6l-0.8 3.8 3.4-5h-2.6l0.8-3.8Z" }, g);
        break;
      case "doc":
      default:
        el("path", { d: "M-2.8 -4.2h3.6l2 2v6.4h-5.6Z" }, g);
        el("path", { d: "M0.8 -4.2v2h2M-1.4 0.2h2.8M-1.4 2h2" }, g);
        break;
    }
    return g;
  }

  function badgeKindFor(ae) {
    if (ae.flowType === "trust") return ae.packetType === "lock" ? "lock" : "key";
    if (ae.flowType === "dir") return "reticle";
    if (ae.flowType === "ack") return "check";
    return "doc";
  }

  /* ---------- Geometry ---------- */
  function rectOf(n) {
    const l = n.x - n.w / 2;
    const t = n.y - n.h / 2;
    return { id: n.id, l, t, r: l + n.w, b: t + n.h, cx: n.x, cy: n.y, w: n.w, h: n.h };
  }

  function inflate(R, m, mb) {
    return { id: R.id, l: R.l - m, t: R.t - m, r: R.r + m, b: R.b + (mb == null ? m : mb) };
  }

  function segHitsRect(x1, y1, x2, y2, R) {
    const minx = Math.min(x1, x2);
    const maxx = Math.max(x1, x2);
    const miny = Math.min(y1, y2);
    const maxy = Math.max(y1, y2);
    return maxx > R.l && minx < R.r && maxy > R.t && miny < R.b;
  }

  function overlapArea(A, B) {
    const w = Math.min(A.r, B.r) - Math.max(A.l, B.l);
    const h = Math.min(A.b, B.b) - Math.max(A.t, B.t);
    return w > 0 && h > 0 ? w * h : 0;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /* Search outward from a preferred coordinate in 4px steps for the first value satisfying ok() */
  function pickAlong(lo, hi, pref, ok) {
    if (!(lo <= hi)) return null;
    const p = clamp(pref, lo, hi);
    const maxK = Math.ceil((hi - lo) / 4) + 1;
    for (let k = 0; k <= maxK; k++) {
      const offsets = k === 0 ? [0] : [k * 4, -k * 4];
      for (const s of offsets) {
        const v = p + s;
        if (v >= lo && v <= hi && ok(v)) return v;
      }
    }
    return null;
  }

  function simplifyPoints(pts) {
    const out = [];
    pts.forEach((p) => {
      const last = out[out.length - 1];
      if (last && Math.abs(last[0] - p[0]) < 0.01 && Math.abs(last[1] - p[1]) < 0.01) return;
      out.push([p[0], p[1]]);
    });
    // drop collinear interior points
    for (let i = out.length - 2; i >= 1; i--) {
      const a = out[i - 1];
      const b = out[i];
      const c = out[i + 1];
      const collinear = (Math.abs(a[0] - b[0]) < 0.01 && Math.abs(b[0] - c[0]) < 0.01) ||
        (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(b[1] - c[1]) < 0.01);
      if (collinear) out.splice(i, 1);
    }
    return out;
  }

  /* Corner geometry shared by the path builder, the analytic length, and the point sampler */
  function cornerGeometry(pts, radius) {
    const corners = [];
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i - 1];
      const [cx, cy] = pts[i];
      const [nx, ny] = pts[i + 1];
      const l1 = Math.hypot(cx - px, cy - py) || 1;
      const l2 = Math.hypot(nx - cx, ny - cy) || 1;
      const rr = Math.min(radius, l1 / 2, l2 / 2);
      corners.push({
        rr,
        a: [cx - ((cx - px) / l1) * rr, cy - ((cy - py) / l1) * rr],
        c: [cx, cy],
        b: [cx + ((nx - cx) / l2) * rr, cy + ((ny - cy) / l2) * rr]
      });
    }
    return corners;
  }

  function roundedPathD(pts, radius = CORNER_R) {
    if (!pts || pts.length < 2) return "";
    const corners = cornerGeometry(pts, radius);
    let d = `M ${r1(pts[0][0])} ${r1(pts[0][1])}`;
    corners.forEach((k) => {
      if (k.rr < 0.5) {
        d += ` L ${r1(k.c[0])} ${r1(k.c[1])}`;
      } else {
        d += ` L ${r1(k.a[0])} ${r1(k.a[1])} Q ${r1(k.c[0])} ${r1(k.c[1])} ${r1(k.b[0])} ${r1(k.b[1])}`;
      }
    });
    const last = pts[pts.length - 1];
    d += ` L ${r1(last[0])} ${r1(last[1])}`;
    return d;
  }

  function quadPoint(a, c, b, t) {
    const mt = 1 - t;
    return [
      mt * mt * a[0] + 2 * mt * t * c[0] + t * t * b[0],
      mt * mt * a[1] + 2 * mt * t * c[1] + t * t * b[1]
    ];
  }

  /* Layout-independent sampler for the rounded orthogonal path (works even while the stage is display:none) */
  function makeSampler(pts, radius = CORNER_R) {
    const corners = cornerGeometry(pts, radius);
    const samples = [[pts[0][0], pts[0][1]]];
    corners.forEach((k) => {
      samples.push(k.a);
      if (k.rr >= 0.5) {
        for (let i = 1; i <= 8; i++) samples.push(quadPoint(k.a, k.c, k.b, i / 8));
      } else {
        samples.push(k.c);
      }
    });
    samples.push(pts[pts.length - 1]);
    const cum = [0];
    for (let i = 1; i < samples.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
    }
    const length = cum[cum.length - 1] || 1;
    return {
      length,
      at(s) {
        const d = clamp(s, 0, length);
        let i = 1;
        while (i < cum.length - 1 && cum[i] < d) i++;
        const seg = cum[i] - cum[i - 1] || 1;
        const t = (d - cum[i - 1]) / seg;
        return {
          x: samples[i - 1][0] + (samples[i][0] - samples[i - 1][0]) * t,
          y: samples[i - 1][1] + (samples[i][1] - samples[i - 1][1]) * t
        };
      }
    };
  }

  /* Offset an orthogonal polyline to the left of its travel direction (two-lane bus) */
  function offsetPolyline(pts, d) {
    if (!d || pts.length < 2) return pts.map((p) => [p[0], p[1]]);
    const n = pts.length;
    const normals = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const L = Math.hypot(dx, dy) || 1;
      normals.push([(dy / L) * d, (-dx / L) * d]);
    }
    return pts.map((p, i) => {
      if (i === 0) return [p[0] + normals[0][0], p[1] + normals[0][1]];
      if (i === n - 1) return [p[0] + normals[n - 2][0], p[1] + normals[n - 2][1]];
      const a = normals[i - 1];
      const b = normals[i];
      return [p[0] + a[0] + b[0], p[1] + a[1] + b[1]];
    });
  }

  function reversePoints(pts) {
    return pts.slice().reverse().map((p) => [p[0], p[1]]);
  }

  function unitDir(from, to) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const L = Math.hypot(dx, dy) || 1;
    return { x: dx / L, y: dy / L };
  }

  /* Inverse of GSAP power2.inOut (cubic in-out) → time fraction at which the eased head reaches distance fraction y */
  function invPower2InOut(y) {
    const v = clamp(y, 0, 1);
    return v < 0.5 ? Math.cbrt(v / 4) : 1 - Math.cbrt(2 * (1 - v)) / 2;
  }

  /* ---------- Orthogonal Manhattan Router ---------- */
  function createRouter(nodeRects, lanes, extraObstacles, stampZones) {
    const channels = [];
    for (let i = 0; i < lanes.length - 1; i++) {
      channels.push((lanes[i].y + lanes[i].h + lanes[i + 1].y) / 2);
    }
    const usedPorts = {};
    const channelUse = {};

    function obstaclesExcept(ids) {
      return Object.values(nodeRects)
        .filter((r) => !ids.includes(r.id))
        .map((r) => inflate(r, ROUTE_MARGIN))
        .concat(extraObstacles);
    }

    function portFree(id, side, v) {
      const list = usedPorts[`${id}:${side}`] || [];
      if (list.some((u) => Math.abs(u - v) < 16)) return false;
      const z = stampZones[id];
      if (side === "t" && z && v > z.l - 9 && v < z.r + 9) return false;
      return true;
    }

    function claim(id, side, v) {
      const key = `${id}:${side}`;
      if (!usedPorts[key]) usedPorts[key] = [];
      usedPorts[key].push(v);
    }

    function allocChannel(ch, x1, x2) {
      const lo = Math.min(x1, x2);
      const hi = Math.max(x1, x2);
      if (!channelUse[ch]) channelUse[ch] = [];
      const list = channelUse[ch];
      for (const off of [0, 8, -8, 16, -16, 24, -24]) {
        const y = ch + off;
        if (!list.some((u) => u.y === y && u.hi + 10 > lo && u.lo - 10 < hi)) {
          list.push({ lo, hi, y });
          return y;
        }
      }
      return ch;
    }

    function route(S, D, opts = {}) {
      const obs = obstaclesExcept([S.id, D.id]);
      const clear = (x1, y1, x2, y2) => !obs.some((R) => segHitsRect(x1, y1, x2, y2, R));
      const fallback = () => ({ points: [[S.cx, S.cy < D.cy ? S.b : S.t], [D.cx, S.cy < D.cy ? D.t : D.b]] });

      // Same row: straight horizontal between facing sides, else U-route through the gutter channel
      if (Math.abs(S.cy - D.cy) < 24) {
        const dir = D.cx >= S.cx ? 1 : -1;
        const x1 = dir > 0 ? S.r : S.l;
        const x2 = dir > 0 ? D.l : D.r;
        const sSide = dir > 0 ? "r" : "l";
        const dSide = dir > 0 ? "l" : "r";
        if (Math.abs(x2 - x1) >= (opts.minStraight || 0)) {
          const y = pickAlong(
            Math.max(S.t, D.t) + 16,
            Math.min(S.b, D.b) - 16,
            (S.cy + D.cy) / 2,
            (v) => portFree(S.id, sSide, v) && portFree(D.id, dSide, v) && clear(x1, v, x2, v)
          );
          if (y !== null) {
            claim(S.id, sSide, y);
            claim(D.id, dSide, y);
            return { points: [[x1, y], [x2, y]] };
          }
        }
        let ch = channels.find((c) => c > Math.max(S.b, D.b));
        let below = true;
        if (ch === undefined) {
          ch = channels.slice().reverse().find((c) => c < Math.min(S.t, D.t));
          below = false;
        }
        if (ch === undefined) return { points: [[x1, S.cy], [x2, D.cy]] };
        const side = below ? "b" : "t";
        const sy = below ? S.b : S.t;
        const dy = below ? D.b : D.t;
        const sx = pickAlong(S.l + PORT_INSET, S.r - PORT_INSET, S.cx + dir * S.w * 0.28,
          (v) => portFree(S.id, side, v) && clear(v, sy, v, ch));
        const dx = pickAlong(D.l + PORT_INSET, D.r - PORT_INSET, D.cx - dir * D.w * 0.28,
          (v) => portFree(D.id, side, v) && clear(v, dy, v, ch));
        if (sx === null || dx === null) return { points: [[x1, S.cy], [x2, D.cy]] };
        const y = allocChannel(ch, sx, dx);
        claim(S.id, side, sx);
        claim(D.id, side, dx);
        return { points: [[sx, sy], [sx, y], [dx, y], [dx, dy]] };
      }

      const down = D.cy > S.cy;
      const sFace = down ? S.b : S.t;
      const dFace = down ? D.t : D.b;
      const sSide = down ? "b" : "t";
      const dSide = down ? "t" : "b";

      // 1. Straight vertical drop through the shared x-range (avoiding intermediate cards)
      const lo = Math.max(S.l, D.l) + 22;
      const hi = Math.min(S.r, D.r) - 22;
      const xs = pickAlong(lo, hi, (lo + hi) / 2,
        (v) => portFree(S.id, sSide, v) && portFree(D.id, dSide, v) && clear(v, sFace, v, dFace));
      if (xs !== null) {
        claim(S.id, sSide, xs);
        claim(D.id, dSide, xs);
        return { points: [[xs, sFace], [xs, dFace]] };
      }

      // 2. Z-route: vertical exit → horizontal run in the gutter channel adjacent to the target → vertical entry
      const between = channels.filter((c) => (down ? c > S.b && c < D.t : c < S.t && c > D.b));
      if (!between.length) return fallback();
      const ch = down ? Math.max(...between) : Math.min(...between);
      const sx = pickAlong(S.l + PORT_INSET, S.r - PORT_INSET, D.cx,
        (v) => portFree(S.id, sSide, v) && clear(v, sFace, v, ch));
      const entry = (refX) => pickAlong(D.l + PORT_INSET, D.r - PORT_INSET, refX,
        (v) => portFree(D.id, dSide, v) && clear(v, ch, v, dFace));

      if (sx !== null) {
        const dx = entry(sx);
        if (dx === null) return fallback();
        const y = allocChannel(ch, sx, dx);
        claim(S.id, sSide, sx);
        claim(D.id, dSide, dx);
        return { points: simplifyPoints([[sx, sFace], [sx, y], [dx, y], [dx, dFace]]) };
      }

      // 3. Side exit into a vertical whitespace gutter when the source's facing edge is shadowed
      const dirX = D.cx >= S.cx ? 1 : -1;
      const sideX = dirX > 0 ? S.r : S.l;
      const side = dirX > 0 ? "r" : "l";
      const sy = pickAlong(S.t + 16, S.b - 16, S.cy, (v) => portFree(S.id, side, v)) ?? S.cy;
      let gx = null;
      for (let off = 18; off < 160; off += 6) {
        const v = sideX + dirX * off;
        if (clear(sideX, sy, v, sy) && clear(v, sy, v, ch)) {
          gx = v;
          break;
        }
      }
      if (gx === null) return fallback();
      const dx = entry(gx);
      if (dx === null) return fallback();
      const y = allocChannel(ch, gx, dx);
      claim(S.id, side, sy);
      claim(D.id, dSide, dx);
      return { points: simplifyPoints([[sideX, sy], [gx, sy], [gx, y], [dx, y], [dx, dFace]]) };
    }

    return { route, channels };
  }

  /* ---------- Collision-Aware Label (Pill / Chip) Placement ---------- */
  function placeLabel(points, w, h, obstacles, bounds) {
    const segs = [];
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      segs.push({ x1, y1, x2, y2, len, start: total, horiz: Math.abs(y2 - y1) < 0.5 });
      total += len;
    }
    const order = segs.map((_, i) => i).sort((a, b) => segs[b].len - segs[a].len);
    const cands = [];
    // Dense on-path sampling (every ~5px between t=0.22 and t=0.78, nearest the middle first)
    const tsFor = (len) => {
      const n = Math.max(4, Math.ceil((len * 0.56) / 5));
      const out = [];
      for (let k = 0; k <= n; k++) out.push(0.22 + (0.56 * k) / n);
      return out.sort((x, y) => Math.abs(x - 0.5) - Math.abs(y - 0.5));
    };
    order.forEach((i) => {
      const s = segs[i];
      tsFor(s.len).forEach((t) => {
        cands.push({ x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t, along: s.start + s.len * t });
      });
    });
    // Wider on-path fallback (short cross-lane wires): sample nearly the whole span in ~3px steps
    order.forEach((i) => {
      const s = segs[i];
      const n = Math.max(6, Math.ceil((s.len * 0.84) / 3));
      const ts = [];
      for (let k = 0; k <= n; k++) ts.push(0.08 + (0.84 * k) / n);
      ts.sort((x, y) => Math.abs(x - 0.5) - Math.abs(y - 0.5)).forEach((t) => {
        cands.push({ x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t, along: s.start + s.len * t });
      });
    });
    // Lateral fallbacks: hug the wire first, then step further out
    [6, 18, 32, 56, 80, 110].forEach((gap) => {
      order.forEach((i) => {
        const s = segs[i];
        tsFor(s.len).forEach((t) => {
          const mx = s.x1 + (s.x2 - s.x1) * t;
          const my = s.y1 + (s.y2 - s.y1) * t;
          const along = s.start + s.len * t;
          if (s.horiz) {
            cands.push({ x: mx, y: my - h / 2 - gap, along }, { x: mx, y: my + h / 2 + gap, along });
          } else {
            cands.push({ x: mx + w / 2 + gap + 1, y: my, along }, { x: mx - w / 2 - gap - 1, y: my, along });
          }
        });
      });
    });

    let best = null;
    let bestScore = Infinity;
    for (const c of cands) {
      const R = { l: c.x - w / 2, t: c.y - h / 2, r: c.x + w / 2, b: c.y + h / 2 };
      let score = 0;
      if (R.l < bounds.l || R.r > bounds.r || R.t < bounds.t || R.b > bounds.b) score += 1e6;
      for (const o of obstacles) score += overlapArea(R, o);
      if (score === 0) return { ...c, rect: R, frac: total ? c.along / total : 0.5 };
      if (score < bestScore) {
        bestScore = score;
        best = { ...c, rect: R, frac: total ? c.along / total : 0.5 };
      }
    }
    return best || { x: points[0][0], y: points[0][1], rect: { l: 0, t: 0, r: 0, b: 0 }, frac: 0.5 };
  }

  function estimateTextWidth(text, perChar) {
    return String(text || "").length * perChar;
  }

  /* ---------- Round-Trip vs. One-Way Classification ---------- */
  const DIRECTORY_NODES = new Set(["dns_cert", "dt_dir", "rce_dir", "fhir_dir", "mpi_rls"]);
  const CA_NODES = new Set(["dt_ca", "rce_gov", "ca_udap"]);
  const API_NODES = new Set(["fhir_client", "fhir_server"]);

  /* independent = the target answers by itself (no downstream work required before replying) */
  const RESPONSES = {
    cert: { adv: "X.509 Cert", basic: "Digital key found", independent: true },
    mx: { adv: "MX Record", basic: "Mail route found", independent: true },
    directory: { adv: "Directory Entry", basic: "Listing found", independent: true },
    match: { adv: "Match Result", basic: "Match result", independent: true },
    token: { adv: "access_token", basic: "Access pass", independent: true },
    register: { adv: "client_id", basic: "App approved", independent: true },
    introspect: { adv: "Introspection", basic: "Pass checked", independent: true },
    ocsp: { adv: "OCSP Response", basic: "Status reply", independent: true },
    handshake: { adv: "ServerHello + Cert", basic: "Secure line open", independent: true },
    wellknown: { adv: "200 · JSON", basic: "Settings sent back", independent: true },
    fhirget: { adv: "200 · Bundle", basic: "Records sent back", independent: false },
    xcpd: { adv: "XCPD Response", basic: "Records sent", independent: false }
  };

  /* A synthetic reply is only legitimate when the edge's target is the actor that actually owns that answer */
  const REGISTRY_NODES = new Set(["dt_dir", "rce_dir", "fhir_dir"]);
  const TLS_PEERS = new Set(["init_qhin", "resp_qhin", "fhir_server", "auth_server", "sender_hisp", "receiver_hisp"]);
  const AUTHORITY = {
    cert: (n) => n === "dns_cert",
    mx: (n) => n === "dns_cert",
    directory: (n) => REGISTRY_NODES.has(n),
    match: (n) => n === "mpi_rls",
    token: (n) => n === "auth_server",
    register: (n) => n === "auth_server",
    introspect: (n) => n === "auth_server",
    ocsp: (n) => n === "dt_ca",
    handshake: (n) => TLS_PEERS.has(n),
    wellknown: (n) => n === "fhir_server",
    fhirget: (n) => n === "fhir_server",
    xcpd: (n) => n === "resp_qhin"
  };

  function responseCategory(ae) {
    const cat = rawResponseCategory(ae);
    return cat && AUTHORITY[cat](ae.to) ? cat : null;
  }

  function rawResponseCategory(ae) {
    const lbl = String(ae.advLabel || ae.label || "");
    const { from, to, flowType, packetType } = ae;
    if (flowType === "ack" || flowType === "error") return null; // acks / notices are themselves the reply
    if (CA_NODES.has(from) && flowType === "trust" && packetType === "cert") return null; // issuance & anchor distribution push

    if (to === "auth_server" && API_NODES.has(from)) {
      if (/redirect|authorize|portal|login/i.test(lbl)) return null; // front-channel browser redirect
      if (/regist/i.test(lbl)) return "register";
      if (/verify|validate|introspect/i.test(lbl)) return "introspect";
      if (/token|jwt|assertion|verifier|code/i.test(lbl)) return "token";
      return null;
    }
    if (flowType === "trust" && /handshake|\bm?tls\b/i.test(lbl)) return "handshake";
    if (to === "dt_ca" && /ocsp|crl/i.test(lbl)) return "ocsp";
    if (DIRECTORY_NODES.has(to)) {
      if (/publish|contribute|register|provision|authori[sz]e|distribute/i.test(lbl)) return null;
      if (!/look ?up|search|resolve|fetch|query|find|match|locate|verify|access|dns|ldap|\bget\b/i.test(lbl)) return null;
      if (to === "dns_cert") return /\bmx\b/i.test(lbl) ? "mx" : "cert";
      if (to === "mpi_rls") return "match";
      return "directory";
    }
    if (to === "fhir_server" && from === "fhir_client") {
      if (/well-known|smart-config|udap|metadata/i.test(lbl)) return "wellknown";
      if (/\bget\b|\$match/i.test(lbl)) return "fhirget";
    }
    if (to === "resp_qhin" && /xcpd|discovery/i.test(lbl)) return "xcpd";
    return null;
  }

  /*
   * Per-edge roles:
   *   request  — synchronous call answered in this step (explicit paired response edge, or a synthetic return chip)
   *   response — explicit reverse edge (B→A) that answers an earlier A→B edge in the same step
   *   push     — one-way push / notification / anchor distribution (or a call whose reply is depicted later)
   *   local    — self-step (from === to)
   */
  function planEdges(edges, nextStep) {
    const nextEdges = (nextStep && nextStep.activeEdges) || [];
    const info = edges.map(() => ({ role: null }));
    /* Multi-hop chain whose answer is depicted next: the next step starts at this step's terminal sink and routes back to the requester */
    const chainDeferred = new Set();
    (() => {
      if (!nextEdges.length || !edges.length) return;
      const tos = new Set(edges.map((e) => e.to));
      const froms = new Set(edges.map((e) => e.from));
      const sinks = [...tos].filter((n) => !froms.has(n));
      const sources = [...froms].filter((n) => !tos.has(n));
      const adj = {};
      nextEdges.forEach((o) => { (adj[o.from] = adj[o.from] || []).push(o.to); });
      sinks.forEach((sk) => {
        if (!adj[sk]) return;
        const seen = new Set([sk]);
        const stack = [sk];
        while (stack.length) {
          (adj[stack.pop()] || []).forEach((y) => {
            if (!seen.has(y)) { seen.add(y); stack.push(y); }
          });
        }
        if (!sources.some((src) => seen.has(src))) return;
        // every hop on a path that ends at this sink belongs to the outbound request chain
        const upstream = new Set([sk]);
        let grew = true;
        while (grew) {
          grew = false;
          edges.forEach((e) => {
            if (upstream.has(e.to) && !upstream.has(e.from)) { upstream.add(e.from); grew = true; }
          });
        }
        edges.forEach((e, i) => { if (upstream.has(e.to)) chainDeferred.add(i); });
      });
    })();
    edges.forEach((ae, i) => {
      if (ae.from === ae.to) {
        info[i].role = "local";
        return;
      }
      const of = edges.findIndex((o, j) => j < i && o.from === ae.to && o.to === ae.from && info[j].role !== "response");
      if (of >= 0) {
        info[i] = { role: "response", of };
        info[of].role = "request";
        info[of].paired = true;
      }
    });
    edges.forEach((ae, i) => {
      if (info[i].role) return;
      const cat = responseCategory(ae);
      if (!cat) {
        info[i].role = "push";
        return;
      }
      const reverseNext = nextEdges.some((o) => o.from === ae.to && o.to === ae.from);
      const continuesNext = !RESPONSES[cat].independent && nextEdges.some((o) => o.from === ae.to);
      if (reverseNext || continuesNext || chainDeferred.has(i)) {
        info[i] = { role: "push", deferred: true, category: cat };
        return;
      }
      info[i] = {
        role: "request",
        synthetic: cat,
        waitFor: edges.map((o, j) => (j > i && o.from === ae.to ? j : -1)).filter((j) => j >= 0)
      };
    });
    return info;
  }

  function classifyStep(edges, info) {
    if (!edges.length || info.every((x) => x.role === "local")) return "local";
    return info.some((x) => x.role === "request") ? "round-trip" : "one-way";
  }

  /* ---------- Controller ---------- */
  class DiagramController {
    constructor(svgEl, onNodeSelect, hooks = {}) {
      this.svg = svgEl;
      this.onNodeSelect = onNodeSelect;
      this.hooks = hooks || {};
      this.speedMultiplier = 1;
      this.tl = null;
      this.transientLayer = null;
      this.signature = null;
      this.lastOpts = null;
      this.plan = null;
      this.gsap = window.gsap || null;
      this.hasMotionPath = false;
      if (this.gsap && window.MotionPathPlugin) {
        try {
          this.gsap.registerPlugin(window.MotionPathPlugin);
          this.hasMotionPath = true;
        } catch (_) {
          this.hasMotionPath = false;
        }
      }
      this.reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      if (this.reducedMotionQuery) {
        const onChange = () => {
          if (this.reducedMotionQuery.matches) this.settle();
        };
        if (this.reducedMotionQuery.addEventListener) this.reducedMotionQuery.addEventListener("change", onChange);
        else if (this.reducedMotionQuery.addListener) this.reducedMotionQuery.addListener(onChange);
      }
    }

    prefersReducedMotion() {
      return Boolean(this.reducedMotionQuery && this.reducedMotionQuery.matches);
    }

    canAnimate() {
      return Boolean(this.gsap) && !this.prefersReducedMotion();
    }

    setSpeed(mult) {
      this.speedMultiplier = mult;
      if (this.tl) this.tl.timeScale(mult);
    }

    getPlan() {
      return this.plan;
    }

    /* True when no motion timeline is running (Beat 3 finished, snapped, or reduced motion) */
    isSettled() {
      return !this.tl;
    }

    /* Kill any in-flight timeline and remove every transient SVG node (comets, pulses, badges) */
    stopAnimation() {
      if (this.tl) {
        this.tl.kill();
        this.tl = null;
      }
      this._clearTransient();
    }

    /* Leave the explorer view (e.g. Compare tab): next render of any step replays from Beat 1 */
    suspend() {
      this.stopAnimation();
      this.signature = null;
    }

    /* Jump to the settled end-state of the current step */
    settle() {
      if (this.tl) {
        const tl = this.tl;
        this.tl = null;
        tl.progress(1, true);
        tl.kill();
      }
      this._clearTransient();
      this._emit(1, this.plan ? this.plan.total : 0, true);
    }

    replay() {
      if (!this.lastOpts) return;
      this.render({ ...this.lastOpts, forceReplay: true });
    }

    _clearTransient() {
      if (this.transientLayer) {
        while (this.transientLayer.firstChild) this.transientLayer.removeChild(this.transientLayer.firstChild);
      }
    }

    _emit(progress, time, settled) {
      if (typeof this.hooks.onProgress !== "function") return;
      const p = this.plan;
      let beat = 3;
      if (p && !settled) {
        if (time < p.beat2Start) beat = 1;
        else if (time < p.beat3Start) beat = 2;
      }
      try {
        this.hooks.onProgress({
          progress,
          time: settled && p ? p.total : time,
          total: p ? p.total : 0,
          beat,
          settled: Boolean(settled),
          mode: p ? p.mode : "one-way"
        });
      } catch (_) {
        /* never let a UI hook break the motion runtime */
      }
    }

    _signature(o) {
      const s = o.step || {};
      return JSON.stringify([
        o.network && o.network.id,
        Boolean(o.isBasicMode),
        Boolean(o.isPatientFlow),
        Boolean(o.mirrorX),
        s.shortLabel,
        s.protocol,
        (s.activeEdges || []).map((e) => [e.from, e.to, e.label]),
        s.activeNodes,
        o.senderProfile && o.senderProfile.id,
        o.receiverProfile && o.receiverProfile.id,
        o.careOrgProfile && o.careOrgProfile.id,
        o.localLabel || null
      ]);
    }

    render(opts) {
      const {
        network,
        step: rawStep,
        nextStep = null,
        senderProfile,
        receiverProfile,
        careOrgProfile,
        isPatientFlow = false,
        isBasicMode = false,
        isFailureMode = false,
        mirrorX = false,
        selectedNodeId,
        theme = "light",
        formatLabel = (s) => s,
        localLabel = null,
        forceReplay = false
      } = opts;
      const step = rawStep || { activeEdges: [], activeNodes: [] };

      // Same step re-rendered (theme toggle, actor inspector click) → continue seamlessly instead of replaying
      const signature = this._signature(opts);
      let resumeAt = 0;
      if (!forceReplay && signature === this.signature) {
        resumeAt = this.tl ? this.tl.time() : Infinity;
      }
      this.stopAnimation();
      this.signature = signature;
      this.lastOpts = { ...opts, forceReplay: false };

      const t = THEMES[theme] || THEMES.light;
      const palette = t.flow[network.id] || t.flow.direct;
      const overrides = isPatientFlow && network.patientAccess ? network.patientAccess.nodeOverrides || {} : {};
      const iconPacketStroke = theme === "dark" ? "#080d18" : "#ffffff";
      const fmt = (s) => String(formatLabel(s || "") || "");

      while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);

      /* ---- Resolve geometry (mirror X cleanly if Patient is selected as Receiver) ---- */
      const nodeMap = {};
      const rects = {};
      network.nodes.forEach((n) => {
        nodeMap[n.id] = { ...n, x: mirrorX ? VIEW_W - n.x : n.x };
        rects[n.id] = rectOf(nodeMap[n.id]);
      });

      const edges = (step.activeEdges || []).filter((ae) => nodeMap[ae.from] && nodeMap[ae.to]);
      const activeNodeSet = new Set(step.activeNodes || []);
      const spotlight = new Set(activeNodeSet);
      edges.forEach((ae) => {
        spotlight.add(ae.from);
        spotlight.add(ae.to);
      });
      const radarNodeSet = new Set(step.radarNodes || []);
      const nodeStamps = step.nodeStamps || {};
      const activeUndirectedKeys = new Set(edges.flatMap((ae) => [`${ae.from}|${ae.to}`, `${ae.to}|${ae.from}`]));

      /* ---- Resolve node display copy (care-setting specific illustrations & labels) ---- */
      const displays = {};
      const stampZones = {};
      network.nodes.forEach((rawNode) => {
        const node = nodeMap[rawNode.id];
        const ov = overrides[node.id] || {};
        const isActive = spotlight.has(node.id);
        let displayTitle = ov.title || node.title;
        let displaySub = ov.subtitle || node.subtitle;
        let displayIcon = ov.icon || node.icon;
        let subBadgeText = null;

        if (node.dynamicRole === "sender") {
          if (isPatientFlow && ov.title) {
            displayIcon = "patient";
          } else if (senderProfile) {
            displayTitle = senderProfile.label;
            const isAppSender = senderProfile.id === "third_party_app";
            displaySub = network.id === "fhir" && !isPatientFlow && !isAppSender
              ? (isBasicMode ? "Care Team via Health App" : "Care Team via 3rd-Party App")
              : senderProfile.subLabel;
            displayIcon = senderProfile.id;
            if (network.id === "tefca" && senderProfile.subparticipantBadge) {
              subBadgeText = senderProfile.subparticipantBadge;
            } else if (network.id === "fhir" && !isPatientFlow) {
              subBadgeText = isAppSender
                ? (isBasicMode ? "Connects Directly to Doorway" : "SMART / Marketplace Client")
                : (isBasicMode ? "Uses an Outside Health App" : "Via 3rd-Party App / Point Solution");
            }
          }
        } else if (node.dynamicRole === "receiver") {
          const targetProfile = isPatientFlow ? careOrgProfile : receiverProfile;
          if (targetProfile) {
            displayTitle = targetProfile.label;
            displaySub = targetProfile.subLabel;
            displayIcon = targetProfile.id;
            if (network.id === "tefca" && targetProfile.subparticipantBadge) {
              subBadgeText = targetProfile.subparticipantBadge;
            } else if (network.id === "fhir" && targetProfile.id === "ltpac") {
              subBadgeText = isBasicMode ? "Rarely Offers App Links" : "No g(10) Mandate • Rare FHIR";
            } else if (network.id === "fhir" && targetProfile.id === "payer") {
              subBadgeText = isBasicMode ? "Health Plan App Rules" : "CMS-9115-F / CMS-0057-F APIs";
            }
          }
        }

        const stampLabel = isActive ? (nodeStamps[node.id] || (isFailureMode ? "FAILURE" : null)) : null;
        const R = rects[node.id];
        if (stampLabel) {
          const sw = Math.max(66, stampLabel.length * 5.8 + 18);
          stampZones[node.id] = { l: R.r - 8 - sw, r: R.r - 8, t: R.t - 11, b: R.t + 7, w: sw };
        }
        displays[node.id] = { displayTitle, displaySub, displayIcon, subBadgeText, stampLabel, isActive };
      });

      /* ---- Static obstacles (cards, stamps, lane labels, TEFCA peer mesh chips) ---- */
      const extraRouteObstacles = [];
      const meshChipRects = [];
      const peerA = { x: 434, y: 305 };
      const peerB = { x: 546, y: 305 };
      const hasMesh = network.id === "tefca" && nodeMap.init_qhin && nodeMap.resp_qhin;
      const meshEdge = hasMesh ? network.edges.find((e) => (e.from === "init_qhin" && e.to === "resp_qhin") || (e.from === "resp_qhin" && e.to === "init_qhin")) : null;
      const meshLabelText = meshEdge && meshEdge.baseLabel ? meshEdge.baseLabel : null;
      const meshLabelW = meshLabelText ? Math.max(120, meshLabelText.length * 5.6 + 18) : 0;
      const meshCx = hasMesh ? (rects.init_qhin.cx + rects.resp_qhin.cx) / 2 : 490;
      if (hasMesh) {
        // Docked hub-mesh label sits low in the middle lane, off the init_qhin↔resp_qhin port centerline; peer chips flank it
        const off = meshLabelW / 2 + 8 + 46;
        const lq = rects.init_qhin.cx <= rects.resp_qhin.cx ? rects.init_qhin : rects.resp_qhin;
        const rq = lq === rects.init_qhin ? rects.resp_qhin : rects.init_qhin;
        peerA.x = Math.max(lq.l + 50, meshCx - off);
        peerB.x = Math.min(rq.r - 50, meshCx + off);
        [peerA, peerB].forEach((p) => {
          const R = { l: p.x - 46, t: p.y - 9, r: p.x + 46, b: p.y + 9 };
          meshChipRects.push(R);
          extraRouteObstacles.push(inflate(R, 6));
        });
        if (meshLabelW) {
          const R = { l: meshCx - meshLabelW / 2, t: 296, r: meshCx + meshLabelW / 2, b: 314 };
          meshChipRects.push(R);
          extraRouteObstacles.push(inflate(R, 6));
        }
      }

      const isLit = (lane) => [...spotlight].some((id) => nodeMap[id] && nodeMap[id].y >= lane.y && nodeMap[id].y <= lane.y + lane.h);
      const laneTagFor = (idx) => (idx === 0
        ? (isBasicMode ? "trust & lookup" : "trust · discovery · auth plane")
        : (isBasicMode ? "record movement" : "clinical routing · data plane"));

      const labelObstacles = [];
      Object.values(rects).forEach((R) => labelObstacles.push(inflate(R, 4, 8)));
      Object.values(stampZones).forEach((z) => labelObstacles.push({ l: z.l - 3, t: z.t - 3, r: z.r + 3, b: z.b + 3 }));
      meshChipRects.forEach((R) => labelObstacles.push(inflate(R, 3)));
      network.lanes.forEach((lane, idx) => {
        // swimlane header title + right-hand plane tag (with a 3px halo)
        labelObstacles.push({ l: 22, t: lane.y + 6, r: 34 + lane.label.length * LANE_LABEL_CHAR_W, b: lane.y + 23 });
        const tag = laneTagFor(idx);
        labelObstacles.push({ l: 952 - tag.length * 5.3 - 14, t: lane.y + 6, r: 958, b: lane.y + 23 });
        // horizontal lane border rules: ±5px keep-out so pills tuck cleanly inside a lane, never straddling the dashed border
        labelObstacles.push({ l: 16, t: lane.y - 2.5, r: 964, b: lane.y + 2.5 });
        labelObstacles.push({ l: 16, t: lane.y + lane.h - 2.5, r: 964, b: lane.y + lane.h + 2.5 });
      });
      const bounds = { l: 18, t: 16, r: VIEW_W - 18, b: VIEW_H - 14 };

      /* ---- Route active hops (orthogonal Manhattan bus) ---- */
      const router = createRouter(rects, network.lanes, extraRouteObstacles, stampZones);
      const info = planEdges(edges, nextStep);
      const mode = classifyStep(edges, info);
      const hops = [];
      const hopByEdge = {};
      const localSpots = [];

      edges.forEach((ae, i) => {
        const inf = info[i];
        const label = fmt(ae.label);
        if (inf.role === "local") {
          localSpots.push({ nodeId: ae.from, label: label || fmt(localLabel) || step.shortLabel || "", kind: badgeKindFor(ae), color: palette[ae.flowType] || palette.data });
          return;
        }
        const pillW = label ? Math.max(56, estimateTextWidth(label, 6.1) + 20) : 0;
        let basePts;
        if (inf.role === "response" && hopByEdge[inf.of] !== undefined) {
          basePts = reversePoints(hops[hopByEdge[inf.of]].basePts);
        } else {
          basePts = simplifyPoints(router.route(rects[ae.from], rects[ae.to], { minStraight: pillW ? pillW + 24 : 0 }).points);
        }
        const twoLane = inf.role === "response" || (inf.role === "request" && (inf.paired || inf.synthetic));
        const pts = offsetPolyline(basePts, twoLane ? PAIR_OFFSET : 0);
        const sampler = makeSampler(pts);
        const hop = {
          edgeIndex: i,
          ae,
          info: inf,
          label,
          pillW,
          basePts,
          pts,
          d: roundedPathD(pts),
          sampler,
          len: sampler.length,
          color: palette[ae.flowType] || palette.data,
          startDir: unitDir(pts[0], pts[1]),
          endDir: unitDir(pts[pts.length - 2], pts[pts.length - 1])
        };
        if (inf.synthetic) {
          const retPts = offsetPolyline(reversePoints(basePts), PAIR_OFFSET);
          const retSampler = makeSampler(retPts);
          const resp = RESPONSES[inf.synthetic];
          hop.ret = {
            pts: retPts,
            d: roundedPathD(retPts),
            sampler: retSampler,
            len: retSampler.length,
            label: isBasicMode ? resp.basic : resp.adv,
            endDir: unitDir(retPts[retPts.length - 2], retPts[retPts.length - 1])
          };
        }
        hopByEdge[i] = hops.length;
        hops.push(hop);
      });

      // Self-steps / local triggers: dock a micro-badge in reserved clearance space next to the actor
      if (!edges.length) {
        (step.activeNodes || []).filter((id) => nodeMap[id]).slice(0, 2).forEach((id, idx) => {
          localSpots.push({
            nodeId: id,
            label: idx === 0 ? (fmt(localLabel) || step.shortLabel || "") : (step.shortLabel || ""),
            kind: "local",
            color: palette.data
          });
        });
      }

      /* ---- Schedule the 3-beat choreography ---- */
      /* Topological waves: a hop waits only for earlier hops that deliver INTO its source node; independent hops run concurrently */
      hops.forEach((h, k) => {
        let w = 0;
        for (let j = 0; j < k; j++) {
          if (hops[j].ae.to === h.ae.from) w = Math.max(w, hops[j].wave + 1);
        }
        h.wave = w;
      });
      const waveCount = hops.length ? Math.max(...hops.map((h) => h.wave)) + 1 : 0;
      // Deep sequential chains (3+ waves) tighten per-wave transit by ~22% to keep the step snappy
      const travel = waveCount >= 3 ? BEAT_2 * 0.78 : BEAT_2;
      let waveStart = BEAT_1;
      for (let w = 0; w < waveCount; w++) {
        const inWave = hops.filter((h) => h.wave === w);
        inWave.forEach((h) => {
          h.t0 = waveStart;
          h.dur = h.info.role === "response" ? travel * 0.8 : travel;
          h.arrive = h.t0 + h.dur;
        });
        waveStart = Math.max(...inWave.map((h) => h.arrive)) + 0.07;
      }
      hops.forEach((h) => {
        if (!h.ret) return;
        const waits = (h.info.waitFor || []).map((j) => hopByEdge[j]).filter((k) => k !== undefined).map((k) => hops[k].arrive);
        h.ret.t0 = Math.max(h.arrive, ...waits) + 0.12;
        h.ret.dur = RETURN_DUR;
        h.ret.arrive = h.ret.t0 + h.ret.dur;
      });

      let total = BEAT_1 + BEAT_2 + BEAT_3;
      let beat2Start = BEAT_1;
      let beat3Start = BEAT_1 + BEAT_2;
      if (hops.length) {
        total = Math.max(...hops.map((h) => Math.max(h.arrive + BEAT_3, h.ret ? h.ret.arrive + 0.3 : 0)));
        beat2Start = Math.min(...hops.map((h) => h.t0));
        const forward = hops.filter((h) => h.info.role !== "response");
        beat3Start = Math.max(...(forward.length ? forward : hops).map((h) => h.arrive));
      }

      this.plan = {
        mode,
        total,
        beat2Start,
        beat3Start,
        hops: hops.map((h) => ({
          from: h.ae.from,
          to: h.ae.to,
          flowType: h.ae.flowType || "data",
          label: h.label,
          role: h.info.role,
          deferred: Boolean(h.info.deferred),
          response: h.ret ? h.ret.label : null
        })),
        roundTrips: hops.filter((h) => h.info.role === "request").length,
        locals: localSpots.length
      };

      /* ---- Label placement (pills, return chips, local badges) before drawing ---- */
      const portMarks = [];
      hops.forEach((h) => {
        [h.pts[0], h.pts[h.pts.length - 1]].forEach((p) => portMarks.push({ l: p[0] - 7, t: p[1] - 7, r: p[0] + 7, b: p[1] + 7 }));
        if (h.ret) {
          const p = h.ret.pts[h.ret.pts.length - 1];
          portMarks.push({ l: p[0] - 7, t: p[1] - 7, r: p[0] + 7, b: p[1] + 7 });
        }
      });
      const placed = [];
      const obstaclesNow = () => labelObstacles.concat(portMarks, placed);
      hops.forEach((h) => {
        if (!h.label) return;
        const pl = placeLabel(h.pts, h.pillW, 21, obstaclesNow(), bounds);
        h.pill = pl;
        placed.push(inflate(pl.rect, 3));
      });
      hops.forEach((h) => {
        if (!h.ret) return;
        const chipW = Math.max(52, estimateTextWidth(h.ret.label, 5.6) + 28);
        const pl = placeLabel(h.ret.pts, chipW, 17, obstaclesNow(), bounds);
        h.ret.chip = { ...pl, w: chipW };
        placed.push(inflate(pl.rect, 3));
      });
      localSpots.forEach((spot) => {
        const R = rects[spot.nodeId];
        const text = spot.label.replace(/->/g, "→");
        spot.text = text.length > 40 ? `${text.slice(0, 39)}…` : text;
        const w = Math.max(70, estimateTextWidth(spot.text, 6.0) + 40);
        const h = 22;
        const gap = 15;
        const subBadgeDrop = displays[spot.nodeId] && displays[spot.nodeId].subBadgeText ? 9 : 0;
        const cands = [
          { x: R.cx, y: R.t - gap - h / 2, port: [R.cx, R.t], stemEnd: [R.cx, R.t - gap], dir: { x: 0, y: -1 } },
          { x: R.cx, y: R.b + subBadgeDrop + gap - 2 + h / 2, port: [R.cx, R.b + subBadgeDrop], stemEnd: [R.cx, R.b + subBadgeDrop + gap - 2], dir: { x: 0, y: 1 } },
          { x: R.r + gap + w / 2, y: R.cy, port: [R.r, R.cy], stemEnd: [R.r + gap, R.cy], dir: { x: 1, y: 0 } },
          { x: R.l - gap - w / 2, y: R.cy, port: [R.l, R.cy], stemEnd: [R.l - gap, R.cy], dir: { x: -1, y: 0 } }
        ];
        // Swimlane containment: the badge (and its stem) must stay inside the actor's own plane, with 5px padding
        const lane = network.lanes.find((ln) => R.cy >= ln.y && R.cy <= ln.y + ln.h);
        const laneBox = lane ? { l: 16 + 5, t: lane.y + 5, r: 964 - 5, b: lane.y + lane.h - 5 } : null;
        // In-lane side docks, nudged vertically, for cards whose top/bottom clearance spills over the plane edge
        [-1, 1].forEach((sgn) => {
          [[R.r + gap + w / 2, 1, R.r, R.r + gap], [R.l - gap - w / 2, -1, R.l, R.l - gap]].forEach(([x, dx, px, sx]) => {
            const py = R.cy + sgn * (R.h / 2 - 14);
            cands.push({ x, y: py, port: [px, py], stemEnd: [sx, py], dir: { x: dx, y: 0 } });
          });
        });
        // Slid top/bottom docks (stem stays on the card's centre line) so a wide badge can clear a long lane header
        [0, 1].forEach((k) => {
          const base = cands[k];
          [-120, -90, -60, -30, 30, 60, 90, 120].forEach((dx) => {
            if (Math.abs(dx) <= w / 2 - 14) cands.push({ ...base, x: base.x + dx });
          });
        });
        let chosen = null;
        let bestScore = Infinity;
        cands.forEach((c) => {
          const rect = { l: c.x - w / 2, t: c.y - h / 2, r: c.x + w / 2, b: c.y + h / 2 };
          let score = 0;
          if (rect.l < bounds.l || rect.r > bounds.r || rect.t < bounds.t || rect.b > bounds.b) score += 1e6;
          if (laneBox && (rect.l < laneBox.l || rect.r > laneBox.r || rect.t < laneBox.t || rect.b > laneBox.b)) score += 5e5;
          obstaclesNow().forEach((o) => { score += overlapArea(rect, o); });
          // the stem must not cut through the actor's own stamp
          const z = stampZones[spot.nodeId];
          if (z && segHitsRect(c.port[0], c.port[1], c.stemEnd[0], c.stemEnd[1], z)) score += 5000;
          if (score < bestScore) {
            bestScore = score;
            chosen = { ...c, rect };
          }
        });
        spot.w = w;
        spot.h = h;
        spot.place = chosen;
        placed.push(inflate(chosen.rect, 3));
      });

      /* ===================== DRAW (z-order) ===================== */
      const defs = el("defs", {}, this.svg);
      const pattern = el("pattern", { id: "stage-grid", width: "14", height: "14", patternUnits: "userSpaceOnUse" }, defs);
      el("circle", { cx: "1", cy: "1", r: "0.75", fill: t.gridDot }, pattern);
      const majorPattern = el("pattern", { id: "stage-grid-major", width: "70", height: "70", patternUnits: "userSpaceOnUse" }, defs);
      el("path", { d: "M 0 0 h 3 M 0 0 v 3", stroke: t.gridDot, "stroke-width": "1", fill: "none" }, majorPattern);
      el("rect", { x: "0", y: "0", width: VIEW_W, height: VIEW_H, fill: "url(#stage-grid)", class: "stage-grid" }, this.svg);
      el("rect", { x: "0", y: "0", width: VIEW_W, height: VIEW_H, fill: "url(#stage-grid-major)", class: "stage-grid stage-grid--major" }, this.svg);

      // Layer 1: Plane swimlanes with dynamic illumination
      const lanesGroup = el("g", { class: "layer-swimlanes" }, this.svg);
      const anyLit = spotlight.size > 0;
      network.lanes.forEach((lane, idx) => {
        const lit = anyLit && isLit(lane);
        const recede = anyLit && !lit;
        const laneG = el("g", { class: `swimlane${lit ? " is-lit" : ""}${recede ? " is-receded" : ""}` }, lanesGroup);
        el("rect", {
          x: "16",
          y: lane.y,
          width: "948",
          height: lane.h,
          rx: "14",
          class: "swimlane-rect",
          fill: t.laneBg,
          stroke: lit ? palette.data : t.laneStroke
        }, laneG);
        if (lit) {
          el("rect", { x: "16", y: lane.y, width: "948", height: lane.h, rx: "14", class: "swimlane-glow", fill: palette.data }, laneG);
        }
        const lbl = el("text", { x: "28", y: lane.y + 17, class: "swimlane-label", fill: lit ? t.laneLitLabel : t.laneLabel }, laneG);
        lbl.textContent = lane.label;
        const tag = laneTagFor(idx);
        const tagX = 952;
        const tagText = el("text", { x: tagX, y: lane.y + 17, class: "swimlane-tag", fill: lit ? palette.data : t.laneLabel }, laneG);
        tagText.textContent = tag;
        el("circle", {
          cx: r1(tagX - tag.length * 5.3 - 7),
          cy: lane.y + 14,
          r: "2.6",
          class: "swimlane-tag-dot",
          fill: lit ? palette.data : "none",
          stroke: lit ? palette.data : t.laneLabel,
          "stroke-width": "1"
        }, laneG);
      });

      // Layer 2: Very subtle structural backbone buses (orthogonal; hidden when energized by an active hop)
      const hasActiveEdges = edges.length > 0;
      const baseEdgesGroup = el("g", { class: "layer-edges-base" }, this.svg);
      if (hasMesh) {
        const isFanOut = activeUndirectedKeys.has("init_qhin|resp_qhin");
        const iq = rects.init_qhin;
        const rq = rects.resp_qhin;
        const leftQ = iq.cx <= rq.cx ? iq : rq;
        const rightQ = iq.cx <= rq.cx ? rq : iq;
        const meshG = el("g", { class: "layer-qhin-mesh", opacity: isFanOut ? "0.16" : "0.68" }, baseEdgesGroup);
        const meshColor = isFanOut ? palette.data : t.edgeBase;
        [
          [[peerA.x, leftQ.b], [peerA.x, peerA.y - 9]],
          [[peerA.x + 46, peerA.y], [peerB.x - 46, peerB.y]],
          [[peerB.x, rightQ.b], [peerB.x, peerB.y - 9]]
        ].forEach((pts) => {
          el("path", {
            d: roundedPathD(pts, 8),
            fill: "none",
            stroke: meshColor,
            "stroke-width": "1.1",
            "stroke-dasharray": "4 4",
            opacity: "0.5"
          }, meshG);
        });
        const meshLabels = network.peerMeshChips || ["Peer QHINs", "+Other QHINs"];
        const drawChip = (x, w, text, cls) => {
          const pg = el("g", { transform: `translate(${r1(x)}, ${peerA.y})` }, meshG);
          el("rect", {
            x: r1(-w / 2), y: "-9", width: r1(w), height: "18", rx: "9",
            fill: t.baseLabelBg,
            stroke: isFanOut ? palette.data : t.baseLabelStroke,
            "stroke-width": "1.1",
            "stroke-dasharray": cls ? "0" : "3 2"
          }, pg);
          const pt = el("text", { x: "0", y: "0.5", class: cls || "actor-pill-text", fill: isFanOut ? palette.data : t.baseLabelText, "dominant-baseline": "central" }, pg);
          pt.textContent = text;
        };
        drawChip(peerA.x, 92, meshLabels[0]);
        drawChip(peerB.x, 92, meshLabels[1]);
        if (meshLabelText) drawChip(meshCx, meshLabelW, meshLabelText, "edge-badge-text");
      }

      const baseRouter = createRouter(rects, network.lanes, extraRouteObstacles, {});
      const baseLabelObstacles = labelObstacles.concat(placed, portMarks);
      network.edges.forEach((edge) => {
        const src = rects[edge.from];
        const dst = rects[edge.to];
        if (!src || !dst) return;
        const isCovered = activeUndirectedKeys.has(`${edge.from}|${edge.to}`);
        if (isCovered) return; // the active hop energizes this bus instead
        const isMeshDocked = hasMesh && edge === meshEdge;
        const isPrimaryBackbone = Boolean(edge.baseLabel) && !isMeshDocked;
        const baseW = isPrimaryBackbone ? Math.max(120, edge.baseLabel.length * 5.6 + 18) : 0;
        const pts = simplifyPoints(baseRouter.route(src, dst, { minStraight: baseW ? baseW + 20 : 0 }).points);
        el("path", {
          d: roundedPathD(pts),
          class: `edge-base${hasActiveEdges ? " is-dimmed" : ""}`,
          stroke: t.edgeBase,
          opacity: isPrimaryBackbone ? (hasActiveEdges ? "0.35" : "0.75") : (hasActiveEdges ? "0.14" : "0.26")
        }, baseEdgesGroup);

        if (isPrimaryBackbone) {
          const pl = placeLabel(pts, baseW, 18, baseLabelObstacles, bounds);
          baseLabelObstacles.push(inflate(pl.rect, 3));
          const bgG = el("g", { transform: `translate(${r1(pl.x)}, ${r1(pl.y)})`, opacity: hasActiveEdges ? "0.42" : "0.86" }, baseEdgesGroup);
          el("rect", {
            x: r1(-baseW / 2),
            y: "-9",
            width: r1(baseW),
            height: "18",
            rx: "9",
            fill: t.baseLabelBg,
            stroke: t.baseLabelStroke,
            "stroke-width": "1"
          }, bgG);
          const lbl = el("text", { x: "0", y: "0.5", class: "edge-badge-text", fill: t.baseLabelText }, bgG);
          lbl.textContent = edge.baseLabel;
        }
      });

      // Layer 3: Illustrated Actor Nodes with spotlight focus & elevation
      const nodesGroup = el("g", { class: "layer-nodes" }, this.svg);
      const stampEls = {};
      network.nodes.forEach((rawNode) => {
        const node = nodeMap[rawNode.id];
        const disp = displays[node.id];
        const { displayTitle, displaySub, displayIcon, subBadgeText, stampLabel, isActive } = disp;
        const isSelected = selectedNodeId === node.id;
        const isDimmed = spotlight.size > 0 && !isActive && !isSelected;

        const g = el("g", {
          class: `actor-node${isActive ? " is-active" : ""}${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}`,
          transform: `translate(${node.x}, ${node.y})`,
          role: "button",
          tabindex: "0",
          "data-node-id": node.id,
          "aria-label": `${displayTitle} — ${displaySub}`
        }, nodesGroup);
        const body = el("g", { class: "actor-body" }, g);

        const hw = node.w / 2;
        const hh = node.h / 2;

        if (isSelected) {
          el("rect", {
            x: -hw - 5,
            y: -hh - 5,
            width: node.w + 10,
            height: node.h + 10,
            rx: "17",
            class: "actor-card-ring"
          }, body);
        }

        // Main Sleek Card Plinth
        const isPatientHighlight = isPatientFlow && (node.id === "sender_org" || Boolean((overrides[node.id] || {}).title));
        const activeStroke = isFailureMode
          ? palette.error
          : (isPatientHighlight ? palette.ack : palette.data);
        el("rect", {
          x: -hw,
          y: -hh,
          width: node.w,
          height: node.h,
          rx: "14",
          class: "actor-card-bg",
          fill: t.cardBg,
          stroke: isActive ? activeStroke : t.cardStroke
        }, body);

        // Subtle colored left accent bar on active card
        if (isActive) {
          el("rect", {
            x: -hw + 2,
            y: -hh + 10,
            width: "3.5",
            height: node.h - 20,
            rx: "2",
            fill: activeStroke
          }, body);
        }

        // Expressive Illustrated Emblem Badge (left side, 44px diameter!)
        const iconX = -hw + 30;
        const iconG = el("g", { transform: `translate(${iconX}, 0)` }, body);

        if (radarNodeSet.has(node.id) && isActive) {
          el("circle", { r: "22", class: "radar-ring", stroke: activeStroke }, iconG);
        }

        el("circle", {
          r: "21",
          fill: isActive
            ? (theme === "dark" ? `${activeStroke}22` : `${activeStroke}14`)
            : t.iconIdleBg
        }, iconG);

        const iconColor = isActive ? activeStroke : t.iconIdleStroke;
        const iconSoft = isActive
          ? (theme === "dark" ? `${activeStroke}24` : `${activeStroke}1a`)
          : "none";
        drawActorIllustration(iconG, displayIcon, iconColor, iconSoft);

        // Clean 2-line Label (shifted right of the 42px graphic)
        const textX = 24;
        const titleEl = el("text", {
          x: textX,
          y: "-3",
          class: "actor-title",
          fill: t.titleColor,
          "font-size": displayTitle.length > 20 ? "10.8" : "11.6"
        }, body);
        titleEl.textContent = displayTitle.length > 24 ? displayTitle.slice(0, 23) + "…" : displayTitle;

        const subEl = el("text", {
          x: textX,
          y: "13",
          class: "actor-sub",
          fill: t.subColor
        }, body);
        subEl.textContent = displaySub.length > 27 ? displaySub.slice(0, 26) + "…" : displaySub;

        // Floating Action Stamp on Active Nodes (e.g., "SEALED", "IAL2 PASS", "ERROR")
        if (isActive && stampLabel) {
          const sw = stampZones[node.id].w;
          const stampOuter = el("g", { transform: `translate(${r1(hw - sw / 2 - 8)}, ${-hh - 2})` }, body);
          const stampG = el("g", { class: "actor-stamp" }, stampOuter);
          el("rect", {
            x: r1(-sw / 2),
            y: "-9",
            width: r1(sw),
            height: "18",
            rx: "9",
            fill: activeStroke,
            stroke: t.cardBg,
            "stroke-width": "1.6"
          }, stampG);
          const stTxt = el("text", { x: "0", y: "0.5", class: "actor-stamp-text", fill: iconPacketStroke }, stampG);
          stTxt.textContent = stampLabel;
          stampEls[node.id] = stampG;
        }

        // Subtle bottom Subparticipant / HIE tag for Ambulatory & LTPAC in TEFCA
        if (subBadgeText) {
          const sbW = Math.min(node.w - 16, Math.max(114, subBadgeText.length * 5.1 + 16));
          el("rect", {
            x: r1(-sbW / 2),
            y: r1(hh - 8),
            width: r1(sbW),
            height: "15",
            rx: "7.5",
            fill: t.baseLabelBg,
            stroke: isActive ? activeStroke : t.cardStroke,
            "stroke-width": "1"
          }, body);
          const sbTxt = el("text", {
            x: "0",
            y: r1(hh + 2.5),
            class: "actor-pill-text",
            fill: isActive ? activeStroke : t.subColor
          }, body);
          sbTxt.textContent = subBadgeText;
        }

        g.addEventListener("click", () => this.onNodeSelect(node.id));
        g.addEventListener("keydown", (evt) => {
          if (evt.key === "Enter" || evt.key === " ") {
            evt.preventDefault();
            this.onNodeSelect(node.id);
          }
        });
      });

      // Layer 4: Energized buses (tracks + strokes + returns) — routed through gutters, never across cards
      const activeGroup = el("g", { class: "layer-edges-active", "pointer-events": "none" }, this.svg);
      const arrowPath = (tip, dir, size = 6.2) => {
        const bx = tip[0] - dir.x * size;
        const by = tip[1] - dir.y * size;
        const px = -dir.y * size * 0.55;
        const py = dir.x * size * 0.55;
        return `M ${r1(tip[0])} ${r1(tip[1])} L ${r1(bx + px)} ${r1(by + py)} L ${r1(bx - px)} ${r1(by - py)} Z`;
      };
      hops.forEach((h) => {
        h.track = el("path", { d: h.d, class: "edge-track", stroke: h.color, opacity: t.trackOpacity }, activeGroup);
        h.stroke = el("path", { d: h.d, class: "edge-energized", stroke: h.color }, activeGroup);
        const end = h.pts[h.pts.length - 1];
        const tip = [end[0] - h.endDir.x * 4.2, end[1] - h.endDir.y * 4.2];
        h.arrow = el("path", { d: arrowPath(tip, h.endDir), fill: h.color, class: "edge-arrow" }, activeGroup);
        if (h.ret) {
          h.ret.stroke = el("path", { d: h.ret.d, class: "edge-return", stroke: palette.ack }, activeGroup);
          const rEnd = h.ret.pts[h.ret.pts.length - 1];
          const rTip = [rEnd[0] - h.ret.endDir.x * 4.2, rEnd[1] - h.ret.endDir.y * 4.2];
          h.ret.arrow = el("path", { d: arrowPath(rTip, h.ret.endDir, 5.2), fill: palette.ack, class: "edge-arrow" }, activeGroup);
        }
      });

      // Energized cardinal port rings (sockets) on participating cards
      const portsGroup = el("g", { class: "layer-ports", "pointer-events": "none" }, this.svg);
      const portRing = (p, color) => el("circle", { cx: r1(p[0]), cy: r1(p[1]), r: "3.6", class: "port-ring", fill: t.cardBg, stroke: color }, portsGroup);
      hops.forEach((h) => {
        h.startRing = portRing(h.pts[0], h.color);
        h.endRing = portRing(h.pts[h.pts.length - 1], h.color);
        if (h.ret) h.ret.endRing = portRing(h.ret.pts[h.ret.pts.length - 1], palette.ack);
      });

      // Layer 5: Action pills, return chips & local action badges (above everything static)
      const labelsGroup = el("g", { class: "layer-edge-badges", "pointer-events": "none" }, this.svg);
      hops.forEach((h) => {
        if (!h.pill) return;
        const outer = el("g", { transform: `translate(${r1(h.pill.x)}, ${r1(h.pill.y)})` }, labelsGroup);
        const inner = el("g", { class: "edge-pill" }, outer);
        el("rect", {
          x: r1(-h.pillW / 2),
          y: "-10.5",
          width: r1(h.pillW),
          height: "21",
          rx: "10.5",
          class: "edge-badge-bg",
          fill: t.badgeBg,
          stroke: h.color
        }, inner);
        const lbl = el("text", { x: "0", y: "0.5", class: "edge-badge-text", fill: h.color }, inner);
        lbl.textContent = h.label;
        h.pillInner = inner;
      });
      hops.forEach((h) => {
        if (!h.ret || !h.ret.chip) return;
        const c = h.ret.chip;
        const outer = el("g", { transform: `translate(${r1(c.x)}, ${r1(c.y)})` }, labelsGroup);
        const inner = el("g", { class: "edge-chip" }, outer);
        el("rect", {
          x: r1(-c.w / 2),
          y: "-8.5",
          width: r1(c.w),
          height: "17",
          rx: "4",
          class: "edge-chip-bg",
          fill: t.badgeBg,
          stroke: palette.ack
        }, inner);
        // tiny return glyph (↩) drawn as a path so it renders identically in every font
        el("path", {
          d: `M ${r1(-c.w / 2 + 13)} -2.6 h -4.6 l 2 -2 M ${r1(-c.w / 2 + 8.4)} -2.6 l 2 2 M ${r1(-c.w / 2 + 13)} -2.6 a 2.6 2.6 0 0 1 0 5.2 h -2.4`,
          stroke: palette.ack,
          "stroke-width": "1.2",
          fill: "none",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }, inner);
        const txt = el("text", { x: r1(8), y: "0.5", class: "edge-chip-text", fill: palette.ack }, inner);
        txt.textContent = h.ret.label;
        h.ret.chipInner = inner;
      });

      localSpots.forEach((spot) => {
        const pl = spot.place;
        if (!pl) return;
        spot.portRing = portRing(pl.port, spot.color);
        spot.stem = el("path", {
          d: `M ${r1(pl.port[0])} ${r1(pl.port[1])} L ${r1(pl.stemEnd[0])} ${r1(pl.stemEnd[1])}`,
          class: "local-stem",
          stroke: spot.color
        }, labelsGroup);
        const outer = el("g", { transform: `translate(${r1(pl.x)}, ${r1(pl.y)})` }, labelsGroup);
        const inner = el("g", { class: "local-badge" }, outer);
        el("rect", {
          x: r1(-spot.w / 2),
          y: r1(-spot.h / 2),
          width: r1(spot.w),
          height: r1(spot.h),
          rx: "5",
          class: "local-badge-bg",
          fill: t.badgeBg,
          stroke: spot.color
        }, inner);
        const iconHolder = el("g", { transform: `translate(${r1(-spot.w / 2 + 13)}, 0)` }, inner);
        drawMicroIcon(iconHolder, spot.kind, spot.color);
        const txt = el("text", { x: r1(-spot.w / 2 + 24), y: "0.5", class: "local-badge-text", fill: spot.color }, inner);
        txt.textContent = spot.text;
        spot.bar = el("rect", {
          x: r1(-spot.w / 2 + 6),
          y: r1(spot.h / 2 - 3.2),
          width: r1(spot.w - 12),
          height: "1.4",
          rx: "0.7",
          fill: spot.color,
          class: "local-badge-bar"
        }, inner);
        spot.barW = spot.w - 12;
        spot.inner = inner;
      });

      // Layer 6: Transient choreography layer (comets, pulses, origin badges) — emptied on kill/complete
      this.transientLayer = el("g", { class: "layer-transient", "pointer-events": "none" }, this.svg);

      /* ---- Run (or snap to settled end-state) ---- */
      if (!this.canAnimate() || resumeAt === Infinity || (!hops.length && !localSpots.length)) {
        this._emit(1, total, true);
        return this.plan;
      }

      const tl = this._buildTimeline({ hops, localSpots, stampEls, t, palette, iconPacketStroke, total });
      this.tl = tl;
      tl.timeScale(this.speedMultiplier || 1);
      if (resumeAt > 0) tl.time(Math.min(resumeAt, total), true);
      tl.play();
      this._emit(tl.progress(), tl.time(), false);
      return this.plan;
    }

    _buildTimeline({ hops, localSpots, stampEls, t, palette, iconPacketStroke, total }) {
      const gsap = this.gsap;
      const layer = this.transientLayer;
      const tl = gsap.timeline({ paused: true });
      tl.eventCallback("onUpdate", () => {
        if (this.tl === tl) this._emit(tl.progress(), tl.time(), false);
      });
      tl.eventCallback("onComplete", () => {
        if (this.tl !== tl) return;
        this.tl = null;
        this._clearTransient();
        this._emit(1, total, true);
      });

      const ringPulse = (p, color, at, rTo = 16, dur = 0.55, startOpacity = 0.75) => {
        const c = el("circle", { cx: r1(p[0]), cy: r1(p[1]), r: "3", fill: "none", stroke: color, "stroke-width": "1.4", opacity: "0" }, layer);
        tl.fromTo(c, { attr: { r: 3 }, opacity: startOpacity }, { attr: { r: rTo }, opacity: 0, duration: dur, ease: "power2.out", immediateRender: false }, Math.max(0, at));
        tl.set(c, { opacity: 0 }, 0);
        return c;
      };

      const moveAlong = (target, pathEl, sampler, at, dur) => {
        if (this.hasMotionPath) {
          tl.fromTo(target, { x: sampler.at(0).x, y: sampler.at(0).y }, {
            motionPath: { path: pathEl, autoRotate: false },
            duration: dur,
            ease: "power2.inOut",
            immediateRender: false
          }, at);
        } else {
          const proxy = { s: 0 };
          tl.fromTo(proxy, { s: 0 }, {
            s: sampler.length,
            duration: dur,
            ease: "power2.inOut",
            immediateRender: false,
            onUpdate: () => {
              const p = sampler.at(proxy.s);
              target.setAttribute("transform", `translate(${r1(p.x)}, ${r1(p.y)})`);
            }
          }, at);
        }
      };

      const firstArrival = {};
      const firstDeparture = {};
      hops.forEach((h) => {
        if (firstArrival[h.ae.to] === undefined || h.arrive < firstArrival[h.ae.to]) firstArrival[h.ae.to] = h.arrive;
        if (firstDeparture[h.ae.from] === undefined || h.t0 < firstDeparture[h.ae.from]) firstDeparture[h.ae.from] = h.t0;
      });

      hops.forEach((h) => {
        const L = h.len + 2;
        const pre = Math.max(0, h.t0 - BEAT_1);

        /* Beat 1 — origin port pulse + contextual micro-badge */
        tl.fromTo(h.track, { opacity: 0 }, { opacity: t.trackOpacity, duration: 0.3, ease: "power1.out" }, pre);
        tl.fromTo(h.startRing, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" }, pre + 0.04);
        ringPulse(h.pts[0], h.color, pre + 0.02, 15, 0.45, 0.7);
        const bx = h.pts[0][0] + h.startDir.x * 13;
        const by = h.pts[0][1] + h.startDir.y * 13;
        const badgeOuter = el("g", { transform: `translate(${r1(bx)}, ${r1(by)})` }, layer);
        const badge = el("g", { opacity: "0" }, badgeOuter);
        el("rect", { x: "-8.5", y: "-8.5", width: "17", height: "17", rx: "4.5", fill: t.badgeBg, stroke: h.color, "stroke-width": "1.2" }, badge);
        drawMicroIcon(badge, badgeKindFor(h.ae), h.color);
        tl.fromTo(badge, { opacity: 0, scale: 0.55, svgOrigin: "0 0" }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, pre + 0.06);
        tl.to(badge, { opacity: 0, scale: 0.7, svgOrigin: "0 0", duration: 0.2, ease: "power1.in" }, h.t0 + 0.06);

        /* Beat 2 — progressive energized stroke + comet head + floating action pill */
        h.stroke.setAttribute("stroke-dasharray", `${r1(L)} ${r1(L)}`);
        tl.fromTo(h.stroke, { attr: { "stroke-dashoffset": L } }, { attr: { "stroke-dashoffset": 0 }, duration: h.dur, ease: "power2.inOut" }, h.t0);
        const tailLen = Math.min(30, h.len * 0.35);
        const tail = el("path", {
          d: h.d,
          class: "edge-comet-tail",
          stroke: h.color,
          "stroke-dasharray": `${r1(tailLen)} ${r1(h.len + tailLen + 4)}`,
          "stroke-dashoffset": r1(tailLen),
          opacity: "0"
        }, layer);
        tl.fromTo(tail, { opacity: 0 }, { opacity: 0.9, duration: 0.1 }, h.t0);
        tl.fromTo(tail, { attr: { "stroke-dashoffset": tailLen } }, { attr: { "stroke-dashoffset": tailLen - h.len }, duration: h.dur, ease: "power2.inOut" }, h.t0);
        tl.to(tail, { opacity: 0, duration: 0.16 }, h.arrive - 0.04);

        const head = createPacketGlyph(h.ae.packetType || "envelope", h.color, t.cardBg, iconPacketStroke);
        head.setAttribute("opacity", "0");
        layer.appendChild(head);
        const p0 = h.sampler.at(0);
        head.setAttribute("transform", `translate(${r1(p0.x)}, ${r1(p0.y)})`);
        tl.fromTo(head, { opacity: 0 }, { opacity: 1, duration: 0.12 }, h.t0);
        moveAlong(head, h.stroke, h.sampler, h.t0, h.dur);
        tl.to(head, { opacity: 0, duration: 0.16 }, h.arrive - 0.02);

        if (h.pillInner) {
          const pillAt = h.t0 + h.dur * invPower2InOut(h.pill.frac) - 0.06;
          tl.fromTo(h.pillInner,
            { opacity: 0, x: -h.startDir.x * 6, y: -h.startDir.y * 6 - 2 },
            { opacity: 1, x: 0, y: 0, duration: 0.3, ease: "power2.out" },
            Math.max(h.t0, pillAt));
        }

        /* Beat 3 — receiver confirmation ring + arrowhead + socket */
        tl.fromTo(h.arrow, { opacity: 0 }, { opacity: 1, duration: 0.12 }, h.arrive - 0.08);
        tl.fromTo(h.endRing, { opacity: 0 }, { opacity: 1, duration: 0.16 }, h.arrive - 0.04);
        ringPulse(h.pts[h.pts.length - 1], h.color, h.arrive, 17, 0.6, 0.8);
        ringPulse(h.pts[h.pts.length - 1], h.color, h.arrive + 0.14, 24, 0.7, 0.35);

        /* Round-trip — compact return pulse + response chip along the offset reverse bus */
        if (h.ret) {
          const r = h.ret;
          const RL = r.len + 2;
          r.stroke.setAttribute("stroke-dasharray", `${r1(RL)} ${r1(RL)}`);
          tl.fromTo(r.stroke, { attr: { "stroke-dashoffset": RL } }, { attr: { "stroke-dashoffset": 0 }, duration: r.dur, ease: "power2.inOut" }, r.t0);
          const dot = el("circle", { r: "3.4", fill: palette.ack, stroke: t.cardBg, "stroke-width": "1.3", opacity: "0" }, layer);
          const rp0 = r.sampler.at(0);
          dot.setAttribute("transform", `translate(${r1(rp0.x)}, ${r1(rp0.y)})`);
          tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.08 }, r.t0);
          moveAlong(dot, r.stroke, r.sampler, r.t0, r.dur);
          tl.to(dot, { opacity: 0, duration: 0.12 }, r.arrive - 0.02);
          if (r.chipInner) {
            const chipAt = r.t0 + r.dur * invPower2InOut(r.chip.frac) - 0.05;
            tl.fromTo(r.chipInner, { opacity: 0, scale: 0.85, svgOrigin: "0 0" }, { opacity: 1, scale: 1, svgOrigin: "0 0", duration: 0.24, ease: "back.out(1.6)" }, Math.max(r.t0, chipAt));
          }
          tl.fromTo(r.arrow, { opacity: 0 }, { opacity: 1, duration: 0.1 }, r.arrive - 0.06);
          tl.fromTo(r.endRing, { opacity: 0 }, { opacity: 1, duration: 0.14 }, r.arrive - 0.04);
          ringPulse(r.pts[r.pts.length - 1], palette.ack, r.arrive, 12, 0.45, 0.7);
        }
      });

      /* Local actions / self-steps: port pulse → docked badge + progress bar → confirmation tick */
      localSpots.forEach((spot) => {
        const pl = spot.place;
        if (!pl || !spot.inner) return;
        ringPulse(pl.port, spot.color, 0.02, 15, 0.45, 0.7);
        tl.fromTo(spot.portRing, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.06);
        const stemLen = Math.hypot(pl.stemEnd[0] - pl.port[0], pl.stemEnd[1] - pl.port[1]) + 1;
        spot.stem.setAttribute("stroke-dasharray", `${r1(stemLen)} ${r1(stemLen)}`);
        tl.fromTo(spot.stem, { attr: { "stroke-dashoffset": stemLen } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.2, ease: "power1.out" }, BEAT_1);
        tl.fromTo(spot.inner, { opacity: 0, scale: 0.8, svgOrigin: "0 0" }, { opacity: 1, scale: 1, svgOrigin: "0 0", duration: 0.28, ease: "back.out(1.7)" }, BEAT_1 + 0.12);
        tl.fromTo(spot.bar, { attr: { width: 0 } }, { attr: { width: spot.barW }, duration: BEAT_2 - 0.2, ease: "power2.inOut" }, BEAT_1 + 0.2);
        ringPulse([pl.x, pl.y], spot.color, BEAT_1 + BEAT_2, Math.max(spot.w, 40) / 2 + 6, 0.6, 0.45);
        ringPulse(pl.port, spot.color, BEAT_1 + BEAT_2 + 0.1, 13, 0.5, 0.6);
      });

      /* Action stamps land with the beat that earns them */
      Object.entries(stampEls).forEach(([id, stampG]) => {
        let at = 0.25;
        if (firstArrival[id] !== undefined) at = firstArrival[id];
        else if (firstDeparture[id] !== undefined) at = Math.max(0, firstDeparture[id] - 0.35);
        else if (localSpots.some((s) => s.nodeId === id)) at = BEAT_1 + BEAT_2;
        tl.fromTo(stampG, { opacity: 0, y: 3 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, at);
      });

      // Pad the timeline so progress/HUD telemetry spans the full step duration
      tl.set({}, {}, total);
      return tl;
    }
  }

  return { DiagramController, classifyEdges: planEdges, classifyStep, responseCategory };
})();
