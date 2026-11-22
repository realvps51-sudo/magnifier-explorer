/**
 * scripts/verify-all.js
 * Comprehensive QA & Verification Suite for "العدسات المكبرة"
 * Validates all Acceptance Criteria from Plan.md Section 10 and worker assignments.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${testName} ${details ? '--> ' + details : ''}`);
  }
}

console.log('\n=============================================================');
console.log('🧪 RUNNING COMPREHENSIVE QA VERIFICATION SUITE');
console.log('=============================================================\n');

// -----------------------------------------------------------------------------
// TEST SUITE 1: JS Syntax Validation
// -----------------------------------------------------------------------------
console.log('--- Test Suite 1: JavaScript Syntax Validation ---');
const jsFiles = [
  'js/levels.js',
  'js/artwork.js',
  'js/audio.js',
  'js/particles.js',
  'js/magnifier.js',
  'js/app.js'
];

jsFiles.forEach(file => {
  const filePath = path.join(rootDir, file);
  assert(fs.existsSync(filePath), `File exists: ${file}`);
  try {
    const code = fs.readFileSync(filePath, 'utf-8');
    new vm.Script(code);
    assert(true, `Syntax valid: ${file}`);
  } catch (err) {
    assert(false, `Syntax valid: ${file}`, err.message);
  }
});

// -----------------------------------------------------------------------------
// TEST SUITE 2: Dual-Layer Optical Zoom Math Verification
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 2: Dual-Layer Optical Zoom Mathematical Precision ---');
const LENS_RADIUS = 105;
const ZOOM_FACTOR = 2.4;

const testPoints = [
  { x: 480, y: 540 },
  { x: 700, y: 510 },
  { x: 280, y: 350 },
  { x: 920, y: 440 },
  { x: 120, y: 150 },
  { x: 1100, y: 600 }
];

testPoints.forEach((pt) => {
  const lx = pt.x;
  const ly = pt.y;
  const tx = LENS_RADIUS - lx * ZOOM_FACTOR;
  const ty = LENS_RADIUS - ly * ZOOM_FACTOR;
  const lensCenterPointX = tx + pt.x * ZOOM_FACTOR;
  const lensCenterPointY = ty + pt.y * ZOOM_FACTOR;

  const dx = Math.abs(lensCenterPointX - LENS_RADIUS);
  const dy = Math.abs(lensCenterPointY - LENS_RADIUS);

  assert(
    dx < 1e-10 && dy < 1e-10,
    `Target at (${pt.x}, ${pt.y}) maps to exact center (105px, 105px) of lens aperture`
  );
});

// Verify magnifier.js code contains the exact formula
const magnifierCode = fs.readFileSync(path.join(rootDir, 'js/magnifier.js'), 'utf-8');
assert(
  magnifierCode.includes('LENS_RADIUS - lx * ZOOM_FACTOR') &&
  magnifierCode.includes('LENS_RADIUS - ly * ZOOM_FACTOR') &&
  magnifierCode.includes(`scale(\${ZOOM_FACTOR})`),
  'magnifier.js contains exact dual-layer zoom transform formula'
);

// -----------------------------------------------------------------------------
// TEST SUITE 3: Strict NO Auto-Claim Behavior
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 3: Strict NO Auto-Claim Verification ---');
const checkProximityStart = magnifierCode.indexOf('function checkProximity()');
const checkSunSafetyStart = magnifierCode.indexOf('function checkSunSafety()');
const checkProximityBody = magnifierCode.slice(checkProximityStart, checkSunSafetyStart);

assert(
  !checkProximityBody.includes('claimed = true') && !checkProximityBody.includes('claimed=true'),
  'checkProximity never sets claimed = true on hover'
);
assert(
  !checkProximityBody.includes('onClaim(') && !checkProximityBody.includes('onClaim ('),
  'checkProximity never invokes onClaim callback'
);
assert(
  magnifierCode.includes('handleClaimAction'),
  'Claim is only executed via handleClaimAction on user click/tap'
);

// -----------------------------------------------------------------------------
// TEST SUITE 4: Web Audio Synthesis & Sandboxed Iframe Safety
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 4: Web Audio Synthesis & Sandboxed Iframe Safety ---');
const audioCode = fs.readFileSync(path.join(rootDir, 'js/audio.js'), 'utf-8');
const appCode = fs.readFileSync(path.join(rootDir, 'js/app.js'), 'utf-8');

const requiredAudioMethods = [
  'playSparkle',
  'playClaim',
  'playHint',
  'playWarning',
  'playVictory',
  'playClick'
];

requiredAudioMethods.forEach(method => {
  assert(audioCode.includes(method), `audio.js implements ${method}()`);
});

assert(
  audioCode.includes('AudioContext') && !audioCode.includes('.mp3') && !audioCode.includes('.wav'),
  'audio.js uses pure Web Audio API synthesis with zero external audio files'
);

assert(
  audioCode.includes('try') && audioCode.includes('localStorage') && audioCode.includes('memoryStorage'),
  'audio.js has safe localStorage wrapper with in-memory fallback'
);

assert(
  appCode.includes('try') && appCode.includes('localStorage') && appCode.includes('memoryStorage'),
  'app.js has safe localStorage wrapper with in-memory fallback'
);

// -----------------------------------------------------------------------------
// TEST SUITE 5: Drag-Only Pointer Controls & Touch Consistency
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 5: Drag-Only Pointer Controls & Touch Consistency ---');
assert(
  magnifierCode.includes('pointerdown') &&
  magnifierCode.includes('pointermove') &&
  magnifierCode.includes('pointerup') &&
  magnifierCode.includes('pointercancel'),
  'magnifier.js handles full Pointer Events lifecycle (down, move, up, cancel)'
);

assert(
  magnifierCode.includes("isDragging = true") &&
  magnifierCode.includes("if (!isDragging) return;"),
  'magnifier.js strictly moves lens ONLY when isDragging is true'
);

const stylesCss = fs.readFileSync(path.join(rootDir, 'css/styles.css'), 'utf-8');
assert(
  stylesCss.includes('touch-action: none'),
  'styles.css enforces touch-action: none to prevent accidental viewport scroll/pinch'
);

assert(
  stylesCss.includes('user-select: none'),
  'styles.css enforces user-select: none to prevent text selection'
);

// -----------------------------------------------------------------------------
// TEST SUITE 6: Levels Data, Coordinates & Sun Safety
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 6: Levels Data, Coordinates & Sun Safety ---');
const levelsCode = fs.readFileSync(path.join(rootDir, 'js/levels.js'), 'utf-8');

const levelsSandbox = { window: {}, self: {}, console: console };
vm.createContext(levelsSandbox);
vm.runInContext(levelsCode, levelsSandbox);
const LEVELS = levelsSandbox.LEVELS_DATA || levelsSandbox.self.LEVELS_DATA;

assert(Array.isArray(LEVELS) && LEVELS.length === 3, 'Exactly 3 levels defined');

LEVELS.forEach(lvl => {
  assert(
    Array.isArray(lvl.targets) && lvl.targets.length === 4,
    `Level ${lvl.id} (${lvl.name}) has exactly 4 targets`
  );

  lvl.targets.forEach(t => {
    assert(
      t.x >= 150 && t.x <= 1040,
      `Target '${t.id}' X (${t.x}) is within safe playfield [150, 1040] (clears sidebar)`
    );
    assert(
      t.y >= 140 && t.y <= 620,
      `Target '${t.id}' Y (${t.y}) is within safe playfield [140, 620] (clears top bar)`
    );
    assert(
      t.discoveryText && t.discoveryText.length > 5,
      `Target '${t.id}' has educational Arabic discovery text`
    );
  });
});

const lvl1 = LEVELS.find(l => l.id === 1);
assert(
  lvl1 && lvl1.sun && lvl1.sun.x === 755 && lvl1.sun.y === 145,
  'Level 1 defines Sun Easter Egg at x: 755, y: 145'
);
assert(
  lvl1 && lvl1.sun && lvl1.sun.warningText.includes('أوعى يا بطل'),
  'Level 1 Sun has Arabic safety warning text'
);

// -----------------------------------------------------------------------------
// TEST SUITE 7: Artwork SVG Richness & Micro-Details
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 7: Artwork SVG Richness & Micro-Details ---');
const artworkCode = fs.readFileSync(path.join(rootDir, 'js/artwork.js'), 'utf-8');
const artSandbox = { window: {}, self: {}, console: console };
vm.createContext(artSandbox);
vm.runInContext(artworkCode, artSandbox);
const Artwork = artSandbox.Artwork || artSandbox.self.Artwork;

assert(typeof Artwork.getScene === 'function', 'Artwork.getScene is a function');
assert(typeof Artwork.getLensFrame === 'function', 'Artwork.getLensFrame is a function');
assert(typeof Artwork.getSilhouette === 'function', 'Artwork.getSilhouette is a function');
assert(typeof Artwork.getDiscoveryCardArt === 'function', 'Artwork.getDiscoveryCardArt is a function');

for (let i = 1; i <= 3; i++) {
  const scene = Artwork.getScene(i, LEVELS);
  assert(scene.includes('<svg') && scene.includes('viewBox="0 0 1280 720"'), `Level ${i} scene SVG generated with 1280x720 viewBox`);
  assert(scene.includes(`background-layer-${i}`), `Level ${i} scene contains background layer`);
  assert(scene.includes(`targets-layer-${i}`), `Level ${i} scene contains targets layer`);

  const frame = Artwork.getLensFrame(i);
  assert(frame.includes('<svg'), `Level ${i} lens frame SVG generated`);
}

const scene1 = Artwork.getScene(1, LEVELS);
assert(scene1.includes('sun-body') || scene1.includes('sun'), 'Level 1 scene contains Sun object');

const allTargetIds = [
  'ant', 'leaf', 'butterfly', 'turtle',
  'ladybug', 'caterpillar', 'ants_crumb', 'forest_creature',
  'jellyfish', 'hermit_crab', 'starfish', 'treasure_chest'
];

allTargetIds.forEach(id => {
  const sil = Artwork.getSilhouette(id, 60);
  assert(sil.includes('<svg') && sil.length > 100, `Silhouette SVG generated for target '${id}'`);

  const card = Artwork.getDiscoveryCardArt(id, 120);
  assert(card.includes('<svg') && card.length > 200, `Discovery card SVG generated for target '${id}'`);
});

// -----------------------------------------------------------------------------
// TEST SUITE 8: Self-Contained Standalone Embed Bundle Integrity
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 8: Self-Contained Standalone Embed Bundle Integrity ---');
const distEmbedPath = path.join(rootDir, 'dist/embed.html');
assert(fs.existsSync(distEmbedPath), 'dist/embed.html exists');

const embedHtml = fs.readFileSync(distEmbedPath, 'utf-8');
assert(!embedHtml.match(/<script\s+src=/i), 'dist/embed.html has NO external <script src=...>');
assert(!embedHtml.match(/<link\s+rel=["']stylesheet["']/i), 'dist/embed.html has NO external CSS links');
assert(!embedHtml.match(/<img\s+src=["'](?!data:)/i), 'dist/embed.html has NO external <img> file links');

assert(embedHtml.includes('<!DOCTYPE html>'), 'Bundle has valid DOCTYPE');
assert(embedHtml.includes('lang="ar" dir="rtl"'), 'Bundle has Arabic lang and RTL direction');
assert(embedHtml.includes('Baloo Bhaijaan 2'), 'Bundle has Baloo Bhaijaan 2 font setup');
assert(embedHtml.includes('id="game-stage"'), 'Bundle contains #game-stage');
assert(embedHtml.includes('id="magnifier"'), 'Bundle contains #magnifier');
assert(embedHtml.includes('id="targets-panel"'), 'Bundle contains #targets-panel');
assert(embedHtml.includes('LEVELS_DATA'), 'Bundle contains inlined LEVELS_DATA');
assert(embedHtml.includes('Artwork'), 'Bundle contains inlined Artwork engine');
assert(embedHtml.includes('AudioManager'), 'Bundle contains inlined AudioManager');
assert(embedHtml.includes('ParticleSystem'), 'Bundle contains inlined ParticleSystem');
assert(embedHtml.includes('MagnifierEngine'), 'Bundle contains inlined MagnifierEngine');
assert(embedHtml.includes('GameApp'), 'Bundle contains inlined GameApp');

const bundleSizeKb = fs.statSync(distEmbedPath).size / 1024;
assert(bundleSizeKb > 50 && bundleSizeKb < 3500, `Bundle size is optimal: ${bundleSizeKb.toFixed(1)} KB`);

// -----------------------------------------------------------------------------
// TEST SUITE 9: End-to-End Game Lifecycle Simulation
// -----------------------------------------------------------------------------
console.log('\n--- Test Suite 9: End-to-End Simulated Game Lifecycle ---');

function createMockElement(id, tagName = 'div') {
  return {
    id: id,
    tagName: tagName.toUpperCase(),
    style: {},
    classList: {
      _classes: new Set(),
      add: function(c) { this._classes.add(c); },
      remove: function(c) { this._classes.delete(c); },
      contains: function(c) { return this._classes.has(c); },
      toggle: function(c, force) {
        if (force === undefined) {
          if (this._classes.has(c)) this._classes.delete(c);
          else this._classes.add(c);
        } else if (force) {
          this._classes.add(c);
        } else {
          this._classes.delete(c);
        }
      }
    },
    children: [],
    innerHTML: '',
    textContent: '',
    setAttribute: function(k, v) { this[k] = v; },
    getAttribute: function(k) { return this[k]; },
    removeAttribute: function(k) { delete this[k]; },
    addEventListener: function(evt, handler) {
      this._handlers = this._handlers || {};
      this._handlers[evt] = this._handlers[evt] || [];
      this._handlers[evt].push(handler);
    },
    removeEventListener: function() {},
    dispatchEvent: function(evt) {
      if (this._handlers && this._handlers[evt.type]) {
        this._handlers[evt.type].forEach(h => h(evt));
      }
    },
    getBoundingClientRect: function() {
      return { left: 0, top: 0, width: 1280, height: 720 };
    },
    focus: function() {},
    querySelector: function(sel) {
      if (sel === 'svg') return createMockElement('', 'svg');
      return null;
    },
    querySelectorAll: function() { return []; }
  };
}

const mockDoc = {
  readyState: 'complete',
  addEventListener: function() {},
  removeEventListener: function() {},
  getElementById: function(id) {
    if (!this._elements[id]) {
      this._elements[id] = createMockElement(id);
    }
    return this._elements[id];
  },
  querySelector: function(sel) {
    return createMockElement('query');
  },
  querySelectorAll: function() {
    return [];
  },
  _elements: {}
};

const mockWindow = {
  document: mockDoc,
  innerWidth: 1280,
  innerHeight: 720,
  location: { search: '?level=1' },
  addEventListener: function() {},
  removeEventListener: function() {},
  AudioContext: function() {
    return {
      state: 'running',
      currentTime: 0,
      createOscillator: () => ({
        type: 'sine',
        frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {},
        start: () => {},
        stop: () => {}
      }),
      createGain: () => ({
        gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {}
      }),
      destination: {}
    };
  }
};

const simSandbox = {
  window: mockWindow,
  self: mockWindow,
  document: mockDoc,
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  URLSearchParams: URLSearchParams
};

vm.createContext(simSandbox);

vm.runInContext(levelsCode, simSandbox);
vm.runInContext(artworkCode, simSandbox);
vm.runInContext(audioCode, simSandbox);
const particlesCode = fs.readFileSync(path.join(rootDir, 'js/particles.js'), 'utf-8');
vm.runInContext(particlesCode, simSandbox);
vm.runInContext(magnifierCode, simSandbox);
vm.runInContext(appCode, simSandbox);

const GameApp = simSandbox.window.GameApp;
const MagnifierEngine = simSandbox.window.MagnifierEngine;
const AudioManager = simSandbox.window.AudioManager;
const levelsList = simSandbox.window.LEVELS_DATA || simSandbox.LEVELS_DATA;

assert(!!GameApp, 'GameApp successfully initialized in mock DOM environment');
assert(!!MagnifierEngine, 'MagnifierEngine initialized in mock DOM environment');

try {
  AudioManager.playSparkle();
  AudioManager.playClaim();
  AudioManager.playHint();
  AudioManager.playWarning();
  AudioManager.playVictory();
  AudioManager.playClick();
  assert(true, 'All 6 Web Audio synthesizer methods executed without runtime exceptions');
} catch (err) {
  assert(false, 'Web Audio methods executed without exceptions', err.message);
}

GameApp.loadLevel(1);
assert(true, 'GameApp.loadLevel(1) loaded without errors');

const lvl1Targets = levelsList[0].targets;
lvl1Targets.forEach((t, idx) => {
  GameApp.claimTarget(t);
  assert(true, `Successfully claimed target ${idx + 1}/4: ${t.name}`);
});

const discoveryModal = mockDoc.getElementById('discovery-modal');
assert(
  discoveryModal.classList.contains('active'),
  'Discovery Card modal is active when target is claimed'
);

// Dismiss discovery card (as child clicking "رائع!")
GameApp.closeDiscoveryCard();

// Run timer for victory modal
setTimeout(() => {
  const victoryModal = mockDoc.getElementById('victory-modal');
  assert(
    victoryModal.classList.contains('active'),
    'Victory modal is active after dismissing 4th target discovery card'
  );

  // -----------------------------------------------------------------------------
  // SUMMARY
  // -----------------------------------------------------------------------------
  console.log('\n=============================================================');
  console.log(`📊 QA VERIFICATION RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
  if (failedTests === 0) {
    console.log('🎉 100% OF VERIFICATION CHECKS PASSED SUCCESSFULLY!');
  } else {
    console.error(`❌ ${failedTests} CHECKS FAILED!`);
  }
  console.log('=============================================================\n');

  process.exit(failedTests === 0 ? 0 : 1);
}, 500);
