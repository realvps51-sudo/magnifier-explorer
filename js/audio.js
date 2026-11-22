/**
 * audio.js - Web Audio API Sound Synthesizer for "العدسات المكبرة"
 * Zero external dependencies. Safe AudioContext resume on user interaction.
 */

(function () {
  'use strict';

  // Safe storage helper for restricted iframes
  const memoryStorage = {};
  function safeGetItem(key) {
    try {
      if (window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      // Fallback
    }
    return memoryStorage[key] || null;
  }

  function safeSetItem(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (e) {
      // Fallback
    }
    memoryStorage[key] = String(value);
  }

  let audioCtx = null;
  let isMuted = safeGetItem('magnifier_game_muted') === 'true';

  // Lazy initialize AudioContext on user gesture
  function getAudioContext() {
    if (!audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        try {
          audioCtx = new AudioCtxClass();
        } catch (e) {
          console.warn('AudioContext creation failed:', e);
        }
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Auto unlock audio on any first interaction
  const unlockEvents = ['pointerdown', 'touchstart', 'click', 'keydown'];
  function unlockListener() {
    getAudioContext();
    if (typeof window !== 'undefined' && window.removeEventListener) {
      unlockEvents.forEach(evt => window.removeEventListener(evt, unlockListener, { capture: true }));
    }
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    unlockEvents.forEach(evt => window.addEventListener(evt, unlockListener, { capture: true, passive: true }));
  }

  /**
   * Play crystal shimmering sparkle chime (entering proximity)
   */
  function playSparkle() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [1760, 2093, 2637, 3520]; // A6, C7, E7, A7

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);

      gain.gain.setValueAtTime(0, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.35);
    });
  }

  /**
   * Play joyful upward major arpeggio + celebration bells (manual claim)
   */
  function playClaim() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Major chord arpeggio: C5, E5, G5, C6, E6
    const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51];

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === chord.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);

      gain.gain.setValueAtTime(0, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.6);
    });

    // Subtly layered warm bell tone
    const bellOsc = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bellOsc.type = 'sine';
    bellOsc.frequency.setValueAtTime(1046.50, now + 0.28);
    bellGain.gain.setValueAtTime(0.09, now + 0.28);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    bellOsc.connect(bellGain);
    bellGain.connect(ctx.destination);
    bellOsc.start(now + 0.28);
    bellOsc.stop(now + 0.9);
  }

  /**
   * Play gentle ascending pulse chime (hint button)
   */
  function playHint() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.25);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.48);

    // Second harmonic echo
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880, now + 0.12);
    osc2.frequency.exponentialRampToValueAtTime(1100, now + 0.35);

    gain2.gain.setValueAtTime(0, now + 0.12);
    gain2.gain.linearRampToValueAtTime(0.07, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.start(now + 0.12);
    osc2.stop(now + 0.55);
  }

  /**
   * Play friendly, cartoon warning wobble (sun safety easter egg)
   */
  function playWarning() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Friendly cartoon boing/wobble tone: 320Hz down to 200Hz
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.38);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.48);

    // Second gentle bounce
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(260, now + 0.18);
    osc2.frequency.exponentialRampToValueAtTime(160, now + 0.48);

    gain2.gain.setValueAtTime(0, now + 0.18);
    gain2.gain.linearRampToValueAtTime(0.1, now + 0.22);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.start(now + 0.18);
    osc2.stop(now + 0.58);
  }

  /**
   * Play victory celebration fanfare (level complete)
   */
  function playVictory() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Fanfare progression: G4, C5, E5, G5, long sustained high C6 chord
    const sequence = [
      { freq: 392.00, time: 0.00, dur: 0.15 }, // G4
      { freq: 523.25, time: 0.16, dur: 0.15 }, // C5
      { freq: 659.25, time: 0.32, dur: 0.15 }, // E5
      { freq: 783.99, time: 0.48, dur: 0.32 }, // G5
      { freq: 1046.50, time: 0.82, dur: 1.10 }, // C6 (grand finish)
      { freq: 659.25, time: 0.82, dur: 1.10 }  // E5 harmonic
    ];

    sequence.forEach(item => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = item.dur > 0.5 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(item.freq, now + item.time);

      gain.gain.setValueAtTime(0, now + item.time);
      gain.gain.linearRampToValueAtTime(0.15, now + item.time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + item.time + item.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + item.time);
      osc.stop(now + item.time + item.dur + 0.05);
    });
  }

  /**
   * Play short, satisfying button click pop
   */
  function playClick() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * Toggle mute state
   */
  function toggleMute() {
    isMuted = !isMuted;
    safeSetItem('magnifier_game_muted', String(isMuted));
    return isMuted;
  }

  function setMuted(muted) {
    isMuted = !!muted;
    safeSetItem('magnifier_game_muted', String(isMuted));
    return isMuted;
  }

  function getIsMuted() {
    return isMuted;
  }

  // Export to global namespace
  window.AudioManager = {
    init: getAudioContext,
    playSparkle,
    playClaim,
    playHint,
    playWarning,
    playVictory,
    playClick,
    toggleMute,
    setMuted,
    isMuted: getIsMuted
  };
})();
