/**
 * particles.js - Canvas Particle Effects for "العدسات المكبرة"
 * Sparkles around nearby item; Confetti/Star Burst on claim; Hint guidance pulse.
 * 1280x720 virtual coordinate system with zero external dependencies.
 */

(function () {
  'use strict';

  let canvas = null;
  let ctx = null;
  let animId = null;

  // Active particle pools
  let particles = [];
  let hintRings = [];
  let isSparkling = false;
  let sparkleOrigin = { x: 0, y: 0, radius: 45 };

  const PALETTE = [
    '#FF5252', '#FF4081', '#E040FB', '#7C4DFF',
    '#536DFE', '#40C4FF', '#18FFFF', '#64FFDA',
    '#69F0AE', '#B2FF59', '#EEFF41', '#FFFF00',
    '#FFD740', '#FFAB40', '#FF6E40'
  ];

  function init(canvasEl) {
    canvas = canvasEl || (typeof document !== 'undefined' ? document.getElementById('particles-canvas') : null);
    if (!canvas || typeof canvas.getContext !== 'function') return;

    ctx = canvas.getContext('2d');
    canvas.width = 1280;
    canvas.height = 720;
  }

  const rAF = (typeof window !== 'undefined' && window.requestAnimationFrame)
    ? window.requestAnimationFrame.bind(window)
    : (fn => setTimeout(fn, 16));
  const cAF = (typeof window !== 'undefined' && window.cancelAnimationFrame)
    ? window.cancelAnimationFrame.bind(window)
    : (id => clearTimeout(id));

  function startLoop() {
    if (!animId) {
      animId = rAF(updateAndDraw);
    }
  }

  function stopLoop() {
    if (animId) {
      cAF(animId);
      animId = null;
    }
  }

  function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, fillStyle, rotation) {
    let rot = Math.PI / 2 * 3 + (rotation || 0);
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();
  }

  /**
   * Spawns continuous gentle floating sparkling stars around (x, y)
   */
  function startSparkles(x, y, radius = 55) {
    isSparkling = true;
    sparkleOrigin = { x, y, radius };
    startLoop();
  }

  function stopSparkles() {
    isSparkling = false;
  }

  function spawnSparkleParticle() {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * sparkleOrigin.radius;
    const px = sparkleOrigin.x + Math.cos(angle) * dist;
    const py = sparkleOrigin.y + Math.sin(angle) * dist;

    const colors = ['#FFE600', '#FFF59D', '#00E5FF', '#FFFFFF', '#FFD54F', '#76FF03'];
    particles.push({
      type: 'sparkle',
      x: px,
      y: py,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -Math.random() * 1.5 - 0.4,
      size: Math.random() * 9 + 6,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.2,
      life: 0,
      maxLife: Math.floor(Math.random() * 28 + 24),
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  /**
   * Confetti / Star Burst on manual claim
   */
  function burstConfetti(x, y, count = 55) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 4;
      const isStar = Math.random() > 0.65;
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];

      particles.push({
        type: isStar ? 'star' : 'confetti',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4, // Upward bias
        gravity: 0.35,
        drag: 0.98,
        width: Math.random() * 9 + 6,
        height: Math.random() * 6 + 4,
        size: Math.random() * 8 + 6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        flip: Math.random() * Math.PI,
        flipSpeed: (Math.random() - 0.5) * 0.25,
        color: color,
        life: 0,
        maxLife: Math.floor(Math.random() * 45 + 50)
      });
    }
    startLoop();
  }

  /**
   * Guidance pulse ring and spark wave towards unclaimed target
   */
  function triggerHintPulse(targetX, targetY, sourceX, sourceY) {
    // 3 staggered expanding rings
    for (let i = 0; i < 3; i++) {
      hintRings.push({
        x: targetX,
        y: targetY,
        radius: 15,
        maxRadius: 105,
        delay: i * 16,
        life: 0,
        maxLife: 45,
        color: '#FFD54F'
      });
    }

    // Swarm of golden guide sparks converging towards target if source given
    if (sourceX !== undefined && sourceY !== undefined) {
      for (let i = 0; i < 16; i++) {
        const t = Math.random();
        const startX = sourceX + (Math.random() - 0.5) * 40;
        const startY = sourceY + (Math.random() - 0.5) * 40;
        const dx = targetX - startX;
        const dy = targetY - startY;

        particles.push({
          type: 'guide',
          x: startX,
          y: startY,
          targetX: targetX,
          targetY: targetY,
          vx: dx * 0.04 + (Math.random() - 0.5) * 2,
          vy: dy * 0.04 + (Math.random() - 0.5) * 2,
          size: Math.random() * 5 + 3,
          color: '#FFE082',
          life: 0,
          maxLife: 35
        });
      }
    }
    startLoop();
  }

  function updateAndDraw() {
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Continuous sparkle generator when near target
    if (isSparkling) {
      spawnSparkleParticle();
      if (Math.random() > 0.2) spawnSparkleParticle();
      if (Math.random() > 0.5) spawnSparkleParticle();
    }

    // Draw & update Hint Rings
    for (let i = hintRings.length - 1; i >= 0; i--) {
      const ring = hintRings[i];
      if (ring.delay > 0) {
        ring.delay--;
        continue;
      }
      ring.life++;
      const progress = ring.life / ring.maxLife;
      const currentRadius = ring.radius + (ring.maxRadius - ring.radius) * Math.sin(progress * Math.PI / 2);
      const alpha = Math.max(0, 1 - progress);

      ctx.save();
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, currentRadius, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 4 * (1 - progress * 0.5);
      ctx.shadowColor = '#FFA000';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();

      if (ring.life >= ring.maxLife) {
        hintRings.splice(i, 1);
      }
    }

    // Draw & update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life++;
      const progress = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - progress);

      if (p.type === 'sparkle') {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        const scale = Math.sin(progress * Math.PI);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        drawStar(ctx, p.x, p.y, 4, p.size * scale, (p.size * scale) * 0.35, p.color, p.rot);
        ctx.restore();
      } else if (p.type === 'confetti') {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.rot += p.rotSpeed;
        p.flip += p.flipSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.restore();
      } else if (p.type === 'star') {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.rot += p.rotSpeed;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        drawStar(ctx, p.x, p.y, 5, p.size, p.size * 0.45, p.color, p.rot);
        ctx.restore();
      } else if (p.type === 'guide') {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha * 0.9;
        ctx.shadowColor = '#FFD54F';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      }

      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
      }
    }

    // Stop animation frame loop if empty and not continuously sparkling
    if (particles.length === 0 && hintRings.length === 0 && !isSparkling) {
      stopLoop();
      return;
    }

    animId = rAF(updateAndDraw);
  }

  function clear() {
    particles = [];
    hintRings = [];
    isSparkling = false;
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    stopLoop();
  }

  window.ParticleSystem = {
    init,
    startSparkles,
    stopSparkles,
    burstConfetti,
    triggerHintPulse,
    clear
  };
})();
