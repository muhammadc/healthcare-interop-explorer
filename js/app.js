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
    theme: "light",
    isPlaying: false,
    userTookControl: false,
    autoPlayDisabledByUrl: true, // auto-play is opt-in via ?autoplay=1
    speed: 1,
    playTimer: null,
    faxAttempts: 0,
    faxMuted: false,
    tourActive: false,
    tourIndex: 0,
    experienceMode: "guided-1", // "guided-1" | "guided-2" | "guided-3" | "all"
    guidedPatient: false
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

  const networkChip = document.getElementById("networkChip");
  const scenarioTitle = document.getElementById("scenarioTitle");
  const patientSupportPill = document.getElementById("patientSupportPill");
  const patientSupportText = document.getElementById("patientSupportText");
  const patientSupportCta = document.getElementById("patientSupportCta");
  const legendData = document.getElementById("legendData");
  const legendTrust = document.getElementById("legendTrust");
  const legendDir = document.getElementById("legendDir");
  const stageHintDesktop = document.getElementById("stageHintDesktop");
  const stageHintMobile = document.getElementById("stageHintMobile");

  const patientSpecStrip = document.getElementById("patientSpecStrip");
  const pSpecModel = document.getElementById("pSpecModel");
  const pSpecIdentityLabel = document.getElementById("pSpecIdentityLabel");
  const pSpecIdentity = document.getElementById("pSpecIdentity");
  const pSpecCredentialLabel = document.getElementById("pSpecCredentialLabel");
  const pSpecCredential = document.getElementById("pSpecCredential");

  const fhirRealityStrip = document.getElementById("fhirRealityStrip");
  const fhirRealityPrimary = document.getElementById("fhirRealityPrimary");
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

  // Snapshot original Advanced chrome & Compare HTML for instant lossless toggling
  const ADV_CHROME = {
    docTitle: document.title,
    brandTitle: brandTitle ? brandTitle.textContent : "",
    tabs: Object.fromEntries(
      Array.from(netTabs).map((btn) => [
        btn.dataset.net,
        {
          title: btn.querySelector("strong") ? btn.querySelector("strong").textContent : "",
          sub: btn.querySelector("small") ? btn.querySelector("small").textContent : ""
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
    legend: {
      data: legendData ? legendData.textContent : "Data",
      trust: legendTrust ? legendTrust.textContent : "Trust",
      directory: legendDir ? legendDir.textContent : "Directory"
    },
    stageHintDesktop: stageHintDesktop ? stageHintDesktop.textContent : "",
    stageHintMobile: stageHintMobile ? stageHintMobile.textContent : "",
    fhirRealityPrimaryHtml: fhirRealityPrimary ? fhirRealityPrimary.innerHTML : "",
    faxJump: {}
  };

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
  faxJumpBtns.forEach((btn) => {
    ADV_CHROME.faxJump[btn.dataset.jump] = btn.textContent;
  });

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

  // Motion telemetry surfaces (Live Wire HUD + step progress hairline + replay)
  const liveWireHud = document.getElementById("liveWireHud");
  const liveWireKind = document.getElementById("liveWireKind");
  const liveWireText = document.getElementById("liveWireText");
  const liveWireClock = document.getElementById("liveWireClock");
  const liveWireViewBtn = document.getElementById("liveWireViewBtn");
  const replayStepBtn = document.getElementById("replayStepBtn");
  const stepProgressFill = document.getElementById("stepProgressFill");

  function handleMotionProgress({ progress, time, total, beat, settled }) {
    if (stepProgressFill) {
      stepProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress || 0)).toFixed(4)})`;
      stepProgressFill.classList.toggle("is-settled", Boolean(settled));
    }
    if (liveWireClock) {
      const t = Math.min(time || 0, total || 0);
      liveWireClock.textContent = settled
        ? `settled · ${(total || 0).toFixed(2)}s`
        : `β${beat} · ${t.toFixed(2)}s / ${(total || 0).toFixed(2)}s`;
    }
    if (liveWireHud) liveWireHud.classList.toggle("is-live", !settled);
  }

  const diagram = new DiagramController(
    document.getElementById("interopSvg"),
    handleNodeSelect,
    { onProgress: handleMotionProgress }
  );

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

    netTabs.forEach((btn) => {
      const t = ui.tabs[btn.dataset.net];
      if (!t) return;
      const strongEl = btn.querySelector("strong");
      if (strongEl) strongEl.textContent = t.title;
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

    if (legendData) legendData.textContent = ui.legend.data;
    if (legendTrust) legendTrust.textContent = ui.legend.trust;
    if (legendDir) legendDir.textContent = ui.legend.directory;
    if (stageHintDesktop) stageHintDesktop.textContent = ui.stageHintDesktop;
    if (stageHintMobile) stageHintMobile.textContent = ui.stageHintMobile;
    if (pSpecIdentityLabel) pSpecIdentityLabel.textContent = basic ? "ID Check:" : "Identity:";
    if (pSpecCredentialLabel) pSpecCredentialLabel.textContent = basic ? "Sign-In:" : "Credential:";

    faxJumpBtns.forEach((btn) => {
      const lbl = ui.faxJump && ui.faxJump[btn.dataset.jump];
      if (lbl) btn.textContent = lbl;
    });

    if (typeof renderGuidedCopy === "function") renderGuidedCopy();
  }

  function setViewMode(mode, persist = true, animate = true) {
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
      if (animate) flashContentUpdate();
    }
    if (state.tourActive) renderTourStep();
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

  /* ---------- Theme ---------- */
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
    const sender = getActorProfile(state.senderId);
    const receiver = getActorProfile(state.receiverId);
    const careOrg = getCareOrgProfile();
    const pick = isBasicMode() ? BASIC.getScenario : getScenario;
    let scenario = pick(state.senderId, state.receiverId);
    // Scenario notes are authored as "TO queries FROM". TEFCA and FHIR diagrams show FROM querying TO,
    // so those two networks read the reverse pair's note; Direct (push) keeps its own note.
    const pairSwappable = state.senderId !== state.receiverId && state.senderId !== "patient" && state.receiverId !== "patient";
    if (pairSwappable) {
      const rev = pick(state.receiverId, state.senderId);
      if (rev) scenario = { ...scenario, tefcaNote: rev.tefcaNote, fhirNote: rev.fhirNote };
    }
    return { sender, receiver, careOrg, scenario };
  }

  function getCurrentNetwork() {
    const netId = NETWORKS[state.networkId] ? state.networkId : "direct";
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

  /* ---------- Playback ---------- */
  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function shouldAutoPlayOnStep1() {
    if (state.experienceMode === "guided-1" || state.experienceMode === "guided-2") return false;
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
    // Advance only once the step's motion timeline has settled (Beat 3 complete) plus a read-time dwell
    let settledSince = null;
    // An explicit ▶ on an already-settled step shouldn't sit idle for the full reading dwell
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
      diagram.suspend();
      renderCompareView();
    } else {
      compareView.classList.add("is-hidden");
      explorerView.classList.remove("is-hidden");
      renderExplorer();
      if (animate) flashContentUpdate();
      if (animate && shouldAutoPlayOnStep1()) startPlayback();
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
    if (animate && shouldAutoPlayOnStep1()) startPlayback();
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
        state.userTookControl = true;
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
      row.innerHTML = `<dt>${k}</dt><dd>${v}</dd>`;
      actorMeta.appendChild(row);
    });

    stepCard.classList.add("is-hidden");
    actorCard.classList.remove("is-hidden");
  }

  function renderExplorer() {
    const basic = isBasicMode();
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
      const payerPat = isPayerPatientFhir();
      patientSupportText.textContent = payerPat
        ? (basic ? "Patient Access: Connect to Your Health Plan" : "Patient Access: CMS-9115-F / 0057-F (CARIN Blue Button)")
        : (pa.shortBadge || pa.badge);
      patientSupportCta.textContent = patientFlow ? "Exit Patient" : "Try Patient →";
      pSpecModel.textContent = payerPat
        ? (basic ? "Health Plan Claims & Coverage API" : "CMS Patient Access API (CARIN Blue Button + Digital Ins. Card)")
        : pa.model;
      pSpecIdentity.textContent = payerPat
        ? (basic ? "Your Health Plan Login" : "Health Plan Member Portal (or Emerging UDAP Tiered OAuth)")
        : pa.identity;
      pSpecCredential.textContent = payerPat
        ? (basic ? "One-Time Plan Permission" : "OAuth 2.0 + PKCE · FTC + CARIN Code of Conduct")
        : pa.credential;
    }
    patientSpecStrip.classList.toggle("is-hidden", !patientFlow);

    if (fhirRealityStrip) {
      const showFhirReality = network.id === "fhir" && !patientFlow;
      fhirRealityStrip.classList.toggle("is-hidden", !showFhirReality);
      if (showFhirReality) {
        if (fhirRealityPrimary) {
          fhirRealityPrimary.innerHTML = basic
            ? `<strong>How Health Apps Work:</strong> Outside health apps connect to a clinic or health plan's record system`
            : ADV_CHROME.fhirRealityPrimaryHtml;
        }
        if (fhirOrgCaveat) {
          const involvesPayer = state.senderId === "payer" || state.receiverId === "payer";
          const isAppSender = state.senderId === "third_party_app";
          if (basic) {
            if (involvesPayer) {
              fhirOrgCaveat.innerHTML = "<strong>Health Insurance Plans:</strong> Federal rules require Medicare, Medicaid, and marketplace plans to offer app connections for claims and prior approvals";
            } else if (isAppSender) {
              fhirOrgCaveat.innerHTML = "<strong>Sweet Spot for Health Apps:</strong> Outside care apps plugging into a hospital or doctor's record system is the most common way this works today";
            } else if (state.receiverId === "ltpac") {
              fhirOrgCaveat.innerHTML = "<strong>Rehab &amp; Nursing Homes:</strong> Rarely offer app connections yet — they mostly rely on Secure Health Email";
            } else {
              fhirOrgCaveat.innerHTML = "<strong>Hospital-to-Doctor App Links:</strong> Still rare today — most sharing uses an outside app or the National Network";
            }
          } else if (involvesPayer) {
            fhirOrgCaveat.innerHTML = "<strong>CMS Payer FHIR Mandates:</strong> CMS-9115-F &amp; CMS-0057-F (Jan 2027) require Patient Access, Provider Access, Payer-to-Payer &amp; Da Vinci Prior Auth APIs (ERISA plans exempt)";
          } else if (isAppSender) {
            fhirOrgCaveat.innerHTML = "<strong>FHIR's #1 Production Pattern:</strong> 3rd-party apps connect via EHR vendor marketplaces (SMART v2 / Backend Services), though scaling still hits N&times;M registration walls";
          } else if (state.receiverId === "ltpac") {
            fhirOrgCaveat.innerHTML = "<strong>Direct EHR-to-EHR &amp; LTPAC FHIR:</strong> Rare today (no federal g(10) mandate for LTPAC; most FHIR runs via 3rd-party apps &rarr; Acute/Amb. EHRs)";
          } else {
            fhirOrgCaveat.innerHTML = "<strong>Direct EHR-to-EHR:</strong> Rare today (usually mediated by a 3rd-party app / marketplace, or future TEFCA Facilitated FHIR)";
          }
        }
      }
    }

    // Step Rail
    renderStepRail(steps);

    // Step Details Panel (apply FROM-actor-tailored Step 1 for Data Movement)
    const step1Override =
      !patientFlow && state.lens === "data" && state.stepIndex === 0 && ctx.scenario && ctx.scenario.step1
        ? ctx.scenario.step1[network.id]
        : null;
    const displayStep = step1Override ? { ...step, ...step1Override } : step;

    stepCounter.textContent = `Step ${state.stepIndex + 1} of ${steps.length}`;
    stepProtocolTag.textContent = displayStep.protocol;
    stepTitle.innerHTML = formatInlineRichText(interpolate(displayStep.title, ctx));
    stepDescription.innerHTML = formatInlineRichText(interpolate(displayStep.description, ctx));

    stepFacts.innerHTML = "";
    (displayStep.facts || []).forEach((fact) => {
      const box = document.createElement("div");
      box.className = "fact-box";
      box.innerHTML = `<span>${fact.label}</span><strong>${interpolate(fact.value, ctx)}</strong>`;
      stepFacts.appendChild(box);
    });

    const noteKey = network.id === "direct" ? "directNote" : network.id === "tefca" ? "tefcaNote" : "fhirNote";
    const isDirectFhirClient = ctx.sender.id === "third_party_app" || (ctx.sender.id === "payer" && ctx.receiver.id === "payer");
    const isPayerReceiver = ctx.receiver.id === "payer";
    settingCalloutTitle.textContent = network.id === "fhir" && !patientFlow
      ? (basic
          ? `${isDirectFhirClient ? ctx.sender.shortLabel : `${ctx.sender.shortLabel} (via Health App)`} → ${ctx.receiver.shortLabel}`
          : `${isDirectFhirClient ? ctx.sender.shortLabel : `${ctx.sender.shortLabel} (via 3rd-Party App)`} → ${ctx.receiver.shortLabel}${isPayerReceiver ? " API" : " EHR"}`)
      : `${ctx.sender.shortLabel} → ${ctx.receiver.shortLabel}`;
    settingCalloutBody.textContent = ctx.scenario[noteKey];
    if (typeof renderMobileFlowStrip === "function") renderMobileFlowStrip(network, step, ctx);
    if (typeof renderNextNudge === "function") renderNextNudge(network, steps);
    if (typeof updateGuidedFocusBar === "function") updateGuidedFocusBar();
    updatePlaybackUI();

    // Collapsible Under-the-Hood Wire Preview (Advanced mode only)
    if (wireDrawer) {
      if (!basic && step.wire) {
        wireDrawer.classList.remove("is-hidden");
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

    // Collapsible Real-World Failure Mode Drawer (Advanced mode only)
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

    // In-Place Actor Inspector (if a node is selected)
    renderActorPanel(network, ctx);

    // Choreographed SVG protocol canvas (3-beat timeline; resumes in place on same-step re-renders)
    diagram.setSpeed(state.speed);
    const motionPlan = diagram.render({
      network,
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
      formatLabel: (str) => interpolate(str, ctx)
    });
    renderLiveWireHud(motionPlan, displayStep, step, basic, ctx);

    panDiagramToActiveStep(network, step, mirrorX);
  }

  /* Docked single-line protocol HUD (Advanced only — CSS hides it entirely in Basic mode) */
  function renderLiveWireHud(plan, displayStep, step, basic, ctx) {
    if (!liveWireHud) return;
    liveWireHud.classList.toggle("is-hidden", basic);
    if (basic || !plan) return;
    const kindMap = {
      "round-trip": { text: "REQ ⇄ RES", cls: "is-roundtrip" },
      local: { text: "LOCAL ◉", cls: "is-local" },
      "one-way": { text: "ONE-WAY →", cls: "is-oneway" }
    };
    const kind = kindMap[plan.mode] || kindMap["one-way"];
    liveWireKind.textContent = kind.text;
    liveWireKind.className = `lw-kind ${kind.cls}`;
    const primary = plan.hops.find((h) => h.role === "request") || plan.hops[0] || null;
    const parts = [interpolate(displayStep.protocol || "", ctx)];
    if (primary) {
      const reverse = plan.hops.find((h) => h.role === "response");
      const ret = primary.response || (reverse ? reverse.label : null);
      parts.push(`${primary.label || `${primary.from} → ${primary.to}`}${ret ? ` ⇄ ${ret}` : ""}`);
      if (plan.hops.length > 1) parts.push(`${plan.hops.length} hops`);
    } else if (plan.locals) {
      parts.push("local action · no network hop");
    }
    if (step.wire && step.wire.format) parts.push(step.wire.format);
    liveWireText.textContent = parts.filter(Boolean).join("  │  ");
    liveWireText.title = liveWireText.textContent;
    if (liveWireViewBtn) liveWireViewBtn.classList.toggle("is-hidden", !step.wire);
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

  function replayCurrentStep() {
    if (state.networkId === "compare") return;
    state.userTookControl = true;
    stopPlayback();
    diagram.replay();
  }

  if (replayStepBtn) replayStepBtn.addEventListener("click", replayCurrentStep);

  if (liveWireViewBtn && wireDrawer) {
    liveWireViewBtn.addEventListener("click", () => {
      state.userTookControl = true;
      stopPlayback();
      if (wireDrawer.classList.contains("is-hidden")) return;
      wireDrawer.open = true;
      wireDrawer.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
      const summary = wireDrawer.querySelector("summary");
      if (summary) summary.focus({ preventScroll: true });
    });
  }

  prevStepBtn.addEventListener("click", () => {
    state.userTookControl = true;
    stopPlayback();
    state.selectedNodeId = null;
    const steps = getCurrentSteps();
    state.stepIndex = (state.stepIndex - 1 + steps.length) % steps.length;
    renderExplorer();
  });

  nextStepBtn.addEventListener("click", () => {
    state.userTookControl = true;
    stopPlayback();
    state.selectedNodeId = null;
    const steps = getCurrentSteps();
    state.stepIndex = (state.stepIndex + 1) % steps.length;
    renderExplorer();
  });

  // Any step-card drawer (wire, failure mode, or other <details>) pauses auto-play the moment it is opened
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
      if (state.viewMode !== "basic") setViewMode("basic", true, true);
    });
  }
  if (modeAdvancedBtn) {
    modeAdvancedBtn.addEventListener("click", () => {
      if (state.viewMode !== "advanced") setViewMode("advanced", true, true);
    });
  }
  if (switchToAdvancedBtn) {
    switchToAdvancedBtn.addEventListener("click", () => {
      setViewMode("advanced", true, true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- One-Time First-Load Orientation Tour ---------- */
  const ADV_TOUR_STEPS = [
    {
      selector: "#modeSlider",
      prefer: "bottom",
      title: "Switch Between Basic & Advanced",
      body: "You are in Advanced view with practitioner specs and wire payloads. Slide to Basic anytime for a plain-English, jargon-free walkthrough."
    },
    {
      selector: ".network-tabs",
      prefer: "bottom",
      title: "Switch Networks or Compare",
      body: "Step through TEFCA / QHIN, FHIR APIs, and DirectTrust — or open Compare to see how they fit together as complementary layers."
    },
    {
      selector: ".toolbar",
      prefer: "bottom",
      title: "Pick Actors & Inspection Lens",
      body: "Change FROM / TO across Health System, Ambulatory, LTPAC, or Patient, and toggle between Data Movement, Trust & Security, and Directories."
    },
    {
      selector: "#stepCard",
      prefer: "left",
      title: "Plain-English Steps & Wire Details",
      body: "Read each step's clinical context here, and expand Under the Hood or Real-World Failure Mode whenever you want schema-valid wire payloads."
    }
  ];

  function getTourSteps() {
    return isBasicMode() && BASIC && BASIC.UI && BASIC.UI.tourSteps
      ? BASIC.UI.tourSteps
      : ADV_TOUR_STEPS;
  }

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
    const steps = getTourSteps();
    const step = steps[state.tourIndex];
    if (!step) return;

    tourStepBadge.textContent = `Quick Tour • ${state.tourIndex + 1} of ${steps.length}`;
    tourTitle.textContent = step.title;
    tourBody.innerHTML = formatInlineRichText(step.body);

    tourDots.innerHTML = steps.map(
      (_, idx) => `<span class="tour-dot${idx === state.tourIndex ? " is-active" : ""}"></span>`
    ).join("");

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
    if (shouldAutoPlayOnStep1()) startPlayback();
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

  /* ---------- Guided First-Load Experience (Steps 1 -> 2 -> 3 + Show Everything) ---------- */
  const guidedStep1El = document.getElementById("guidedStep1");
  const guidedStep2El = document.getElementById("guidedStep2");
  const guidedStepPills = document.querySelectorAll(".guided-step-pill");
  const guidedNetBtns = document.querySelectorAll("[data-guided-net]");
  const guidedLensBtns = document.querySelectorAll("[data-guided-lens]");
  const guidedBackTo1Btn = document.getElementById("guidedBackTo1Btn");
  const guidedSelectedNetChip = document.getElementById("guidedSelectedNetChip");
  const guidedStep2Title = document.getElementById("guidedStep2Title");
  const guidedCompareBtn = document.getElementById("guidedCompareBtn");
  const guidedShowAllBtns = [
    document.getElementById("guidedShowAllBtn1"),
    document.getElementById("guidedShowAllBtn2"),
    document.getElementById("guidedShowAllBtn3")
  ].filter(Boolean);
  const guidedStartOverBtns = [
    document.getElementById("brandHomeBtn"),
    document.getElementById("guidedStartOverBtn"),
    document.getElementById("topbarStartOverBtn"),
    document.getElementById("footerStartOverBtn")
  ].filter(Boolean);
  const guidedCrumbNet = document.getElementById("guidedCrumbNet");
  const guidedCrumbLens = document.getElementById("guidedCrumbLens");

  const GUIDED_COPY = {
    basic: {
      step1Title: "Want to learn about healthcare data exchange?",
      step1Sub: "Pick an exchange mechanism to see how clinical records actually move between organizations and patients.",
      nets: {
        tefca: {
          kicker: "Nationwide Query & Pull",
          title: "TEFCA Network",
          desc: "Search and pull past medical records across connected hospitals and clinics nationwide — even when you don't know where the patient was treated before."
        },
        fhir: {
          kicker: "App-to-EHR APIs",
          title: "FHIR APIs",
          desc: "Connect patient apps, care-coordination tools, or health plans directly to specific clinical items like medications, labs, and claims in real time."
        },
        direct: {
          kicker: "Encrypted Push + 360X",
          title: "Direct Messaging",
          desc: "Push encrypted discharge summaries and referrals straight to a known clinic or nursing home — with delivery receipts and 360X closed-loop updates."
        }
      },
      lenses: {
        data: {
          title: "How Data Moves",
          desc: "Follow a clinical exchange step by step from the triggering care event through each relay and response."
        },
        trust: {
          title: "Trust & Privacy",
          desc: "See how both sides verify identity, encrypt data in transit, and enforce healthcare privacy rules."
        },
        directory: {
          title: "Directories & Matching",
          desc: "Learn how systems look up verified endpoints, directories, and match the right patient across organizations."
        }
      },
      patientLabel: "Explore as a Patient requesting their own records"
    },
    advanced: {
      step1Title: "Want to learn about healthcare data exchange?",
      step1Sub: "Pick an interoperability mechanism to step through its architecture, protocols, and wire-level payloads.",
      nets: {
        tefca: {
          kicker: "Nationwide Query & Pull",
          title: "TEFCA / QHIN",
          desc: "Federated QHIN-to-QHIN network (IHE XCPD/XCA & Facilitated FHIR) under the Common Agreement for treatment and Individual Access Services."
        },
        fhir: {
          kicker: "App-to-EHR REST API",
          title: "FHIR APIs",
          desc: "HL7 FHIR R4 + US Core with SMART on FHIR OAuth 2.0 and UDAP for 3rd-party point solutions, patient apps, and payer-to-payer exchange."
        },
        direct: {
          kicker: "Addressed Push + 360X",
          title: "DirectTrust",
          desc: "HISP-to-HISP SMTP + RFC 5751 S/MIME push for referrals and transitions of care — with RFC 3798 MDNs and IHE 360X closed-loop status."
        }
      },
      lenses: {
        data: {
          title: "Data Movement",
          desc: "Trace clinical triggers, transport hops, schema-valid wire payloads, and real-world failure modes."
        },
        trust: {
          title: "Trust & Security",
          desc: "Inspect PKI/mTLS, OAuth 2.0 / SMART / UDAP tokens, S/MIME signing, and statutory vs. contractual trust."
        },
        directory: {
          title: "Directories",
          desc: "Explore the RCE Directory, CHPL/Lantern FHIR endpoint bundles, DirectTrust Aggregated Directory, and DNS CERT."
        }
      },
      patientLabel: "Explore as a Patient (IAS / SMART g(10) / Portal VDT)"
    }
  };

  function getGuidedNetLabel(netId) {
    const copy = isBasicMode() ? GUIDED_COPY.basic : GUIDED_COPY.advanced;
    return (copy.nets[netId] && copy.nets[netId].title) || "TEFCA / QHIN";
  }

  function getGuidedLensLabel(lensId) {
    const copy = isBasicMode() ? GUIDED_COPY.basic : GUIDED_COPY.advanced;
    return (copy.lenses[lensId] && copy.lenses[lensId].title) || "Data Movement";
  }

  const guided2Sender = document.getElementById("guided2Sender");
  const guided2Receiver = document.getElementById("guided2Receiver");
  const guided2Swap = document.getElementById("guided2Swap");
  const guided3Sender = document.getElementById("guided3Sender");
  const guided3Receiver = document.getElementById("guided3Receiver");
  const guided3Swap = document.getElementById("guided3Swap");

  function syncGuidedActorSelects() {
    const basic = isBasicMode();
    const actorLabels = basic && BASIC && BASIC.UI ? BASIC.UI.actors : ADV_CHROME.actors;
    [guided2Sender, guided2Receiver, guided3Sender, guided3Receiver].forEach((sel) => {
      if (!sel) return;
      Array.from(sel.options).forEach((opt) => {
        if (actorLabels && actorLabels[opt.value]) opt.textContent = actorLabels[opt.value];
      });
    });
    if (guided2Sender) guided2Sender.value = state.senderId;
    if (guided2Receiver) guided2Receiver.value = state.receiverId;
    if (guided3Sender) guided3Sender.value = state.senderId;
    if (guided3Receiver) guided3Receiver.value = state.receiverId;
  }

  function applyGuidedActorChange(nextSender, nextReceiver, liveRerender) {
    let s = CARE_SETTINGS[nextSender] ? nextSender : state.senderId;
    let r = CARE_SETTINGS[nextReceiver] ? nextReceiver : state.receiverId;
    if (s === "patient" && r === "patient") {
      r = state.senderId === "patient" ? "health_system" : (state.senderId || "health_system");
    }
    state.senderId = s;
    state.receiverId = r;
    senderSelect.value = s;
    receiverSelect.value = r;
    syncGuidedActorSelects();
    if (liveRerender && state.networkId !== "compare") {
      state.stepIndex = 0;
      state.selectedNodeId = null;
      state.userTookControl = false;
      renderExplorer();
      flashContentUpdate();
      if (shouldAutoPlayOnStep1()) startPlayback();
    }
  }

  function updateGuidedFocusBar() {
    if (guidedCrumbNet && guidedCrumbLens) {
      const netId = state.networkId === "compare" ? "tefca" : state.networkId;
      guidedCrumbNet.textContent = getGuidedNetLabel(netId);
      guidedCrumbLens.textContent = getGuidedLensLabel(state.lens);
    }
    syncGuidedActorSelects();
  }

  function renderGuidedCopy() {
    const copy = isBasicMode() ? GUIDED_COPY.basic : GUIDED_COPY.advanced;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText("guidedStep1Title", copy.step1Title);
    setText("guidedStep1Sub", copy.step1Sub);
    setText("gCardTefcaKicker", copy.nets.tefca.kicker);
    setText("gCardTefcaTitle", copy.nets.tefca.title);
    setText("gCardTefcaDesc", copy.nets.tefca.desc);
    setText("gCardFhirKicker", copy.nets.fhir.kicker);
    setText("gCardFhirTitle", copy.nets.fhir.title);
    setText("gCardFhirDesc", copy.nets.fhir.desc);
    setText("gCardDirectKicker", copy.nets.direct.kicker);
    setText("gCardDirectTitle", copy.nets.direct.title);
    setText("gCardDirectDesc", copy.nets.direct.desc);

    const netId = state.networkId === "compare" ? "tefca" : state.networkId;
    const netTitle = getGuidedNetLabel(netId);
    if (guidedSelectedNetChip) guidedSelectedNetChip.textContent = netTitle;
    if (guidedStep2Title) guidedStep2Title.textContent = `What do you want to learn about ${netTitle}?`;

    setText("gLensDataTitle", copy.lenses.data.title);
    setText("gLensDataDesc", copy.lenses.data.desc);
    setText("gLensTrustTitle", copy.lenses.trust.title);
    setText("gLensTrustDesc", copy.lenses.trust.desc);
    setText("gLensDirTitle", copy.lenses.directory.title);
    setText("gLensDirDesc", copy.lenses.directory.desc);

    updateGuidedFocusBar();
  }

  function setExperienceMode(mode, { scrollTop = false } = {}) {
    state.experienceMode = mode;
    if (appShell) appShell.setAttribute("data-experience", mode);

    if (guidedStep1El && guidedStep2El) {
      guidedStep1El.classList.toggle("is-hidden", mode !== "guided-1");
      guidedStep2El.classList.toggle("is-hidden", mode !== "guided-2");
    }

    const activeStepNum = mode === "guided-1" ? 1 : mode === "guided-2" ? 2 : 3;
    guidedStepPills.forEach((pill) => {
      const n = parseInt(pill.dataset.gstep, 10);
      pill.classList.toggle("is-active", n === activeStepNum);
      pill.classList.toggle("is-done", n < activeStepNum);
    });

    if (mode === "guided-1" || mode === "guided-2") {
      stopPlayback();
      state.selectedNodeId = null;
      renderGuidedCopy();
    } else {
      updateGuidedFocusBar();
      if (state.networkId === "compare") {
        renderCompareView();
      } else {
        renderExplorer();
        if (shouldAutoPlayOnStep1()) startPlayback();
      }
    }

    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startOverGuided() {
    closeAboutModal();
    closeFaxModal();
    state.userTookControl = false;
    setExperienceMode("guided-1", { scrollTop: true });
  }

  guidedNetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const netId = btn.dataset.guidedNet;
      if (!NETWORKS[netId]) return;
      state.networkId = netId;
      appShell.setAttribute("data-network", netId);
      netTabs.forEach((tab) => {
        const active = tab.dataset.net === netId;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      setExperienceMode("guided-2", { scrollTop: true });
    });
  });

  if (guidedBackTo1Btn) {
    guidedBackTo1Btn.addEventListener("click", () => setExperienceMode("guided-1"));
  }

  if (guided2Sender) {
    guided2Sender.addEventListener("change", () => applyGuidedActorChange(guided2Sender.value, state.receiverId, false));
  }
  if (guided2Receiver) {
    guided2Receiver.addEventListener("change", () => applyGuidedActorChange(state.senderId, guided2Receiver.value, false));
  }
  if (guided2Swap) {
    guided2Swap.addEventListener("click", () => applyGuidedActorChange(state.receiverId, state.senderId, false));
  }
  if (guided3Sender) {
    guided3Sender.addEventListener("change", () => applyGuidedActorChange(guided3Sender.value, state.receiverId, true));
  }
  if (guided3Receiver) {
    guided3Receiver.addEventListener("change", () => applyGuidedActorChange(state.senderId, guided3Receiver.value, true));
  }
  if (guided3Swap) {
    guided3Swap.addEventListener("click", () => applyGuidedActorChange(state.receiverId, state.senderId, true));
  }

  guidedLensBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const lensId = btn.dataset.guidedLens;
      if (!["data", "trust", "directory"].includes(lensId)) return;
      state.lens = lensId;
      state.stepIndex = 0;
      state.selectedNodeId = null;
      state.userTookControl = false;

      senderSelect.value = state.senderId;
      receiverSelect.value = state.receiverId;
      syncGuidedActorSelects();

      lensBtns.forEach((lb) => {
        const active = lb.dataset.lens === lensId;
        lb.classList.toggle("is-active", active);
        lb.setAttribute("aria-selected", String(active));
      });

      explorerView.classList.remove("is-hidden");
      compareView.classList.add("is-hidden");
      setExperienceMode("guided-3", { scrollTop: true });
    });
  });

  if (guidedCompareBtn) {
    guidedCompareBtn.addEventListener("click", () => {
      setNetwork("compare", false);
      setExperienceMode("all", { scrollTop: true });
    });
  }

  guidedShowAllBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const fromIntro = state.experienceMode === "guided-1" || state.experienceMode === "guided-2";
      if (state.networkId === "compare") {
        setNetwork("compare", false);
      } else {
        explorerView.classList.remove("is-hidden");
        compareView.classList.add("is-hidden");
      }
      setExperienceMode("all", { scrollTop: fromIntro });
    });
  });

  guidedStartOverBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      startOverGuided();
    });
  });

  if (guidedCrumbNet) {
    guidedCrumbNet.addEventListener("click", () => setExperienceMode("guided-1", { scrollTop: true }));
  }

  if (guidedCrumbLens) {
    guidedCrumbLens.addEventListener("click", () => setExperienceMode("guided-2", { scrollTop: true }));
  }

  if (replayTourBtn) {
    replayTourBtn.addEventListener("click", () => startOverGuided());
  }

  const aboutSourcesLink = document.getElementById("aboutSourcesLink");
  if (aboutSourcesLink) {
    aboutSourcesLink.addEventListener("click", () => {
      closeAboutModal();
      setViewMode("advanced", true, false);
      setNetwork("compare", false);
      setExperienceMode("all");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const res = document.getElementById("resourcesSection");
          if (res) {
            res.scrollIntoView({ behavior: "smooth", block: "start" });
          } else {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
          }
        });
      });
    });
  }

  /* ---------- Mobile-Only Compact Active Flow Strip & Collapsible Full Map ---------- */
  const mobileFlowStrip = document.getElementById("mobileFlowStrip");
  const stageVisual = document.getElementById("stageVisual");
  const mobileMapToggle = document.getElementById("mobileMapToggle");
  const mobileMapToggleSub = document.getElementById("mobileMapToggleSub");

  function resolveMobileNodeLabel(nodeId, network, ctx) {
    const node = (network.nodes || []).find((n) => n.id === nodeId);
    if (!node) return nodeId;
    const patientFlow = isPatientInvolved();
    const overrides = patientFlow && network.patientAccess ? network.patientAccess.nodeOverrides || {} : {};
    const ov = overrides[node.id] || {};
    if (patientFlow && node.dynamicRole === "receiver") {
      return ctx.careOrg ? ctx.careOrg.shortLabel : (ov.title || node.title);
    }
    if (!patientFlow && node.dynamicRole === "sender") {
      return ctx.sender ? ctx.sender.shortLabel : node.title;
    }
    if (!patientFlow && node.dynamicRole === "receiver") {
      return ctx.receiver ? ctx.receiver.shortLabel : node.title;
    }
    return ov.title || node.title;
  }

  function renderMobileFlowStrip(network, step, ctx) {
    if (!mobileFlowStrip) return;
    mobileFlowStrip.innerHTML = "";

    const edges = step.activeEdges || [];
    const stamps = step.nodeStamps || {};

    if (edges.length > 0) {
      edges.forEach((ae) => {
        const flowType = ae.flowType || "data";
        const row = document.createElement("div");
        row.className = `mflow-row mflow--${flowType}`;

        const endpoints = document.createElement("div");
        endpoints.className = "mflow-endpoints";

        const srcBtn = document.createElement("button");
        srcBtn.type = "button";
        srcBtn.className = "mflow-node mflow-node--src";
        srcBtn.textContent = resolveMobileNodeLabel(ae.from, network, ctx);
        srcBtn.addEventListener("click", () => handleNodeSelect(ae.from));

        const arrowWrap = document.createElement("div");
        arrowWrap.className = "mflow-arrow-wrap";
        arrowWrap.setAttribute("aria-hidden", "true");
        arrowWrap.innerHTML = `<div class="mflow-track"></div><span class="mflow-arrowhead">&rarr;</span>`;

        const dstBtn = document.createElement("button");
        dstBtn.type = "button";
        dstBtn.className = "mflow-node";
        dstBtn.textContent = resolveMobileNodeLabel(ae.to, network, ctx);
        dstBtn.addEventListener("click", () => handleNodeSelect(ae.to));

        endpoints.appendChild(srcBtn);
        endpoints.appendChild(arrowWrap);
        endpoints.appendChild(dstBtn);
        row.appendChild(endpoints);

        if (ae.label) {
          const lbl = document.createElement("span");
          lbl.className = "mflow-label";
          lbl.textContent = interpolate(ae.label, ctx);
          row.appendChild(lbl);
        }

        mobileFlowStrip.appendChild(row);
      });
    } else {
      const activeIds = step.activeNodes || [];
      const primaryId = activeIds[0];
      const single = document.createElement("div");
      single.className = "mflow-single";

      const left = document.createElement("div");
      left.className = "mflow-single-left";
      left.innerHTML = `<span class="mflow-pulse-dot" aria-hidden="true"></span>`;

      if (primaryId) {
        const nodeBtn = document.createElement("button");
        nodeBtn.type = "button";
        nodeBtn.className = "mflow-node mflow-node--src";
        nodeBtn.textContent = resolveMobileNodeLabel(primaryId, network, ctx);
        nodeBtn.addEventListener("click", () => handleNodeSelect(primaryId));
        left.appendChild(nodeBtn);
      }

      const meta = document.createElement("span");
      meta.className = "mflow-single-meta";
      meta.textContent = (primaryId && stamps[primaryId]) || (isBasicMode() ? "Starting point" : "Active actor");

      single.appendChild(left);
      single.appendChild(meta);
      mobileFlowStrip.appendChild(single);
    }

    if (mobileMapToggleSub && stageVisual) {
      const expanded = !stageVisual.classList.contains("is-mobile-collapsed");
      mobileMapToggleSub.textContent = expanded
        ? "Tap to collapse full diagram"
        : `${ctx.sender.shortLabel} → ${ctx.receiver.shortLabel} • Tap to expand`;
    }
  }

  if (mobileMapToggle && stageVisual) {
    mobileMapToggle.addEventListener("click", () => {
      const collapsed = stageVisual.classList.toggle("is-mobile-collapsed");
      mobileMapToggle.setAttribute("aria-expanded", String(!collapsed));
      if (mobileMapToggleSub) {
        const s = getActorProfile(state.senderId);
        const r = getActorProfile(state.receiverId);
        mobileMapToggleSub.textContent = collapsed
          ? `${s.shortLabel} → ${r.shortLabel} • Tap to expand`
          : "Tap to collapse full diagram";
      }
      if (!collapsed) {
        const steps = getCurrentSteps();
        const step = steps[state.stepIndex];
        if (step) panDiagramToActiveStep(getCurrentNetwork(), step, state.receiverId === "patient");
      }
    });
  }

  /* ---------- Final-Step Contextual "Up Next" Nudge ---------- */
  const nextNudge = document.getElementById("nextNudge");
  const nextNudgePrimary = document.getElementById("nextNudgePrimary");
  const nextNudgeSecondary = document.getElementById("nextNudgeSecondary");
  let nextNudgePrimaryAction = null;
  let nextNudgeSecondaryAction = null;

  function goToLensFromNudge(lensId) {
    state.lens = lensId;
    state.stepIndex = 0;
    state.selectedNodeId = null;
    state.userTookControl = false;
    lensBtns.forEach((btn) => {
      const active = btn.dataset.lens === lensId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderExplorer();
    flashContentUpdate();
    if (shouldAutoPlayOnStep1()) startPlayback();
  }

  function goToNetworkFromNudge(netId) {
    state.lens = "data";
    state.stepIndex = 0;
    state.selectedNodeId = null;
    state.userTookControl = false;
    lensBtns.forEach((btn) => {
      const active = btn.dataset.lens === "data";
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    setNetwork(netId, true);
    if (netId === "compare") {
      setExperienceMode("all", { scrollTop: true });
    } else if (shouldAutoPlayOnStep1()) {
      startPlayback();
    }
  }

  function renderNextNudge(network, steps) {
    if (!nextNudge || !nextNudgePrimary || !nextNudgeSecondary) return;
    const isLast = steps.length > 0 && state.stepIndex === steps.length - 1;
    nextNudge.classList.toggle("is-hidden", !isLast);
    if (!isLast) return;

    const basic = isBasicMode();
    if (state.lens === "data") {
      nextNudgePrimary.textContent = `Next: ${getGuidedLensLabel("trust")} →`;
      nextNudgePrimaryAction = () => goToLensFromNudge("trust");
      nextNudgeSecondary.textContent = "Change mechanism";
      nextNudgeSecondaryAction = () => startOverGuided();
    } else if (state.lens === "trust") {
      nextNudgePrimary.textContent = `Next: ${getGuidedLensLabel("directory")} →`;
      nextNudgePrimaryAction = () => goToLensFromNudge("directory");
      nextNudgeSecondary.textContent = "Change mechanism";
      nextNudgeSecondaryAction = () => startOverGuided();
    } else {
      const nextNetMap = { tefca: "fhir", fhir: "direct", direct: "compare" };
      const nextNet = nextNetMap[network.id] || "compare";
      if (nextNet === "compare") {
        nextNudgePrimary.textContent = "Compare All Three →";
        nextNudgePrimaryAction = () => goToNetworkFromNudge("compare");
      } else {
        nextNudgePrimary.textContent = `Explore ${getGuidedNetLabel(nextNet)} →`;
        nextNudgePrimaryAction = () => goToNetworkFromNudge(nextNet);
      }

      if (basic) {
        nextNudgeSecondary.textContent = "Switch to Advanced →";
        nextNudgeSecondaryAction = () => {
          setViewMode("advanced", true, true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else if (nextNet !== "compare") {
        nextNudgeSecondary.textContent = "Compare all three";
        nextNudgeSecondaryAction = () => goToNetworkFromNudge("compare");
      } else {
        nextNudgeSecondary.textContent = "Start Over";
        nextNudgeSecondaryAction = () => startOverGuided();
      }
    }
  }

  if (nextNudgePrimary) {
    nextNudgePrimary.addEventListener("click", () => {
      if (typeof nextNudgePrimaryAction === "function") nextNudgePrimaryAction();
    });
  }

  if (nextNudgeSecondary) {
    nextNudgeSecondary.addEventListener("click", () => {
      if (typeof nextNudgeSecondaryAction === "function") nextNudgeSecondaryAction();
    });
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
    if (state.experienceMode === "guided-1" || state.experienceMode === "guided-2") return;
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
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      state.userTookControl = true;
      stopPlayback();
      state.selectedNodeId = null;
      const steps = getCurrentSteps();
      state.stepIndex = (state.stepIndex - 1 + steps.length) % steps.length;
      renderExplorer();
    } else if (e.key === " " && document.activeElement === document.body) {
      e.preventDefault();
      togglePlayback();
    } else if ((e.key === "r" || e.key === "R") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      replayCurrentStep();
    }
  });

  function initApp() {
    initTheme();
    initViewMode();
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get("theme");
    const modeParam = params.get("mode");
    const net = params.get("net");
    const lens = params.get("lens");
    const step = parseInt(params.get("step"), 10);
    const sender = params.get("sender");
    const receiver = params.get("receiver");
    const viewParam = params.get("view");
    state.autoPlayDisabledByUrl = params.get("autoplay") !== "1";

    if (modeParam === "basic" || modeParam === "advanced") {
      state.viewMode = modeParam;
      applyViewModeChrome();
    }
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
    const hasDeepLink = Boolean(
      net || lens || !Number.isNaN(step) || sender || receiver ||
      viewParam === "all" || params.get("fax") === "1" || params.get("about") === "1" || forceTour
    );

    if (hasDeepLink) {
      setExperienceMode("all");
      if (forceTour) requestAnimationFrame(() => startTour());
    } else {
      setExperienceMode("guided-1");
    }
  }

  initApp();
})();

