/**
 * app.js - Core Game State Machine & Controller for "العدسات المكبرة"
 * Manages levels, UI scaling, target silhouettes, discovery popups,
 * victory celebrations, hint guides, audio toggles, and safe iframe storage.
 */

(function () {
  'use strict';

  // Fallback memory storage for sandboxed iframes
  const memoryStorage = {};
  function safeStorageGet(key, defaultVal = null) {
    try {
      if (window.localStorage) {
        const val = window.localStorage.getItem(key);
        return val !== null ? val : defaultVal;
      }
    } catch (e) {
      // restricted sandbox fallback
    }
    return memoryStorage[key] !== undefined ? memoryStorage[key] : defaultVal;
  }

  function safeStorageSet(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, String(value));
        return;
      }
    } catch (e) {
      // restricted sandbox fallback
    }
    memoryStorage[key] = String(value);
  }

  // Parse URL query parameters
  function getQueryParams() {
    let search = '';
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      search = window.location.search;
    }
    const params = new URLSearchParams(search);
    const levelParam = parseInt(params.get('level'), 10);
    const isStandalone = params.get('standalone') === 'true';
    return {
      startLevel: (levelParam >= 1 && levelParam <= 3) ? levelParam : 1,
      isStandalone: isStandalone
    };
  }

  // Fallback levels definitions matching Plan.md
  const DEFAULT_LEVELS = [
    {
      id: 1,
      name: 'حديقة الروضة المشمسة',
      subtitle: 'ابحث عن الكائنات الصغيرة في الحديقة',
      frameType: 'wooden',
      initialLensPos: { x: 640, y: 440 },
      sun: {
        x: 755,
        y: 145,
        radius: 85,
        warningTitle: 'تنبيه الأمان!',
        warningText: 'أوعى يا بطل! مينفعش نبص للشمس بالعدسة المكبرة عشان عينينا متتأذيش!'
      },
      targets: [
        {
          id: 'ant',
          name: 'نملة صغيرة',
          arabicName: 'نملة صغيرة',
          discoveryText: 'برافو! العدسة ورتنا رجلين النملة الصغيرة وقرون الاستشعار!',
          x: 480,
          y: 540,
          radius: 40
        },
        {
          id: 'leaf',
          name: 'ورقة شجر',
          arabicName: 'ورقة شجر',
          discoveryText: 'يا سلام! شفت الخطوط الرفيعة اللي جوه ورقة الشجر؟',
          x: 700,
          y: 510,
          radius: 42
        },
        {
          id: 'butterfly',
          name: 'فراشة ملونة',
          arabicName: 'فراشة ملونة',
          discoveryText: 'جميلة أوي! العدسة ورتنا ألوان جناح الفراشة الدقيقة!',
          x: 280,
          y: 350,
          radius: 45
        },
        {
          id: 'turtle',
          name: 'سلحفاة صغيرة',
          arabicName: 'سلحفاة صغيرة',
          discoveryText: 'شطور! السلحفاة الصغيرة عندها صدفة مرسومة بدقة!',
          x: 920,
          y: 440,
          radius: 48
        }
      ]
    },
    {
      id: 2,
      name: 'الغابة السحرية المضيئة',
      subtitle: 'اكتشف أسرار الغابة العجيبة والفطر المضيء',
      frameType: 'branch',
      initialLensPos: { x: 640, y: 440 },
      targets: [
        {
          id: 'ladybug',
          name: 'دعسوقة حمراء',
          arabicName: 'دعسوقة حمراء',
          discoveryText: 'شطور! شفت النقط السوداء اللي على ظهر الدعسوقة؟',
          x: 440,
          y: 390,
          radius: 38
        },
        {
          id: 'caterpillar',
          name: 'يرقة ملونة',
          arabicName: 'يرقة ملونة',
          discoveryText: 'برافو! اليرقة الملونة مستخبية وسط ورق الشجر!',
          x: 270,
          y: 500,
          radius: 42
        },
        {
          id: 'ants_crumb',
          name: 'نملتان تحت الفطر',
          arabicName: 'نملتان تحت الفطر',
          discoveryText: 'ممتاز! النمل النشيط شايل أكله تحت الفطر!',
          x: 660,
          y: 540,
          radius: 45
        },
        {
          id: 'forest_creature',
          name: 'كائن الغابة اللطيف',
          arabicName: 'كائن الغابة اللطيف',
          discoveryText: 'اكتشاف هايل! لقيت الصديق الصغير مستخبي جوه الشجرة!',
          x: 940,
          y: 380,
          radius: 46
        }
      ]
    },
    {
      id: 3,
      name: 'أعماق البحر والشعاب المرجانية',
      subtitle: 'استكشف عالم البحار والألوان تحت الماء',
      frameType: 'brass',
      initialLensPos: { x: 640, y: 440 },
      targets: [
        {
          id: 'jellyfish',
          name: 'قنديل بحر صغير',
          arabicName: 'قنديل بحر صغير',
          discoveryText: 'واو! قنديل البحر شفاف وبيلمع تحت الميه!',
          x: 460,
          y: 260,
          radius: 45
        },
        {
          id: 'hermit_crab',
          name: 'سلطعون ناسك',
          arabicName: 'سلطعون ناسك',
          discoveryText: 'برافو! السلطعون الصغير واخد القوقعة بيت ليه!',
          x: 300,
          y: 540,
          radius: 44
        },
        {
          id: 'starfish',
          name: 'نجم البحر المبتسم',
          arabicName: 'نجم البحر المبتسم',
          discoveryText: 'جميل أوي! نجم البحر لونه مبهج وبيلمع تحت العدسة!',
          x: 700,
          y: 480,
          radius: 42
        },
        {
          id: 'treasure_chest',
          name: 'صندوق الكنز الصغير',
          arabicName: 'صندوق الكنز الصغير',
          discoveryText: 'يا سلام! لقيت صندوق الكنز المستخبي في قاع البحر!',
          x: 930,
          y: 540,
          radius: 46
        }
      ]
    }
  ];

  // Helper to fetch level definitions with flexible compatibility
  function getLevelData(levelId) {
    if (typeof window.getLevel === 'function') {
      const lvl = window.getLevel(levelId);
      if (lvl) return lvl;
    }
    const list = window.LEVELS_DATA || window.GAME_LEVELS || window.LEVELS || DEFAULT_LEVELS;
    if (Array.isArray(list)) {
      return list.find(l => l.id === levelId) || list[0];
    }
    return list[levelId] || DEFAULT_LEVELS[0];
  }

  // Helper to fetch SVG artwork safely
  function getArtwork() {
    return window.Artwork || window.ARTWORK || window.GAME_ARTWORK || null;
  }

  // App State
  let currentLevelId = 1;
  let currentLevelData = null;
  let claimedTargetIds = new Set();
  let isStandalone = false;
  let stageEl = null;

  /**
   * Virtual Stage 1280x720 Auto-Scaling with ResizeObserver
   */
  function setupStageScaling() {
    stageEl = document.getElementById('game-stage');
    if (!stageEl) return;

    function applyScale() {
      const windowW = window.innerWidth;
      const windowH = window.innerHeight;
      const scale = Math.min((windowW - 64) / 1280, (windowH - 64) / 720) * 0.94;

      stageEl.style.transform = `scale(${scale})`;
      stageEl.style.transformOrigin = 'center center';
    }

    applyScale();
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('resize', applyScale, { passive: true });
      window.addEventListener('orientationchange', applyScale, { passive: true });
    }

    if (typeof window !== 'undefined' && window.ResizeObserver && typeof document !== 'undefined' && document.body) {
      const ro = new ResizeObserver(() => applyScale());
      ro.observe(document.body);
    }
  }

  /**
   * Load and render a specific level
   */
  function loadLevel(levelId) {
    currentLevelId = levelId;
    currentLevelData = getLevelData(levelId);
    claimedTargetIds.clear();

    if (stageEl) {
      stageEl.classList.remove('theme-level-1', 'theme-level-2', 'theme-level-3');
      stageEl.classList.add(`theme-level-${levelId}`);
    }

    // Update active state in Level Switcher cards
    for (let i = 1; i <= 3; i++) {
      const card = document.getElementById(`level-card-${i}`);
      if (card) {
        if (i === currentLevelId) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      }
    }

    // Render Base & Zoomed Scenes
    renderScene();

    // Reset Magnifier Engine for new level
    if (window.MagnifierEngine) {
      window.MagnifierEngine.setLevel(currentLevelData);
    }

    // Reset Target Silhouettes
    updateSilhouettesPanel();

    // Reset Stars Bar
    updateStarsBar();

    // Close any open modals
    closeAllModals();

    // Save last played level safely
    safeStorageSet('magnifier_last_level', currentLevelId);
  }

  /**
   * Render Base Scene and 2.4x Zoomed Scene
   */
  function renderScene() {
    const baseScene = document.getElementById('base-scene');
    const lensContent = document.getElementById('lens-content');
    const lensFrame = document.getElementById('lens-frame');
    const art = getArtwork();

    if (!baseScene || !lensContent) return;

    // 1. Render Scene via Artwork.getScene if available
    if (art && typeof art.getScene === 'function') {
      const sceneSvg = art.getScene(currentLevelId);
      baseScene.innerHTML = sceneSvg;
      lensContent.innerHTML = sceneSvg;
    } else if (art && typeof art.getBackground === 'function') {
      const bgHtml = art.getBackground(currentLevelId);
      baseScene.innerHTML = `<div class="scene-bg">${bgHtml}</div>`;
      lensContent.innerHTML = `<div class="scene-bg">${bgHtml}</div>`;
    } else {
      const gradients = {
        1: 'linear-gradient(180deg, #81D4FA 0%, #B3E5FC 50%, #81C784 55%, #4CAF50 100%)',
        2: 'linear-gradient(180deg, #1A237E 0%, #311B92 45%, #1B5E20 70%, #0D3310 100%)',
        3: 'linear-gradient(180deg, #0288D1 0%, #01579B 40%, #004D40 70%, #FFCC80 100%)'
      };
      const bgStyle = `style="width:1280px;height:720px;background:${gradients[currentLevelId] || gradients[1]};"`;
      baseScene.innerHTML = `<div class="scene-bg" ${bgStyle}></div>`;
      lensContent.innerHTML = `<div class="scene-bg" ${bgStyle}></div>`;
    }

    // 2. Render custom SVG Lens Frame
    if (lensFrame) {
      let frameSvg = '';
      if (art && typeof art.getLensFrame === 'function') {
        frameSvg = art.getLensFrame(currentLevelId);
      } else if (art && art.lensFrames && art.lensFrames[currentLevelId]) {
        frameSvg = art.lensFrames[currentLevelId];
      }
      if (frameSvg) {
        lensFrame.innerHTML = frameSvg;
      }
    }
  }

  /**
   * Update the 4 Silhouette slots on the side panel
   */
  function updateSilhouettesPanel() {
    const targets = currentLevelData.targets || [];
    const art = getArtwork();

    for (let i = 0; i < 4; i++) {
      const slot = document.getElementById(`target-slot-${i}`);
      if (!slot) continue;

      const target = targets[i];
      if (!target) {
        slot.style.display = 'none';
        continue;
      }

      slot.style.display = 'flex';
      slot.setAttribute('data-target-id', target.id);

      const isClaimed = claimedTargetIds.has(target.id);
      let silSvg = '';

      if (art && typeof art.getSilhouette === 'function') {
        silSvg = art.getSilhouette(target.id, 58);
      } else if (art && typeof art.getSilhouetteSvg === 'function') {
        silSvg = art.getSilhouetteSvg(target.id, isClaimed);
      } else if (art && typeof art.getTarget === 'function') {
        silSvg = art.getTarget(target.id, { mode: 'normal' });
      } else if (art && typeof art.getTargetSvg === 'function') {
        silSvg = art.getTargetSvg(target.id, false);
      } else if (art && art.silhouettes && art.silhouettes[target.id]) {
        silSvg = art.silhouettes[target.id];
      } else {
        silSvg = '<div style="font-size:32px;">❓</div>';
      }

      const iconWrapper = document.getElementById(`target-icon-${i}`) || slot.querySelector('.target-silhouette-wrapper');
      const nameEl = document.getElementById(`target-name-${i}`) || slot.querySelector('.target-name');

      if (iconWrapper) {
        iconWrapper.innerHTML = silSvg;
      }

      if (nameEl) {
        nameEl.textContent = target.arabicName || target.name || '';
      }

      if (isClaimed) {
        slot.classList.add('claimed');
      } else {
        slot.classList.remove('claimed');
      }
    }
  }

  /**
   * Update Top Bar 4 Stars Progress
   */
  function updateStarsBar() {
    const count = claimedTargetIds.size;
    for (let i = 1; i <= 4; i++) {
      const starSlot = document.getElementById(`star-${i}`);
      if (starSlot) {
        const svg = starSlot.querySelector('svg');
        if (i <= count) {
          starSlot.classList.add('filled');
          if (svg) {
            svg.innerHTML = '<path fill="#FACC15" stroke="#EAB308" stroke-width="1.5" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>';
          }
        } else {
          starSlot.classList.remove('filled');
          if (svg) {
            svg.innerHTML = '<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" class="star-empty"/>';
          }
        }
      }
    }
  }

  /**
   * Claim Target Action (triggered manually via clicking lens target or claim button)
   * Updates silhouettes & stars immediately without interrupting gameplay.
   * Educational feedback is shown at the end of the map!
   */
  function handleClaimTarget(target) {
    if (!target || claimedTargetIds.has(target.id)) return;

    claimedTargetIds.add(target.id);

    if (window.MagnifierEngine) {
      window.MagnifierEngine.markTargetClaimed(target.id);
    }

    // Update visuals
    updateSilhouettesPanel();
    updateStarsBar();

    // If all 4 targets in this map are found, show end-of-map educational feedback + victory
    if (claimedTargetIds.size >= 4) {
      setTimeout(() => {
        showVictoryModal();
      }, 450);
    }
  }

  /**
   * Show Discovery Card Modal
   */
  function showDiscoveryCard(target) {
    const modal = document.getElementById('discovery-modal');
    const imgBox = document.getElementById('discovery-img-box');
    const titleEl = document.getElementById('discovery-title');
    const descEl = document.getElementById('discovery-desc');
    const okBtn = document.getElementById('btn-discovery-ok');
    const art = getArtwork();

    if (!modal) return;

    let targetSvg = '';
    if (art && typeof art.getDiscoveryCardArt === 'function') {
      targetSvg = art.getDiscoveryCardArt(target.id, 120);
    } else if (art && typeof art.getTarget === 'function') {
      targetSvg = art.getTarget(target.id, { mode: 'zoom' });
    } else if (art && typeof art.getTargetSvg === 'function') {
      targetSvg = art.getTargetSvg(target.id, true);
    } else if (art && art.targets && art.targets[target.id]) {
      targetSvg = art.targets[target.id].zoomed || art.targets[target.id];
    }

    if (imgBox) {
      imgBox.innerHTML = targetSvg || '<div style="font-size:64px;">✨</div>';
    }
    if (titleEl) {
      titleEl.textContent = target.arabicName || target.name;
    }
    if (descEl) {
      descEl.textContent = target.discoveryText || target.text || '';
    }

    modal.classList.add('active');

    if (okBtn && typeof okBtn.focus === 'function') {
      okBtn.focus();
    }
  }

  /**
   * Close Discovery Card Modal
   */
  function closeDiscoveryCard() {
    const modal = document.getElementById('discovery-modal');
    if (modal) {
      modal.classList.remove('active');
    }

    if (window.AudioManager) {
      window.AudioManager.playClick();
    }

    // Check if level completed after dismissing discovery card
    if (claimedTargetIds.size >= 4) {
      setTimeout(() => {
        showVictoryModal();
      }, 400);
    }
  }

  /**
   * Show Victory Modal on Level Completion
   */
  function showVictoryModal() {
    const modal = document.getElementById('victory-modal');
    const titleEl = document.getElementById('victory-title');
    const descEl = document.getElementById('victory-desc');
    const nextBtn = document.getElementById('btn-next-level');
    const replayBtn = document.getElementById('btn-replay-level');

    if (!modal) return;

    if (window.AudioManager) {
      window.AudioManager.playVictory();
    }

    if (window.ParticleSystem) {
      window.ParticleSystem.burstConfetti(640, 360, 70);
      setTimeout(() => {
        window.ParticleSystem.burstConfetti(440, 260, 50);
        window.ParticleSystem.burstConfetti(840, 260, 50);
      }, 350);
    }

    if (titleEl) {
      if (currentLevelId === 3) {
        titleEl.textContent = '🎉 وسام المستكشف العبقري!';
      } else {
        titleEl.textContent = 'أحسنت يا مستكشف! 🎉';
      }
    }

    if (descEl) {
      if (currentLevelId === 3) {
        descEl.textContent = 'مبروك! لقد أتممت جميع البيئات الاستكشافية واكتشفت كل الأسرار الدقيقة!';
      } else {
        descEl.textContent = 'لقد اكتشفت جميع العناصر المخفية في هذه البيئة بنجاح!';
      }
    }

    // End-of-map educational feedback (1: Sun Safety, 2: Holding Handle, 3: Magnifier Usage)
    const feedbackBox = document.getElementById('victory-feedback-box');
    if (feedbackBox) {
      const fbAssets = (window.GAME_ASSETS && window.GAME_ASSETS.feedback) || {};
      const feedbacks = {
        1: {
          title: '☀️ قاعدة الأمان: احذر من الشمس!',
          text: 'لا ننظر أبداً إلى الشمس بالعدسة المكبرة لأنها تجمع الأشعة وقد تؤذي أعيننا!',
          img: fbAssets.sun_safety || 'assets/feedback_sun_safety.png'
        },
        2: {
          title: '✋ كيف نمسك العدسة بشكل صحيح؟',
          text: 'نمسك العدسة المكبرة من المقبض الخشبي دائماً، ولا نلمس الزجاج بأيدينا حتى يبقى نظيفاً وواضحاً!',
          img: fbAssets.hold_handle || 'assets/feedback_hold_handle.png'
        },
        3: {
          title: '🔍 كيف تعمل العدسة المكبرة؟',
          text: 'العدسة المكبرة تُظهر الأشياء الصغيرة بحجم كبير وواضح لنرى تفاصيلها الدقيقة التي لا نراها بالعين فقط!',
          img: fbAssets.magnifier_zoom || 'assets/feedback_magnifier_zoom.png'
        }
      };
      const fb = feedbacks[currentLevelId] || feedbacks[1];
      feedbackBox.innerHTML = `
        <div class="victory-feedback-art"></div>
        <div class="victory-feedback-text">
          <h3>${fb.title}</h3>
          <p>${fb.text}</p>
        </div>
      `;
      const artContainer = feedbackBox.querySelector('.victory-feedback-art');
      if (artContainer) {
        const imgEl = document.createElement('img');
        imgEl.src = fb.img;
        imgEl.alt = fb.title;
        imgEl.style.cssText = 'width:100%;height:100%;object-fit:contain;border-radius:10px;';
        artContainer.appendChild(imgEl);
      }
    }

    // Next Level button logic
    if (nextBtn) {
      if (currentLevelId < 3 && !isStandalone) {
        nextBtn.style.display = 'inline-flex';
        nextBtn.textContent = 'المرحلة التالية ➔';
      } else {
        nextBtn.style.display = 'none';
      }
    }

    if (replayBtn) {
      replayBtn.textContent = currentLevelId === 3 ? 'اللعب من جديد ↺' : 'إعادة اللعب ↺';
    }

    modal.classList.add('active');
  }

  /**
   * Close Victory Modal
   */
  function closeVictoryModal() {
    const modal = document.getElementById('victory-modal');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  /**
   * Hint Button Action
   */
  function handleHint() {
    if (window.AudioManager) {
      window.AudioManager.playClick();
      window.AudioManager.playHint();
    }

    // Find first unclaimed target
    const targets = currentLevelData.targets || [];
    const unclaimed = targets.find(t => !claimedTargetIds.has(t.id));
    if (!unclaimed) return;

    let lensPos = { x: 640, y: 360 };
    if (window.MagnifierEngine) {
      lensPos = window.MagnifierEngine.getPosition();
    }

    if (window.ParticleSystem) {
      window.ParticleSystem.triggerHintPulse(unclaimed.x, unclaimed.y, lensPos.x, lensPos.y);
    }

    // Subtle bounce on side silhouette
    const slot = (typeof document !== 'undefined' && document.querySelector)
      ? document.querySelector(`#targets-panel [data-target-id="${unclaimed.id}"]`)
      : null;
    if (slot) {
      slot.classList.add('collectBounce');
      setTimeout(() => slot.classList.remove('collectBounce'), 600);
    }
  }

  /**
   * Sun Safety Easter Egg Modal (Level 1)
   */
  function showSunAlert(message) {
    const modal = document.getElementById('sun-alert');
    const textEl = document.getElementById('sun-alert-text');
    if (!modal) return;

    if (textEl) {
      textEl.textContent = message || 'أوعى يا بطل! مينفعش نبص للشمس بالعدسة المكبرة عشان عينينا متتأذيش!';
    }

    modal.classList.add('active');
  }

  function closeSunAlert() {
    const modal = document.getElementById('sun-alert');
    if (modal) {
      modal.classList.remove('active');
    }
    if (window.AudioManager) {
      window.AudioManager.playClick();
    }
  }

  /**
   * Level Switcher Modal
   */
  function showLevelSwitcher() {
    const modal = document.getElementById('level-modal');
    if (modal) {
      modal.classList.add('active');
    }
    if (window.AudioManager) {
      window.AudioManager.playClick();
    }
  }

  function hideLevelSwitcher() {
    const modal = document.getElementById('level-modal');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  /**
   * Reset Current Level Progress
   */
  function resetCurrentLevel() {
    if (window.AudioManager) {
      window.AudioManager.playClick();
    }
    claimedTargetIds.clear();
    if (window.MagnifierEngine) {
      window.MagnifierEngine.setLevel(currentLevelData);
    }
    updateSilhouettesPanel();
    updateStarsBar();
    closeAllModals();
  }

  /**
   * Sound Toggle
   */
  function toggleSound() {
    if (!window.AudioManager) return;
    const isMuted = window.AudioManager.toggleMute();
    updateSoundButton(isMuted);
    if (!isMuted) {
      window.AudioManager.playClick();
    }
  }

  function updateSoundButton(isMuted) {
    const btn = document.getElementById('btn-sound');
    const iconOn = document.getElementById('icon-sound-on');
    const iconOff = document.getElementById('icon-sound-off');

    if (btn) {
      btn.classList.toggle('is-muted', isMuted);
      btn.setAttribute('aria-label', isMuted ? 'تشغيل الصوت' : 'كتم الصوت');
    }
    if (iconOn && iconOff) {
      iconOn.style.display = isMuted ? 'none' : 'block';
      iconOff.style.display = isMuted ? 'block' : 'none';
    }
  }

  function closeAllModals() {
    ['discovery-modal', 'victory-modal', 'level-modal'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('active');
      }
    });
    const sunAlert = document.getElementById('sun-alert');
    if (sunAlert) {
      sunAlert.classList.remove('active');
    }
  }

  /**
   * Setup UI Event Listeners
   */
  function setupUIListeners() {
    // Top Bar Buttons
    const btnHome = document.getElementById('btn-home');
    if (btnHome) btnHome.addEventListener('click', showLevelSwitcher);

    const btnReset = document.getElementById('btn-reset');
    if (btnReset) btnReset.addEventListener('click', resetCurrentLevel);

    const btnSound = document.getElementById('btn-sound');
    if (btnSound) btnSound.addEventListener('click', toggleSound);

    const btnHint = document.getElementById('btn-hint');
    if (btnHint) btnHint.addEventListener('click', handleHint);

    // Discovery Modal OK button
    const btnDiscoveryOk = document.getElementById('btn-discovery-ok');
    if (btnDiscoveryOk) btnDiscoveryOk.addEventListener('click', closeDiscoveryCard);

    // Sun Alert OK button
    const btnSunAlertOk = document.getElementById('btn-sun-alert-ok');
    if (btnSunAlertOk) btnSunAlertOk.addEventListener('click', closeSunAlert);

    // Level Switcher Buttons & Cards
    const btnCloseLevels = document.getElementById('btn-close-levels');
    if (btnCloseLevels) btnCloseLevels.addEventListener('click', hideLevelSwitcher);

    for (let lvl = 1; lvl <= 3; lvl++) {
      const card = document.getElementById(`level-card-${lvl}`);
      if (card) {
        card.addEventListener('click', () => {
          hideLevelSwitcher();
          loadLevel(lvl);
        });
      }
    }

    // Victory Modal Buttons
    const btnNextLevel = document.getElementById('btn-next-level');
    if (btnNextLevel) {
      btnNextLevel.addEventListener('click', () => {
        closeVictoryModal();
        if (currentLevelId < 3) {
          loadLevel(currentLevelId + 1);
        } else {
          loadLevel(1);
        }
      });
    }

    const btnReplayLevel = document.getElementById('btn-replay-level');
    if (btnReplayLevel) {
      btnReplayLevel.addEventListener('click', () => {
        closeVictoryModal();
        resetCurrentLevel();
      });
    }

    // Prevent context menu on touch long press
    if (stageEl) {
      stageEl.addEventListener('contextmenu', e => e.preventDefault());
    }
  }

  /**
   * App Bootstrap
   */
  function init() {
    const query = getQueryParams();
    isStandalone = query.isStandalone;

    setupStageScaling();

    // Initialize subsystems
    if (window.ParticleSystem) {
      window.ParticleSystem.init();
    }

    if (window.MagnifierEngine) {
      window.MagnifierEngine.init({
        stageEl: document.getElementById('game-stage'),
        magnifierEl: document.getElementById('magnifier'),
        lensViewEl: document.getElementById('lens-view'),
        lensContentEl: document.getElementById('lens-content'),
        lensHandleEl: document.getElementById('lens-handle'),
        claimBtnEl: document.getElementById('claim-btn'),
        dragHintEl: document.getElementById('drag-hint'),
        onClaim: handleClaimTarget,
        onSunEncounter: showSunAlert
      });
    }

    setupUIListeners();

    if (window.AudioManager) {
      updateSoundButton(window.AudioManager.isMuted());
    }

    // Load initial level immediately without blocking splash
    loadLevel(query.startLevel);
  }

  // Auto initialize on DOM ready
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  // Export App API
  window.GameApp = {
    init,
    loadLevel,
    resetCurrentLevel,
    claimTarget: handleClaimTarget,
    triggerHint: handleHint,
    toggleSound,
    showLevelSwitcher,
    hideLevelSwitcher,
    showDiscoveryCard,
    closeDiscoveryCard,
    showVictoryModal,
    closeVictoryModal,
    showSunAlert,
    closeSunAlert
  };
})();
