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
