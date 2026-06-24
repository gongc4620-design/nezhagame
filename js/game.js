(function () {
  const GameData = window.GameData;
  const {
    rounds, transitions, routeNames, routeToBossMap,
    introImages, videoEndImages,
    introSwitchDelay, videoEndSwitchDelay,
    BOSSES, ENDINGS, ENDING_IMAGES, ENDING_SWITCH_DELAY,
    CARD_DEFS, BATTLE_DECK,
    HAND_LIMIT, INITIAL_DRAW, TURN_DRAW, ACTION_TIME_LIMIT, ENEMY_ACTION_DELAY
  } = GameData;

  const $ = (id) => document.getElementById(id);

  const state = {
    scores: { suppress: 0, protect: 0, balance: 0 },
    roundIndex: 0,
    sixthChoice: null,
    selectedRoute: null
  };

  let bgmAudio = null; // 当前BGM音频对象
  let bgmLoop = true;  // 是否循环播放

  let sceneSwitchTimer = null;
  let choiceAdvanceTimer = null;
  let bossTransitionTimer = null;
  let autoSwitchTimer = null;
  let sceneSwitching = false;
  let choiceLocked = false;
  let currentImageIndex = 0;
  let imageArray = [];
  let imageDelay = 5000;
  let centerAlertTimer = null;
  let bossActionWindowTimer = null;

  // ==================== 场景ID（不含Boss选择场景）====================
  const SCENE_IDS = ["loadingScene", "introScene", "videoScene", "videoEndScene", "choiceScene", "transitionScene", "battleScene", "endingScene"];

  // ==================== 基础场景系统 ====================

  function showCenterAlert(text, duration = 2000) {
    const alert = $("centerAlert");
    const alertText = $("centerAlertText");
    if (!alert || !alertText) return;
    alertText.textContent = text;
    alert.classList.remove("hidden");
    clearTimeout(centerAlertTimer);
    centerAlertTimer = setTimeout(() => {
      alert.classList.add("hidden");
    }, duration);
  }

  // ==================== BGM播放系统 ====================
  function playBgm(src, loop = true) {
    // 未配置音频的场景必须保持静音：传入空值时主动停止上一段音乐。
    if (!src) {
      stopBgm();
      return;
    }
    if (bgmAudio && bgmAudio.dataset && bgmAudio.dataset.src === src && !bgmAudio.paused) {
      bgmAudio.loop = loop;
      return;
    }
    stopBgm();
    bgmLoop = loop;
    bgmAudio = new Audio(src);
    bgmAudio.dataset.src = src;
    bgmAudio.loop = loop;
    bgmAudio.volume = 0.6;
    bgmAudio.preload = "auto";
    bgmAudio.addEventListener("error", () => {
      console.warn("BGM 加载失败：", src);
    }, { once: true });
    bgmAudio.play().catch(() => {
      // 移动端若未获得用户手势，后续点击开始/继续时会再次尝试播放。
    });
  }

  function stopBgm() {
    if (bgmAudio) {
      bgmAudio.pause();
      bgmAudio.currentTime = 0;
      bgmAudio = null;
    }
  }

  // ==================== 扫码 / 移动端适配 ====================
  const DESIGN_WIDTH = 1920;
  const DESIGN_HEIGHT = 1080;
  let loadingReady = false;
  let backgroundPreloadStarted = false;

  function scaleAppToViewport() {
    const app = $("app");
    if (!app) return;
    const vw = window.innerWidth || DESIGN_WIDTH;
    const vh = window.innerHeight || DESIGN_HEIGHT;
    const scale = Math.min(vw / DESIGN_WIDTH, vh / DESIGN_HEIGHT);
    app.style.transform = `translate(-50%, -50%) scale(${scale})`;
    document.body.classList.toggle("is-portrait", vh > vw);
  }

  function isImageAsset(src) {
    return /\.(png|jpe?g|webp|gif|svg)(\?|#|$)/i.test(src || "");
  }

  function collectImageAssets(mode = "all") {
    const assets = new Set();
    const add = (src) => { if (src && isImageAsset(src)) assets.add(src); };

    if (introImages) introImages.forEach(img => add(img.src));
    add("assets/ui/intro-poster.webp");

    if (mode === "critical") return Array.from(assets);

    if (videoEndImages) videoEndImages.forEach(img => add(img.src));
    rounds.forEach(round => add(round.bg));
    Object.values(transitions).forEach(item => add(item.image));
    if (GameData.battleBackgrounds) Object.values(GameData.battleBackgrounds).forEach(add);
    Object.values(BOSSES).forEach(boss => add(boss.image));
    Object.values(CARD_DEFS).forEach(card => add(card.img));
    Object.values(ENDING_IMAGES).forEach(arr => arr.forEach(img => add(img.src)));
    return Array.from(assets);
  }

  function preloadImages(assetList, onProgress, onDone) {
    const list = Array.from(new Set(assetList || [])).filter(Boolean);
    const total = list.length;
    if (!total) { onProgress && onProgress(1, 1); onDone && onDone(); return; }
    let loaded = 0;
    const doneOne = () => {
      loaded++;
      onProgress && onProgress(loaded, total);
      if (loaded >= total) onDone && onDone();
    };
    list.forEach(src => {
      const img = new Image();
      img.onload = img.onerror = doneOne;
      img.src = src;
    });
  }

  function backgroundPreloadAssets() {
    if (backgroundPreloadStarted) return;
    backgroundPreloadStarted = true;
    const all = collectImageAssets("all");
    const critical = new Set(collectImageAssets("critical"));
    const rest = all.filter(src => !critical.has(src));
    window.setTimeout(() => preloadImages(rest), 400);
  }

  function startFromLoading() {
    if (!loadingReady) return;
    const startBtn = $("startGameBtn");
    if (startBtn) startBtn.disabled = true;
    backgroundPreloadAssets();
    startIntro();
  }

  // ==================== 加载进度条 ====================
  function initLoading() {
    const loadingProgress = $("loadingProgress");
    const loadingPercent = $("loadingPercent");
    const loadingStatus = $("loadingStatus");
    const startBtn = $("startGameBtn");
    loadingReady = false;
    if (startBtn) {
      startBtn.disabled = true;
      startBtn.textContent = "加载中";
    }
    if (loadingStatus) loadingStatus.textContent = "正在加载首屏资源…";

    const criticalAssets = collectImageAssets("critical");
    preloadImages(criticalAssets, (loaded, total) => {
      const percent = Math.round((loaded / total) * 100);
      if (loadingProgress) loadingProgress.style.width = percent + "%";
      if (loadingPercent) loadingPercent.textContent = percent + "%";
    }, () => {
      loadingReady = true;
      if (loadingProgress) loadingProgress.style.width = "100%";
      if (loadingPercent) loadingPercent.textContent = "100%";
      if (loadingStatus) loadingStatus.textContent = "建议横屏并点击开始。其余素材将在游玩过程中预加载。";
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = "开始游玩";
      }
    });
  }

  // ==================== 开场图片轮播 ====================
  function startIntro() {
    transitionToScene("introScene", () => {
      imageArray = introImages || [];
      imageDelay = introSwitchDelay || 5000;
      currentImageIndex = 0;
      showIntroImage(0);
      // 播放开场BGM
      playBgm(GameData.introBgm, true);
    });
  }

  function showIntroImage(index) {
    if (!imageArray.length) return;
    const imgEl = $("introSlideImage");
    const info = imageArray[index];
    if (!info || !imgEl) return;

    imgEl.onerror = function() {
      this.style.background = "#000";
      this.alt = info.alt || "加载失败";
    };
    imgEl.src = info.src;
    imgEl.alt = info.alt || "";

    imgEl.classList.remove("fade-in");
    void imgEl.offsetWidth;
    imgEl.classList.add("fade-in");

    clearTimeout(autoSwitchTimer);
    const isLastImage = (index === imageArray.length - 1);
    
    if (isLastImage) {
      autoSwitchTimer = setTimeout(() => {
        startVideo();
      }, imageDelay);
    } else if (imageArray.length > 1) {
      autoSwitchTimer = setTimeout(() => {
        currentImageIndex = (currentImageIndex + 1) % imageArray.length;
        showIntroImage(currentImageIndex);
      }, imageDelay);
    }
  }

  function handleIntroClick() {
    clearTimeout(autoSwitchTimer);
    const isLastImage = (currentImageIndex === imageArray.length - 1);
    
    if (isLastImage || imageArray.length <= 1) {
      startVideo();
    } else {
      currentImageIndex = (currentImageIndex + 1) % imageArray.length;
      showIntroImage(currentImageIndex);
    }
  }

  // ==================== 视频开场 ====================
  function startVideo() {
    transitionToScene("videoScene", () => {
      // 视频阶段不额外播放 BGM，使用 MP4 自带音轨。
      stopBgm();
      const video = $("introVideo");
      if (video) {
        video.pause();
        video.currentTime = 0;
        video.muted = false;
        video.removeAttribute("muted");
        video.volume = 1;
        video.setAttribute("playsinline", "");
        video.setAttribute("webkit-playsinline", "");
        video.play().catch(() => {
          showCenterAlert("点击画面播放视频，或跳过动画", 1800);
        });
      }
    });
  }

  function handleVideoEnded() {
    startVideoEnd();
  }

  // ==================== 视频后转场图片 ====================
  function startVideoEnd() {
    transitionToScene("videoEndScene", () => {
      // 视频后转场图未配置音乐，进入时保持静音。
      stopBgm();
      const video = $("introVideo");
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
      imageArray = videoEndImages || [];
      imageDelay = videoEndSwitchDelay || 5000;
      currentImageIndex = 0;
      showVideoEndImage(0);
    });
  }

  function showVideoEndImage(index) {
    if (!imageArray.length) {
      startChoices();
      return;
    }
    const imgEl = $("videoEndSlideImage");
    const info = imageArray[index];
    if (!info || !imgEl) return;

    imgEl.onerror = function() {
      this.style.background = "#000";
      this.alt = info.alt || "加载失败";
    };
    imgEl.src = info.src;
    imgEl.alt = info.alt || "";

    imgEl.classList.remove("fade-in");
    void imgEl.offsetWidth;
    imgEl.classList.add("fade-in");

    clearTimeout(autoSwitchTimer);
    const isLastImage = (index === imageArray.length - 1);
    
    if (isLastImage) {
      autoSwitchTimer = setTimeout(() => {
        startChoices();
      }, imageDelay);
    } else if (imageArray.length > 1) {
      autoSwitchTimer = setTimeout(() => {
        currentImageIndex = (currentImageIndex + 1) % imageArray.length;
        showVideoEndImage(currentImageIndex);
      }, imageDelay);
    }
  }

  function handleVideoEndClick() {
    clearTimeout(autoSwitchTimer);
    const isLastImage = (currentImageIndex === imageArray.length - 1);
    
    if (isLastImage || imageArray.length <= 1) {
      startChoices();
    } else {
      currentImageIndex = (currentImageIndex + 1) % imageArray.length;
      showVideoEndImage(currentImageIndex);
    }
  }

  // ==================== 六轮选择 ====================
  function resetChoices() {
    state.scores = { suppress: 0, protect: 0, balance: 0 };
    state.roundIndex = 0;
    state.sixthChoice = null;
  }

  function startChoices() {
    if (sceneSwitching) return;
    resetChoices();
    state.selectedRoute = null;
    choiceLocked = false;
    transitionToScene("choiceScene", () => {
      renderCurrentRound();
      // 播放选择BGM
      playBgm(GameData.choiceBgm, true);
    });
  }

  function splitRoundTitle(rawTitle) {
    if (!rawTitle) return { label: "", mainTitle: "" };
    const normalized = String(rawTitle).replace(/\s+/g, " ").trim();
    const parts = normalized.split(/[｜|]/).map(part => part.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return { label: parts[0], mainTitle: parts.slice(1).join("｜") };
    }
    return { label: "", mainTitle: normalized };
  }

  function renderCurrentRound() {
    const round = rounds[state.roundIndex];
    if (!round) {
      state.selectedRoute = judgeRoute();
      startBossTransition(state.selectedRoute);
      return;
    }

    const choiceScene = $("choiceScene");
    if (round.bg) {
      choiceScene.style.backgroundImage = `url("${round.bg}")`;
      choiceScene.style.backgroundSize = 'cover';
      choiceScene.style.backgroundPosition = 'center';
      choiceScene.style.backgroundRepeat = 'no-repeat';
    }

    const titleBox = $("choiceTitleBox");
    const main = $("choiceMain");
    if (titleBox) titleBox.classList.remove("content-visible");
    if (main) {
      main.classList.remove("content-visible", "is-transitioning", "round-enter");
      main.innerHTML = "";
    }

    const roundLabel = $("roundLabel");
    const roundTitle = $("roundTitle");
    const roundDesc = $("roundDesc");
    const titleParts = splitRoundTitle(round.title);
    if (roundLabel) roundLabel.textContent = titleParts.label || `第${state.roundIndex + 1}轮`;
    if (roundTitle) roundTitle.textContent = titleParts.mainTitle || round.title;
    if (roundDesc) roundDesc.textContent = round.desc;

    round.options.forEach((opt, idx) => {
      const item = document.createElement("article");
      item.className = `choice-option-item option-${idx + 1}`;
      item.innerHTML = `
        <button class="choice-option-btn" type="button" aria-label="选择：${opt.label}">
          <span class="choice-option-content">
            <span class="choice-option-title">${opt.label}</span>
            <span class="choice-option-detail">${opt.detail}</span>
          </span>
          <span class="choice-option-arrow" aria-hidden="true">›</span>
        </button>
      `;
      const btn = item.querySelector("button");
      btn.addEventListener("click", () => {
        if (choiceLocked || sceneSwitching || !main || main.classList.contains("is-transitioning")) return;
        choiceLocked = true;
        btn.classList.add("is-selected");
        main.classList.add("is-transitioning");
        main.querySelectorAll("button").forEach(other => {
          if (other !== btn) other.disabled = true;
        });
        chooseOption(opt);
      });
      main.appendChild(item);
    });

    setTimeout(() => {
      if (titleBox) titleBox.classList.add("content-visible");
      setTimeout(() => {
        if (main) {
          main.classList.add("content-visible", "round-enter");
        }
        choiceLocked = false;
      }, 200);
    }, 300);
  }

  function chooseOption(opt) {
    if (!opt || !state.scores.hasOwnProperty(opt.path)) return;
    state.scores[opt.path] += opt.point;
    if (state.roundIndex === 5) state.sixthChoice = opt.path;
    state.roundIndex++;

    window.clearTimeout(choiceAdvanceTimer);
    choiceAdvanceTimer = window.setTimeout(() => {
      renderCurrentRound();
    }, 520);
  }

  function judgeRoute() {
    const arr = [
      { key: "suppress", value: state.scores.suppress },
      { key: "protect", value: state.scores.protect },
      { key: "balance", value: state.scores.balance }
    ].sort((a, b) => b.value - a.value);

    if (arr[0].value > arr[1].value) return arr[0].key;

    const tiedTopKeys = arr.filter(x => x.value === arr[0].value).map(x => x.key);
    if (state.sixthChoice && tiedTopKeys.includes(state.sixthChoice)) {
      return state.sixthChoice;
    }
    return "balance";
  }

  // ==================== Boss过渡（单图全屏）====================
  let transitionRouteKey = null; // 当前过渡的路线key
  let transitionTimer = null;
  let transitionBgm = null; // 过渡场景BGM
  let transitionReady = false; // 防止过渡图显示前误触发

  function startBossTransition(routeKey) {
    clearTimeout(autoSwitchTimer);
    clearTimeout(sceneSwitchTimer);
    clearTimeout(bossTransitionTimer);
    clearTimeout(transitionTimer);
    clearTimeout(choiceAdvanceTimer);
    sceneSwitching = false;
    choiceLocked = true;
    transitionReady = false;
    document.body.classList.remove("scene-curtain");

    // 获取对应的Boss Key
    const bossKey = routeToBossMap[routeKey] || "dragon";
    
    // 记录当前路线和Boss
    state.selectedRoute = routeKey;
    transitionRouteKey = routeKey;

    // 获取过渡配置（使用Boss Key，只使用其中的图片路径）
    const info = transitions[bossKey] || { image: "" };

    // Boss 过渡图默认不播放音乐；如需添加，可在 GameData.transitionBgm 中配置路径。
    transitionBgm = GameData.transitionBgm || null;

    transitionToScene("transitionScene", () => {
      const img = $("transitionImage");
      if (img) {
        img.src = info.image;
        img.alt = "Boss过渡图";
      }
      // 过渡图未配置音频时会主动停止上一段音乐。
      playBgm(transitionBgm);
    }, () => {
      // 进入过渡图后，5秒无操作自动进入下一环节
      transitionReady = true;
      startTransitionTimer();
    });
  }

  // 过渡图自动切换计时：5秒内无动作进入下一环节
  function startTransitionTimer() {
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      completeBossTransition();
    }, 5000);
  }

  // 过渡图点击处理：点击任意位置立即进入下一环节
  function handleTransitionClick() {
    completeBossTransition();
  }

  function completeBossTransition() {
    if (!transitionReady || !transitionRouteKey) return;
    const routeKey = transitionRouteKey;
    transitionReady = false;
    transitionRouteKey = null;
    clearTimeout(transitionTimer);
    stopBgm(); // 停止过渡BGM
    startBattleByRoute(routeKey);
  }

  // 直接根据路线进入战斗（跳过Boss选择）
  function startBattleByRoute(routeKey) {
    const bossKey = routeToBossMap[routeKey] || "dragon";
    BattleGame.startBattle(bossKey);
  }

  // ==================== 结局系统 ====================
  function startEnding(endingKey) {
    BattleGame.showEnding(endingKey);
  }

  // ==================== 场景切换 ====================
  function setScene(id) {
    SCENE_IDS.forEach(sceneId => {
      const scene = $(sceneId);
      if (!scene) return;
      scene.classList.toggle("active", sceneId === id);
      scene.classList.remove("scene-entering");
    });
    const target = $(id);
    if (target) {
      void target.offsetWidth;
      target.classList.add("scene-entering");
    }
  }

  function transitionToScene(id, beforeSwitch, afterSwitch) {
    window.clearTimeout(sceneSwitchTimer);
    sceneSwitching = true;
    document.body.classList.add("scene-curtain");

    sceneSwitchTimer = window.setTimeout(() => {
      try {
        if (typeof beforeSwitch === "function") beforeSwitch();
      } catch (e) {
        console.error("beforeSwitch error:", e);
      }
      setScene(id);
      requestAnimationFrame(() => document.body.classList.remove("scene-curtain"));

      sceneSwitchTimer = window.setTimeout(() => {
        sceneSwitching = false;
        try {
          if (typeof afterSwitch === "function") afterSwitch();
        } catch (e) {
          console.error("afterSwitch error:", e);
        }
      }, 320);
    }, 320);
  }

  // ==================== 视频跳过 ====================
  function handleSkipVideo() {
    const video = $("introVideo");
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    stopBgm();
    startVideoEnd();
  }

  // ==================== 重新选择 ====================
  function restartChoices() {
    stopBgm();
    startChoices();
  }

  function goIntro() {
    if (sceneSwitching) return;
    clearTimeout(autoSwitchTimer);
    startIntro();
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    const startBtn = $("startGameBtn");
    if (startBtn) startBtn.addEventListener("click", startFromLoading);

    const introScene = $("introScene");
    if (introScene) {
      introScene.addEventListener("click", handleIntroClick);
    }

    const introVideo = $("introVideo");
    if (introVideo) {
      introVideo.addEventListener("ended", handleVideoEnded);
    }

    const videoScene = $("videoScene");
    if (videoScene) {
      videoScene.addEventListener("click", (ev) => {
        if (ev.target && ev.target.id === "skipVideoBtn") return;
        const video = $("introVideo");
        if (video) {
          video.muted = false;
          video.removeAttribute("muted");
          video.volume = 1;
        }
        if (video && video.paused) video.play().catch(() => {});
      });
    }

    const skipBtn = $("skipVideoBtn");
    if (skipBtn) {
      skipBtn.addEventListener("click", handleSkipVideo);
    }

    const videoEndScene = $("videoEndScene");
    if (videoEndScene) {
      videoEndScene.addEventListener("click", handleVideoEndClick);
    }

    // 过渡场景点击（进入战斗）
    const transitionScene = $("transitionScene");
    if (transitionScene) {
      transitionScene.addEventListener("click", handleTransitionClick);
    }

    // 完成页面按钮
    $("replayChoiceBtn")?.addEventListener("click", restartChoices);
    $("goIntroBtn")?.addEventListener("click", goIntro);
  }

  // ==================== 初始化 ====================
  function init() {
    scaleAppToViewport();
    window.addEventListener("resize", scaleAppToViewport);
    window.addEventListener("orientationchange", () => setTimeout(scaleAppToViewport, 120));
    bindEvents();
    setScene("loadingScene");
    initLoading();
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  // ==================== 卡牌战斗系统 ====================
  window.BattleGame = (function () {
    const battleState = {
      selectedBossKey: null,
      battle: null,
      selectedCardIndex: null,
      lastClickedIndex: null,
      lastClickTime: 0,
      CLICK_DELAY: 300,
      currentEndingKey: null,
      currentImageIndex: 0,
      endingImageArray: [],
      endingAutoTimer: null,
      endingFadeTimer: null,
      endingFadeLocked: false
    };

    let battleTimer = null;
    let actionSerial = 0;
    let bossCardTimer = null;
    let bossChargeTimer = null;
    let battleShakeTimer = null;
    let bossHitTimer = null;
    let playerHitTimer = null;
    const ENDING_FADE_DURATION = 2000;

    function setScene(id) {
      ["battleScene", "endingScene"].forEach(sceneId => {
        const scene = $(sceneId);
        if (!scene) return;
        scene.classList.toggle("active", sceneId === id);
        scene.classList.remove("scene-entering");
      });
      const target = $(id);
      if (target) {
        void target.offsetWidth;
        target.classList.add("scene-entering");
      }
    }

    function shuffle(list) {
      const arr = list.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function buildDeck() {
      return shuffle(BATTLE_DECK.filter(cardId => CARD_DEFS[cardId]));
    }

    function newBattle(bossKey) {
      const boss = BOSSES[bossKey];
      return {
        bossKey,
        bossName: boss.name,
        bossHp: boss.hp,
        bossMaxHp: boss.hp,
        playerHp: 3,
        playerMaxHp: 3,
        turn: 1,
        deck: buildDeck(),
        hand: [],
        discard: [],
        exhaust: [],
        phase: "player",
        actionUsed: false,
        resolving: false,
        turnDefend: false,
        defenseLocked: 0,
        lockActiveThisTurn: false,
        nextDrawMod: 0,
        skipNextDraw: false,
        finalCardGranted: false,
        mustDiscard: 0,
        discardReason: "",
        discardCallback: null,
        prompt: { type: "normal", text: "请选择一张手牌使用。", sub: "" },
        ended: false
      };
    }

    function startBattle(bossKey) {
      try {
        clearTimeout(battleTimer);
        clearTimeout(battleState.endingAutoTimer);
        clearEndingFade();
        hideBossActionWindow();
        clearBattleVisualEffects();
        updateTimerDisplay(null);
        battleState.selectedBossKey = bossKey;
        battleState.battle = newBattle(bossKey);
        battleState.selectedCardIndex = null;
        battleState.lastClickedIndex = null;
        battleState.lastClickTime = 0;

        const boss = BOSSES[bossKey];
        
        const bgLayer = $("battleBgLayer");
        if (bgLayer) {
          const battleBg = getBattleBackground(bossKey);
          bgLayer.style.backgroundImage = `url("${battleBg}")`;
        }
        const battleBossTitle = $("battleBossTitle");
        if (battleBossTitle) battleBossTitle.textContent = boss.name;

        const logList = $("logList");
        if (logList) logList.innerHTML = "";
        
        $("bossNameText").textContent = boss.name;
        $("bossRuleText").textContent = getBossSpecialRule(bossKey);
        $("bossStageName").textContent = boss.name;
        $("bossStageDesc").textContent = boss.intro;
        const bossImage = $("bossImage");
        if (bossImage) {
          bossImage.src = boss.image;
          bossImage.classList.remove("hidden");
        }

        setBattlePrompt("normal", `【${boss.name}】登场。请选择一张手牌，第二次点击确认出牌。`, boss.rule);
        addLog(`战斗开始：进入【${boss.name}】。`);
        addLog(`Boss 登场：${boss.intro}`);
        drawCards(INITIAL_DRAW, "初始抽牌");
        renderBattle();

        setScene("battleScene");
        
        // 停止过渡BGM，播放战斗BGM
        stopBgm();
        const battleBgm = GameData.bossBgm && GameData.bossBgm[bossKey];
        playBgm(battleBgm, true);
        
        beginPlayerPhase(true);
      } catch (e) {
        console.error("startBattle error:", e);
      }
    }

    function getBattleBackground(bossKey) {
      const backgrounds = GameData.battleBackgrounds || {};
      return backgrounds[bossKey] || backgrounds.default || "assets/ui/battle-bg.webp";
    }

    function clearBattleVisualEffects() {
      clearTimeout(bossCardTimer);
      clearTimeout(bossChargeTimer);
      clearTimeout(battleShakeTimer);
      clearTimeout(bossHitTimer);
      clearTimeout(playerHitTimer);
      bossCardTimer = bossChargeTimer = battleShakeTimer = bossHitTimer = playerHitTimer = null;
      document.querySelector("#battleScene .battle-wrap")?.classList.remove("screen-shake");
      document.querySelector(".boss-core")?.classList.remove("boss-charging", "boss-hit");
      document.querySelector(".player-panel")?.classList.remove("player-hit");
      document.querySelector(".boss-panel")?.classList.remove("boss-hit");
      const card = $("bossCardReveal");
      if (card) card.className = "boss-card-reveal hidden";
    }

    function pulseClass(el, className, duration) {
      if (!el) return;
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
      return setTimeout(() => el.classList.remove(className), duration);
    }

    function triggerBossCharge() {
      const core = document.querySelector(".boss-core");
      clearTimeout(bossChargeTimer);
      bossChargeTimer = pulseClass(core, "boss-charging", 720);
    }

    function triggerScreenShake() {
      const wrap = document.querySelector("#battleScene .battle-wrap");
      clearTimeout(battleShakeTimer);
      battleShakeTimer = pulseClass(wrap, "screen-shake", 460);
    }

    function triggerBossHitFeedback() {
      const core = document.querySelector(".boss-core");
      const bossPanel = document.querySelector(".boss-panel");
      clearTimeout(bossHitTimer);
      core?.classList.remove("boss-hit");
      bossPanel?.classList.remove("boss-hit");
      void core?.offsetWidth;
      core?.classList.add("boss-hit");
      bossPanel?.classList.add("boss-hit");
      bossHitTimer = setTimeout(() => {
        core?.classList.remove("boss-hit");
        bossPanel?.classList.remove("boss-hit");
      }, 520);
    }

    function triggerPlayerHitFeedback() {
      const playerPanel = document.querySelector(".player-panel");
      clearTimeout(playerHitTimer);
      triggerScreenShake();
      playerPanel?.classList.remove("player-hit");
      void playerPanel?.offsetWidth;
      playerPanel?.classList.add("player-hit");
      playerHitTimer = setTimeout(() => playerPanel?.classList.remove("player-hit"), 620);
    }

    function ensureBossCardReveal() {
      let card = $("bossCardReveal");
      if (card) return card;
      const core = document.querySelector(".boss-core");
      if (!core) return null;
      card = document.createElement("div");
      card.id = "bossCardReveal";
      card.className = "boss-card-reveal hidden";
      core.appendChild(card);
      return card;
    }

    function showBossCardReveal(type, title, text) {
      const card = ensureBossCardReveal();
      if (!card) return;
      clearTimeout(bossCardTimer);
      card.innerHTML = `
        <div class="boss-card-mark">${type === "attack" ? "攻" : "守"}</div>
        <div class="boss-card-title">${title}</div>
        <div class="boss-card-text">${text || ""}</div>
      `;
      card.className = `boss-card-reveal ${type || "defense"}`;
      void card.offsetWidth;
      card.classList.add("show");
      bossCardTimer = setTimeout(() => {
        card.classList.remove("show");
        card.classList.add("hidden");
      }, 980);
    }

    function renderLanterns(target, max, current) {
      const box = typeof target === "string" ? $(target) : target;
      if (!box) return;
      box.innerHTML = "";
      for (let i = 0; i < max; i++) {
        const item = document.createElement("span");
        item.className = "lantern" + (i < current ? "" : " off");
        box.appendChild(item);
      }
    }

    function setBattlePrompt(type, text, sub = "") {
      const b = battleState.battle;
      if (!b) return;
      b.prompt = { type, text, sub };
    }

    function getBossSpecialRule(bossKey) {
      const rules = {
        dragon: "常规战。可使用全部基础牌；熄灭全部影灯后进入镇海结局。",
        greed: "火尖枪被封禁。需要依靠混天绫反制与莲心灯维持命灯。",
        mirror: "坚持至第 8 回合获得【照心水】。第 5 回合起，出牌会触发资源崩塌。"
      };
      return rules[bossKey] || (BOSSES[bossKey] && BOSSES[bossKey].rule) || "无额外规则。";
    }

    function updateTimerDisplay(timeLeft) {
      const timerText = $("timerText");
      const timerBar = $("timerBar");
      const timerTrack = $("timerTrack");
      if (timerText) timerText.textContent = Number.isFinite(timeLeft) ? `${timeLeft}s` : "--";
      if (timerBar) {
        const percent = Number.isFinite(timeLeft) ? Math.max(0, Math.min(100, (timeLeft / ACTION_TIME_LIMIT) * 100)) : 0;
        timerBar.style.width = `${percent}%`;
      }
      if (timerTrack) {
        timerTrack.classList.toggle("inactive", !Number.isFinite(timeLeft));
        timerTrack.classList.toggle("warning", Number.isFinite(timeLeft) && timeLeft <= 5 && timeLeft > 0);
      }
    }

    function showBossActionWindow(type, title, text) {
      const box = $("bossActionWindow");
      const titleEl = $("bossActionTitle");
      const textEl = $("bossActionText");
      if (!box) return;
      clearTimeout(bossActionWindowTimer);
      if (titleEl) titleEl.textContent = title;
      if (textEl) textEl.textContent = text || "";
      box.className = `boss-action-window ${type || "attack"}`;
      void box.offsetWidth;
      box.classList.add("show");
      bossActionWindowTimer = setTimeout(() => {
        box.classList.add("hidden");
        box.classList.remove("show");
      }, 900);
    }

    function hideBossActionWindow() {
      clearTimeout(bossActionWindowTimer);
      bossActionWindowTimer = null;
      const box = $("bossActionWindow");
      if (box) {
        box.className = "boss-action-window hidden";
      }
    }

    function getCardUnavailableReason(cardId) {
      const b = battleState.battle;
      const cardName = CARD_DEFS[cardId]?.name || "这张牌";
      if (!b) return `${cardName}暂时无法使用。`;
      if (b.phase === "discard") return `当前需要弃牌，不能使用【${cardName}】。`;
      if (b.phase === "enemy") return `Boss 正在行动，暂时不能使用【${cardName}】。`;
      if (b.phase === "resolving") return `上一动作仍在结算，暂时不能使用【${cardName}】。`;
      if (b.actionUsed) return `本回合已经行动，不能再次使用【${cardName}】。`;
      if (cardId === "defend" && b.lockActiveThisTurn) return `上一回合防御落空，本回合【混天绫】被封锁。`;
      if (cardId === "attack" && !BOSSES[b.bossKey].allowAttack) return `此战规则限制，【火尖枪】无法使用。`;
      if (cardId === "final" && b.bossKey !== "mirror") return `【照心水】只会在照心之战中回应你。`;
      return `现在无法使用【${cardName}】。`;
    }

    function renderBattlePrompt() {
      const b = battleState.battle;
      if (!b) return;
      const promptBox = $("battlePrompt");
      const promptText = $("roundNotice");
      const promptSub = $("collapseNotice");
      const prompt = b.prompt || { type: "normal", text: "请选择一张手牌使用。", sub: "" };
      if (promptBox) {
        promptBox.className = `battle-prompt prompt-${prompt.type || "normal"}`;
      }
      if (promptText) promptText.textContent = prompt.text || "请选择一张手牌使用。";
      if (promptSub) promptSub.textContent = prompt.sub || "";
    }

    function renderBattle() {
      const b = battleState.battle;
      if (!b) return;

      renderLanterns("playerLanterns", b.playerMaxHp, b.playerHp);
      renderLanterns("bossLanterns", b.bossMaxHp, b.bossHp);

      const battleRoundLabel = $("battleRoundLabel");
      if (battleRoundLabel) battleRoundLabel.textContent = `第 ${b.turn} 回合`;

      if ($("playerHpText")) $("playerHpText").textContent = `${b.playerHp} / ${b.playerMaxHp}`;
      if ($("bossHpText")) $("bossHpText").textContent = `${b.bossHp} / ${b.bossMaxHp}`;
      if ($("playerHpBar")) $("playerHpBar").style.width = `${Math.max(0, b.playerHp / b.playerMaxHp * 100)}%`;
      if ($("bossHpBar")) $("bossHpBar").style.width = `${Math.max(0, b.bossHp / b.bossMaxHp * 100)}%`;
      $("turnText").textContent = b.turn;
      $("turnStateText").textContent = b.ended ? "战斗结束" : 
        (b.phase === "enemy" ? "敌人回合" : (b.phase === "discard" ? "弃牌中" : (b.phase === "resolving" ? "结算中" : "玩家回合")));
      $("bossIntentText").textContent = b.phase === "enemy" ? "行动中" : "蓄势";
      if ($("bossRuleText")) $("bossRuleText").textContent = getBossSpecialRule(b.bossKey);

      $("drawPileCount").textContent = b.deck.length;
      $("handCount").textContent = b.hand.length;
      $("discardPileCount").textContent = b.discard.length;
      $("exhaustPileCount").textContent = b.exhaust ? b.exhaust.length : 0;

      if (b.mustDiscard > 0) {
        $("handModeText").textContent = `弃牌模式：还需弃 ${b.mustDiscard} 张`;
        showBanner(`请弃掉 ${b.mustDiscard} 张手牌（${b.discardReason}）`);
      } else if (b.phase === "enemy") {
        $("handModeText").textContent = "敌人回合";
        hideBanner();
      } else if (b.phase === "resolving") {
        $("handModeText").textContent = "结算中";
        hideBanner();
      } else if (!b.actionUsed) {
        $("handModeText").textContent = "正常出牌";
        hideBanner();
      } else {
        $("handModeText").textContent = "等待敌人行动";
        hideBanner();
      }

      $("playerHint").textContent = b.lockActiveThisTurn
        ? "本回合因上次防御失败，无法使用【混天绫】。"
        : `每回合可出牌 1 张；${ACTION_TIME_LIMIT} 秒未行动则视为放弃。`;

      $("passTurnBtn").disabled = b.ended || b.mustDiscard > 0 || b.actionUsed || b.phase !== "player";

      renderBattlePrompt();
      renderHand();
    }

    function canUseCard(cardId) {
      const b = battleState.battle;
      if (!b || b.ended || b.actionUsed || b.phase !== "player" || b.mustDiscard > 0) return false;
      if (cardId === "defend" && b.lockActiveThisTurn) return false;
      if (cardId === "attack" && !BOSSES[b.bossKey].allowAttack) return false;
      if (cardId === "final" && b.bossKey !== "mirror") return false;
      return true;
    }

    function renderHand() {
      const b = battleState.battle;
      const zone = $("handZone");
      if (!zone) return;
      zone.innerHTML = "";

      b.hand.forEach((cardId, idx) => {
        const def = CARD_DEFS[cardId];
        if (!def) return;
        const card = document.createElement("div");
        card.className = "hand-card";
        card.dataset.index = idx;
        const disabled = b.mustDiscard === 0 && !canUseCard(cardId);
        if (disabled) card.classList.add("disabled");
        if (b.mustDiscard > 0 && cardId === "final") card.classList.add("disabled");
        if (battleState.selectedCardIndex === idx) card.classList.add("selected");

        const imgSrc = cardId === "final" && def.img.includes(" ") ? def.img.replace(" ", "") : def.img;
        card.innerHTML = `
          <img src="${imgSrc}" alt="${def.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="fallback" style="display:none;">${def.fallback}</div>
          <div class="card-label">${def.name}</div>
        `;
        card.addEventListener("click", () => onCardClick(idx));
        zone.appendChild(card);
      });

      if (b.hand.length === 0) {
        zone.innerHTML = `<div class="small">当前没有手牌。可选择放弃行动。</div>`;
      }
    }

    function beginPlayerPhase(isInitial = false) {
      const b = battleState.battle;
      if (!b || b.ended) return;

      setBattlePhase("player");
      b.actionUsed = false;
      b.turnDefend = false;
      b.lockActiveThisTurn = b.defenseLocked > 0;
      battleState.selectedCardIndex = null;

      let drawCount = 0;
      if (!isInitial) {
        if (b.skipNextDraw) drawCount = 0;
        else drawCount = Math.max(0, TURN_DRAW + b.nextDrawMod);
        b.skipNextDraw = false;
        b.nextDrawMod = 0;
      }

      if (b.bossKey === "mirror" && b.turn === 8 && !b.finalCardGranted) {
        b.hand.push("final");
        b.finalCardGranted = true;
        addLog("你已坚持 7 回合不败，获得终局牌【照心水】。");
      }

      if (drawCount > 0) {
        const drawn = drawCards(drawCount, `第 ${b.turn} 回合抽牌`);
        addLog(`第 ${b.turn} 回合开始：尝试抽牌 ${drawCount} 张，实际抽到 ${drawn} 张。`);
      } else if (!isInitial) {
        addLog(`第 ${b.turn} 回合开始。`);
      } else {
        addLog(`战斗开始：初始手牌 ${INITIAL_DRAW} 张。`);
      }

      setBattlePrompt("normal", b.hand.length > 0 ? "请选择一张手牌，第二次点击确认出牌。" : "当前没有手牌，可点击放弃行动或等待倒计时。", b.lockActiveThisTurn ? "提示：本回合【混天绫】无法使用。" : "");
      renderBattle();
      ensureHandLimit(() => {
        if (b.ended) return;
        renderBattle();
        startTimer();
      });
    }

    function setBattlePhase(phase) {
      const b = battleState.battle;
      if (!b) return;
      b.phase = phase;
      b.resolving = phase !== "player" && phase !== "discard";
    }

    function drawCards(n, reason) {
      const b = battleState.battle;
      if (!b || b.ended) return 0;

      let drawn = 0;
      for (let i = 0; i < n; i++) {
        if (b.deck.length === 0) {
          if (b.discard.length === 0) {
            addLog(`${reason}：抽牌堆与弃牌堆均为空。`);
            break;
          }
          b.deck = shuffle(b.discard);
          b.discard = [];
          addLog(`弃牌堆洗回抽牌堆。`);
        }
        const pick = b.deck.shift();
        if (!pick) break;
        b.hand.push(pick);
        drawn++;
      }
      return drawn;
    }

    function getDiscardableCount() {
      const b = battleState.battle;
      if (!b) return 0;
      return b.hand.filter(cardId => cardId !== "final").length;
    }

    function ensureHandLimit(callback) {
      const b = battleState.battle;
      if (!b) return;
      const overflow = Math.max(0, b.hand.length - HAND_LIMIT);
      if (overflow <= 0) { callback && callback(); return; }
      const discardable = getDiscardableCount();
      if (discardable <= 0) { callback && callback(); return; }
      requestDiscard(Math.min(overflow, discardable), "手牌超过上限", callback);
    }

    function requestDiscard(count, reason, callback) {
      const b = battleState.battle;
      if (!b || b.ended) return;
      stopTimer();
      setBattlePhase("discard");
      b.mustDiscard = Math.min(count, getDiscardableCount());
      b.discardReason = reason;
      b.discardCallback = callback || null;
      if (b.mustDiscard <= 0) {
        b.mustDiscard = 0;
        const cb = b.discardCallback;
        b.discardCallback = null;
        setBattlePhase(b.actionUsed ? "resolving" : "player");
        cb && cb();
        return;
      }
      setBattlePrompt("discard", `请从手牌中弃置 ${b.mustDiscard} 张。`, b.discardReason ? `原因：${b.discardReason}` : "");
      renderBattle();
    }

    function onCardClick(index) {
      const b = battleState.battle;
      if (!b || b.ended || (b.phase !== "player" && b.phase !== "discard")) return;

      if (b.mustDiscard > 0) {
        discardCardByIndex(index);
        return;
      }

      if (b.actionUsed) {
        setBattlePrompt("invalid", "本回合已经行动，等待 Boss 回应。", "");
        renderBattlePrompt();
        return;
      }
      const cardId = b.hand[index];
      if (!cardId) return;

      if (!canUseCard(cardId)) {
        setBattlePrompt("invalid", getCardUnavailableReason(cardId), "");
        renderBattlePrompt();
        return;
      }

      const cardName = CARD_DEFS[cardId]?.name || cardId;
      if (battleState.selectedCardIndex !== index) {
        battleState.selectedCardIndex = index;
        setBattlePrompt("select", `已选中【${cardName}】，再次点击确认出牌。`, "点击其他卡牌可更换选择。");
        renderBattlePrompt();
        renderHand();
        return;
      }

      if (battleState.selectedCardIndex === index) {
        battleState.selectedCardIndex = null;
        useCard(index);
      }
    }

    function discardCardByIndex(index) {
      const b = battleState.battle;
      if (!b || b.ended || b.mustDiscard <= 0) return;
      const cardId = b.hand[index];
      if (!cardId) return;
      if (cardId === "final") {
        addLog("【照心水】不会被强制弃置。");
        setBattlePrompt("invalid", "【照心水】是终局牌，不能被强制弃置。", "请选择其他手牌完成弃牌。");
        renderBattlePrompt();
        return;
      }
      const removed = b.hand.splice(index, 1)[0];
      b.discard.push(removed);
      addLog(`弃置手牌【${CARD_DEFS[removed].name}】。`);
      b.mustDiscard--;
      setBattlePrompt("discard", b.mustDiscard > 0 ? `已弃置【${CARD_DEFS[removed].name}】，还需弃置 ${b.mustDiscard} 张。` : `已弃置【${CARD_DEFS[removed].name}】，弃牌完成。`, b.discardReason ? `原因：${b.discardReason}` : "");
      if (b.mustDiscard <= 0) {
        const cb = b.discardCallback;
        b.mustDiscard = 0;
        b.discardCallback = null;
        setBattlePhase(b.actionUsed ? "resolving" : "player");
        renderBattle();
        cb && cb();
      } else {
        renderBattle();
      }
    }

    function useCard(index) {
      const b = battleState.battle;
      if (!b || b.ended || b.phase !== "player" || b.actionUsed) return;
      const cardId = b.hand[index];
      if (!canUseCard(cardId)) {
        setBattlePrompt("invalid", getCardUnavailableReason(cardId), "");
        renderBattlePrompt();
        return;
      }
      stopTimer();
      actionSerial++;
      b.actionUsed = true;
      setBattlePhase("resolving");

      const played = b.hand.splice(index, 1)[0];
      let needExtraDiscard = 0;

      if (played === "final") b.exhaust.push(played);
      else b.discard.push(played);

      const cardName = CARD_DEFS[played]?.name || played;
      let actionPrompt = `你打出了【${cardName}】。`;
      let actionPromptSub = "Boss 即将回应。";
      let bossDamagedByPlayer = false;

      switch (played) {
        case "attack":
          b.bossHp = Math.max(0, b.bossHp - 1);
          bossDamagedByPlayer = true;
          actionPrompt = `【${cardName}】破浪而出，直刺 Boss 灵脉。`;
          actionPromptSub = "Boss 血量 -1。";
          addLog(`【${cardName}】命中，Boss 血量 -1。`);
          break;
        case "defend":
          b.turnDefend = true;
          actionPrompt = `【${cardName}】绕身成阵，等待 Boss 攻势。`;
          actionPromptSub = "若 Boss 本回合攻击，将反制并使 Boss 血量 -1。";
          addLog(`你打出【${cardName}】，准备迎接 Boss 行动。`);
          break;
        case "heal":
          const oldHp = b.playerHp;
          b.playerHp = Math.min(b.playerMaxHp, b.playerHp + 1);
          actionPrompt = `【${cardName}】照亮命灯，稳住你的气息。`;
          actionPromptSub = `玩家血量 ${oldHp} → ${b.playerHp}。`;
          addLog(`【${cardName}】生效，玩家血量 ${oldHp} → ${b.playerHp}。`);
          break;
        case "final":
          if (b.bossKey === "mirror") {
            setBattlePrompt("play", "【照心水】发动：水照火影，心见其形。", "照心之战即将抵达终点。");
            addLog("【照心水】发动：水照火影，心见其形。");
            renderBattle();
            showEnding("zhaoxin");
            return;
          }
          setBattlePrompt("invalid", getCardUnavailableReason(played), "");
          addLog("这张牌现在无法使用。");
          break;
      }

      if (b.bossKey === "mirror" && b.turn >= 5) {
        if (played === "attack") { b.nextDrawMod = -1; actionPromptSub += " 资源崩塌：下回合抽牌数量 -1。"; addLog("资源崩塌：下回合抽牌数量 -1。"); }
        else if (played === "defend") { b.skipNextDraw = true; actionPromptSub += " 资源崩塌：下一回合无法抽牌。"; addLog("资源崩塌：下一回合无法抽牌。"); }
        else if (played === "heal") { needExtraDiscard = 1; actionPromptSub += " 资源崩塌：立即额外弃置 1 张手牌。"; addLog("资源崩塌：立即额外弃置 1 张手牌。"); }
      }

      setBattlePrompt("play", actionPrompt, actionPromptSub);
      renderBattle();
      if (bossDamagedByPlayer) triggerBossHitFeedback();
      if (b.bossHp <= 0) { 
        let winEnding = "zheji";
        if (b.bossKey === "dragon") winEnding = "zhenhai";
        else if (b.bossKey === "greed") winEnding = "yuchao";
        else if (b.bossKey === "mirror") winEnding = "zhaoxin";
        showEnding(winEnding);
        return; 
      }
      if (needExtraDiscard > 0) requestDiscard(needExtraDiscard, "资源崩塌", () => setTimeout(bossAction, ENEMY_ACTION_DELAY));
      else setTimeout(bossAction, ENEMY_ACTION_DELAY);
    }

    function bossAction() {
      const b = battleState.battle;
      if (!b || b.ended) return;
      setBattlePhase("enemy");
      setBattlePrompt("enemy", "Boss 正在行动，暂时不能出牌。", "观察它的攻势，等待下一回合。", "");
      renderBattle();

      const boss = BOSSES[b.bossKey];
      const willAttack = Math.random() < boss.aggression;
      const actionType = willAttack ? "attack" : "defense";
      showBossCardReveal(
        actionType,
        willAttack ? "Boss 攻势牌" : "Boss 守势牌",
        willAttack ? "暗潮翻起，影灯前压。" : "灯影收拢，壳纹成阵。"
      );

      if (willAttack) {
        triggerBossCharge();
        showBossActionWindow("attack", "Boss 蓄势", `${boss.name} 正在聚起攻势。`);
      } else {
        showBossActionWindow("defense", "Boss 防御", `${boss.name} 收势固守，等待下一次破绽。`);
      }

      setTimeout(() => resolveBossAction(willAttack), willAttack ? 560 : 360);
    }

    function resolveBossAction(willAttack) {
      const b = battleState.battle;
      if (!b || b.ended || b.phase !== "enemy") return;
      const boss = BOSSES[b.bossKey];

      if (willAttack) {
        showBossActionWindow("attack", "Boss 攻击", `${boss.name} 掀起攻势，影灯翻涌。`);
      }

      if (b.turnDefend) {
        if (willAttack) {
          b.bossHp = Math.max(0, b.bossHp - 1);
          setBattlePrompt("enemy", "【混天绫】拦住攻势并完成反制。", "Boss 血量 -1。");
          addLog("【混天绫】防御成功，Boss 血量 -1。");
          renderBattle();
          triggerBossHitFeedback();
          if (b.bossHp <= 0) {
            let winEnding = "zheji";
            if (b.bossKey === "dragon") winEnding = "zhenhai";
            else if (b.bossKey === "greed") winEnding = "yuchao";
            else if (b.bossKey === "mirror") winEnding = "zhaoxin";
            setTimeout(() => showEnding(winEnding), 360);
            return;
          }
        } else {
          b.defenseLocked = 1;
          setBattlePrompt("enemy", "Boss 没有出手，【混天绫】落空。", "下回合不可使用防御牌。", "");
          addLog("【混天绫】防御失败：Boss 本回合未攻击，下回合不可使用防御牌。");
        }
      } else {
        if (willAttack) {
          b.playerHp = Math.max(0, b.playerHp - 1);
          setBattlePrompt("enemy", `${boss.name} 发动攻击，你的命灯被削弱。`, "玩家血量 -1。", "");
          addLog(`${boss.name} 发动攻击，玩家血量 -1。`);
          triggerPlayerHitFeedback();
        } else {
          setBattlePrompt("enemy", `${boss.name} 本回合蓄势未攻。`, "抓住间隙，准备下一轮行动。", "");
          addLog(`${boss.name} 本回合蓄势未攻。`);
        }
      }

      renderBattle();
      if (b.playerHp <= 0) {
        setTimeout(() => showEnding("zheji"), 360);
        return;
      }
      if (b.lockActiveThisTurn) b.defenseLocked = 0;
      b.turn++;
      setTimeout(() => beginPlayerPhase(false), ENEMY_ACTION_DELAY);
    }

    function passTurn(fromTimer) {
      const b = battleState.battle;
      if (!b || b.ended || b.mustDiscard > 0 || b.actionUsed || b.phase !== "player") return;
      stopTimer();
      actionSerial++;
      b.actionUsed = true;
      setBattlePhase("resolving");
      setBattlePrompt("pass", fromTimer ? `${ACTION_TIME_LIMIT} 秒内未出牌，视为放弃行动。` : "你选择放弃本回合行动。", "Boss 即将行动。");
      addLog(fromTimer ? `${ACTION_TIME_LIMIT} 秒内未出牌，视为放弃行动。` : "你选择放弃本回合行动。");
      renderBattle();
      setTimeout(bossAction, ENEMY_ACTION_DELAY);
    }

    // ==================== 结局系统 ====================
    function createEndingFadeOverlay() {
      clearEndingFade(false);
      const overlay = document.createElement("div");
      overlay.className = "battle-ending-fade";
      document.body.appendChild(overlay);
      // 强制刷新，让 opacity 过渡生效
      void overlay.offsetWidth;
      return overlay;
    }

    function clearEndingFade(resetLock = true) {
      clearTimeout(battleState.endingFadeTimer);
      battleState.endingFadeTimer = null;
      document.querySelectorAll(".battle-ending-fade").forEach(el => el.remove());
      if (resetLock) battleState.endingFadeLocked = false;
    }

    function enterEndingSceneNow(endingKey, overlay) {
      setScene("endingScene");

      // 停止战斗BGM，播放结局BGM
      stopBgm();
      const endingBgm = GameData.endingBgm && GameData.endingBgm[endingKey];
      playBgm(endingBgm, false);

      if (battleState.endingImageArray.length > 0) {
        showEndingImage(0);
      } else {
        showEndingText();
      }

      if (overlay) {
        requestAnimationFrame(() => {
          overlay.classList.add("leaving");
          overlay.classList.remove("visible");
          setTimeout(() => overlay.remove(), 520);
        });
      }
      battleState.endingFadeLocked = false;
    }

    function showEnding(endingKey) {
      const b = battleState.battle;
      if (!b || battleState.endingFadeLocked) return;
      hideBossActionWindow();
      battleState.endingFadeLocked = true;
      b.ended = true;
      setBattlePhase("ended");
      stopTimer();
      renderBattle();

      battleState.currentEndingKey = endingKey;
      battleState.endingImageArray = ENDING_IMAGES[endingKey] || [];
      battleState.currentImageIndex = 0;

      const endingContent = $("endingContent");
      const endingActions = $("endingActions");
      const endingImg = $("endingSlideImage");
      if (endingContent) endingContent.classList.remove("visible");
      if (endingActions) endingActions.classList.remove("visible");
      if (endingImg) {
        endingImg.classList.remove("fade-in");
        endingImg.style.opacity = 0;
      }

      stopBgm();
      const overlay = createEndingFadeOverlay();
      requestAnimationFrame(() => overlay.classList.add("visible"));

      battleState.endingFadeTimer = setTimeout(() => {
        battleState.endingFadeTimer = null;
        enterEndingSceneNow(endingKey, overlay);
      }, ENDING_FADE_DURATION);
    }

    function showEndingImage(index) {
      const imgEl = $("endingSlideImage");
      const info = battleState.endingImageArray[index];
      if (!info || !imgEl) return;

      imgEl.onerror = function() {
        this.style.background = "#000";
        this.alt = info.alt || "加载失败";
      };
      imgEl.src = info.src;
      imgEl.alt = info.alt || "";

      imgEl.classList.remove("fade-in");
      void imgEl.offsetWidth;
      imgEl.classList.add("fade-in");

      clearTimeout(battleState.endingAutoTimer);

      const isLastImage = (index === battleState.endingImageArray.length - 1);
      
      if (isLastImage) {
        battleState.endingAutoTimer = setTimeout(() => {
          showEndingText();
        }, ENDING_SWITCH_DELAY);
      } else {
        battleState.endingAutoTimer = setTimeout(() => {
          showEndingImage(index + 1);
        }, ENDING_SWITCH_DELAY);
      }
    }

    function handleEndingClick() {
      clearTimeout(battleState.endingAutoTimer);
      const isLastImage = (battleState.currentImageIndex === battleState.endingImageArray.length - 1);
      
      if (battleState.currentImageIndex < battleState.endingImageArray.length - 1) {
        battleState.currentImageIndex++;
        showEndingImage(battleState.currentImageIndex);
      } else if (!isLastImage || battleState.endingImageArray.length === 0) {
        showEndingText();
      } else {
        showEndingActions();
      }
    }

    function showEndingText() {
      const ending = ENDINGS[battleState.currentEndingKey] || ENDINGS.zheji;
      const endingTitle = $("endingTitle");
      const endingText = $("endingText");
      const endingContent = $("endingContent");
      
      if (endingTitle) endingTitle.textContent = ending.title;
      if (endingText) endingText.textContent = ending.text;
      if (endingContent) {
        endingContent.classList.remove("visible");
        void endingContent.offsetWidth;
        endingContent.classList.add("visible");
      }

      battleState.endingAutoTimer = setTimeout(() => {
        showEndingActions();
      }, 3000);
    }

    function showEndingActions() {
      const endingActions = $("endingActions");
      if (endingActions) {
        endingActions.classList.remove("visible");
        void endingActions.offsetWidth;
        endingActions.classList.add("visible");
      }
      clearTimeout(battleState.endingAutoTimer);
    }

    function startTimer() {
      const b = battleState.battle;
      if (!b || b.ended || b.actionUsed || b.mustDiscard > 0 || b.phase !== "player") return;
      stopTimer();
      const serial = actionSerial;
      let timeLeft = ACTION_TIME_LIMIT;
      updateTimerDisplay(timeLeft);
      battleTimer = setInterval(() => {
        if (!battleState.battle || battleState.battle.ended || battleState.battle.mustDiscard > 0 || 
            battleState.battle.phase !== "player" || serial !== actionSerial) {
          stopTimer(); return;
        }
        timeLeft--;
        updateTimerDisplay(timeLeft);
        if (timeLeft <= 0) { stopTimer(); passTurn(true); }
      }, 1000);
    }

    function stopTimer() {
      if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
      updateTimerDisplay(null);
    }

    function showBanner(text) {
      const banner = $("battleBanner");
      if (banner) {
        banner.textContent = text;
        banner.classList.remove("hidden");
      }
    }

    function hideBanner() {
      const banner = $("battleBanner");
      if (banner) banner.classList.add("hidden");
    }

    function addLog(text) {
      const list = $("logList");
      if (!list) return;
      const li = document.createElement("li");
      li.textContent = text;
      if (list.firstChild) {
        list.insertBefore(li, list.firstChild);
      } else {
        list.appendChild(li);
      }
    }

    function restart() {
      stopBgm();
      if (battleState.selectedBossKey) {
        startBattle(battleState.selectedBossKey);
      }
    }

    function backToIntro() {
      clearTimeout(battleState.endingAutoTimer);
      clearEndingFade();
      battleState.battle = null;
      battleState.selectedBossKey = null;
      battleState.currentEndingKey = null;
      stopBgm(); // 停止结局BGM
      goIntro();
    }

    // 初始化
    function init() {
      $("passTurnBtn")?.addEventListener("click", () => passTurn(false));
      $("restartBattleBtn")?.addEventListener("click", restart);
      $("endingScene")?.addEventListener("click", handleEndingClick);
      
      // 结局页按钮
      document.querySelectorAll(".ending-actions .ui-btn").forEach(btn => {
        if (btn.textContent.includes("其他")) {
          btn.addEventListener("click", restartChoices); // 返回六轮选择
        } else if (btn.textContent.includes("再战")) {
          btn.addEventListener("click", restart);
        } else if (btn.textContent.includes("开场")) {
          btn.addEventListener("click", backToIntro);
        }
      });
    }

    document.addEventListener("DOMContentLoaded", init);

    return { startBattle, showEnding, restart, backToIntro };
  })();
})();
