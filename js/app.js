/* ==========================================================================
   Healthcare Interop Explorer — Editorial Progressive-Disclosure Controller
   - 3 Core Networks (TEFCA, FHIR APIs, DirectTrust) + Compare
   - 6 Exchange Actors (Health System, Ambulatory, LTPAC, Payer, 3rd-Party App, Patient)
   - 3 Semantic Lenses (Data Movement, Trust & Security, Directories)
   - Open-Swimlane Step Spotlight + Show All Topology Toggle + In-Place Actor Inspector
   - Daylight Light (default) & Carbon Dark Themes + Full URL Deep-Link Sync
   ========================================================================== */

(function () {
  const { CARE_SETTINGS, getScenario } = window.INTEROP_SCENARIOS;
  const { NETWORKS, COMPARISON } = window.INTEROP_NETWORKS;
  const BASIC = window.INTEROP_BASIC || null;
  const { DiagramController } = window.InteropDiagram;

  const THEME_STORAGE_KEY = "interop-explorer-theme";
  const TOUR_STORAGE_KEY = "interop-explorer-tour-seen";
  const MODE_STORAGE_KEY = "interop-explorer-mode";

  const state = {
    viewMode: "basic",   // "basic" | "advanced"
    networkId: "tefca",  // "tefca" | "fhir" | "direct" | "compare"
    lens: "data",        // "data" | "trust" | "directory"
    stepIndex: 0,
    senderId: "health_system",
    receiverId: "ltpac",
    selectedNodeId: null,
    showAll: false,
    theme: "light",
    themeExplicitInUrl: false,
    isPlaying: false,
    userTookControl: false,
    autoPlayDisabledByUrl: true, // auto-play is opt-in via ?autoplay=1
    speed: 1,
    playTimer: null,
    faxAttempts: 0,
    faxMuted: false,
    tourActive: false,
    tourIndex: 0
  };

  let isInitializing = true;

  /* ---------- DOM References ---------- */
  const rootHtml = document.documentElement;
  const appShell = document.querySelector(".app-shell");
  const explorerView = document.getElementById("explorerView");
  const compareView = document.getElementById("compareView");
  const stageCard = document.getElementById("stageCard");
  const diagramContainer = document.getElementById("diagramContainer");
  const stepCard = document.getElementById("stepCard");
  const stepCardBody = document.getElementById("stepCardBody");
  const actorCard = document.getElementById("actorCard");

  const brandHomeBtn = document.getElementById("brandHomeBtn");
  const brandTitle = document.getElementById("brandTitle");
  const modeSlider = document.getElementById("modeSlider");
  const modeBasicBtn = document.getElementById("modeBasicBtn");
  const modeAdvancedBtn = document.getElementById("modeAdvancedBtn");

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeMoonIcon = document.getElementById("themeMoonIcon");
  const themeSunIcon = document.getElementById("themeSunIcon");

  const netTabs = document.querySelectorAll(".net-tab");
  const lensBtns = document.querySelectorAll(".lens-btn");

  const senderBox = document.getElementById("senderBox");
  const receiverBox = document.getElementById("receiverBox");
  const senderRoleTag = document.getElementById("senderRoleTag");
  const receiverRoleTag = document.getElementById("receiverRoleTag");
  const senderSelect = document.getElementById("senderSelect");
  const receiverSelect = document.getElementById("receiverSelect");
  const swapOrgsBtn = document.getElementById("swapOrgsBtn");
  const patientSupportPill = document.getElementById("patientSupportPill");
  const patientSupportCta = document.getElementById("patientSupportCta");
  const resetStepsBtn = document.getElementById("resetStepsBtn");
  const showAllBtn = document.getElementById("showAllBtn");

  const canvasBreadcrumb = document.getElementById("canvasBreadcrumb");
  const stageHintDesktop = document.getElementById("stageHintDesktop");

  const stepRail = document.getElementById("stepRail");
  const prevStepBtn = document.getElementById("prevStepBtn");
  const nextStepBtn = document.getElementById("nextStepBtn");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playIcon = document.getElementById("playIcon");
  const pauseIcon = document.getElementById("pauseIcon");
  const playPauseLabel = document.getElementById("playPauseLabel");
  const speedBtn = document.getElementById("speedBtn");
  const stepProgressFill = document.getElementById("stepProgressFill");

  const stepCounter = document.getElementById("stepCounter");
  const stepLensBadgeText = document.getElementById("stepLensBadgeText");
  const stepProtocolTag = document.getElementById("stepProtocolTag");
  const stepTitle = document.getElementById("stepTitle");
  const stepDescription = document.getElementById("stepDescription");
  const stepFacts = document.getElementById("stepFacts");
  const settingCalloutTitle = document.getElementById("settingCalloutTitle");
  const settingCalloutBody = document.getElementById("settingCalloutBody");

  const wireDrawer = document.getElementById("wireDrawer");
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

  const compareHeroKicker = document.getElementById("compareHeroKicker");
  const compareHeroTitle = document.getElementById("compareHeroTitle");
  const compareHeroBody = document.getElementById("compareHeroBody");
  const togetherGrid = document.getElementById("togetherGrid");
  const pacingBar = document.getElementById("pacingBar");
  const compareTable = document.getElementById("compareTable");
  const maturityHeadTitle = document.getElementById("maturityHeadTitle");
  const maturityHeadSub = document.getElementById("maturityHeadSub");
  const maturityTable = document.getElementById("maturityTable");
  const careFitHeading = document.getElementById("careFitHeading");
  const careFitGrid = document.getElementById("careFitGrid");
  const nuanceHeadTitle = document.getElementById("nuanceHeadTitle");
  const nuanceHeadSub = document.getElementById("nuanceHeadSub");
  const nuanceGrid = document.getElementById("nuanceGrid");
  const resourcesSection = document.getElementById("resourcesSection");
  const resourcesHeadTitle = document.getElementById("resourcesHeadTitle");
  const resourcesHeadSub = document.getElementById("resourcesHeadSub");
  const resourcesGrid = document.getElementById("resourcesGrid");
  const basicAdvancedCta = document.getElementById("basicAdvancedCta");
  const basicCtaTitle = document.getElementById("basicCtaTitle");
  const basicCtaBody = document.getElementById("basicCtaBody");
  const switchToAdvancedBtn = document.getElementById("switchToAdvancedBtn");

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

  // About Modal & Tour Triggers
  const aboutTriggerBtn = document.getElementById("aboutTriggerBtn");
  const aboutModal = document.getElementById("aboutModal");
  const aboutCloseBtn = document.getElementById("aboutCloseBtn");
  const aboutSourcesLink = document.getElementById("aboutSourcesLink");
  const promptDrawer = document.getElementById("promptDrawer");
  const copyPromptBtn = document.getElementById("copyPromptBtn");
  const promptCodeBlock = document.getElementById("promptCodeBlock");
  const replayTourBtn = document.getElementById("replayTourBtn");
  const footerTourBtn = document.getElementById("footerTourBtn");

  // Orientation Tour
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

  // Snapshot original Advanced chrome & Compare HTML for instant lossless toggling
  const ADV_CHROME = {
    docTitle: document.title,
    brandTitle: brandTitle ? brandTitle.textContent : "Healthcare Interop Explorer",
    tabs: Object.fromEntries(
      Array.from(netTabs).map((btn) => [
        btn.dataset.net,
        {
          title: btn.querySelector("strong") ? btn.querySelector("strong").textContent : ""
        }
      ])
    ),
    actors: Object.fromEntries(
      Array.from(senderSelect.options).map((opt) => [opt.value, opt.textContent])
    ),
    lenses: Object.fromEntries(
      Array.from(lensBtns).map((btn) => [
        btn.dataset.lens,
        btn.querySelector("span") ? btn.querySelector("span").textContent : ""
      ])
    ),
    faxJump: {}
  };

  faxJumpBtns.forEach((btn) => {
    ADV_CHROME.faxJump[btn.dataset.jump] = btn.textContent;
  });

  const ADV_COMPARE = {
    heroKicker: compareHeroKicker ? compareHeroKicker.textContent : "",
    heroTitle: compareHeroTitle ? compareHeroTitle.textContent : "",
    heroBody: compareHeroBody ? compareHeroBody.textContent : "",
    togetherHtml: togetherGrid ? togetherGrid.innerHTML : "",
    pacingHtml: pacingBar ? pacingBar.innerHTML : "",
    maturityTitle: maturityHeadTitle ? maturityHeadTitle.textContent : "",
    maturitySub: maturityHeadSub ? maturityHeadSub.textContent : "",
    careFitHeading: careFitHeading ? careFitHeading.textContent : "",
    nuanceTitle: nuanceHeadTitle ? nuanceHeadTitle.textContent : "",
    nuanceSub: nuanceHeadSub ? nuanceHeadSub.textContent : "",
    nuanceHtml: nuanceGrid ? nuanceGrid.innerHTML : "",
    resourcesTitle: resourcesHeadTitle ? resourcesHeadTitle.textContent : "",
    resourcesSub: resourcesHeadSub ? resourcesHeadSub.textContent : "",
    resourcesHtml: resourcesGrid ? resourcesGrid.innerHTML : ""
  };

  function handleMotionProgress({ progress, settled }) {
    if (stepProgressFill) {
      stepProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress || 0)).toFixed(4)})`;
      stepProgressFill.classList.toggle("is-settled", Boolean(settled));
    }
  }

  const diagram = new DiagramController(
    document.getElementById("interopSvg"),
    handleNodeSelect,
    { onProgress: handleMotionProgress }
  );

  /* ---------- URL Deep-Link Synchronization ---------- */
  function syncUrlState() {
    if (isInitializing || !window.history || typeof window.history.replaceState !== "function") return;
    try {
      const params = new URLSearchParams();
      params.set("mode", state.viewMode);
      params.set("net", state.networkId);

      if (state.networkId !== "compare") {
        params.set("lens", state.lens);
        params.set("sender", state.senderId);
        params.set("receiver", state.receiverId);
        if (state.stepIndex > 0) params.set("step", String(state.stepIndex));
      }

      if (state.theme === "dark" || state.themeExplicitInUrl) {
        params.set("theme", state.theme);
      }

      if (faxModal && !faxModal.classList.contains("is-hidden")) {
        params.set("fax", "1");
      }
      if (aboutModal && !aboutModal.classList.contains("is-hidden")) {
        params.set("about", "1");
        if (promptDrawer && promptDrawer.open) params.set("prompt", "1");
      }

      const qs = params.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash || ""}`;
      window.history.replaceState(null, "", nextUrl);
    } catch (_) {
      /* Ignore SecurityError in restricted file:// contexts */
    }
  }

  /* ---------- Semantic Lens Attribute ---------- */
  function applyLensAttribute() {
    document.body.setAttribute("data-lens", state.lens);
    if (appShell) appShell.setAttribute("data-lens", state.lens);
  }

  /* ---------- Basic / Advanced View Mode ---------- */
  const basicNetworkCache = {};

  function isBasicMode() {
    return state.viewMode === "basic" && Boolean(BASIC);
  }

  function buildBasicNetwork(netId) {
    if (basicNetworkCache[netId]) return basicNetworkCache[netId];
    const adv = NETWORKS[netId];
    const bNet = BASIC && BASIC.NETWORKS ? BASIC.NETWORKS[netId] : null;
    if (!adv || !bNet) return adv;

    const mergeStepList = (advSteps, bSteps) =>
      advSteps.map((s, idx) => {
        const bs = bSteps && bSteps[idx] ? bSteps[idx] : {};
        const mergedEdges = (s.activeEdges || []).map((ae, eIdx) => ({
          ...ae,
          advLabel: ae.label,
          label: bs.edgeLabels && bs.edgeLabels[eIdx] != null ? bs.edgeLabels[eIdx] : ae.label
        }));
        return {
          ...s,
          shortLabel: bs.shortLabel || s.shortLabel,
          protocol: bs.protocol || s.protocol,
          title: bs.title || s.title,
          description: bs.description || s.description,
          facts: bs.facts || s.facts,
          activeEdges: mergedEdges,
          nodeStamps: bs.nodeStamps || {},
          wire: null,
          failureMode: null
        };
      });

    const mergeLenses = (advLensMap, bLensMap) => {
      const out = {};
      for (const lensKey of Object.keys(advLensMap || {})) {
        out[lensKey] = mergeStepList(advLensMap[lensKey], bLensMap ? bLensMap[lensKey] : null);
      }
      return out;
    };

    const mergedNodeOverrides = {};
    const advOv = (adv.patientAccess && adv.patientAccess.nodeOverrides) || {};
    const bOv = (bNet.patientAccess && bNet.patientAccess.nodeOverrides) || {};
    for (const k of new Set([...Object.keys(advOv), ...Object.keys(bOv)])) {
      mergedNodeOverrides[k] = { ...(advOv[k] || {}), ...(bOv[k] || {}) };
    }

    const merged = {
      ...adv,
      chip: bNet.chip || adv.chip,
      peerMeshChips: bNet.peerMeshChips || null,
      lanes: adv.lanes.map((lane, i) => ({
        ...lane,
        label: bNet.lanes && bNet.lanes[i] ? bNet.lanes[i] : lane.label
      })),
      edges: adv.edges.map((edge) => {
        const key = `${edge.from}->${edge.to}`;
        const basicLbl = bNet.baseEdgeLabels && bNet.baseEdgeLabels[key];
        return basicLbl ? { ...edge, baseLabel: basicLbl } : edge;
      }),
      nodes: adv.nodes.map((node) => {
        const bn = bNet.nodes && bNet.nodes[node.id];
        return bn ? { ...node, ...bn } : node;
      }),
      patientAccess: adv.patientAccess
        ? {
            ...adv.patientAccess,
            ...(bNet.patientAccess || {}),
            nodeOverrides: mergedNodeOverrides
          }
        : null,
      lenses: mergeLenses(adv.lenses, bNet.lenses),
      patientLenses: mergeLenses(adv.patientLenses, bNet.patientLenses),
      payerPatientLenses: adv.payerPatientLenses
        ? mergeLenses(adv.payerPatientLenses, bNet.payerPatientLenses)
        : undefined
    };

    basicNetworkCache[netId] = merged;
    return merged;
  }

  function applyViewModeChrome() {
    const basic = isBasicMode();
    appShell.setAttribute("data-mode", state.viewMode);
    if (modeSlider) modeSlider.setAttribute("data-mode", state.viewMode);
    if (modeBasicBtn) {
      modeBasicBtn.classList.toggle("is-active", basic);
      modeBasicBtn.setAttribute("aria-pressed", String(basic));
    }
    if (modeAdvancedBtn) {
      modeAdvancedBtn.classList.toggle("is-active", !basic);
      modeAdvancedBtn.setAttribute("aria-pressed", String(!basic));
    }

    const ui = basic ? BASIC.UI : ADV_CHROME;
    document.title = basic
      ? "Health Record Sharing Explorer — Plain-English Guide"
      : ADV_CHROME.docTitle;
    if (brandTitle) brandTitle.textContent = ui.brandTitle;

    // Keep primary tabs clean & recognizable across modes
    netTabs.forEach((btn) => {
      const strongEl = btn.querySelector("strong");
      if (!strongEl) return;
      const advTab = ADV_CHROME.tabs[btn.dataset.net];
      if (advTab && advTab.title) strongEl.textContent = advTab.title;
    });

    [senderSelect, receiverSelect].forEach((sel) => {
      Array.from(sel.options).forEach((opt) => {
        if (ui.actors[opt.value]) opt.textContent = ui.actors[opt.value];
      });
    });

    lensBtns.forEach((btn) => {
      const span = btn.querySelector("span");
      if (span && ui.lenses[btn.dataset.lens]) span.textContent = ui.lenses[btn.dataset.lens];
    });

    if (stageHintDesktop) {
      stageHintDesktop.textContent = "Click any node to inspect";
    }

    faxJumpBtns.forEach((btn) => {
      const lbl = ui.faxJump && ui.faxJump[btn.dataset.jump];
      if (lbl) btn.textContent = lbl;
    });
  }

  function setViewMode(mode, persist = true) {
    const next = mode === "advanced" ? "advanced" : "basic";
    state.viewMode = next;
    if (persist) {
      try { localStorage.setItem(MODE_STORAGE_KEY, state.viewMode); } catch (_) {}
    }
    applyViewModeChrome();
    if (state.networkId === "compare") {
      renderCompareView();
    } else {
      renderExplorer();
    }
    if (state.tourActive) renderTourStep();
    syncUrlState();
  }

  function initViewMode() {
    let initial = "basic";
    try {
      const saved = localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === "basic" || saved === "advanced") initial = saved;
    } catch (_) {}
    state.viewMode = initial;
    applyViewModeChrome();
  }

  /* ---------- Theme (Daylight Light Default) ---------- */
  function syncThemeButton(isDark) {
    themeMoonIcon.classList.toggle("is-hidden", isDark);
    themeSunIcon.classList.toggle("is-hidden", !isDark);
    const label = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    themeToggleBtn.setAttribute("aria-label", label);
    themeToggleBtn.setAttribute("title", label);
  }

  function applyTheme(theme, persist = true) {
    state.theme = theme === "dark" ? "dark" : "light";
    rootHtml.setAttribute("data-theme", state.theme);
    syncThemeButton(state.theme === "dark");

    if (persist) {
      try { localStorage.setItem(THEME_STORAGE_KEY, state.theme); } catch (_) {}
    }
    if (state.networkId !== "compare") renderExplorer();
    syncUrlState();
  }

  function initTheme() {
    // Daylight "light" is the strict default unless localStorage or ?theme= specifies "dark"
    let initial = "light";
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") initial = saved;
    } catch (_) {}
    state.theme = initial;
    rootHtml.setAttribute("data-theme", state.theme);
    syncThemeButton(state.theme === "dark");
  }

  /* ---------- Helpers ---------- */
  function isPatientInvolved() {
    return state.senderId === "patient" || state.receiverId === "patient";
  }

  function getActorProfile(actorId) {
    const base = CARE_SETTINGS[actorId];
    if (isBasicMode() && BASIC.ACTORS && BASIC.ACTORS[actorId]) {
      return { ...base, ...BASIC.ACTORS[actorId] };
    }
    return base;
  }

  function getCareOrgProfile() {
    if (state.senderId === "patient") return getActorProfile(state.receiverId);
    if (state.receiverId === "patient") return getActorProfile(state.senderId);
    return getActorProfile(state.receiverId);
  }

  function escapeHtml(str) {
    return String(str || "")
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

  function stripBackticks(text) {
    return String(text || "").replace(/`([^`]+)`/g, "$1");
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
    const sender = getActorProfile(state.senderId);
    const receiver = getActorProfile(state.receiverId);
    const careOrg = getCareOrgProfile();
    const pick = isBasicMode() ? BASIC.getScenario : getScenario;
    let scenario = pick(state.senderId, state.receiverId);
    const pairSwappable = state.senderId !== state.receiverId && state.senderId !== "patient" && state.receiverId !== "patient";
    if (pairSwappable) {
      const rev = pick(state.receiverId, state.senderId);
      if (rev) scenario = { ...scenario, tefcaNote: rev.tefcaNote, fhirNote: rev.fhirNote };
    }
    return { sender, receiver, careOrg, scenario };
  }

  function getCurrentNetwork() {
    const netId = NETWORKS[state.networkId] ? state.networkId : "tefca";
    return isBasicMode() ? buildBasicNetwork(netId) : NETWORKS[netId];
  }

  function isPayerPatientFhir() {
    return (
      state.networkId === "fhir" &&
      isPatientInvolved() &&
      (state.senderId === "payer" || state.receiverId === "payer")
    );
  }

  function getCurrentSteps() {
    const net = getCurrentNetwork();
    if (isPayerPatientFhir() && net.payerPatientLenses && net.payerPatientLenses[state.lens]) {
      return net.payerPatientLenses[state.lens];
    }
    if (isPatientInvolved() && net.patientLenses && net.patientLenses[state.lens]) {
      return net.patientLenses[state.lens];
    }
    return net.lenses[state.lens] || net.lenses.data;
  }

  function getActiveLensLabel() {
    const ui = isBasicMode() ? BASIC.UI : ADV_CHROME;
    return (ui.lenses && ui.lenses[state.lens]) || "Data Movement";
  }

  function getNetworkBreadcrumbLabel(netId) {
    if (netId === "tefca") return "TEFCA NETWORK";
    if (netId === "fhir") return "FHIR APIS";
    if (netId === "direct") return isBasicMode() ? "DIRECT MESSAGING" : "DIRECTTRUST";
    return "COMPARE";
  }

  /* ---------- Playback ---------- */
  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function shouldAutoPlayOnStep1() {
    if (state.userTookControl || state.autoPlayDisabledByUrl || prefersReducedMotion()) return false;
    if (state.networkId === "compare" || state.stepIndex !== 0 || state.tourActive || state.selectedNodeId) return false;
    if (faxModal && !faxModal.classList.contains("is-hidden")) return false;
    if (aboutModal && !aboutModal.classList.contains("is-hidden")) return false;
    return true;
  }

  function stopPlayback() {
    state.isPlaying = false;
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    updatePlaybackUI();
  }

  function startPlayback(opts = {}) {
    if (state.networkId === "compare") return;
    stopPlayback();
    const initialSteps = getCurrentSteps();
    if (state.stepIndex >= initialSteps.length - 1) {
      state.stepIndex = 0;
      renderExplorer();
    }
    state.isPlaying = true;
    state.selectedNodeId = null;
    updatePlaybackUI();
    let settledSince = null;
    let firstDwell = opts.userInitiated && diagram.isSettled() ? 600 : null;
    state.playTimer = setInterval(() => {
      if (document.hidden || !diagram.isSettled()) {
        settledSince = null;
        return;
      }
      const now = performance.now();
      if (settledSince === null) settledSince = now;
      const dwellMs = firstDwell !== null ? firstDwell : (state.speed === 1 ? 5500 : 3500);
      if (now - settledSince < dwellMs) return;
      settledSince = null;
      firstDwell = null;
      const steps = getCurrentSteps();
      if (state.stepIndex >= steps.length - 1) {
        stopPlayback();
        return;
      }
      state.stepIndex += 1;
      renderExplorer();
      syncUrlState();
      if (state.stepIndex >= steps.length - 1) {
        stopPlayback();
      }
    }, 100);
  }

  function togglePlayback() {
    if (state.isPlaying) {
      state.userTookControl = true;
      stopPlayback();
    } else {
      startPlayback({ userInitiated: true });
    }
  }

  function updatePlaybackUI() {
    const steps = state.networkId !== "compare" ? getCurrentSteps() : [];
    const atEnd = steps.length > 0 && state.stepIndex >= steps.length - 1;
    playIcon.classList.toggle("is-hidden", state.isPlaying);
    pauseIcon.classList.toggle("is-hidden", !state.isPlaying);
    playPauseLabel.textContent = state.isPlaying ? "Pause" : (atEnd ? "Replay" : "Play");
    speedBtn.textContent = `${state.speed}x`;
  }

  /* ---------- Navigation Handlers ---------- */
  function handleNodeSelect(nodeId) {
    state.userTookControl = true;
    stopPlayback();
    state.selectedNodeId = state.selectedNodeId === nodeId ? null : nodeId;
    renderExplorer();
    if (state.selectedNodeId && window.innerWidth < 1024) {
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
      diagram.suspend();
      renderCompareView();
    } else {
      compareView.classList.add("is-hidden");
      explorerView.classList.remove("is-hidden");
      renderExplorer();
      if (animate && shouldAutoPlayOnStep1()) startPlayback();
    }
    syncUrlState();
  }

  function setLens(lensId, animate = true) {
    stopPlayback();
    state.lens = lensId;
    state.stepIndex = 0;
    state.selectedNodeId = null;
    applyLensAttribute();

    lensBtns.forEach((btn) => {
      const active = btn.dataset.lens === lensId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderExplorer();
    if (animate && shouldAutoPlayOnStep1()) startPlayback();
    syncUrlState();
  }

  function setParticipants(senderId, receiverId) {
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
    syncUrlState();
  }

  function resetToStepZero() {
    if (state.networkId === "compare") return;
    state.userTookControl = true;
    stopPlayback();
    state.stepIndex = 0;
    state.selectedNodeId = null;
    renderExplorer({ forceReplay: true });
    syncUrlState();
  }

  function toggleShowAll() {
    state.showAll = !state.showAll;
    if (showAllBtn) {
      showAllBtn.classList.toggle("is-active", state.showAll);
      showAllBtn.setAttribute("aria-pressed", String(state.showAll));
    }
    diagram.setShowAll(state.showAll);
  }

  /* ---------- Rendering ---------- */
  function renderStepRail(steps, ctx) {
    stepRail.innerHTML = "";
    let activeBtn = null;

    steps.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = idx === state.stepIndex;
      const isDone = idx < state.stepIndex;
      btn.className = `step-pip${isActive ? " is-active" : ""}${isDone ? " is-done" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(isActive));

      const conciseTitle = interpolate(st.shortLabel || st.title, ctx);
      const fullHeadline = stripBackticks(interpolate(st.title || st.shortLabel, ctx));
      btn.setAttribute("title", `Step ${idx + 1}: ${fullHeadline}`);

      const indexBadge = isDone ? "&#10003;" : String(idx + 1);
      btn.innerHTML = `
        <span class="step-pip-index" aria-hidden="true">${indexBadge}</span>
        <span class="step-pip-label">${escapeHtml(conciseTitle)}</span>
      `;

      btn.addEventListener("click", () => {
        state.userTookControl = true;
        stopPlayback();
        state.stepIndex = idx;
        state.selectedNodeId = null;
        renderExplorer();
        syncUrlState();
      });

      stepRail.appendChild(btn);
      if (isActive) activeBtn = btn;
    });

    if (activeBtn && stepRail.scrollWidth > stepRail.clientWidth + 4) {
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

    const basic = isBasicMode();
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
      title = basic ? `${ctx.careOrg.label} (Record Source)` : `${ctx.careOrg.label} (Clinical Data Source)`;
      subtitle = `${ctx.careOrg.subLabel} • ${ctx.careOrg.edgeSystem}`;
      desc = `${ctx.careOrg.patientAccessNote[network.id]} ${ctx.careOrg.onboardingReality}`;
      metaEntries[basic ? "Typical Software" : "Common Systems"] = ctx.careOrg.edgeExamples;
      metaEntries[basic ? "Patient Website" : "Patient Portal"] = ctx.careOrg.patientPortalName;
    } else if (!patientFlow && node.dynamicRole === "sender") {
      const isAppSender = ctx.sender.id === "third_party_app";
      title = network.id === "fhir"
        ? (isAppSender
            ? (basic ? `${ctx.sender.label} (Connected App)` : `${ctx.sender.label} (SMART / API Client)`)
            : (basic ? `${ctx.sender.label} (Using a Health App)` : `${ctx.sender.label} (via 3rd-Party App / Point Solution)`))
        : `${ctx.sender.label} (Sender)`;
      subtitle = `${ctx.sender.subLabel} • ${ctx.sender.edgeSystem}`;
      desc = `${node.desc} ${ctx.sender.onboardingReality}`;
      metaEntries[basic ? "Typical Software" : "Common Systems"] = ctx.sender.edgeExamples;
      metaEntries[basic ? "How It Fits" : "Network Fit"] = ctx.sender.capabilities[network.id];
    } else if (!patientFlow && node.dynamicRole === "receiver") {
      const isPayerReceiver = ctx.receiver.id === "payer";
      title = network.id === "fhir"
        ? (isPayerReceiver
            ? (basic ? `${ctx.receiver.label} (Health Plan Doorway)` : `${ctx.receiver.label} (CMS FHIR Gateway)`)
            : (basic ? `${ctx.receiver.label} (Source System)` : `${ctx.receiver.label} (Source EHR)`))
        : `${ctx.receiver.label} (Receiver)`;
      subtitle = `${ctx.receiver.subLabel} • ${ctx.receiver.edgeSystem}`;
      desc = `${node.desc} ${ctx.receiver.onboardingReality}`;
      metaEntries[basic ? "Typical Software" : "Common Systems"] = ctx.receiver.edgeExamples;
      metaEntries[basic ? "How It Fits" : "Network Fit"] = ctx.receiver.capabilities[network.id];
    }

    actorLayerPill.textContent = node.layer;
    actorName.textContent = title;
    actorSubtitle.textContent = subtitle;
    actorDesc.textContent = desc;

    actorMeta.innerHTML = "";
    Object.entries(metaEntries).forEach(([k, v]) => {
      const row = document.createElement("div");
      row.className = "actor-meta-row";
      row.innerHTML = `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`;
      actorMeta.appendChild(row);
    });

    stepCard.classList.add("is-hidden");
    actorCard.classList.remove("is-hidden");
  }

  function renderExplorer(opts = {}) {
    const basic = isBasicMode();
    const network = getCurrentNetwork();
    const steps = getCurrentSteps();
    if (state.stepIndex >= steps.length) state.stepIndex = 0;
    const step = steps[state.stepIndex];
    const ctx = getContext();
    const patientFlow = isPatientInvolved();
    const mirrorX = state.receiverId === "patient";

    applyLensAttribute();

    // Row 2: Participant & Try Patient state
    senderBox.classList.toggle("is-patient", state.senderId === "patient");
    receiverBox.classList.toggle("is-patient", state.receiverId === "patient");
    senderRoleTag.textContent = state.senderId === "patient" ? "PATIENT" : "FROM";
    receiverRoleTag.textContent = state.receiverId === "patient" ? "PATIENT" : "TO";

    if (patientSupportPill && patientSupportCta) {
      patientSupportPill.classList.toggle("is-active", patientFlow);
      patientSupportCta.textContent = patientFlow ? "Exit Patient" : "Try Patient";
    }

    if (showAllBtn) {
      showAllBtn.classList.toggle("is-active", state.showAll);
      showAllBtn.setAttribute("aria-pressed", String(state.showAll));
    }

    // Row 3: Dynamic Horizontal Step Rail
    renderStepRail(steps, ctx);

    // Resolve step copy (with FROM-actor-tailored Step 1 for Data Movement)
    const step1Override =
      !patientFlow && state.lens === "data" && state.stepIndex === 0 && ctx.scenario && ctx.scenario.step1
        ? ctx.scenario.step1[network.id]
        : null;
    const displayStep = step1Override ? { ...step, ...step1Override } : step;

    // Canvas Header Strip Breadcrumb
    const activeLensLabel = getActiveLensLabel();
    if (canvasBreadcrumb) {
      const stepShort = stripBackticks(interpolate(displayStep.shortLabel || displayStep.title, ctx));
      canvasBreadcrumb.textContent = `${getNetworkBreadcrumbLabel(network.id)} · ${activeLensLabel.toUpperCase()} · STEP ${state.stepIndex + 1}: ${stepShort.toUpperCase()}`;
    }

    // Right Card Header & Narrative Body
    stepCounter.textContent = `STEP ${state.stepIndex + 1} OF ${steps.length}`;
    if (stepLensBadgeText) stepLensBadgeText.textContent = activeLensLabel;
    stepProtocolTag.textContent = interpolate(displayStep.protocol, ctx);
    stepTitle.innerHTML = formatInlineRichText(interpolate(displayStep.title, ctx));
    stepDescription.innerHTML = formatInlineRichText(interpolate(displayStep.description, ctx));

    // Compact 2-column takeaway metadata cards (keep Basic mode airy with 2 cards; full 4 in Advanced)
    stepFacts.innerHTML = "";
    const resolvedFacts = (displayStep.facts || [])
      .map((fact) => ({
        label: fact.label,
        value: interpolate(fact.value, ctx)
      }))
      .filter((fact) => Boolean(fact.label && fact.value && fact.value.trim()));

    const visibleFacts = basic ? resolvedFacts.slice(0, 2) : resolvedFacts;
    visibleFacts.forEach((fact) => {
      const box = document.createElement("div");
      box.className = "fact-box";
      box.innerHTML = `<span>${escapeHtml(fact.label)}</span><strong>${escapeHtml(fact.value)}</strong>`;
      stepFacts.appendChild(box);
    });

    // Scenario Context Callout Box
    const noteKey = network.id === "direct" ? "directNote" : network.id === "tefca" ? "tefcaNote" : "fhirNote";
    const isDirectFhirClient = ctx.sender.id === "third_party_app" || (ctx.sender.id === "payer" && ctx.receiver.id === "payer");
    const isPayerReceiver = ctx.receiver.id === "payer";
    settingCalloutTitle.textContent = network.id === "fhir" && !patientFlow
      ? (basic
          ? `${isDirectFhirClient ? ctx.sender.shortLabel : `${ctx.sender.shortLabel} (via Health App)`} → ${ctx.receiver.shortLabel}`
          : `${isDirectFhirClient ? ctx.sender.shortLabel : `${ctx.sender.shortLabel} (via 3rd-Party App)`} → ${ctx.receiver.shortLabel}${isPayerReceiver ? " API" : " EHR"}`)
      : `${ctx.sender.shortLabel} → ${ctx.receiver.shortLabel}`;
    settingCalloutBody.textContent = ctx.scenario[noteKey];

    updatePlaybackUI();

    // Advanced Mode Drawer 1: Under the Hood Wire Preview (collapsed by default)
    if (wireDrawer) {
      if (!basic && step.wire) {
        wireDrawer.classList.remove("is-hidden");
        wireDrawer.open = false;
        wireFormat.textContent = step.wire.format;
        wireLabel.textContent = step.wire.label;
        if (wireBadge) {
          const badgeText = step.wire.badge || "Illustrative";
          wireBadge.textContent = badgeText;
          wireBadge.classList.toggle("is-valid", badgeText.toLowerCase().includes("schema-valid"));
        }
        wireCode.textContent = interpolate(step.wire.code, ctx);
        wireCaption.innerHTML = formatInlineRichText(interpolate(step.wire.caption, ctx));
      } else {
        wireDrawer.classList.add("is-hidden");
        wireDrawer.open = false;
      }
    }

    // Advanced Mode Drawer 2: Real-World Failure Mode (collapsed by default)
    if (failureDrawer) {
      if (!basic && step.failureMode) {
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

    if (stepCardBody && !state.selectedNodeId) {
      stepCardBody.scrollTop = 0;
    }

    // In-Place Actor Inspector (if a node is selected)
    renderActorPanel(network, ctx);

    // Choreographed Open-Swimlane SVG Canvas
    diagram.setSpeed(state.speed);
    diagram.render({
      network,
      lens: state.lens,
      showAll: state.showAll,
      isPatientFlow: patientFlow,
      isBasicMode: basic,
      isFailureMode: false,
      mirrorX,
      step,
      nextStep: steps[state.stepIndex + 1] || null,
      localLabel: interpolate(basic ? displayStep.shortLabel : displayStep.protocol, ctx),
      senderProfile: ctx.sender,
      receiverProfile: ctx.receiver,
      careOrgProfile: ctx.careOrg,
      selectedNodeId: state.selectedNodeId,
      theme: state.theme,
      forceReplay: Boolean(opts.forceReplay),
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

  /* ---------- Compare View ---------- */
  function renderMaturityBadge(cell) {
    const level = (cell && cell.level) || "Vendor-Gated";
    const tone = cell && cell.tone;
    const cls = tone === "ubiquitous" || level.startsWith("Ubiquitous")
      ? "maturity-pill--ubiquitous"
      : tone === "vendor" || level.startsWith("Vendor")
        ? "maturity-pill--vendor"
        : "maturity-pill--emerging";
    return `
      <span class="maturity-pill ${cls}">${escapeHtml(level)}</span>
      <p class="maturity-detail">${escapeHtml(cell.detail)}</p>
    `;
  }

  function renderCompareView() {
    const basic = isBasicMode();
    const cmp = basic ? BASIC.COMPARISON : COMPARISON;

    if (basic) {
      if (compareHeroKicker) compareHeroKicker.textContent = cmp.hero.kicker;
      if (compareHeroTitle) compareHeroTitle.textContent = cmp.hero.title;
      if (compareHeroBody) compareHeroBody.textContent = cmp.hero.body;

      if (togetherGrid) {
        togetherGrid.innerHTML = cmp.togetherCards
          .map(
            (card) => `
          <article class="together-card together-card--${card.mod}">
            <span class="together-tag">${escapeHtml(card.tag)}</span>
            <h3>${escapeHtml(card.title)}</h3>
            <p>${escapeHtml(card.body)}</p>
          </article>
        `
          )
          .join("");
      }

      if (pacingBar) {
        pacingBar.innerHTML = `
          <strong>${escapeHtml(cmp.pacingBar.lead)}</strong>
          ${cmp.pacingBar.items.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
        `;
      }

      if (maturityHeadTitle) maturityHeadTitle.textContent = cmp.maturityHead.title;
      if (maturityHeadSub) maturityHeadSub.textContent = cmp.maturityHead.subtitle;
      if (careFitHeading) careFitHeading.textContent = cmp.careFitHead;

      if (nuanceHeadTitle) nuanceHeadTitle.textContent = cmp.nuanceHead.title;
      if (nuanceHeadSub) nuanceHeadSub.textContent = cmp.nuanceHead.subtitle;
      if (nuanceGrid) {
        nuanceGrid.innerHTML = cmp.nuanceCards
          .map(
            (card) => `
          <article class="care-fit-card">
            <h4>${escapeHtml(card.title)}</h4>
            <p class="care-sub">${escapeHtml(card.sub)}</p>
            <ul class="care-fit-list">
              ${card.bullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </article>
        `
          )
          .join("");
      }

      if (resourcesSection) {
        resourcesSection.classList.remove("is-hidden");
        if (cmp.resources) {
          if (resourcesHeadTitle) resourcesHeadTitle.textContent = cmp.resources.title;
          if (resourcesHeadSub) resourcesHeadSub.textContent = cmp.resources.subtitle;
          if (resourcesGrid) {
            resourcesGrid.innerHTML = cmp.resources.groups
              .map(
                (g) => `
              <article class="resource-group">
                <h4><span class="net-dot net-dot--${escapeHtml(g.mod)}"></span> ${escapeHtml(g.heading)}</h4>
                <ul class="resource-list">
                  ${g.links
                    .map(
                      (lk) => `
                    <li>
                      <a href="${escapeHtml(lk.href)}" target="_blank" rel="noopener noreferrer">
                        <strong>${escapeHtml(lk.title)}</strong>
                        <span>${escapeHtml(lk.desc)}</span>
                      </a>
                    </li>
                  `
                    )
                    .join("")}
                </ul>
              </article>
            `
              )
              .join("");
          }
        }
      }
      if (basicAdvancedCta) {
        basicAdvancedCta.classList.remove("is-hidden");
        if (basicCtaTitle) basicCtaTitle.textContent = cmp.advancedCta.title;
        if (basicCtaBody) basicCtaBody.textContent = cmp.advancedCta.body;
        if (switchToAdvancedBtn) switchToAdvancedBtn.textContent = cmp.advancedCta.buttonLabel;
      }
    } else {
      if (compareHeroKicker) compareHeroKicker.textContent = ADV_COMPARE.heroKicker;
      if (compareHeroTitle) compareHeroTitle.textContent = ADV_COMPARE.heroTitle;
      if (compareHeroBody) compareHeroBody.textContent = ADV_COMPARE.heroBody;
      if (togetherGrid) togetherGrid.innerHTML = ADV_COMPARE.togetherHtml;
      if (pacingBar) pacingBar.innerHTML = ADV_COMPARE.pacingHtml;
      if (maturityHeadTitle) maturityHeadTitle.textContent = ADV_COMPARE.maturityTitle;
      if (maturityHeadSub) maturityHeadSub.textContent = ADV_COMPARE.maturitySub;
      if (careFitHeading) careFitHeading.textContent = ADV_COMPARE.careFitHeading;
      if (nuanceHeadTitle) nuanceHeadTitle.textContent = ADV_COMPARE.nuanceTitle;
      if (nuanceHeadSub) nuanceHeadSub.textContent = ADV_COMPARE.nuanceSub;
      if (nuanceGrid) nuanceGrid.innerHTML = ADV_COMPARE.nuanceHtml;
      if (resourcesSection) resourcesSection.classList.remove("is-hidden");
      if (resourcesHeadTitle) resourcesHeadTitle.textContent = ADV_COMPARE.resourcesTitle;
      if (resourcesHeadSub) resourcesHeadSub.textContent = ADV_COMPARE.resourcesSub;
      if (resourcesGrid) resourcesGrid.innerHTML = ADV_COMPARE.resourcesHtml;
      if (basicAdvancedCta) basicAdvancedCta.classList.add("is-hidden");
    }

    const th = basic
      ? cmp.tableHeaders
      : { dimension: "Capability Dimension", tefca: "TEFCA / QHIN", fhir: "FHIR APIs", direct: "DirectTrust" };

    compareTable.innerHTML = `
      <thead>
        <tr>
          <th>${escapeHtml(th.dimension)}</th>
          <th><span class="th-badge"><i class="net-dot net-dot--tefca"></i>${escapeHtml(th.tefca)}</span></th>
          <th><span class="th-badge"><i class="net-dot net-dot--fhir"></i>${escapeHtml(th.fhir)}</span></th>
          <th><span class="th-badge"><i class="net-dot net-dot--direct"></i>${escapeHtml(th.direct)}</span></th>
        </tr>
      </thead>
      <tbody>
        ${cmp.rows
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

    if (maturityTable && cmp.maturityMatrix) {
      const mth = basic
        ? cmp.maturityHeaders
        : { actor: "Actor / Care Setting", tefca: "TEFCA / QHIN", fhir: "FHIR APIs", direct: "DirectTrust" };
      maturityTable.innerHTML = `
        <thead>
          <tr>
            <th>${escapeHtml(mth.actor)}</th>
            <th><span class="th-badge"><i class="net-dot net-dot--tefca"></i>${escapeHtml(mth.tefca)}</span></th>
            <th><span class="th-badge"><i class="net-dot net-dot--fhir"></i>${escapeHtml(mth.fhir)}</span></th>
            <th><span class="th-badge"><i class="net-dot net-dot--direct"></i>${escapeHtml(mth.direct)}</span></th>
          </tr>
        </thead>
        <tbody>
          ${cmp.maturityMatrix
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

    careFitGrid.innerHTML = cmp.careSettings
      .map(
        (cs) => `
      <article class="care-fit-card">
        <h4>${cs.title}</h4>
        <p class="care-sub">${cs.subtitle || cs.sub}</p>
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

      const cedFreq = 2100 + Math.sin(2 * Math.PI * 14 * t) * 20;
      const ced = Math.sin(2 * Math.PI * cedFreq * t) * (rel < 0.36 ? 0.55 : 0.25);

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
    stopPlayback();
    state.faxAttempts = 0;
    faxModemLine.textContent = "DIAL TONE → *BEEP BOOP SCREEEEECH* → LINE BUSY";
    faxToast.textContent = "Status: Waiting on analog phone line (Attempt 0 of 3)...";
    faxRedialBtn.textContent = "Try Redialing (14.4 kbps)";
    faxModal.classList.remove("is-hidden");
    updateFaxMuteUI();
    if (withSound) playFaxSound("open");
    syncUrlState();
  }

  function closeFaxModal() {
    stopFaxAudio();
    faxModal.classList.add("is-hidden");
    syncUrlState();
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
    stopPlayback();
    aboutModal.classList.remove("is-hidden");
    syncUrlState();
  }

  function closeAboutModal() {
    aboutModal.classList.add("is-hidden");
    syncUrlState();
  }

  aboutTriggerBtn.addEventListener("click", openAboutModal);
  aboutCloseBtn.addEventListener("click", closeAboutModal);
  aboutModal.addEventListener("click", (e) => {
    if (e.target === aboutModal) closeAboutModal();
  });
  if (promptDrawer) {
    promptDrawer.addEventListener("toggle", () => syncUrlState());
  }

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

  if (aboutSourcesLink) {
    aboutSourcesLink.addEventListener("click", () => {
      closeAboutModal();
      setViewMode("advanced", true);
      setNetwork("compare", false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (resourcesSection) {
            resourcesSection.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });
    });
  }

  /* ---------- Event Wiring ---------- */
  if (brandHomeBtn) {
    brandHomeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (state.networkId === "compare") {
        setNetwork("tefca", false);
      } else {
        resetToStepZero();
      }
    });
  }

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
      setParticipants("health_system", "ltpac");
    } else {
      const targetOrg = state.receiverId !== "patient" ? state.receiverId : "health_system";
      setParticipants("patient", targetOrg);
    }
  });

  senderSelect.addEventListener("change", (e) => {
    const newSender = e.target.value;
    let newReceiver = state.receiverId;
    if (newSender === "patient" && newReceiver === "patient") {
      newReceiver = state.senderId !== "patient" ? state.senderId : "health_system";
    }
    setParticipants(newSender, newReceiver);
  });

  receiverSelect.addEventListener("change", (e) => {
    const newReceiver = e.target.value;
    let newSender = state.senderId;
    if (newReceiver === "patient" && newSender === "patient") {
      newSender = state.receiverId !== "patient" ? state.receiverId : "health_system";
    }
    setParticipants(newSender, newReceiver);
  });

  swapOrgsBtn.addEventListener("click", () => {
    setParticipants(state.receiverId, state.senderId);
  });

  if (resetStepsBtn) {
    resetStepsBtn.addEventListener("click", resetToStepZero);
  }

  if (showAllBtn) {
    showAllBtn.addEventListener("click", toggleShowAll);
  }

  prevStepBtn.addEventListener("click", () => {
    state.userTookControl = true;
    stopPlayback();
    state.selectedNodeId = null;
    const steps = getCurrentSteps();
    state.stepIndex = (state.stepIndex - 1 + steps.length) % steps.length;
    renderExplorer();
    syncUrlState();
  });

  nextStepBtn.addEventListener("click", () => {
    state.userTookControl = true;
    stopPlayback();
    state.selectedNodeId = null;
    const steps = getCurrentSteps();
    state.stepIndex = (state.stepIndex + 1) % steps.length;
    renderExplorer();
    syncUrlState();
  });

  const stepCardDrawers = new Set([wireDrawer, failureDrawer, ...(stepCard ? stepCard.querySelectorAll("details") : [])]);
  stepCardDrawers.forEach((drawer) => {
    if (!drawer) return;
    drawer.addEventListener("toggle", () => {
      if (drawer.open) {
        state.userTookControl = true;
        stopPlayback();
      }
    });
  });

  playPauseBtn.addEventListener("click", togglePlayback);

  speedBtn.addEventListener("click", () => {
    state.speed = state.speed === 1 ? 1.5 : 1;
    diagram.setSpeed(state.speed);
    if (state.isPlaying) startPlayback();
    else updatePlaybackUI();
  });

  if (modeBasicBtn) {
    modeBasicBtn.addEventListener("click", () => {
      if (state.viewMode !== "basic") setViewMode("basic", true);
    });
  }
  if (modeAdvancedBtn) {
    modeAdvancedBtn.addEventListener("click", () => {
      if (state.viewMode !== "advanced") setViewMode("advanced", true);
    });
  }
  if (switchToAdvancedBtn) {
    switchToAdvancedBtn.addEventListener("click", () => {
      setViewMode("advanced", true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Orientation Tour ---------- */
  const ADV_TOUR_STEPS = [
    {
      selector: "#modeSlider",
      prefer: "bottom",
      title: "Switch Between Basic & Advanced",
      body: "Toggle anytime between a plain-English Basic walkthrough and the practitioner Advanced view with schema-valid wire payloads."
    },
    {
      selector: ".network-tabs",
      prefer: "bottom",
      title: "Switch Networks or Compare",
      body: "Step through TEFCA, FHIR APIs, and DirectTrust — or open Compare to see how they complement each other across care settings."
    },
    {
      selector: "#scenarioBar",
      prefer: "bottom",
      title: "Pick Scenario, Lens & Topology View",
      body: "Choose Sender and Receiver (or Try Patient), switch between Data Movement, Trust & Security, and Directories, or click Show All to reveal dormant links."
    },
    {
      selector: "#stepCard",
      prefer: "left",
      title: "Follow Each Step or Inspect Any Node",
      body: "Use Play or Next to step through the walkthrough, expand Under the Hood in Advanced mode, and click any diagram node to inspect its role."
    }
  ];

  function getTourSteps() {
    return isBasicMode() && BASIC && BASIC.UI && BASIC.UI.tourSteps
      ? BASIC.UI.tourSteps
      : ADV_TOUR_STEPS;
  }

  function markTourSeen() {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, "1");
    } catch (_) {}
  }

  function positionTourStep() {
    if (!state.tourActive) return;
    const steps = getTourSteps();
    const step = steps[state.tourIndex];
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

    if (vw <= 640) return;

    const cardRect = tourCard.getBoundingClientRect();
    const cw = cardRect.width || 348;
    const ch = cardRect.height || 185;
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
    const steps = getTourSteps();
    const step = steps[state.tourIndex];
    if (!step) return;

    tourStepBadge.textContent = `Quick Tour • ${state.tourIndex + 1} of ${steps.length}`;
    tourTitle.textContent = step.title;
    tourBody.innerHTML = formatInlineRichText(step.body);

    tourDots.innerHTML = steps
      .map((_, idx) => `<span class="tour-dot${idx === state.tourIndex ? " is-active" : ""}"></span>`)
      .join("");

    const isFirst = state.tourIndex === 0;
    const isLast = state.tourIndex === steps.length - 1;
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
        setTimeout(positionTourStep, 240);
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
    syncUrlState();
  }

  function advanceTour(delta) {
    const steps = getTourSteps();
    const next = state.tourIndex + delta;
    if (next < 0) return;
    if (next >= steps.length) {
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
  if (footerTourBtn) {
    footerTourBtn.addEventListener("click", () => startTour());
  }

  /* ---------- Keyboard Shortcuts ---------- */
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
      state.userTookControl = true;
      stopPlayback();
      state.selectedNodeId = null;
      const steps = getCurrentSteps();
      state.stepIndex = (state.stepIndex + 1) % steps.length;
      renderExplorer();
      syncUrlState();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      state.userTookControl = true;
      stopPlayback();
      state.selectedNodeId = null;
      const steps = getCurrentSteps();
      state.stepIndex = (state.stepIndex - 1 + steps.length) % steps.length;
      renderExplorer();
      syncUrlState();
    } else if (e.key === " " && (document.activeElement === document.body || document.activeElement === null)) {
      e.preventDefault();
      togglePlayback();
    } else if ((e.key === "r" || e.key === "R") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      diagram.replay();
    }
  });

  /* ---------- Initialization & Deep-Link Parsing ---------- */
  function initApp() {
    initTheme();
    initViewMode();
    applyLensAttribute();

    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get("theme");
    const modeParam = params.get("mode");
    const net = params.get("net");
    const lens = params.get("lens");
    const step = parseInt(params.get("step"), 10);
    const sender = params.get("sender");
    const receiver = params.get("receiver");
    const forceTour = params.get("tour") === "1";
    const openFax = params.get("fax") === "1";
    const openAbout = params.get("about") === "1";
    const openPrompt = params.get("prompt") === "1";
    state.autoPlayDisabledByUrl = params.get("autoplay") !== "1";

    if (modeParam === "basic" || modeParam === "advanced") {
      state.viewMode = modeParam;
      applyViewModeChrome();
    }
    if (themeParam === "dark" || themeParam === "light") {
      state.themeExplicitInUrl = true;
      applyTheme(themeParam, false);
    }
    if (sender && CARE_SETTINGS[sender]) {
      state.senderId = sender;
      senderSelect.value = sender;
    }
    if (receiver && CARE_SETTINGS[receiver]) {
      state.receiverId = receiver;
      receiverSelect.value = receiver;
    }
    if (state.senderId === "patient" && state.receiverId === "patient") {
      state.receiverId = "health_system";
      receiverSelect.value = "health_system";
    }
    if (lens && ["data", "trust", "directory"].includes(lens)) {
      state.lens = lens;
      applyLensAttribute();
      lensBtns.forEach((btn) => {
        const active = btn.dataset.lens === lens;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    }

    if (net && (NETWORKS[net] || net === "compare")) {
      setNetwork(net, false);
    } else {
      setNetwork(state.networkId, false);
    }

    if (!Number.isNaN(step) && step >= 0 && state.networkId !== "compare") {
      const steps = getCurrentSteps();
      state.stepIndex = Math.min(step, steps.length - 1);
      renderExplorer();
    }

    if (openFax) openFaxModal(false);
    if (openAbout) {
      openAboutModal();
      if (promptDrawer && openPrompt) promptDrawer.open = true;
    }

    isInitializing = false;

    if (forceTour) {
      requestAnimationFrame(() => startTour());
    } else if (shouldAutoPlayOnStep1()) {
      startPlayback();
    }
  }

  initApp();
})();
