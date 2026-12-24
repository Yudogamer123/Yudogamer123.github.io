/**
 * Hiệu ứng cánh hoa anh đào Nhật Bản rơi nhẹ theo gió (Sakura Breeze).
 * Tự động tắt nếu người dùng bật prefers-reduced-motion.
 */
export function initAmbientCanvas(canvas) {
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const petals = [];
  const COUNT = 42;

  const PALETTE = [
    ['#ffd1e3', '#ff8fb8'],
    ['#ffe4ef', '#f9a8d4'],
    ['#fbcfe8', '#f472b6'],
    ['#fff0f6', '#fda4af'],
  ];

  const resize = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };

  const spawn = (randomY = false) => {
    const scale = 0.55 + Math.random() * 0.95;
    const colors = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    return {
      x: Math.random() * (width + 120) - 60,
      y: randomY ? Math.random() * height : -24 - Math.random() * 60,
      size: 7.5 * scale,
      vx: -0.65 - Math.random() * 0.75,
      vy: 0.7 + Math.random() * 1.15,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      swayAmp: 0.45 + Math.random() * 0.75,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.035,
      flip: Math.random() * Math.PI * 2,
      vflip: 0.02 + Math.random() * 0.035,
      alpha: 0.42 + Math.random() * 0.48,
      c1: colors[0],
      c2: colors[1],
    };
  };

  const drawPetal = (p) => {
    const s = p.size;
    const grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, p.c1);
    grad.addColorStop(1, p.c2);

    ctx.fillStyle = grad;
    ctx.beginPath();
    // Authentic sakura petal silhouette with top notch
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.85, -s * 0.75, -s * 0.22, -s * 0.95);
    ctx.lineTo(0, -s * 0.62);
    ctx.lineTo(s * 0.22, -s * 0.95);
    ctx.bezierCurveTo(s * 0.85, -s * 0.75, s * 0.95, s * 0.35, 0, s);
    ctx.closePath();
    ctx.fill();
  };

  resize();
  for (let i = 0; i < COUNT; i++) petals.push(spawn(true));
  window.addEventListener('resize', resize);

  const tick = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
      p.y += p.vy;
      p.rot += p.vrot;
      p.flip += p.vflip;

      if (p.y > height + 30 || p.x < -60) {
        petals[i] = spawn(false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.45 + Math.abs(Math.cos(p.flip)) * 0.55);
      ctx.globalAlpha = p.alpha;
      drawPetal(p);
      ctx.restore();
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}
