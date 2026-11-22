/**
 * magnifier.js - Dual-Layer Optical Magnifier Engine for "العدسات المكبرة"
 * Strict drag-only controls, 2.4x optical zoom math, proximity sparkling,
 * manual claim triggers, and Level 1 sun safety interaction.
 */

(function () {
  'use strict';

  // Constants per Plan.md
  const STAGE_WIDTH = 1280;
  const STAGE_HEIGHT = 720;
  const LENS_RADIUS = 105; // 210px diameter / 2
  const ZOOM_FACTOR = 2.4;
  const PROXIMITY_RADIUS = 90;

  let stageEl = null;
  let magnifierEl = null;
  let lensViewEl = null;
  let lensContentEl = null;
  let lensFrameEl = null;
  let claimBtnEl = null;
  let dragHintEl = null;

  // State
  let lx = 560;
  let ly = 380;
  let isDragging = false;
  let hasDraggedOnce = false;
  let pointerId = null;
  let grabOffsetX = 0;
  let grabOffsetY = 0;

  let currentLevel = null;
  let targets = []; // List of targets in current level
  let activeSparklingTarget = null;
  let sunWarningActive = false;
  let sunWarningCooldown = false;

  // Callbacks
  let callbacks = {
    onProximityEnter: null,
    onProximityLeave: null,
    onClaim: null,
    onSunEncounter: null
  };

  /**
   * Convert PointerEvent client coords to virtual 1280x720 stage coords
   */
  function getStageCoords(e) {
    if (!stageEl) return { x: e.clientX, y: e.clientY };
    const rect = stageEl.getBoundingClientRect();
    const scale = rect.width / STAGE_WIDTH;
    const x = (e.clientX - rect.left) / (scale || 1);
    const y = (e.clientY - rect.top) / (scale || 1);
    return { x, y };
  }

  /**
   * Apply Plan.md dual-layer optical zoom transformation:
   * translate(calc(105px - lx * 2.4), calc(105px - ly * 2.4)) scale(2.4)
   */
  function updateLensTransform() {
    if (!magnifierEl || !lensContentEl) return;

    // Position outer magnifier container (centered at lx, ly)
    magnifierEl.style.left = `${lx - LENS_RADIUS}px`;
    magnifierEl.style.top = `${ly - LENS_RADIUS}px`;

    // Dynamic Claim Button placement (Right half -> Button on LEFT; Left half -> Button on RIGHT)
    updateClaimButtonPlacement();

    // Apply exact Plan.md formula to inner zoomed duplicate scene
    const tx = LENS_RADIUS - lx * ZOOM_FACTOR;
    const ty = LENS_RADIUS - ly * ZOOM_FACTOR;

    lensContentEl.style.transformOrigin = '0 0';
    lensContentEl.style.transform = `translate(${tx}px, ${ty}px) scale(${ZOOM_FACTOR})`;

    // Check proximity to targets and sun
    checkProximity();
    checkSunSafety();
  }

  /**
   * Check distance to unclaimed targets. STRICT NO AUTO-CLAIM!
   */
  function checkProximity() {
    if (!targets || targets.length === 0) return;

    let nearestTarget = null;
    let minDistance = Infinity;

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      if (t.claimed) continue;

      const dist = Math.hypot(lx - t.x, ly - t.y);
      const radius = t.radius ? Math.max(PROXIMITY_RADIUS, t.radius + 35) : PROXIMITY_RADIUS;

      if (dist <= radius && dist < minDistance) {
        minDistance = dist;
        nearestTarget = t;
      }
    }

    if (nearestTarget) {
      if (activeSparklingTarget !== nearestTarget) {
        if (activeSparklingTarget && callbacks.onProximityLeave) {
          callbacks.onProximityLeave(activeSparklingTarget);
        }

        activeSparklingTarget = nearestTarget;

        // Visual and audio trigger
        if (window.AudioManager) {
          window.AudioManager.playSparkle();
        }
        if (window.ParticleSystem) {
          window.ParticleSystem.startSparkles(nearestTarget.x, nearestTarget.y, 45);
        }

        // Show "اكتشف!" pill button
        showClaimButton(nearestTarget);

        // Highlight target elements
        setTargetSparklingStyle(nearestTarget.id, true);

        if (callbacks.onProximityEnter) {
          callbacks.onProximityEnter(nearestTarget);
        }
      }
    } else {
      if (activeSparklingTarget) {
        const prevTarget = activeSparklingTarget;
        activeSparklingTarget = null;

        if (window.ParticleSystem) {
          window.ParticleSystem.stopSparkles();
        }

        hideClaimButton();
        setTargetSparklingStyle(prevTarget.id, false);

        if (callbacks.onProximityLeave) {
          callbacks.onProximityLeave(prevTarget);
        }
      }
    }
  }

  /**
   * Sun safety interaction in Level 1
   */
  function checkSunSafety() {
    if (!currentLevel || !currentLevel.sun) return;

    const sun = currentLevel.sun;
    const dist = Math.hypot(lx - sun.x, ly - sun.y);

    if (dist <= (sun.radius || 80)) {
      if (!sunWarningActive && !sunWarningCooldown) {
        sunWarningActive = true;
        sunWarningCooldown = true;

        triggerSunWarning();

        setTimeout(() => {
          sunWarningCooldown = false;
        }, 2500);
      }
    } else {
      sunWarningActive = false;
    }
  }

  function triggerSunWarning() {
    if (magnifierEl) {
      magnifierEl.classList.remove('shake-warning');
      void magnifierEl.offsetWidth; // Force reflow
      magnifierEl.classList.add('shake-warning');
      setTimeout(() => {
        if (magnifierEl) magnifierEl.classList.remove('shake-warning');
      }, 700);
    }

    if (lensViewEl) {
      lensViewEl.style.boxShadow = 'inset 0 0 40px rgba(239, 68, 68, 0.8), 0 0 35px rgba(239, 68, 68, 0.7)';
      setTimeout(() => {
        if (lensViewEl) {
          lensViewEl.style.boxShadow = '';
        }
      }, 1200);
    }

    if (window.AudioManager) {
      window.AudioManager.playWarning();
    }

    const msg = currentLevel?.sun?.warningText || currentLevel?.sun?.warningMessage ||
      'أوعى يا بطل! مينفعش نبص للشمس بالعدسة المكبرة عشان عينينا متتأذيش!';
    if (callbacks.onSunEncounter) {
      callbacks.onSunEncounter(msg);
    }
  }

  function updateClaimButtonPlacement() {
    if (!claimBtnEl) return;
    if (lx > STAGE_WIDTH / 2) {
      claimBtnEl.classList.add('position-left');
      claimBtnEl.classList.remove('position-right');
    } else {
      claimBtnEl.classList.add('position-right');
      claimBtnEl.classList.remove('position-left');
    }
  }

  function showClaimButton(target) {
    if (!claimBtnEl) return;
    updateClaimButtonPlacement();
    claimBtnEl.classList.add('visible');
    claimBtnEl.style.opacity = '1';
    claimBtnEl.style.pointerEvents = 'auto';
    claimBtnEl.setAttribute('data-target-id', target.id);
  }

  function hideClaimButton() {
    if (!claimBtnEl) return;
    claimBtnEl.classList.remove('visible');
    claimBtnEl.style.opacity = '0';
    claimBtnEl.style.pointerEvents = 'none';
    claimBtnEl.removeAttribute('data-target-id');
  }

  function setTargetSparklingStyle(targetId, sparkling) {
    const selector = `[data-target-id="${targetId}"]`;
    const els = document.querySelectorAll(selector);
    els.forEach(el => {
      const aura = el.querySelector('.target-glow-aura');
      if (sparkling) {
        el.classList.add('target-sparkling');
        if (aura) {
          aura.setAttribute('opacity', '0.9');
          aura.setAttribute('stroke-width', '6');
        }
      } else {
        el.classList.remove('target-sparkling');
        if (aura) {
          aura.setAttribute('opacity', '0');
        }
      }
    });
  }

  /**
   * Pointer Events: Drag-Only control on mouse and touch/smartboard
   * Works smoothly on handle, rim, and glass!
   */
  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;

    if (claimBtnEl && (e.target === claimBtnEl || claimBtnEl.contains(e.target))) {
      return;
    }

    isDragging = true;
    pointerId = e.pointerId;

    const stagePos = getStageCoords(e);
    grabOffsetX = stagePos.x - lx;
    grabOffsetY = stagePos.y - ly;

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp, { passive: false });
    window.addEventListener('pointercancel', onPointerUp, { passive: false });

    if (magnifierEl) {
      magnifierEl.classList.add('is-dragging');
    }

    if (!hasDraggedOnce) {
      hasDraggedOnce = true;
      if (dragHintEl) {
        dragHintEl.classList.add('hidden');
      }
    }

    if (window.AudioManager) {
      window.AudioManager.init();
    }

    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!isDragging) return;

    const stagePos = getStageCoords(e);
    const newLx = stagePos.x - grabOffsetX;
    const newLy = stagePos.y - grabOffsetY;

    // Keep lens inside virtual stage
    lx = Math.max(LENS_RADIUS, Math.min(STAGE_WIDTH - LENS_RADIUS, newLx));
    ly = Math.max(LENS_RADIUS, Math.min(STAGE_HEIGHT - LENS_RADIUS, newLy));

    updateLensTransform();
    e.preventDefault();
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    pointerId = null;

    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);

    if (magnifierEl) {
      magnifierEl.classList.remove('is-dragging');
    }
  }

  /**
   * Manual Claim Handler: triggered by clicking the "اكتشف!" pill
   * or clicking the sparkling target inside the lens.
   */
  function handleClaimAction(e) {
    if (e) e.stopPropagation();

    if (!activeSparklingTarget) return;

    const targetToClaim = activeSparklingTarget;
    activeSparklingTarget = null;

    if (window.AudioManager) {
      window.AudioManager.playClaim();
    }
    if (window.ParticleSystem) {
      window.ParticleSystem.stopSparkles();
      window.ParticleSystem.burstConfetti(targetToClaim.x, targetToClaim.y, 60);
    }

    hideClaimButton();
    setTargetSparklingStyle(targetToClaim.id, false);

    targetToClaim.claimed = true;

    if (callbacks.onClaim) {
      callbacks.onClaim(targetToClaim);
    }
  }

  function init(config = {}) {
    stageEl = config.stageEl || document.getElementById('game-stage');
    magnifierEl = config.magnifierEl || document.getElementById('magnifier');
    lensViewEl = config.lensViewEl || document.getElementById('lens-view');
    lensContentEl = config.lensContentEl || document.getElementById('lens-content');
    lensFrameEl = config.lensFrameEl || document.getElementById('lens-frame');
    claimBtnEl = config.claimBtnEl || document.getElementById('claim-btn');
    dragHintEl = config.dragHintEl || document.getElementById('drag-hint');

    callbacks.onProximityEnter = config.onProximityEnter || null;
    callbacks.onProximityLeave = config.onProximityLeave || null;
    callbacks.onClaim = config.onClaim || null;
    callbacks.onSunEncounter = config.onSunEncounter || null;

    if (magnifierEl) {
      magnifierEl.addEventListener('pointerdown', onPointerDown, { passive: false });
    }

    if (claimBtnEl) {
      claimBtnEl.addEventListener('click', handleClaimAction);
      claimBtnEl.addEventListener('pointerup', handleClaimAction);
    }

    if (lensViewEl) {
      lensViewEl.addEventListener('click', (e) => {
        if (activeSparklingTarget) {
          handleClaimAction(e);
        }
      });
    }

    lx = 560;
    ly = 380;
    hasDraggedOnce = false;
    updateLensTransform();
  }

  function setLevel(levelData) {
    currentLevel = levelData;
    targets = (levelData.targets || []).map(t => ({
      ...t,
      claimed: false
    }));
    activeSparklingTarget = null;
    sunWarningActive = false;
    sunWarningCooldown = false;

    lx = levelData.initialLensPos?.x || 560;
    ly = levelData.initialLensPos?.y || 380;

    hideClaimButton();
    updateLensTransform();

    if (dragHintEl) {
      dragHintEl.classList.remove('hidden');
      hasDraggedOnce = false;
    }
  }

  function resetPosition() {
    lx = currentLevel?.initialLensPos?.x || 560;
    ly = currentLevel?.initialLensPos?.y || 380;
    activeSparklingTarget = null;
    hideClaimButton();
    updateLensTransform();
  }

  function markTargetClaimed(targetId) {
    const t = targets.find(item => item.id === targetId);
    if (t) {
      t.claimed = true;
      if (activeSparklingTarget && activeSparklingTarget.id === targetId) {
        activeSparklingTarget = null;
        hideClaimButton();
        if (window.ParticleSystem) {
          window.ParticleSystem.stopSparkles();
        }
      }
    }
  }

  function getPosition() {
    return { x: lx, y: ly };
  }

  window.MagnifierEngine = {
    init,
    setLevel,
    resetPosition,
    updateLensTransform,
    markTargetClaimed,
    getPosition,
    claimActiveTarget: handleClaimAction
  };
})();
