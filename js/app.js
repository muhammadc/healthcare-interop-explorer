/* ==========================================================================
   Healthcare Interoperability Explorer — Clean Progressive-Disclosure Controller
   - 3 Core Networks (DirectTrust, TEFCA / QHIN, FHIR APIs) + Compare
   - 4 Core Actors (Health System, Ambulatory, LTPAC, Patient / Consumer)
   - 3 Pure Lenses (Data Movement, Trust & Security, Directories)
   - Progressive Disclosure: Collapsible Under the Hood + In-Place Actor Inspector
   - Dark / Light Theme + Legacy Fax 404 Easter Egg
   ========================================================================== */

(function () {
  const { CARE_SETTINGS, getScenario } = window.INTEROP_SCENARIOS;
  const { NETWORKS, COMPARISON } = window.INTEROP_NETWORKS;
  const { DiagramController } = window.InteropDiagram;

  const THEME_STORAGE_KEY = "interop-explorer-theme";
  const TOUR_STORAGE_KEY = "interop-explorer-tour-seen";

  const state = {
    networkId: "tefca", // "tefca" | "fhir" | "direct" | "compare"
    lens: "data",        // "data" | "trust" | "directory"
    stepIndex: 0,
    senderId: "health_system",
    receiverId: "ltpac",
    selectedNodeId: null,
    theme: "light",
    isPlaying: false,
    speed: 1,
    playTimer: null,
    faxAttempts: 0,
    faxMuted: false,
    tourActive: false,
    tourIndex: 0
  };

  /* ---------- DOM References ---------- */
  const rootHtml = document.documentElement;
  const appShell = document.querySelector(".app-shell");
  const explorerView = document.getElementById("explorerView");
  const compareView = document.getElementById("compareView");
  const stageCard = document.getElementById("stageCard");
  const diagramContainer = document.getElementById("diagramContainer");
  const stepCard = document.getElementById("stepCard");
  const actorCard = document.getElementById("actorCard");

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeMoonIcon = document.getElementById("themeMoonIcon");
  const themeSunIcon = document.getElementById("themeSunIcon");
  const themeToggleLabel = document.getElementById("themeToggleLabel");

  const netTabs = document.querySelectorAll(".net-tab");
  const lensBtns = document.querySelectorAll(".lens-btn");

  const senderBox = document.getElementById("senderBox");
  const receiverBox = document.getElementById("receiverBox");
  const senderRoleTag = document.getElementById("senderRoleTag");
  const receiverRoleTag = document.getElementById("receiverRoleTag");
  const senderSelect = document.getElementById("senderSelect");
  const receiverSelect = document.getElementById("receiverSelect");
  const swapOrgsBtn = document.getElementById("swapOrgsBtn");

  const networkChip = document.getElementById("networkChip");
  const scenarioTitle = document.getElementById("scenarioTitle");
  const patientSupportPill = document.getElementById("patientSupportPill");
  const patientSupportText = document.getElementById("patientSupportText");
  const patientSupportCta = document.getElementById("patientSupportCta");

  const patientSpecStrip = document.getElementById("patientSpecStrip");
  const pSpecModel = document.getElementById("pSpecModel");
  const pSpecIdentity = document.getElementById("pSpecIdentity");
  const pSpecCredential = document.getElementById("pSpecCredential");

  const fhirRealityStrip = document.getElementById("fhirRealityStrip");
  const fhirOrgCaveat = document.getElementById("fhirOrgCaveat");

  const stepRail = document.getElementById("stepRail");
  const prevStepBtn = document.getElementById("prevStepBtn");
  const nextStepBtn = document.getElementById("nextStepBtn");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playIcon = document.getElementById("playIcon");
  const pauseIcon = document.getElementById("pauseIcon");
  const playPauseLabel = document.getElementById("playPauseLabel");
  const speedBtn = document.getElementById("speedBtn");

  const stepCounter = document.getElementById("stepCounter");
  const stepProtocolTag = document.getElementById("stepProtocolTag");
  const stepTitle = document.getElementById("stepTitle");
  const stepDescription = document.getElementById("stepDescription");
  const stepFacts = document.getElementById("stepFacts");
  const settingCalloutTitle = document.getElementById("settingCalloutTitle");
  const settingCalloutBody = document.getElementById("settingCalloutBody");

  const wireFormat = document.getElementById("wireFormat");
  const wireLabel = document.getElementById("wireLabel");
  const wireBadge = document.getElementById("wireBadge");
  const wireCode = document.getElementById("wireCode");
  const wireCaption = document.getElementById("wireCaption");

  const failureDrawer = document.getElementById("failureDrawer");
  const failureTitleBadge = document.getElementById("failureTitleBadge");
  const failureSymptom = document.getElementById("failureSymptom");
  const failureOwner = document.getElementById("failureOwner");
  const failureFormat = document.getElementById("failureFormat");
  const failureArtifact = document.getElementById("failureArtifact");
  const failureRemediation = document.getElementById("failureRemediation");

  const backToStepBtn = document.getElementById("backToStepBtn");
  const actorLayerPill = document.getElementById("actorLayerPill");
  const actorName = document.getElementById("actorName");
  const actorSubtitle = document.getElementById("actorSubtitle");
  const actorDesc = document.getElementById("actorDesc");
  const actorMeta = document.getElementById("actorMeta");

  const compareTable = document.getElementById("compareTable");
  const maturityTable = document.getElementById("maturityTable");
  const careFitGrid = document.getElementById("careFitGrid");

  // Fax Easter Egg Modal
  const faxEasterEggBtn = document.getElementById("faxEasterEggBtn");
  const faxModal = document.getElementById("faxModal");
  const faxModalCard = document.getElementById("faxModalCard");
  const faxCloseBtn = document.getElementById("faxCloseBtn");
  const faxRedialBtn = document.getElementById("faxRedialBtn");
  const faxModemLine = document.getElementById("faxModemLine");
  const faxToast = document.getElementById("faxToast");
  const faxMuteBtn = document.getElementById("faxMuteBtn");
  const faxSoundOnIcon = document.getElementById("faxSoundOnIcon");
  const faxSoundOffIcon = document.getElementById("faxSoundOffIcon");
  const faxJumpBtns = document.querySelectorAll(".fax-jump");

  // About Modal
  const aboutTriggerBtn = document.getElementById("aboutTriggerBtn");
  const aboutModal = document.getElementById("aboutModal");
  const aboutCloseBtn = document.getElementById("aboutCloseBtn");
  const copyPromptBtn = document.getElementById("copyPromptBtn");
  const promptCodeBlock = document.getElementById("promptCodeBlock");
  const replayTourBtn = document.getElementById("replayTourBtn");

  // One-Time First-Load Tour
  const tourOverlay = document.getElementById("tourOverlay");
  const tourSpotlight = document.getElementById("tourSpotlight");
  const tourCard = document.getElementById("tourCard");
  const tourStepBadge = document.getElementById("tourStepBadge");
  const tourTitle = document.getElementById("tourTitle");
  const tourBody = document.getElementById("tourBody");
  const tourDots = document.getElementById("tourDots");
  const tourCloseBtn = document.getElementById("tourCloseBtn");
  const tourSkipBtn = document.getElementById("tourSkipBtn");
  const tourBackBtn = document.getElementById("tourBackBtn");
  const tourNextBtn = document.getElementById("tourNextBtn");

  const diagram = new DiagramController(
    document.getElementById("interopSvg"),
    handleNodeSelect
  );

  /* ---------- Theme ---------- */
  function applyTheme(theme, persist = true) {
    state.theme = theme === "dark" ? "dark" : "light";
    rootHtml.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    themeMoonIcon.classList.toggle("is-hidden", isDark);
    themeSunIcon.classList.toggle("is-hidden", !isDark);
    themeToggleLabel.textContent = isDark ? "Light" : "Dark";
    themeToggleBtn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");

    if (persist) {
      try { localStorage.setItem(THEME_STORAGE_KEY, state.theme); } catch (_) {}
    }
    if (state.networkId !== "compare") renderExplorer();
  }

  function initTheme() {
    let initial = "light";
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") initial = saved;
      else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) initial = "dark";
    } catch (_) {}
    state.theme = initial;
    rootHtml.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    themeMoonIcon.classList.toggle("is-hidden", isDark);
    themeSunIcon.classList.toggle("is-hidden", !isDark);
    themeToggleLabel.textContent = isDark ? "Light" : "Dark";
  }

  /* ---------- Helpers ---------- */
  function isPatientInvolved() {
    return state.senderId === "patient" || state.receiverId === "patient";
  }

  function getCareOrgProfile() {
    if (state.senderId === "patient") return CARE_SETTINGS[state.receiverId];
    if (state.receiverId === "patient") return CARE_SETTINGS[state.senderId];
    return CARE_SETTINGS[state.receiverId];
  }

  function flashContentUpdate() {
    [stageCard, stepCard].forEach((card) => {
      if (!card) return;
      card.classList.remove("is-updating");
      void card.offsetWidth;
      card.classList.add("is-updating");
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInlineRichText(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function interpolate(text, ctx) {
    if (!text) return "";
    return text.replace(/\{\{([\w.]+)\}\}/g, (_, path) => {
      const parts = path.split(".");
      let cur = ctx;
      for (const p of parts) {
        if (cur && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
        else return "";
      }
      return cur != null ? String(cur) : "";
    });
  }

  function getContext() {
    const sender = CARE_SETTINGS[state.senderId];
    const receiver = CARE_SETTINGS[state.receiverId];
    const careOrg = getCareOrgProfile();
    const scenario = getScenario(state.senderId, state.receiverId);
    return { sender, receiver, careOrg, scenario };
  }

  function getCurrentNetwork() {
    return NETWORKS[state.networkId] || NETWORKS.direct;
  }

  function getCurrentSteps() {
    const net = getCurrentNetwork();
    if (isPatientInvolved() && net.patientLenses && net.patientLenses[state.lens]) {
      return net.patientLenses[state.lens];
    }
    return net.lenses[state.lens] || net.lenses.data;
  }

  /* ---------- Playback ---------- */
  function stopPlayback() {
    state.isPlaying = false;
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    updatePlaybackUI();
  }

  function startPlayback() {
    if (state.networkId === "compare") return;
    stopPlayback();
    state.isPlaying = true;
    state.selectedNodeId = null;
    updatePlaybackUI();
    const intervalMs = state.speed === 1 ? 4200 : 2600;
    state.playTimer = setInterval(() => {
      const steps = getCurrentSteps();
      state.stepIndex = (state.stepIndex + 1) % steps.length;
      renderExplorer();
    }, intervalMs);
  }

  function togglePlayback() {
    if (state.isPlaying) stopPlayback();
    else startPlayback();
  }

  function updatePlaybackUI() {
    playIcon.classList.toggle("is-hidden", state.isPlaying);
    pauseIcon.classList.toggle("is-hidden", !state.isPlaying);
    playPauseLabel.textContent = state.isPlaying ? "Pause" : "Play";
    speedBtn.textContent = `${state.speed}x`;
  }

  /* ---------- Navigation Handlers ---------- */
  function handleNodeSelect(nodeId) {
    stopPlayback();
    state.selectedNodeId = state.selectedNodeId === nodeId ? null : nodeId;
    renderExplorer();
    if (state.selectedNodeId && window.innerWidth <= 1140) {
      requestAnimationFrame(() => {
        actorCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
  }

  function setNetwork(netId, animate = true) {
    stopPlayback();
    state.networkId = netId;
    state.stepIndex = 0;
    state.selectedNodeId = null;

    appShell.setAttribute("data-network", netId);
    netTabs.forEach((btn) => {
      const active = btn.dataset.net === netId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (netId === "compare") {
      explorerView.classList.add("is-hidden");
      compareView.classList.remove("is-hidden");
      diagram.stopAnimation();
      renderCompareView();
    } else {
      compareView.classList.add("is-hidden");
      explorerView.classList.remove("is-hidden");
      renderExplorer();
      if (animate) flashContentUpdate();
    }
  }

  function setLens(lensId, animate = true) {
    stopPlayback();
    state.lens = lensId;
    state.stepIndex = 0;
    state.selectedNodeId = null;
    lensBtns.forEach((btn) => {
      const active = btn.dataset.lens === lensId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderExplorer();
    if (animate) flashContentUpdate();
  }

  function setParticipants(senderId, receiverId, animate = true) {
    stopPlayback();
    if (senderId === "patient" && receiverId === "patient") {
      receiverId = state.senderId !== "patient" ? state.senderId : "health_system";
    }
    const prevPatientMode = isPatientInvolved();
    state.senderId = senderId;
    state.receiverId = receiverId;
    senderSelect.value = state.senderId;
    receiverSelect.value = state.receiverId;

    if (prevPatientMode !== isPatientInvolved()) {
      state.stepIndex = 0;
      state.selectedNodeId = null;
    }

    renderExplorer();
    if (animate) flashContentUpdate();
  }

  /* ---------- Rendering ---------- */
  function renderStepRail(steps) {
    stepRail.innerHTML = "";
    let activeBtn = null;
    steps.forEach((st, idx) => {
      const btn = document.createElement("button");
      const isActive = idx === state.stepIndex;
      btn.className = `step-pip${isActive ? " is-active" : ""}${idx < state.stepIndex ? " is-done" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(isActive));
      btn.innerHTML = `
        <span class="step-pip-bar"></span>
        <span class="step-pip-num">Step ${idx + 1}</span>
        <span class="step-pip-label">${st.shortLabel}</span>
      `;
      btn.addEventListener("click", () => {
        stopPlayback();
        state.stepIndex = idx;
        state.selectedNodeId = null;
        renderExplorer();
      });
      stepRail.appendChild(btn);
      if (isActive) activeBtn = btn;
    });

    if (activeBtn && stepRail.scrollWidth > stepRail.clientWidth) {
      const targetLeft = activeBtn.offsetLeft - (stepRail.clientWidth - activeBtn.offsetWidth) / 2;
      stepRail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
  }

  function renderActorPanel(network, ctx) {
    if (!state.selectedNodeId) {
      stepCard.classList.remove("is-hidden");
      actorCard.classList.add("is-hidden");
      return;
    }

    const patientFlow = isPatientInvolved();
    const overrides = patientFlow && network.patientAccess ? network.patientAccess.nodeOverrides || {} : {};
    const node = network.nodes.find((n) => n.id === state.selectedNodeId);
    if (!node) {
      stepCard.classList.remove("is-hidden");
      actorCard.classList.add("is-hidden");
      return;
    }

    const ov = overrides[node.id] || {};
    let title = ov.title || node.title;
    let subtitle = ov.subtitle || node.subtitle;
    let desc = ov.desc || node.desc;
    const metaEntries = { ...(ov.meta || node.meta) };

    if (patientFlow && node.dynamicRole === "receiver") {
      title = `${ctx.careOrg.label} (Clinical Data Source)`;
      subtitle = `${ctx.careOrg.subLabel} • ${ctx.careOrg.edgeSystem}`;
      desc = `${ctx.careOrg.patientAccessNote[network.id]} ${ctx.careOrg.onboardingReality}`;
      metaEntries["Common Systems"] = ctx.careOrg.edgeExamples;
      metaEntries["Patient Portal"] = ctx.careOrg.patientPortalName;
    } else if (!patientFlow && node.dynamicRole === "sender") {
      title = network.id === "fhir"
        ? `${ctx.sender.label} (via 3rd-Party App / Point Solution)`
        : `${ctx.sender.label} (Sender)`;
      subtitle = `${ctx.sender.subLabel} • ${ctx.sender.edgeSystem}`;
      desc = `${node.desc} ${ctx.sender.onboardingReality}`;
      metaEntries["Common Systems"] = ctx.sender.edgeExamples;
      metaEntries["Network Fit"] = ctx.sender.capabilities[network.id];
    } else if (!patientFlow && node.dynamicRole === "receiver") {
      title = network.id === "fhir"
        ? `${ctx.receiver.label} (Source EHR)`
        : `${ctx.receiver.label} (Receiver)`;
      subtitle = `${ctx.receiver.subLabel} • ${ctx.receiver.edgeSystem}`;
      desc = `${node.desc} ${ctx.receiver.onboardingReality}`;
      metaEntries["Common Systems"] = ctx.receiver.edgeExamples;
      metaEntries["Network Fit"] = ctx.receiver.capabilities[network.id];
    }

    actorLayerPill.textContent = node.layer;
    actorName.textContent = title;
    actorSubtitle.textContent = subtitle;
    actorDesc.textContent = desc;

    actorMeta.innerHTML = "";
    Object.entries(metaEntries).forEach(([k, v]) => {
      const row = document.createElement("div");
      row.className = "actor-meta-row";
      row.innerHTML = `<dt>${k}</dt><dd>${v}</dd>`;
      actorMeta.appendChild(row);
    });

    stepCard.classList.add("is-hidden");
    actorCard.classList.remove("is-hidden");
  }

  function renderExplorer() {
    const network = getCurrentNetwork();
    const steps = getCurrentSteps();
    if (state.stepIndex >= steps.length) state.stepIndex = 0;
    const step = steps[state.stepIndex];
    const ctx = getContext();
    const patientFlow = isPatientInvolved();
    const mirrorX = state.receiverId === "patient";
    const pa = network.patientAccess;

    // Toolbar participant state
    senderBox.classList.toggle("is-patient", state.senderId === "patient");
    receiverBox.classList.toggle("is-patient", state.receiverId === "patient");
    senderRoleTag.textContent = state.senderId === "patient" ? "PATIENT" : "FROM";
    receiverRoleTag.textContent = state.receiverId === "patient" ? "PATIENT" : "TO";

    // Stage Header
    networkChip.textContent = network.chip;
    scenarioTitle.textContent = ctx.scenario.title;

    if (pa) {
      patientSupportText.textContent = pa.shortBadge || pa.badge;
      patientSupportCta.textContent = patientFlow ? "Exit Patient" : "Try Patient →";
      pSpecModel.textContent = pa.model;
      pSpecIdentity.textContent = pa.identity;
      pSpecCredential.textContent = pa.credential;
    }
    patientSpecStrip.classList.toggle("is-hidden", !patientFlow);

    if (fhirRealityStrip) {
      const showFhirReality = network.id === "fhir" && !patientFlow;
      fhirRealityStrip.classList.toggle("is-hidden", !showFhirReality);
      if (showFhirReality && fhirOrgCaveat) {
        if (state.receiverId === "ltpac") {
          fhirOrgCaveat.innerHTML = "<strong>Direct EHR-to-EHR &amp; LTPAC FHIR: Rare Today</strong> (no federal g(10) mandate for LTPAC; most FHIR runs via 3rd-party apps &rarr; Acute/Amb. EHRs)";
        } else {
          fhirOrgCaveat.innerHTML = "Direct EHR-to-EHR: <strong>Rare Today</strong> (usually mediated by a 3rd-party app / marketplace, or future TEFCA Facilitated FHIR)";
        }
      }
    }

    // Step Rail
    renderStepRail(steps);

    // Step Details Panel
    stepCounter.textContent = `Step ${state.stepIndex + 1} of ${steps.length}`;
    stepProtocolTag.textContent = step.protocol;
    stepTitle.innerHTML = formatInlineRichText(interpolate(step.title, ctx));
    stepDescription.innerHTML = formatInlineRichText(interpolate(step.description, ctx));

    stepFacts.innerHTML = "";
    (step.facts || []).forEach((fact) => {
      const box = document.createElement("div");
      box.className = "fact-box";
      box.innerHTML = `<span>${fact.label}</span><strong>${interpolate(fact.value, ctx)}</strong>`;
      stepFacts.appendChild(box);
    });

    const noteKey = network.id === "direct" ? "directNote" : network.id === "tefca" ? "tefcaNote" : "fhirNote";
    settingCalloutTitle.textContent = network.id === "fhir" && !patientFlow
      ? `${ctx.sender.shortLabel} (via 3rd-Party App) → ${ctx.receiver.shortLabel} EHR`
      : `${ctx.sender.shortLabel} → ${ctx.receiver.shortLabel}`;
    settingCalloutBody.textContent = ctx.scenario[noteKey];

    // Collapsible Under-the-Hood Wire Preview
    if (step.wire) {
      wireFormat.textContent = step.wire.format;
      wireLabel.textContent = step.wire.label;
      if (wireBadge) {
        const badgeText = step.wire.badge || "Illustrative";
        wireBadge.textContent = badgeText;
        wireBadge.classList.toggle("is-valid", badgeText.toLowerCase().includes("schema-valid"));
      }
      wireCode.textContent = interpolate(step.wire.code, ctx);
      wireCaption.innerHTML = formatInlineRichText(interpolate(step.wire.caption, ctx));
    }

    // Collapsible Real-World Failure Mode Drawer
    if (failureDrawer) {
      if (step.failureMode) {
        const fm = step.failureMode;
        failureDrawer.classList.remove("is-hidden");
        failureDrawer.open = false;
        failureTitleBadge.textContent = fm.title;
        failureSymptom.innerHTML = formatInlineRichText(interpolate(fm.symptom, ctx));
        failureOwner.textContent = interpolate(fm.owner, ctx);
        failureFormat.textContent = fm.format || "Error Artifact";
        failureArtifact.textContent = interpolate(fm.artifact, ctx);
        failureRemediation.innerHTML = `<strong>Remediation:</strong> ${formatInlineRichText(interpolate(fm.remediation, ctx))}`;
      } else {
        failureDrawer.classList.add("is-hidden");
        failureDrawer.open = false;
      }
    }

    // In-Place Actor Inspector (if a node is selected)
    renderActorPanel(network, ctx);

    // Animated Illustrated SVG Diagram
    diagram.setSpeed(state.speed);
    diagram.render({
      network,
      isPatientFlow: patientFlow,
      isFailureMode: false,
      mirrorX,
      step,
      senderProfile: ctx.sender,
      receiverProfile: ctx.receiver,
      careOrgProfile: ctx.careOrg,
      selectedNodeId: state.selectedNodeId,
      theme: state.theme,
      formatLabel: (str) => interpolate(str, ctx)
    });

    panDiagramToActiveStep(network, step, mirrorX);
  }

  function panDiagramToActiveStep(network, step, mirrorX) {
    if (!diagramContainer || diagramContainer.scrollWidth <= diagramContainer.clientWidth + 4) return;
    const activeIds = step && step.activeNodes ? step.activeNodes : [];
    if (!activeIds.length) return;

    const activeCoords = network.nodes
      .filter((n) => activeIds.includes(n.id))
      .map((n) => (mirrorX ? 980 - n.x : n.x));
    if (!activeCoords.length) return;

    const avgX = activeCoords.reduce((sum, x) => sum + x, 0) / activeCoords.length;
    const ratio = avgX / 980;
    const maxScroll = diagramContainer.scrollWidth - diagramContainer.clientWidth;
    const targetLeft = Math.max(0, Math.min(maxScroll, ratio * diagramContainer.scrollWidth - diagramContainer.clientWidth / 2));
    diagramContainer.scrollTo({ left: targetLeft, behavior: "smooth" });
  }

  function renderMaturityBadge(cell) {
    const level = (cell && cell.level) || "Vendor-Gated";
    const cls = level.startsWith("Ubiquitous")
      ? "maturity-pill--ubiquitous"
      : level.startsWith("Vendor")
        ? "maturity-pill--vendor"
        : "maturity-pill--emerging";
    return `
      <span class="maturity-pill ${cls}">${escapeHtml(level)}</span>
      <p class="maturity-detail">${escapeHtml(cell.detail)}</p>
    `;
  }

  function renderCompareView() {
    compareTable.innerHTML = `
      <thead>
        <tr>
          <th>Capability Dimension</th>
          <th><span class="th-badge"><i class="net-dot net-dot--tefca"></i>TEFCA / QHIN</span></th>
          <th><span class="th-badge"><i class="net-dot net-dot--fhir"></i>FHIR APIs</span></th>
          <th><span class="th-badge"><i class="net-dot net-dot--direct"></i>DirectTrust</span></th>
        </tr>
      </thead>
      <tbody>
        ${COMPARISON.rows
          .map(
            (r) => `
          <tr>
            <td>${r.dimension}</td>
            <td>${r.tefca}</td>
            <td>${r.fhir}</td>
            <td>${r.direct}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    `;

    if (maturityTable && COMPARISON.maturityMatrix) {
      maturityTable.innerHTML = `
        <thead>
          <tr>
            <th>Actor / Care Setting</th>
            <th><span class="th-badge"><i class="net-dot net-dot--tefca"></i>TEFCA / QHIN</span></th>
            <th><span class="th-badge"><i class="net-dot net-dot--fhir"></i>FHIR APIs</span></th>
            <th><span class="th-badge"><i class="net-dot net-dot--direct"></i>DirectTrust</span></th>
          </tr>
        </thead>
        <tbody>
          ${COMPARISON.maturityMatrix
            .map(
              (row) => `
            <tr>
              <td>${escapeHtml(row.actor)}</td>
              <td>${renderMaturityBadge(row.tefca)}</td>
              <td>${renderMaturityBadge(row.fhir)}</td>
              <td>${renderMaturityBadge(row.direct)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      `;
    }

    careFitGrid.innerHTML = COMPARISON.careSettings
      .map(
        (cs) => `
      <article class="care-fit-card">
        <h4>${cs.title}</h4>
        <p class="care-sub">${cs.sub}</p>
        <ul class="care-fit-list">
          ${cs.bullets.map((b) => `<li>${b}</li>`).join("")}
        </ul>
      </article>
    `
      )
      .join("");
  }

  /* ---------- Fax 404 Easter Egg + Synthesized PCM WAV Modem Audio ---------- */
  const FAX_MESSAGES = [
    { sound: "busy", modem: "DIAL TONE → *BEEP BOOP SCREEEEECH* → BUSY SIGNAL (486)", toast: "Attempt 1 of 3 FAILED: Line busy at receiving nursing station." },
    { sound: "jam", modem: "CONNECT 14400 → PAGE 12 OF 47 → *CRUNCH* PAPER JAM IN TRAY 2", toast: "Attempt 2 of 3 FAILED: Paper jam in Tray 2 (page 12 upside down)." },
    { sound: "sit", modem: "HTTP 404 → NO CARRIER → TONER LOW — PLEASE RE-FAX COVER SHEET", toast: "Attempt 3 of 3 FAILED: Analog retries exhausted. Try DirectTrust, TEFCA, or FHIR!" }
  ];

  const FAX_WAV_SAMPLE_RATE = 44100;
  const faxWavCache = {};
  const faxAudioBufferCache = {};
  let faxAudioCtx = null;
  let activeFaxSource = null;
  let faxAudioEl = null;

  function isIOSDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent || "") ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function addSineTone(samples, sr, freq, startSec, durSec, amp) {
    const startIdx = Math.max(0, Math.floor(startSec * sr));
    const count = Math.floor(durSec * sr);
    const fade = Math.max(1, Math.min(Math.floor(0.008 * sr), Math.floor(count / 4)));
    for (let i = 0; i < count; i += 1) {
      const idx = startIdx + i;
      if (idx >= samples.length) break;
      let env = 1;
      if (i < fade) env = i / fade;
      else if (i > count - fade) env = (count - i) / fade;
      samples[idx] += Math.sin((2 * Math.PI * freq * i) / sr) * amp * env;
    }
  }

  function addDualTone(samples, sr, f1, f2, startSec, durSec, amp) {
    addSineTone(samples, sr, f1, startSec, durSec, amp * 0.52);
    addSineTone(samples, sr, f2, startSec, durSec, amp * 0.52);
  }

  function addModemScreech(samples, sr, startSec, durSec, amp) {
    const startIdx = Math.max(0, Math.floor(startSec * sr));
    const count = Math.floor(durSec * sr);
    const fade = Math.max(1, Math.floor(0.015 * sr));
    let phase = 0;
    let lp = 0;
    let hp = 0;
    let prevIn = 0;
    const lpAlpha = Math.min(0.65, 8400 / sr);

    for (let i = 0; i < count; i += 1) {
      const idx = startIdx + i;
      if (idx >= samples.length) break;
      const t = i / sr;
      const rel = i / count;
      let env = 1;
      if (i < fade) env = i / fade;
      else if (i > count - fade) env = (count - i) / fade;

      // 2100 Hz CED answer tone with subtle vibrato warble
      const cedFreq = 2100 + Math.sin(2 * Math.PI * 14 * t) * 20;
      const ced = Math.sin(2 * Math.PI * cedFreq * t) * (rel < 0.36 ? 0.55 : 0.25);

      // Iconic V.21 / V.29 FSK screech + phone-band white noise hiss
      let carrier = 0;
      if (rel >= 0.24) {
        const bitFreq = Math.sin(2 * Math.PI * 26 * t) >= 0 ? 1850 : 1650;
        phase += (2 * Math.PI * bitFreq) / sr;
        const fsk = Math.sin(phase) * 0.36;

        const white = Math.random() * 2 - 1;
        hp = 0.86 * (hp + white - prevIn);
        prevIn = white;
        lp += lpAlpha * (hp - lp);
        carrier = fsk + lp * 0.65;
      }

      samples[idx] += (ced + carrier) * amp * env;
    }
  }

  function addPaperJam(samples, sr, startSec, amp) {
    [0, 0.14, 0.29].forEach((offset, k) => {
      const startIdx = Math.floor((startSec + offset) * sr);
      const count = Math.floor(0.095 * sr);
      const baseFreq = 126 - k * 18;
      for (let i = 0; i < count; i += 1) {
        const idx = startIdx + i;
        if (idx >= samples.length) break;
        const env = 1 - i / count;
        const saw = 2 * (((i * baseFreq) / sr) % 1) - 1;
        const crunch = (Math.random() * 2 - 1) * 0.55;
        samples[idx] += (saw * 0.55 + crunch) * amp * env;
      }
    });
    addSineTone(samples, sr, 440, startSec + 0.44, 0.14, amp * 0.65);
    addSineTone(samples, sr, 310, startSec + 0.6, 0.26, amp * 0.65);
  }

  function buildFaxSamples(kind, sr) {
    let totalSec = 1.7;
    if (kind === "busy") totalSec = 1.85;
    else if (kind === "jam") totalSec = 1.65;
    else if (kind === "sit") totalSec = 1.0;

    const samples = new Float32Array(Math.ceil(totalSec * sr));
    let t = 0.02;

    if (kind === "open") {
      addDualTone(samples, sr, 350, 440, t, 0.24, 0.65);
      t += 0.28;
      [[770, 1336], [852, 1209], [697, 1477], [941, 1336]].forEach(([f1, f2]) => {
        addDualTone(samples, sr, f1, f2, t, 0.068, 0.65);
        t += 0.092;
      });
      t += 0.04;
      addSineTone(samples, sr, 1100, t, 0.26, 0.65);
      t += 0.31;
      addModemScreech(samples, sr, t, 0.66, 0.72);
    } else if (kind === "busy") {
      [[697, 1209], [770, 1336], [852, 1477]].forEach(([f1, f2]) => {
        addDualTone(samples, sr, f1, f2, t, 0.065, 0.65);
        t += 0.09;
      });
      t += 0.04;
      addModemScreech(samples, sr, t, 0.66, 0.72);
      t += 0.74;
      addDualTone(samples, sr, 480, 620, t, 0.25, 0.7);
      addDualTone(samples, sr, 480, 620, t + 0.42, 0.25, 0.7);
    } else if (kind === "jam") {
      addModemScreech(samples, sr, t, 0.62, 0.72);
      t += 0.65;
      addPaperJam(samples, sr, t, 0.75);
    } else if (kind === "sit") {
      addSineTone(samples, sr, 913.8, t, 0.27, 0.7);
      addSineTone(samples, sr, 1370.6, t + 0.28, 0.27, 0.7);
      addSineTone(samples, sr, 1776.7, t + 0.56, 0.33, 0.7);
    }

    // Normalize smoothly to clearly audible peak (~0.42 / -7.5 dBFS)
    let peak = 0;
    for (let i = 0; i < samples.length; i += 1) {
      const a = Math.abs(samples[i]);
      if (a > peak) peak = a;
    }
    if (peak > 0) {
      const scale = 0.42 / peak;
      for (let i = 0; i < samples.length; i += 1) {
        samples[i] = Math.max(-1, Math.min(1, samples[i] * scale));
      }
    }
    return samples;
  }

  function encodeWavDataUri(samples, sr) {
    const numSamples = samples.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);

    for (let i = 0; i < numSamples; i += 1) {
      view.setInt16(44 + i * 2, Math.round(samples[i] * 32767), true);
    }

    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return `data:audio/wav;base64,${btoa(binary)}`;
  }

  function getFaxWavDataUri(kind) {
    if (!faxWavCache[kind]) {
      const samples = buildFaxSamples(kind, FAX_WAV_SAMPLE_RATE);
      faxWavCache[kind] = encodeWavDataUri(samples, FAX_WAV_SAMPLE_RATE);
    }
    return faxWavCache[kind];
  }

  function stopFaxAudio() {
    if (activeFaxSource) {
      try { activeFaxSource.stop(); } catch (_) {}
      try { activeFaxSource.disconnect(); } catch (_) {}
      activeFaxSource = null;
    }
    if (faxAudioEl) {
      try {
        faxAudioEl.pause();
        faxAudioEl.currentTime = 0;
      } catch (_) {}
    }
  }

  function playFaxHtmlAudio(kind) {
    try {
      const uri = getFaxWavDataUri(kind);
      if (!faxAudioEl) {
        faxAudioEl = new Audio();
        faxAudioEl.preload = "auto";
      }
      faxAudioEl.pause();
      if (faxAudioEl.src !== uri) {
        faxAudioEl.src = uri;
      } else {
        try { faxAudioEl.currentTime = 0; } catch (_) {}
      }
      const p = faxAudioEl.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) {}
  }

  function playFaxWebAudio(kind) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      if (!faxAudioCtx) faxAudioCtx = new AudioCtx();
      const ctx = faxAudioCtx;
      const sr = ctx.sampleRate || 44100;
      const cacheKey = `${kind}@${sr}`;
      if (!faxAudioBufferCache[cacheKey]) {
        const samples = buildFaxSamples(kind, sr);
        const audioBuf = ctx.createBuffer(1, samples.length, sr);
        audioBuf.getChannelData(0).set(samples);
        faxAudioBufferCache[cacheKey] = audioBuf;
      }

      const startSource = () => {
        if (state.faxMuted) return;
        stopFaxAudio();
        const src = ctx.createBufferSource();
        src.buffer = faxAudioBufferCache[cacheKey];
        src.connect(ctx.destination);
        src.onended = () => {
          if (activeFaxSource === src) activeFaxSource = null;
        };
        activeFaxSource = src;
        src.start(0);
      };

      if (ctx.state === "running") {
        startSource();
      } else if (typeof ctx.resume === "function") {
        const res = ctx.resume();
        if (res && typeof res.then === "function") {
          res.then(startSource).catch(() => playFaxHtmlAudio(kind));
        } else {
          startSource();
        }
      } else {
        startSource();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function playFaxSound(kind = "open") {
    if (state.faxMuted) return;
    stopFaxAudio();
    if (isIOSDevice()) {
      playFaxHtmlAudio(kind);
      return;
    }
    if (!playFaxWebAudio(kind)) {
      playFaxHtmlAudio(kind);
    }
  }

  function updateFaxMuteUI() {
    if (!faxMuteBtn) return;
    faxMuteBtn.classList.toggle("is-muted", state.faxMuted);
    faxMuteBtn.setAttribute("aria-pressed", String(state.faxMuted));
    faxMuteBtn.setAttribute("aria-label", state.faxMuted ? "Unmute Fax Modem Sound" : "Mute Fax Modem Sound");
    faxSoundOnIcon.classList.toggle("is-hidden", state.faxMuted);
    faxSoundOffIcon.classList.toggle("is-hidden", !state.faxMuted);
  }

  function openFaxModal(withSound = false) {
    state.faxAttempts = 0;
    faxModemLine.textContent = "DIAL TONE → *BEEP BOOP SCREEEEECH* → LINE BUSY";
    faxToast.textContent = "Status: Waiting on analog phone line (Attempt 0 of 3)...";
    faxRedialBtn.textContent = "Try Redialing (14.4 kbps)";
    faxModal.classList.remove("is-hidden");
    updateFaxMuteUI();
    if (withSound) playFaxSound("open");
  }

  function closeFaxModal() {
    stopFaxAudio();
    faxModal.classList.add("is-hidden");
  }

  faxEasterEggBtn.addEventListener("click", () => openFaxModal(true));
  faxCloseBtn.addEventListener("click", closeFaxModal);
  faxModal.addEventListener("click", (e) => {
    if (e.target === faxModal) closeFaxModal();
  });

  if (faxMuteBtn) {
    faxMuteBtn.addEventListener("click", () => {
      state.faxMuted = !state.faxMuted;
      if (state.faxMuted) stopFaxAudio();
      updateFaxMuteUI();
    });
  }

  faxRedialBtn.addEventListener("click", () => {
    const idx = Math.min(state.faxAttempts, FAX_MESSAGES.length - 1);
    const msg = FAX_MESSAGES[idx];
    state.faxAttempts += 1;
    faxModemLine.textContent = msg.modem;
    faxToast.textContent = msg.toast;
    faxRedialBtn.textContent = state.faxAttempts >= 3 ? "Give Up & Use Interop" : `Redial Again (${state.faxAttempts}/3)`;
    faxModalCard.classList.remove("is-shaking");
    void faxModalCard.offsetWidth;
    faxModalCard.classList.add("is-shaking");
    playFaxSound(msg.sound);
  });

  faxJumpBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      closeFaxModal();
      setNetwork(btn.dataset.jump, true);
    });
  });

  /* ---------- About Modal & Copy Prompt ---------- */
  function openAboutModal() {
    aboutModal.classList.remove("is-hidden");
  }

  function closeAboutModal() {
    aboutModal.classList.add("is-hidden");
  }

  aboutTriggerBtn.addEventListener("click", openAboutModal);
  aboutCloseBtn.addEventListener("click", closeAboutModal);
  aboutModal.addEventListener("click", (e) => {
    if (e.target === aboutModal) closeAboutModal();
  });

  copyPromptBtn.addEventListener("click", () => {
    const text = promptCodeBlock.textContent || "";
    const showCopied = () => {
      copyPromptBtn.textContent = "Copied ✓";
      copyPromptBtn.classList.add("is-copied");
      setTimeout(() => {
        copyPromptBtn.textContent = "Copy";
        copyPromptBtn.classList.remove("is-copied");
      }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied).catch(() => {
        fallbackCopy(text, showCopied);
      });
    } else {
      fallbackCopy(text, showCopied);
    }
  });

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    onDone();
  }

  /* ---------- Event Wiring ---------- */
  themeToggleBtn.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark", true);
  });

  netTabs.forEach((btn) => {
    btn.addEventListener("click", () => setNetwork(btn.dataset.net, true));
  });

  lensBtns.forEach((btn) => {
    btn.addEventListener("click", () => setLens(btn.dataset.lens, true));
  });

  backToStepBtn.addEventListener("click", () => {
    state.selectedNodeId = null;
    renderExplorer();
  });

  patientSupportPill.addEventListener("click", () => {
    if (isPatientInvolved()) {
      setParticipants("health_system", "ltpac", true);
    } else {
      const targetOrg = state.receiverId !== "patient" ? state.receiverId : "health_system";
      setParticipants("patient", targetOrg, true);
    }
  });

  senderSelect.addEventListener("change", (e) => {
    const newSender = e.target.value;
    let newReceiver = state.receiverId;
    if (newSender === "patient" && newReceiver === "patient") {
      newReceiver = state.senderId !== "patient" ? state.senderId : "health_system";
    }
    setParticipants(newSender, newReceiver, true);
  });

  receiverSelect.addEventListener("change", (e) => {
    const newReceiver = e.target.value;
    let newSender = state.senderId;
    if (newReceiver === "patient" && newSender === "patient") {
      newSender = state.receiverId !== "patient" ? state.receiverId : "health_system";
    }
    setParticipants(newSender, newReceiver, true);
  });

  swapOrgsBtn.addEventListener("click", () => {
    setParticipants(state.receiverId, state.senderId, true);
  });

  prevStepBtn.addEventListener("click", () => {
    stopPlayback();
    state.selectedNodeId = null;
    const steps = getCurrentSteps();
    state.stepIndex = (state.stepIndex - 1 + steps.length) % steps.length;
    renderExplorer();
  });

  nextStepBtn.addEventListener("click", () => {
    stopPlayback();
    state.selectedNodeId = null;
    const steps = getCurrentSteps();
    state.stepIndex = (state.stepIndex + 1) % steps.length;
    renderExplorer();
  });

  playPauseBtn.addEventListener("click", togglePlayback);

  speedBtn.addEventListener("click", () => {
    state.speed = state.speed === 1 ? 1.5 : 1;
    diagram.setSpeed(state.speed);
    if (state.isPlaying) startPlayback();
    else updatePlaybackUI();
  });

  /* ---------- One-Time First-Load Orientation Tour ---------- */
  const TOUR_STEPS = [
    {
      selector: ".network-tabs",
      prefer: "bottom",
      title: "Switch Networks or Compare",
      body: "Step through **TEFCA / QHIN**, **FHIR APIs**, and **DirectTrust** — or open **Compare** to see how they fit together as complementary layers."
    },
    {
      selector: ".toolbar",
      prefer: "bottom",
      title: "Pick Actors & Inspection Lens",
      body: "Change **FROM / TO** across Health System, Ambulatory, LTPAC, or **Patient**, and toggle between **Data Movement**, **Trust & Security**, and **Directories**."
    },
    {
      selector: ".playback-bar",
      prefer: "top",
      title: "Animate & Click Any Node",
      body: "Press **Play** or use `←` / `→` arrow keys to step through each hop — and click any actor box in the diagram above to inspect its real-world role."
    },
    {
      selector: "#stepCard",
      prefer: "left",
      title: "Plain-English Steps & Wire Details",
      body: "Read each step's clinical context here, and expand **Under the Hood** whenever you want sample tokens, S/MIME envelopes, or FHIR payloads."
    }
  ];

  function hasSeenTour() {
    try {
      return localStorage.getItem(TOUR_STORAGE_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function markTourSeen() {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, "1");
    } catch (_) {}
  }

  function positionTourStep() {
    if (!state.tourActive) return;
    const step = TOUR_STEPS[state.tourIndex];
    const target = step ? document.querySelector(step.selector) : null;
    if (!target) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = target.getBoundingClientRect();
    const pad = 6;
    const spotLeft = Math.max(4, rect.left - pad);
    const spotTop = Math.max(4, rect.top - pad);
    const spotWidth = Math.min(vw - spotLeft - 4, rect.width + pad * 2);
    const spotHeight = Math.min(vh - spotTop - 4, rect.height + pad * 2);

    tourSpotlight.style.left = `${spotLeft}px`;
    tourSpotlight.style.top = `${spotTop}px`;
    tourSpotlight.style.width = `${Math.max(0, spotWidth)}px`;
    tourSpotlight.style.height = `${Math.max(0, spotHeight)}px`;

    // On mobile (< 640px) CSS docks the card at the bottom cleanly
    if (vw <= 640) return;

    const cardRect = tourCard.getBoundingClientRect();
    const cw = cardRect.width || 352;
    const ch = cardRect.height || 190;
    const gap = 14;
    const margin = 12;

    const fitsBottom = spotTop + spotHeight + gap + ch <= vh - margin;
    const fitsTop = spotTop - gap - ch >= margin;
    const fitsLeft = spotLeft - gap - cw >= margin;
    const fitsRight = spotLeft + spotWidth + gap + cw <= vw - margin;

    let placement = step.prefer || "bottom";
    if (placement === "bottom" && !fitsBottom) placement = fitsTop ? "top" : fitsLeft ? "left" : "bottom";
    else if (placement === "top" && !fitsTop) placement = fitsBottom ? "bottom" : fitsLeft ? "left" : "top";
    else if (placement === "left" && !fitsLeft) placement = fitsRight ? "right" : fitsTop ? "top" : "bottom";
    else if (placement === "right" && !fitsRight) placement = fitsLeft ? "left" : fitsBottom ? "bottom" : "top";

    let left = spotLeft;
    let top = spotTop + spotHeight + gap;

    if (placement === "bottom") {
      top = spotTop + spotHeight + gap;
      left = spotLeft + (spotWidth - cw) / 2;
    } else if (placement === "top") {
      top = spotTop - ch - gap;
      left = spotLeft + (spotWidth - cw) / 2;
    } else if (placement === "left") {
      left = spotLeft - cw - gap;
      top = spotTop + Math.min(24, Math.max(0, (spotHeight - ch) / 2));
    } else if (placement === "right") {
      left = spotLeft + spotWidth + gap;
      top = spotTop + Math.min(24, Math.max(0, (spotHeight - ch) / 2));
    }

    left = Math.max(margin, Math.min(vw - cw - margin, left));
    top = Math.max(margin, Math.min(vh - ch - margin, top));

    tourCard.style.left = `${Math.round(left)}px`;
    tourCard.style.top = `${Math.round(top)}px`;
  }

  function renderTourStep() {
    const step = TOUR_STEPS[state.tourIndex];
    if (!step) return;

    tourStepBadge.textContent = `Quick Tour • ${state.tourIndex + 1} of ${TOUR_STEPS.length}`;
    tourTitle.textContent = step.title;
    tourBody.innerHTML = formatInlineRichText(step.body);

    tourDots.innerHTML = TOUR_STEPS.map(
      (_, idx) => `<span class="tour-dot${idx === state.tourIndex ? " is-active" : ""}"></span>`
    ).join("");

    const isFirst = state.tourIndex === 0;
    const isLast = state.tourIndex === TOUR_STEPS.length - 1;
    tourBackBtn.classList.toggle("is-hidden", isFirst);
    tourSkipBtn.classList.toggle("is-hidden", isLast);
    tourNextBtn.textContent = isLast ? "Start Exploring" : "Next →";

    const target = document.querySelector(step.selector);
    if (target) {
      const r = target.getBoundingClientRect();
      const mobile = window.innerWidth <= 640;
      const offscreen = mobile
        ? r.top < 12 || r.bottom > window.innerHeight - 220
        : r.top < 16 || r.bottom > window.innerHeight - 16;
      if (offscreen) {
        target.scrollIntoView({ behavior: "smooth", block: mobile ? "start" : "nearest" });
        setTimeout(positionTourStep, 260);
      }
    }
    requestAnimationFrame(positionTourStep);
  }

  function startTour() {
    if (!tourOverlay) return;
    stopPlayback();
    closeFaxModal();
    closeAboutModal();
    if (state.networkId === "compare") setNetwork("tefca", false);
    if (state.selectedNodeId) {
      state.selectedNodeId = null;
      renderExplorer();
    }

    state.tourActive = true;
    state.tourIndex = 0;
    tourOverlay.classList.remove("is-hidden");
    renderTourStep();
    window.addEventListener("resize", positionTourStep);
    window.addEventListener("scroll", positionTourStep, true);
    tourNextBtn.focus();
  }

  function closeTour(persist = true) {
    if (!state.tourActive) return;
    state.tourActive = false;
    tourOverlay.classList.add("is-hidden");
    window.removeEventListener("resize", positionTourStep);
    window.removeEventListener("scroll", positionTourStep, true);
    if (persist) markTourSeen();
  }

  function advanceTour(delta) {
    const next = state.tourIndex + delta;
    if (next < 0) return;
    if (next >= TOUR_STEPS.length) {
      closeTour(true);
      return;
    }
    state.tourIndex = next;
    renderTourStep();
  }

  if (tourOverlay) {
    tourCloseBtn.addEventListener("click", () => closeTour(true));
    tourSkipBtn.addEventListener("click", () => closeTour(true));
    tourBackBtn.addEventListener("click", () => advanceTour(-1));
    tourNextBtn.addEventListener("click", () => advanceTour(1));
    tourOverlay.addEventListener("click", (e) => {
      if (e.target === tourOverlay) closeTour(true);
    });
  }

  if (replayTourBtn) {
    replayTourBtn.addEventListener("click", () => startTour());
  }

  document.addEventListener("keydown", (e) => {
    if (state.tourActive) {
      if (e.key === "Escape") { e.preventDefault(); closeTour(true); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); advanceTour(1); return; }
      if (e.key === "ArrowLeft") { e.preventDefault(); advanceTour(-1); return; }
      return;
    }
    if (e.key === "Escape") {
      if (!aboutModal.classList.contains("is-hidden")) { closeAboutModal(); return; }
      if (!faxModal.classList.contains("is-hidden")) { closeFaxModal(); return; }
      if (state.selectedNodeId) { state.selectedNodeId = null; renderExplorer(); return; }
    }
    if (state.networkId === "compare" || !faxModal.classList.contains("is-hidden") || !aboutModal.classList.contains("is-hidden")) return;
    if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

    if (e.key === "ArrowRight") {
      e.preventDefault();
      stopPlayback();
      state.selectedNodeId = null;
      const steps = getCurrentSteps();
      state.stepIndex = (state.stepIndex + 1) % steps.length;
      renderExplorer();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopPlayback();
      state.selectedNodeId = null;
      const steps = getCurrentSteps();
      state.stepIndex = (state.stepIndex - 1 + steps.length) % steps.length;
      renderExplorer();
    } else if (e.key === " " && document.activeElement === document.body) {
      e.preventDefault();
      togglePlayback();
    }
  });

  function initApp() {
    initTheme();
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get("theme");
    const net = params.get("net");
    const lens = params.get("lens");
    const step = parseInt(params.get("step"), 10);
    const sender = params.get("sender");
    const receiver = params.get("receiver");

    if (themeParam === "dark" || themeParam === "light") applyTheme(themeParam, false);
    if (sender && CARE_SETTINGS[sender]) { state.senderId = sender; senderSelect.value = sender; }
    if (receiver && CARE_SETTINGS[receiver]) { state.receiverId = receiver; receiverSelect.value = receiver; }
    if (state.senderId === "patient" && state.receiverId === "patient") {
      state.receiverId = "health_system";
      receiverSelect.value = "health_system";
    }
    if (lens && ["data", "trust", "directory"].includes(lens)) {
      state.lens = lens;
      lensBtns.forEach((btn) => {
        const active = btn.dataset.lens === lens;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    }
    if (net && (NETWORKS[net] || net === "compare")) setNetwork(net, false);
    if (!Number.isNaN(step) && step >= 0 && state.networkId !== "compare") {
      const steps = getCurrentSteps();
      state.stepIndex = Math.min(step, steps.length - 1);
      renderExplorer();
    } else if (!net) {
      renderExplorer();
    }
    if (params.get("fax") === "1") openFaxModal();
    if (params.get("about") === "1") {
      openAboutModal();
      const drawer = document.getElementById("promptDrawer");
      if (drawer && params.get("prompt") === "1") drawer.open = true;
    }

    const forceTour = params.get("tour") === "1";
    const modalDeepLink = params.get("fax") === "1" || params.get("about") === "1";
    if (forceTour) {
      requestAnimationFrame(() => startTour());
    } else if (!hasSeenTour() && !modalDeepLink && state.networkId !== "compare") {
      setTimeout(() => {
        if (
          state.networkId !== "compare" &&
          faxModal.classList.contains("is-hidden") &&
          aboutModal.classList.contains("is-hidden")
        ) {
          startTour();
        }
      }, 450);
    }
  }

  initApp();
})();
