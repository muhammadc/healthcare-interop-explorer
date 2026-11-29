/* ==========================================================================
   Illustrated Animated SVG Architecture Diagram Engine
   - Distinct vector silhouettes per actor archetype (Hospital, Clinic, LTPAC,
     Patient, CA Vault, Directory Cylinder, HISP Relay, QHIN Hub, FHIR Server)
   - Live animated action stamps & radar ripples on active actors
   - Clean faded background edges so active hops pop without visual spaghetti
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
      flow: {
        direct: { data: "#2dd4bf", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" },
        tefca: { data: "#818cf8", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" },
        fhir: { data: "#fb923c", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" },
        adt: { data: "#f472b6", trust: "#a78bfa", dir: "#38bdf8", ack: "#4ade80", error: "#f87171" }
      }
    }
  };

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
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

  /* Luminous traveling packet glyph */
  function createPacketGlyph(packetType, color, strokeColor, iconStroke) {
    const g = el("g", { class: "packet-glyph" });
    el("circle", { r: "15", fill: color, opacity: "0.18" }, g);
    el("circle", { r: "10.8", fill: color, stroke: strokeColor, "stroke-width": "2" }, g);

    const icon = el("g", {
      stroke: iconStroke,
      fill: "none",
      "stroke-width": "1.6",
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

  function computeEdgePath(src, dst, curveOffset) {
    const dx = dst.x - src.x;
    const dy = dst.y - src.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    const padXSrc = (src.w / 2) + 5;
    const padYSrc = (src.h / 2) + 5;
    const padXDst = (dst.w / 2) + 5;
    const padYDst = (dst.h / 2) + 5;

    const scaleSrc = Math.min(
      Math.abs(ux) > 0.001 ? padXSrc / Math.abs(ux) : 9999,
      Math.abs(uy) > 0.001 ? padYSrc / Math.abs(uy) : 9999
    );
    const scaleDst = Math.min(
      Math.abs(ux) > 0.001 ? padXDst / Math.abs(ux) : 9999,
      Math.abs(uy) > 0.001 ? padYDst / Math.abs(uy) : 9999
    );

    const sx = src.x + ux * scaleSrc;
    const sy = src.y + uy * scaleSrc;
    const ex = dst.x - ux * scaleDst;
    const ey = dst.y - uy * scaleDst;

    const nx = -uy;
    const ny = ux;
    const mx = (sx + ex) / 2 + nx * (curveOffset || 0);
    const my = (sy + ey) / 2 + ny * (curveOffset || 0);

    return {
      d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      midX: (sx + 2 * mx + ex) / 4,
      midY: (sy + 2 * my + ey) / 4
    };
  }

  class DiagramController {
    constructor(svgEl, onNodeSelect) {
      this.svg = svgEl;
      this.onNodeSelect = onNodeSelect;
      this.animFrameId = null;
      this.activePackets = [];
      this.speedMultiplier = 1;
      this.lastTimestamp = null;
    }

    setSpeed(mult) {
      this.speedMultiplier = mult;
    }

    stopAnimation() {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }
      this.activePackets = [];
    }

    render({ network, step, senderProfile, receiverProfile, careOrgProfile, isPatientFlow = false, isBasicMode = false, isFailureMode = false, mirrorX = false, selectedNodeId, theme = "light", formatLabel = (s) => s }) {
      this.stopAnimation();
      const t = THEMES[theme] || THEMES.light;
      const palette = t.flow[network.id] || t.flow.direct;
      const overrides = isPatientFlow && network.patientAccess ? network.patientAccess.nodeOverrides || {} : {};
      const iconPacketStroke = theme === "dark" ? "#080d18" : "#ffffff";

      while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);

      // Defs: arrowheads
      const defs = el("defs", {}, this.svg);
      Object.entries(palette).forEach(([flowType, color]) => {
        const marker = el("marker", {
          id: `arrow-${flowType}`,
          viewBox: "0 0 10 10",
          refX: "8.2",
          refY: "5",
          markerWidth: "6.5",
          markerHeight: "6.5",
          orient: "auto-start-reverse"
        }, defs);
        el("path", { d: "M 0 1.2 L 9 5 L 0 8.8 z", fill: color }, marker);
      });

      // Layer 1: Minimal Abstraction Swimlanes
      const lanesGroup = el("g", { class: "layer-swimlanes" }, this.svg);
      network.lanes.forEach((lane) => {
        el("rect", {
          x: "16",
          y: lane.y,
          width: "948",
          height: lane.h,
          rx: "14",
          class: "swimlane-rect",
          fill: t.laneBg,
          stroke: t.laneStroke
        }, lanesGroup);
        const lbl = el("text", {
          x: "28",
          y: lane.y + 17,
          class: "swimlane-label",
          fill: t.laneLabel
        }, lanesGroup);
        lbl.textContent = lane.label;
      });

      // Resolve Node Geometry (mirror X cleanly if Patient is selected as Receiver!)
      const nodeMap = {};
      network.nodes.forEach((n) => {
        nodeMap[n.id] = {
          ...n,
          x: mirrorX ? 980 - n.x : n.x
        };
      });

      // Layer 2: Very Subtle Structural Backbone Edges (No Spaghetti!)
      const baseEdgesGroup = el("g", { class: "layer-edges-base" }, this.svg);
      const hasActiveEdges = step.activeEdges && step.activeEdges.length > 0;
      const activePairKeys = new Set((step.activeEdges || []).map((ae) => `${ae.from}->${ae.to}`));
      const activeUndirectedKeys = new Set(
        (step.activeEdges || []).flatMap((ae) => [`${ae.from}|${ae.to}`, `${ae.to}|${ae.from}`])
      );

      // Visual Multi-QHIN Mesh Indicator for TEFCA (clarifies 11 Designated QHINs, not just 2!)
      if (network.id === "tefca" && nodeMap.init_qhin && nodeMap.resp_qhin) {
        const iq = nodeMap.init_qhin;
        const rq = nodeMap.resp_qhin;
        const isFanOut = activeUndirectedKeys.has("init_qhin|resp_qhin");
        const meshG = el("g", { class: "layer-qhin-mesh", opacity: isFanOut ? "0.92" : "0.68" }, baseEdgesGroup);
        const peerA = { x: 434, y: 300 };
        const peerB = { x: 546, y: 300 };
        const meshColor = isFanOut ? palette.data : t.edgeBase;

        // Subtle dashed fan-out spokes to peer QHINs
        [
          `M ${iq.x + (iq.x < 490 ? 70 : -70)} ${iq.y + 39} Q ${(iq.x + peerA.x) / 2} 302 ${peerA.x} ${peerA.y}`,
          `M ${peerA.x + 36} ${peerA.y} L ${peerB.x - 36} ${peerB.y}`,
          `M ${peerB.x} ${peerB.y} Q ${(rq.x + peerB.x) / 2} 302 ${rq.x + (rq.x > 490 ? -70 : 70)} ${rq.y + 39}`
        ].forEach((d) => {
          el("path", {
            d,
            fill: "none",
            stroke: meshColor,
            "stroke-width": isFanOut ? "1.6" : "1.2",
            "stroke-dasharray": "4 4",
            opacity: isFanOut ? "0.65" : "0.45"
          }, meshG);
        });

        // Two compact peer hub chips representing the broader multi-hub network
        const meshLabels = network.peerMeshChips || ["Peer QHINs", "+Other QHINs"];
        [
          { x: peerA.x, label: meshLabels[0] },
          { x: peerB.x, label: meshLabels[1] }
        ].forEach((p) => {
          const pg = el("g", { transform: `translate(${p.x}, ${peerA.y})` }, meshG);
          el("rect", {
            x: "-46",
            y: "-10.5",
            width: "92",
            height: "21",
            rx: "10.5",
            fill: t.baseLabelBg,
            stroke: isFanOut ? palette.data : t.baseLabelStroke,
            "stroke-width": "1.1",
            "stroke-dasharray": "3 2"
          }, pg);
          const pt = el("text", {
            x: "0",
            y: "0.5",
            class: "actor-pill-text",
            fill: isFanOut ? palette.data : t.baseLabelText,
            "dominant-baseline": "central"
          }, pg);
          pt.textContent = p.label;
        });
      }

      network.edges.forEach((edge) => {
        const src = nodeMap[edge.from];
        const dst = nodeMap[edge.to];
        if (!src || !dst) return;
        const curve = mirrorX ? -(edge.curve || 0) : (edge.curve || 0);
        const geom = computeEdgePath(src, dst, curve);
        const isCovered = activeUndirectedKeys.has(`${edge.from}|${edge.to}`);
        const isPrimaryBackbone = Boolean(edge.baseLabel);

        // Keep only primary backbone + uncovered structural edges at ultra-low noise opacity
        el("path", {
          d: geom.d,
          class: `edge-base${hasActiveEdges && !isCovered ? " is-dimmed" : ""}`,
          stroke: t.edgeBase,
          opacity: isPrimaryBackbone ? (hasActiveEdges ? "0.35" : "0.75") : (hasActiveEdges ? "0.14" : "0.26")
        }, baseEdgesGroup);

        if (edge.baseLabel && !isCovered) {
          const lblW = Math.max(120, edge.baseLabel.length * 5.6 + 18);
          const bgG = el("g", {
            transform: `translate(${geom.midX.toFixed(1)}, ${(geom.midY + 13).toFixed(1)})`,
            opacity: hasActiveEdges ? "0.42" : "0.86"
          }, baseEdgesGroup);
          el("rect", {
            x: (-lblW / 2).toFixed(1),
            y: "-9",
            width: lblW.toFixed(1),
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

      // Layer 3: Active Animated Edges, Badges & Packets (badges/packets raised above nodes after Layer 4)
      const activeEdgesGroup = el("g", { class: "layer-edges-active" }, this.svg);
      const packetsGroup = el("g", { class: "layer-packets", "pointer-events": "none" }, this.svg);
      const badgesGroup = el("g", { class: "layer-edge-badges", "pointer-events": "none" }, this.svg);

      (step.activeEdges || []).forEach((ae, idx) => {
        const src = nodeMap[ae.from];
        const dst = nodeMap[ae.to];
        if (!src || !dst) return;

        let curve = 0;
        if (typeof ae.curve === "number") {
          curve = ae.curve;
        } else {
          const matchingStruct = network.edges.find(
            (e) => (e.from === ae.from && e.to === ae.to) || (e.from === ae.to && e.to === ae.from)
          );
          if (matchingStruct) {
            curve = matchingStruct.from === ae.from ? matchingStruct.curve : -matchingStruct.curve;
          }
          if (activePairKeys.has(`${ae.to}->${ae.from}`)) {
            curve += 38;
          }
        }
        if (mirrorX) curve = -curve;

        const geom = computeEdgePath(src, dst, curve);
        const color = palette[ae.flowType] || palette.data;

        // Luminous underlay
        el("path", {
          d: geom.d,
          fill: "none",
          stroke: color,
          "stroke-width": "8",
          opacity: theme === "dark" ? "0.2" : "0.14",
          "stroke-linecap": "round"
        }, activeEdgesGroup);

        // Animated dashed active stroke
        const activePath = el("path", {
          d: geom.d,
          class: "edge-active-flow",
          stroke: color,
          "marker-end": `url(#arrow-${ae.flowType || "data"})`
        }, activeEdgesGroup);

        // Concise Edge Label Pill
        if (ae.label) {
          const resolvedLabel = formatLabel(ae.label);
          const textWidth = Math.max(72, resolvedLabel.length * 6.2 + 20);
          const dyOff = typeof ae.labelDy === "number" ? ae.labelDy : -15;
          const pillG = el("g", { transform: `translate(${geom.midX.toFixed(1)}, ${(geom.midY + dyOff).toFixed(1)})` }, badgesGroup);
          el("rect", {
            x: (-textWidth / 2).toFixed(1),
            y: "-10.5",
            width: textWidth.toFixed(1),
            height: "21",
            rx: "10.5",
            class: "edge-badge-bg",
            fill: t.badgeBg,
            stroke: color
          }, pillG);
          const lbl = el("text", { x: "0", y: "0.5", class: "edge-badge-text", fill: color }, pillG);
          lbl.textContent = resolvedLabel;
        }

        const packetEl = createPacketGlyph(ae.packetType || "envelope", color, t.packetStroke, iconPacketStroke);
        packetsGroup.appendChild(packetEl);

        const totalLength = activePath.getTotalLength();
        this.activePackets.push({
          pathEl: activePath,
          packetEl,
          totalLength,
          progress: (idx * 0.28) % 1,
          durationMs: Math.max(1450, Math.min(2650, totalLength * 5.6))
        });
      });

      // Layer 4: Illustrated Actor Nodes + Radar Rings + Live Action Stamps
      const nodesGroup = el("g", { class: "layer-nodes" }, this.svg);
      const activeNodeSet = new Set(step.activeNodes || []);
      const radarNodeSet = new Set(step.radarNodes || []);
      const nodeStamps = step.nodeStamps || {};

      network.nodes.forEach((rawNode) => {
        const node = nodeMap[rawNode.id];
        const ov = overrides[node.id] || {};
        const isActive = activeNodeSet.has(node.id);
        const isSelected = selectedNodeId === node.id;
        const isDimmed = activeNodeSet.size > 0 && !isActive && !isSelected;

        let displayTitle = ov.title || node.title;
        let displaySub = ov.subtitle || node.subtitle;
        let displayIcon = ov.icon || node.icon;
        let subBadgeText = null;

        // Care-setting specific illustrations & labels!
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

        const g = el("g", {
          class: `actor-node${isActive ? " is-active" : ""}${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}`,
          transform: `translate(${node.x}, ${node.y})`,
          role: "button",
          tabindex: "0",
          "aria-label": `${displayTitle} — ${displaySub}`
        }, nodesGroup);

        const hw = node.w / 2;
        const hh = node.h / 2;

        // Active outer pulse ring
        el("rect", {
          x: -hw,
          y: -hh,
          width: node.w,
          height: node.h,
          rx: "14",
          class: "actor-pulse"
        }, g);

        if (isSelected) {
          el("rect", {
            x: -hw - 5,
            y: -hh - 5,
            width: node.w + 10,
            height: node.h + 10,
            rx: "17",
            class: "actor-card-ring"
          }, g);
        }

        // Main Sleek Card Plinth
        const isPatientHighlight = isPatientFlow && (node.id === "sender_org" || Boolean(ov.title));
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
        }, g);

        // Subtle colored left accent bar on active card
        if (isActive) {
          el("rect", {
            x: -hw + 2,
            y: -hh + 10,
            width: "3.5",
            height: node.h - 20,
            rx: "2",
            fill: activeStroke
          }, g);
        }

        // Expressive Illustrated Emblem Badge (left side, 44px diameter!)
        const iconX = -hw + 30;
        const iconG = el("g", { transform: `translate(${iconX}, 0)` }, g);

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
        }, g);
        titleEl.textContent = displayTitle.length > 24 ? displayTitle.slice(0, 23) + "…" : displayTitle;

        const subEl = el("text", {
          x: textX,
          y: "13",
          class: "actor-sub",
          fill: t.subColor
        }, g);
        subEl.textContent = displaySub.length > 27 ? displaySub.slice(0, 26) + "…" : displaySub;

        // Floating Action Stamp on Active Nodes (e.g., "SEALED", "IAL2 PASS", "ERROR", or Subparticipant badge)
        const stampLabel = nodeStamps[node.id] || (isFailureMode && isActive ? "FAILURE" : null);
        if (isActive && stampLabel) {
          const sw = Math.max(66, stampLabel.length * 5.8 + 18);
          const stampG = el("g", { transform: `translate(${hw - sw / 2 - 8}, ${-hh - 2})` }, g);
          el("rect", {
            x: (-sw / 2).toFixed(1),
            y: "-9",
            width: sw.toFixed(1),
            height: "18",
            rx: "9",
            fill: activeStroke,
            stroke: t.cardBg,
            "stroke-width": "1.6"
          }, stampG);
          const stTxt = el("text", {
            x: "0",
            y: "0.5",
            class: "actor-stamp-text",
            fill: iconPacketStroke
          }, stampG);
          stTxt.textContent = stampLabel;
        }

        // Subtle bottom Subparticipant / HIE tag for Ambulatory & LTPAC in TEFCA
        if (subBadgeText) {
          const sbW = Math.min(node.w - 16, Math.max(114, subBadgeText.length * 5.1 + 16));
          el("rect", {
            x: (-sbW / 2).toFixed(1),
            y: (hh - 8).toFixed(1),
            width: sbW.toFixed(1),
            height: "15",
            rx: "7.5",
            fill: t.baseLabelBg,
            stroke: isActive ? activeStroke : t.cardStroke,
            "stroke-width": "1"
          }, g);
          const sbTxt = el("text", {
            x: "0",
            y: (hh + 2.5).toFixed(1),
            class: "actor-pill-text",
            fill: isActive ? activeStroke : t.subColor
          }, g);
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

      // Layer 5 & 6: Keep animated packets and edge label pills crisp above dimmed cards
      this.svg.appendChild(packetsGroup);
      this.svg.appendChild(badgesGroup);

      if (this.activePackets.length > 0) {
        this.lastTimestamp = null;
        this._animatePackets = this._animatePackets.bind(this);
        this.animFrameId = requestAnimationFrame(this._animatePackets);
      }
    }

    _animatePackets(timestamp) {
      if (this.lastTimestamp === null) this.lastTimestamp = timestamp;
      const dt = Math.min(80, timestamp - this.lastTimestamp);
      this.lastTimestamp = timestamp;

      for (const pkt of this.activePackets) {
        pkt.progress = (pkt.progress + (dt * this.speedMultiplier) / pkt.durationMs) % 1;
        const dist = pkt.progress * pkt.totalLength;
        const pt = pkt.pathEl.getPointAtLength(dist);
        pkt.packetEl.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);

        let opacity = 1;
        if (pkt.progress < 0.08) opacity = pkt.progress / 0.08;
        else if (pkt.progress > 0.92) opacity = (1 - pkt.progress) / 0.08;
        pkt.packetEl.setAttribute("opacity", opacity.toFixed(2));
      }

      this.animFrameId = requestAnimationFrame(this._animatePackets);
    }
  }

  return { DiagramController };
})();
