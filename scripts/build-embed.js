/**
 * Single-file bundler for Embed (dist/embed.html and dist/index.html)
 * Inlines index.html, css/styles.css, and all js/*.js into a 100% self-contained HTML file.
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const indexPath = path.join(rootDir, 'index.html');
const cssPath = path.join(rootDir, 'css', 'styles.css');
const distPath = path.join(distDir, 'embed.html');
const distIndexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// 1. Build / refresh js/assets_data.js directly from assets folder
const bgs = {
  bg1: 'assets/bg_level1.jpg',
  bg2: 'assets/bg_level2.jpg',
  bg3: 'assets/bg_level3.jpg'
};
const targets = [
  'ant', 'leaf', 'butterfly', 'turtle',
  'ladybug', 'caterpillar', 'ants_crumb', 'forest_creature',
  'jellyfish', 'hermit_crab', 'starfish', 'treasure_chest'
];

const assetsData = {
  version: Date.now(),
  backgrounds: {},
  targets: {},
  silhouettes: {},
  feedback: {},
  lensFrames: {}
};

const lensFrameImgs = {
  1: 'assets/lens_frame_1.png',
  2: 'assets/lens_frame_2.png',
  3: 'assets/lens_frame_3.png'
};

for (const [k, relPath] of Object.entries(lensFrameImgs)) {
  const fullP = path.join(rootDir, relPath);
  if (fs.existsSync(fullP)) {
    assetsData.lensFrames[k] = 'data:image/png;base64,' + fs.readFileSync(fullP).toString('base64');
  }
}

const feedbackImgs = {
  sun_safety: 'assets/feedback_sun_safety.png',
  hold_handle: 'assets/feedback_hold_handle.png',
  magnifier_zoom: 'assets/feedback_magnifier_zoom.png'
};

for (const [k, relPath] of Object.entries(feedbackImgs)) {
  const fullP = path.join(rootDir, relPath);
  if (fs.existsSync(fullP)) {
    assetsData.feedback[k] = 'data:image/png;base64,' + fs.readFileSync(fullP).toString('base64');
  }
}

for (const [k, relPath] of Object.entries(bgs)) {
  const fullP = path.join(rootDir, relPath);
  if (fs.existsSync(fullP)) {
    assetsData.backgrounds[k] = 'data:image/jpeg;base64,' + fs.readFileSync(fullP).toString('base64');
  }
}

for (const name of targets) {
  const fullP = path.join(rootDir, `assets/targets_cutout/${name}.png`);
  if (fs.existsSync(fullP)) {
    assetsData.targets[name] = 'data:image/png;base64,' + fs.readFileSync(fullP).toString('base64');
  }
  const silP = path.join(rootDir, `assets/targets_cutout/${name}_sil.png`);
  if (fs.existsSync(silP)) {
    assetsData.silhouettes[name] = 'data:image/png;base64,' + fs.readFileSync(silP).toString('base64');
  }
}

const assetsJsPath = path.join(rootDir, 'js/assets_data.js');
const assetsJsCode = `// assets_data.js - Embedded High-Resolution Illustrated Game Assets (Auto-compiled)
(function(root) {
  var ASSETS = ${JSON.stringify(assetsData)};
  if (typeof module === "object" && module.exports) {
    module.exports = ASSETS;
  } else {
    root.GAME_ASSETS = ASSETS;
  }
})(typeof self !== "undefined" ? self : this);
`;
fs.writeFileSync(assetsJsPath, assetsJsCode, 'utf-8');
console.log(`✓ Auto-compiled latest assets_data.js (${(fs.statSync(assetsJsPath).size / 1024).toFixed(1)} KB)`);

let html = fs.readFileSync(indexPath, 'utf-8');

// Inline CSS
if (fs.existsSync(cssPath)) {
  const css = fs.readFileSync(cssPath, 'utf-8');
  html = html.replace(
    /<link\s+rel=["']stylesheet["']\s+href=["']css\/styles\.css["']\s*\/?>/i,
    () => `<style>\n${css}\n</style>`
  );
  console.log('✓ Inlined css/styles.css');
} else {
  console.warn('⚠️ css/styles.css not found!');
}

// Ordered list of scripts to inline
const scripts = [
  'js/assets_data.js',
  'js/levels.js',
  'js/artwork.js',
  'js/audio.js',
  'js/particles.js',
  'js/magnifier.js',
  'js/app.js'
];

for (const scriptRel of scripts) {
  const fullPath = path.join(rootDir, scriptRel);
  const regex = new RegExp(`<script\\s+src=["']${scriptRel.replace('/', '\\/')}["']\\s*><\\/script>`, 'i');
  
  if (fs.existsSync(fullPath)) {
    const jsContent = fs.readFileSync(fullPath, 'utf-8');
    html = html.replace(regex, () => `<script>\n// --- INLINED: ${scriptRel} ---\n${jsContent}\n</script>`);
    console.log(`✓ Inlined ${scriptRel} (${(jsContent.length / 1024).toFixed(1)} KB)`);
  } else {
    console.warn(`⚠️ Script ${scriptRel} does not exist yet. Leaving placeholder or empty script.`);
  }
}

// Write both dist/embed.html and dist/index.html for hosting platforms
fs.writeFileSync(distPath, html, 'utf-8');
fs.writeFileSync(distIndexPath, html, 'utf-8');

const stats = fs.statSync(distPath);
console.log(`\n🎉 Success: Generated ${distPath} and ${distIndexPath}`);
console.log(`📦 Total bundle size: ${(stats.size / 1024).toFixed(1)} KB`);
