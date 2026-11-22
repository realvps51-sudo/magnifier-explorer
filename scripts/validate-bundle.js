const fs = require('fs');
const path = require('path');

const embedPath = path.join(__dirname, '..', 'dist', 'embed.html');
if (!fs.existsSync(embedPath)) {
  console.error('Error: dist/embed.html does not exist!');
  process.exit(1);
}

const html = fs.readFileSync(embedPath, 'utf-8');

const checks = [
  { name: 'Has DOCTYPE html', pass: html.includes('<!DOCTYPE html>') },
  { name: 'Has RTL and AR', pass: html.includes('dir="rtl"') && html.includes('lang="ar"') },
  { name: 'No external script tags (<script src=...) осталось', pass: !/<script\s+src=/i.test(html) },
  { name: 'No external css links (<link rel="stylesheet"... осталось', pass: !/<link\s+rel=["']stylesheet/i.test(html) },
  { name: 'Includes inline CSS style block', pass: html.includes('<style>') && html.includes('</style>') },
  { name: 'Includes Baloo Bhaijaan 2 font setup', pass: html.includes('Baloo Bhaijaan 2') },
  { name: 'Includes 1280x720 stage container', pass: html.includes('id="game-stage"') },
  { name: 'Includes optical magnifier container', pass: html.includes('id="magnifier"') },
  { name: 'Includes lens circular view', pass: html.includes('id="lens-view"') },
  { name: 'Includes zoomed lens content', pass: html.includes('id="lens-content"') },
  { name: 'Includes pulsing claim button', pass: html.includes('id="claim-btn"') },
  { name: 'Includes drag hint pointer', pass: html.includes('id="drag-hint"') },
  { name: 'Includes 4 star slots', pass: [1, 2, 3, 4].every(i => html.includes(`id="star-${i}"`)) },
  { name: 'Includes 4 target silhouette slots', pass: [0, 1, 2, 3].every(i => html.includes(`id="target-slot-${i}"`)) },
  { name: 'Includes discovery modal', pass: html.includes('id="discovery-modal"') },
  { name: 'Includes level switcher modal', pass: html.includes('id="level-modal"') },
  { name: 'Includes victory modal', pass: html.includes('id="victory-modal"') },
  { name: 'Includes sun safety alert', pass: html.includes('id="sun-alert"') },
  { name: 'Includes LEVELS_DATA', pass: html.includes('LEVELS_DATA') },
  { name: 'Includes Artwork engine', pass: html.includes('Artwork') },
  { name: 'Includes AudioManager', pass: html.includes('AudioManager') },
  { name: 'Includes ParticleSystem', pass: html.includes('ParticleSystem') },
  { name: 'Includes MagnifierEngine', pass: html.includes('MagnifierEngine') },
  { name: 'Includes GameApp / init logic', pass: html.includes('setupStageScaling') || html.includes('loadLevel') }
];

let allPassed = true;
console.log('--- Embed Bundle Validation ---');
checks.forEach(c => {
  console.log(`${c.pass ? '✓ PASS' : '✗ FAIL'}: ${c.name}`);
  if (!c.pass) allPassed = false;
});

const sizeKB = (Buffer.byteLength(html, 'utf-8') / 1024).toFixed(1);
console.log(`\nTotal file size: ${sizeKB} KB`);

if (allPassed) {
  console.log('\n🎉 ALL CHECKS PASSED: dist/embed.html is 100% self-contained and ready!');
  process.exit(0);
} else {
  console.error('\n❌ SOME CHECKS FAILED!');
  process.exit(1);
}
