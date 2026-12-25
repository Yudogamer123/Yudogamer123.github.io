/**
 * Hiệu ứng cánh hoa anh đào Nhật Bản rơi nhẹ (tối ưu sprite cache + 30fps để không gây lag).
 */
export function initAmbientCanvas(canvas) {
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const PALETTE = [
    ['#ffd1e3', '#ff8fb8'],
    ['#ffe4ef', '#f9a8d4'],
    ['#fbcfe8', '#f472b6'],
    ['#fff0f6', '#fda4af'],
  ];

  // Pre-render 4 sakura petal sprites ONCE so we never allocate gradients per frame
  const SPRITE_SIZE = 28;
  const sprites = PALETTE.map(([c1, c2]) => {
    const off = document.createElement('canvas');
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    const octx = off.getContext('2d');
    const s = 10;
    octx.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2);
    const grad = octx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    octx.fillStyle = grad;
    octx.beginPath();
    octx.moveTo(0, s);
    octx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.85, -s * 0.75, -s * 0.22, -s * 0.95);
    octx.lineTo(0, -s * 0.62);
    octx.lineTo(s * 0.22, -s * 0.95);
    octx.bezierCurveTo(s * 0.85, -s * 0.75, s * 0.95, s * 0.35, 0, s);
    octx.closePath();
    octx.fill();
    return off;
  });

  let width = 0;
  let height = 0;
  const petals = [];
  const COUNT = 18;

  const resize = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };

  const spawn = (randomY = false) => ({
    x: Math.random() * (width + 100) - 50,
    y: randomY ? Math.random() * height : -24 - Math.random() * 60,
    scale: 0.55 + Math.random() * 0.8,
    vx: -0.9 - Math.random() * 1.1,
    vy: 1.1 + Math.random() * 1.6,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.03 + Math.random() * 0.035,
    swayAmp: 0.7 + Math.random() * 1.0,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.06,
    flip: Math.random() * Math.PI * 2,
    vflip: 0.04 + Math.random() * 0.05,
    alpha: 0.45 + Math.random() * 0.45,
    sprite: sprites[Math.floor(Math.random() * sprites.length)],
  });

  resize();
  for (let i = 0; i < COUNT; i++) petals.push(spawn(true));
  window.addEventListener('resize', resize, { passive: true });

  let lastTime = 0;
  const FRAME_INTERVAL = 33; // ~30fps: silky falling petals at half the GPU cost

  const tick = (now) => {
    requestAnimationFrame(tick);
    if (document.hidden || now - lastTime < FRAME_INTERVAL) return;
    lastTime = now;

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
      ctx.scale(p.scale, p.scale * (0.45 + Math.abs(Math.cos(p.flip)) * 0.55));
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(p.sprite, -SPRITE_SIZE / 2, -SPRITE_SIZE / 2);
      ctx.restore();
    }
  };

  requestAnimationFrame(tick);
}
