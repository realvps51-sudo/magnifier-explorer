/**
 * artwork.js - High-Resolution Illustrated Vector & Raster Graphics for "العدسات المكبرة"
 * 
 * Integrates:
 * 1. Clean 1280x720 storybook background illustrations for all 3 levels
 * 2. 12 High-definition transparent cutout targets (natural in-scene placement & true-shape silhouettes)
 * 3. 3 Custom, mathematically precise magnifying glass frames with 100% aperture alignment (cx: 105, cy: 105)
 *    and ergonomic, tactile grab handles.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Artwork = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function getAssets() {
    if (typeof window !== 'undefined' && window.GAME_ASSETS) {
      return window.GAME_ASSETS;
    }
    if (typeof global !== 'undefined' && global.GAME_ASSETS) {
      return global.GAME_ASSETS;
    }
    try {
      return require('./assets_data.js');
    } catch (e) {
      return { backgrounds: {}, targets: {}, silhouettes: {} };
    }
  }

  var SHARED_DEFS = `
    <defs>
      <filter id="frame-shadow" x="-30%" y="-30%" width="170%" height="170%">
        <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000000" flood-opacity="0.4"/>
      </filter>
      <filter id="target-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000000" flood-opacity="0.35"/>
      </filter>
      <filter id="glow-gold" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
      <filter id="glow-fairy" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="5" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>

      <!-- Polished Wood Gradients -->
      <linearGradient id="wood-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#A2622F"/>
        <stop offset="35%" stop-color="#D48B47"/>
        <stop offset="70%" stop-color="#83461B"/>
        <stop offset="100%" stop-color="#5C2F0E"/>
      </linearGradient>
      <linearGradient id="wood-handle" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#BF783C"/>
        <stop offset="40%" stop-color="#E29B58"/>
        <stop offset="80%" stop-color="#8C4A1D"/>
        <stop offset="100%" stop-color="#5E300F"/>
      </linearGradient>

      <!-- Brass Ferrule Gradient -->
      <linearGradient id="brass-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF2A1"/>
        <stop offset="30%" stop-color="#FFD54F"/>
        <stop offset="70%" stop-color="#FFA000"/>
        <stop offset="100%" stop-color="#B26A00"/>
      </linearGradient>

      <!-- Gnarled Branch Gradients -->
      <linearGradient id="branch-bark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#5D4037"/>
        <stop offset="50%" stop-color="#3E2723"/>
        <stop offset="100%" stop-color="#271815"/>
      </linearGradient>

      <!-- Steampunk Brass Tube Gradients -->
      <linearGradient id="brass-tube" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFE082"/>
        <stop offset="40%" stop-color="#FFB300"/>
        <stop offset="80%" stop-color="#C67C00"/>
        <stop offset="100%" stop-color="#8C5300"/>
      </linearGradient>
    </defs>
  `;

  /**
   * Level 1: Classic Polished Wooden Magnifier Frame
   * Center of lens aperture: cx = 105, cy = 105
   * Radius of aperture: r = 105
   */
  function getLensFrameWood() {
    return `
      <svg viewBox="0 0 350 350" width="350" height="350" style="overflow: visible;">
        ${SHARED_DEFS}

        <!-- Drop Shadow of entire frame and handle -->
        <g opacity="0.35" filter="url(#frame-shadow)">
          <circle cx="105" cy="105" r="118" fill="none" stroke="#000000" stroke-width="26"/>
          <path d="M 175,175 L 265,265 A 24 24 0 0 1 230,300 L 140,210 Z" fill="#000000"/>
        </g>

        <!-- Handle Base & Grip (extends down-right at ~45deg) -->
        <g id="lens-handle" class="lens-handle-interactive" style="cursor: grab; pointer-events: auto;">
          <!-- Golden Brass Connector Ferrule Collar -->
          <rect x="160" y="160" width="28" height="28" rx="6" transform="rotate(45 174 174)" fill="url(#brass-grad)" stroke="#B26A00" stroke-width="2.5"/>
          <line x1="164" y1="184" x2="184" y2="164" stroke="#FFFFFF" stroke-width="2" opacity="0.8"/>

          <!-- Polished Wooden Handle Body -->
          <path d="M 178,178 C 198,198 200,210 220,230 C 240,250 268,276 288,256 C 304,240 278,212 258,192 C 238,172 226,170 206,150 Z" 
                fill="url(#wood-handle)" stroke="#3E240C" stroke-width="3.5" filter="url(#frame-shadow)"/>
          
          <!-- Ergonomic Pommel Knob at Handle Tip -->
          <circle cx="282" cy="282" r="22" fill="url(#wood-handle)" stroke="#3E240C" stroke-width="3.5"/>
          <circle cx="282" cy="282" r="12" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.4"/>
          
          <!-- Golden Inlay Band on Handle -->
          <path d="M 230,240 L 246,224" stroke="url(#brass-grad)" stroke-width="5" stroke-linecap="round"/>
          
          <!-- Soft Top Highlight on Handle -->
          <path d="M 195,170 C 215,190 235,210 255,230" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.45" fill="none"/>
        </g>

        <!-- Outer Wooden Rim around Lens (Center cx=105, cy=105, inner r=105, outer r=126) -->
        <circle cx="105" cy="105" r="116" fill="none" stroke="url(#wood-rim)" stroke-width="22" filter="url(#frame-shadow)"/>
        
        <!-- Inner Bevel Highlight & Dark Ring for depth -->
        <circle cx="105" cy="105" r="105" fill="none" stroke="#3E240C" stroke-width="2"/>
        <circle cx="105" cy="105" r="107" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.5"/>
        <circle cx="105" cy="105" r="127" fill="none" stroke="#3E240C" stroke-width="2.5"/>

        <!-- Top Gloss Arch on Rim -->
        <path d="M 30,105 A 75 75 0 0 1 180,105" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
      </svg>
    `;
  }

  /**
   * Level 2: Enchanted Living Tree Branch Frame
   * Center of lens aperture: cx = 105, cy = 105
   */
  function getLensFrameBranch() {
    return `
      <svg viewBox="0 0 350 350" width="350" height="350" style="overflow: visible;">
        ${SHARED_DEFS}

        <!-- Drop Shadow -->
        <g opacity="0.4" filter="url(#frame-shadow)">
          <circle cx="105" cy="105" r="118" fill="none" stroke="#000000" stroke-width="26"/>
          <path d="M 170,170 Q 230,230 280,280 Q 255,305 240,295 Q 185,240 140,195 Z" fill="#000000"/>
        </g>

        <!-- Living Branch Handle with Leaves -->
        <g id="lens-handle" class="lens-handle-interactive" style="cursor: grab; pointer-events: auto;">
          <!-- Organic Gnarled Branch Handle -->
          <path d="M 172,172 Q 215,215 245,245 Q 270,270 295,285 Q 305,272 285,255 Q 255,225 225,190 Q 198,165 182,160 Z" 
                fill="url(#branch-bark)" stroke="#1F110A" stroke-width="3.5" filter="url(#frame-shadow)"/>
          
          <!-- Bark Texture Ridges -->
          <path d="M 190,180 Q 230,220 270,260" stroke="#3E2723" stroke-width="3" fill="none"/>
          <path d="M 205,175 Q 240,210 280,245" stroke="#6D4C41" stroke-width="2" fill="none"/>

          <!-- Sprouting Green Leaves on Handle -->
          <path d="M 255,225 C 280,210 300,220 305,240 C 290,245 270,240 255,225 Z" fill="#4ADE80" stroke="#166534" stroke-width="2"/>
          <path d="M 255,225 Q 280,230 305,240" stroke="#166534" stroke-width="1.5" fill="none"/>

          <path d="M 215,195 C 235,170 255,175 260,195 C 245,200 230,200 215,195 Z" fill="#22C55E" stroke="#166534" stroke-width="2"/>

          <!-- Glowing Fairy Magic Dots on Handle -->
          <circle cx="270" cy="250" r="4" fill="#FDE047" filter="url(#glow-fairy)"/>
          <circle cx="230" cy="210" r="3" fill="#67E8F9" filter="url(#glow-fairy)"/>
          <circle cx="290" cy="275" r="4" fill="#F472B6" filter="url(#glow-fairy)"/>
        </g>

        <!-- Gnarled Living Branch Rim (Center cx=105, cy=105, inner r=105) -->
        <circle cx="105" cy="105" r="116" fill="none" stroke="url(#branch-bark)" stroke-width="22" filter="url(#frame-shadow)"/>
        <circle cx="105" cy="105" r="105" fill="none" stroke="#26140B" stroke-width="2.5"/>
        <circle cx="105" cy="105" r="127" fill="none" stroke="#26140B" stroke-width="2.5"/>

        <!-- Leaves Sprouting from Upper Rim -->
        <path d="M 40,40 C 20,20 30,5 50,15 C 55,30 50,40 40,40 Z" fill="#4ADE80" stroke="#166534" stroke-width="2"/>
        <path d="M 170,30 C 190,15 210,25 205,45 C 190,48 175,40 170,30 Z" fill="#22C55E" stroke="#166534" stroke-width="2"/>

        <!-- Fairy Lights on Rim -->
        <circle cx="55" cy="45" r="4" fill="#67E8F9" filter="url(#glow-fairy)"/>
        <circle cx="155" cy="35" r="4" fill="#FDE047" filter="url(#glow-fairy)"/>
        <circle cx="35" cy="140" r="3.5" fill="#F472B6" filter="url(#glow-fairy)"/>
      </svg>
    `;
  }

  /**
   * Level 3: Steampunk Brass Periscope Diver Lens
   * Center of lens aperture: cx = 105, cy = 105
   */
  function getLensFramePeriscope() {
    return `
      <svg viewBox="0 0 350 350" width="350" height="350" style="overflow: visible;">
        ${SHARED_DEFS}

        <!-- Drop Shadow -->
        <g opacity="0.4" filter="url(#frame-shadow)">
          <circle cx="105" cy="105" r="118" fill="none" stroke="#000000" stroke-width="26"/>
          <path d="M 175,175 L 265,265 A 24 24 0 0 1 230,300 L 140,210 Z" fill="#000000"/>
        </g>

        <!-- Upward Periscope Elbow Tube (Upper-Right) -->
        <g id="periscope-tube">
          <path d="M 175,55 C 195,30 215,25 240,35 L 235,65 C 215,55 200,60 185,80 Z" 
                fill="url(#brass-tube)" stroke="#664600" stroke-width="3"/>
          <ellipse cx="238" cy="48" rx="14" ry="9" fill="url(#brass-grad)" stroke="#664600" stroke-width="2"/>
          <ellipse cx="240" cy="47" rx="9" ry="5" fill="#67E8F9" opacity="0.8"/>
        </g>

        <!-- Diver Handle (Extends down-right) -->
        <g id="lens-handle" class="lens-handle-interactive" style="cursor: grab; pointer-events: auto;">
          <!-- Flanged Brass Coupling -->
          <rect x="162" y="162" width="28" height="28" rx="4" transform="rotate(45 176 176)" fill="url(#brass-grad)" stroke="#664600" stroke-width="3"/>
          
          <!-- Ribbed Wooden & Brass Diver Grip -->
          <path d="M 178,178 L 268,268 A 20 20 0 0 1 240,296 L 150,206 Z" fill="url(#wood-handle)" stroke="#3E240C" stroke-width="3.5"/>
          
          <!-- Metallic Brass Grip Rings -->
          <line x1="185" y1="215" x2="215" y2="185" stroke="url(#brass-grad)" stroke-width="4.5"/>
          <line x1="210" y1="240" x2="240" y2="210" stroke="url(#brass-grad)" stroke-width="4.5"/>
          <line x1="235" y1="265" x2="265" y2="235" stroke="url(#brass-grad)" stroke-width="4.5"/>

          <!-- Golden Pommel Cap with Lanyard Loop -->
          <circle cx="270" cy="270" r="18" fill="url(#brass-grad)" stroke="#664600" stroke-width="3"/>
          <circle cx="284" cy="284" r="7" fill="none" stroke="#664600" stroke-width="2.5"/>
        </g>

        <!-- Heavy Brass Diver Rim with Rivets (Center cx=105, cy=105, inner r=105) -->
        <circle cx="105" cy="105" r="116" fill="none" stroke="url(#brass-tube)" stroke-width="22" filter="url(#frame-shadow)"/>
        <circle cx="105" cy="105" r="105" fill="none" stroke="#664600" stroke-width="2.5"/>
        <circle cx="105" cy="105" r="127" fill="none" stroke="#664600" stroke-width="2.5"/>

        <!-- Circular Metallic Rivets around the brass rim -->
        <circle cx="105" cy="6" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="175" cy="35" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="204" cy="105" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="175" cy="175" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="105" cy="204" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="35" cy="175" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="6" cy="105" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
        <circle cx="35" cy="35" r="3.5" fill="#FFF2A1" stroke="#664600" stroke-width="1.5"/>
      </svg>
    `;
  }

  function getLensFrame(levelId) {
    var id = parseInt(levelId, 10);
    var str = String(levelId).toLowerCase();
    var lvl = 1;
    if (id === 2 || str === 'branch' || str === 'enchanted_forest' || str === 'level2') {
      lvl = 2;
    } else if (id === 3 || str === 'periscope' || str === 'coral_reef' || str === 'level3') {
      lvl = 3;
    }
    var assets = getAssets();
    var frameUrl = (assets.lensFrames && assets.lensFrames[lvl]) ? assets.lensFrames[lvl] : null;
    if (frameUrl) {
      return '<svg viewBox="0 0 350 350" width="350" height="350" style="overflow: visible;">' +
        '<image href="' + frameUrl + '" x="-14" y="-14" width="350" height="350" preserveAspectRatio="xMidYMid meet"/>' +
        '</svg>';
    }
    if (lvl === 2) return getLensFrameBranch();
    if (lvl === 3) return getLensFramePeriscope();
    return getLensFrameWood();
  }

  /**
   * Generates the complete 1280x720 SVG scene including:
   * - High-resolution storybook background landscape image
   * - Sun Easter Egg hotspot in Level 1 (x: 755, y: 145, r: 85)
   * - 4 Transparent cutout targets placed seamlessly in the environment
   */
  function getScene(levelId, levelsData) {
    var lvlNum = parseInt(levelId, 10);
    if (isNaN(lvlNum) || lvlNum < 1 || lvlNum > 3) lvlNum = 1;

    var assets = getAssets();
    var bgKey = 'bg' + lvlNum;
    var bgUrl = (assets.backgrounds && assets.backgrounds[bgKey]) ? assets.backgrounds[bgKey] : ('assets/bg_level' + lvlNum + '.jpg');

    var defaultCoords = {
      1: [
        { id: 'ant', x: 480, y: 570 },
        { id: 'leaf', x: 680, y: 500 },
        { id: 'butterfly', x: 280, y: 340 },
        { id: 'turtle', x: 880, y: 540 }
      ],
      2: [
        { id: 'ladybug', x: 440, y: 380 },
        { id: 'caterpillar', x: 240, y: 480 },
        { id: 'ants_crumb', x: 640, y: 560 },
        { id: 'forest_creature', x: 1040, y: 460 }
      ],
      3: [
        { id: 'jellyfish', x: 520, y: 220 },
        { id: 'hermit_crab', x: 340, y: 590 },
        { id: 'starfish', x: 780, y: 550 },
        { id: 'treasure_chest', x: 940, y: 570 }
      ]
    };

    var targetsList = defaultCoords[lvlNum];
    if (levelsData && typeof levelsData.getLevel === 'function') {
      var lvl = levelsData.getLevel(lvlNum);
      if (lvl && lvl.targets) targetsList = lvl.targets;
    }

    var targetsSvg = '';
    targetsList.forEach(function (t) {
      var targetImg = (assets.targets && assets.targets[t.id]) ? assets.targets[t.id] : ('assets/targets_cutout/' + t.id + '.png');
      targetsSvg += `
        <g id="target-${t.id}" class="target-item" data-target-id="${t.id}" transform="translate(${t.x}, ${t.y})" style="cursor: pointer;">
          <!-- Target Aura Halo (animated on proximity) -->
          <circle class="target-glow-aura" cx="0" cy="0" r="48" fill="none" stroke="#FDE047" stroke-width="4" opacity="0"/>
          <!-- Transparent Cutout Image of Target Item (Natural placement, no badge) -->
          <image href="${targetImg}" x="-45" y="-45" width="90" height="90" preserveAspectRatio="xMidYMid meet" filter="url(#target-shadow)"/>
        </g>
      `;
    });

    var sunHotspot = '';
    if (lvlNum === 1) {
      sunHotspot = `
        <g id="sun-safety-group" style="cursor: pointer;">
          <circle id="sun-body" cx="755" cy="145" r="85" fill="transparent"/>
          <circle id="sun-safety-target" cx="755" cy="145" r="85" fill="transparent"/>
        </g>
      `;
    }

    return `
      <svg id="scene-svg-l${lvlNum}" viewBox="0 0 1280 720" width="1280" height="720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        ${SHARED_DEFS}
        <!-- Background Layer -->
        <g id="background-layer-${lvlNum}">
          <image id="bg-img-l${lvlNum}" href="${bgUrl}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>
        </g>
        
        <!-- Interactive Targets Layer -->
        <g id="targets-layer-${lvlNum}">
          ${targetsSvg}
        </g>

        <!-- Easter Egg Hotspots -->
        ${sunHotspot}
      </svg>
    `;
  }

  /**
   * Target Column Silhouette Graphic (True Object Shape via Transparent Cutout)
   */
  function getSilhouette(targetId, size) {
    var assets = getAssets();
    var s = size || 64;
    var targetImg = (assets.targets && assets.targets[targetId]) ? assets.targets[targetId] : ('assets/targets_cutout/' + targetId + '.png');
    return `
      <svg viewBox="0 0 100 100" width="${s}" height="${s}" class="target-silhouette-svg" xmlns="http://www.w3.org/2000/svg">
        <image href="${targetImg}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>
      </svg>
    `;
  }

  /**
   * Discovery Card High-Definition Graphic
   */
  function getDiscoveryCardArt(targetId, size) {
    var assets = getAssets();
    var s = size || 180;
    var targetImg = (assets.targets && assets.targets[targetId]) ? assets.targets[targetId] : ('assets/targets_cutout/' + targetId + '.png');
    return `
      <svg viewBox="0 0 200 200" width="${s}" height="${s}" class="discovery-card-svg" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="95" fill="rgba(255,255,255,0.2)" stroke="#FFFFFF" stroke-width="4"/>
        <image href="${targetImg}" x="15" y="15" width="170" height="170" preserveAspectRatio="xMidYMid meet" filter="url(#frame-shadow)"/>
      </svg>
    `;
  }

  return {
    getScene: getScene,
    getLensFrame: getLensFrame,
    getSilhouette: getSilhouette,
    getDiscoveryCardArt: getDiscoveryCardArt
  };
}));
