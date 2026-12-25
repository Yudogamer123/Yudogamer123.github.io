/**
 * Đuôi lượn sóng Miku siêu nhẹ chạy theo con trỏ phần cứng OS (0ms delay).
 * Tự động ngủ 0% CPU/GPU khi người dùng dừng di chuyển chuột.
 */
export function initAniCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.getElementById('cursor-trail-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const FRAME_COUNT = 8;
  const frames = [];
  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.src = `assets/cursor/frame_${i}.png`;
    frames.push(img);
  }

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  window.addEventListener(
    'resize',
    () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    },
    { passive: true }
  );

  const trail = [];
  const MAX_TRAIL = 10;
  let rafId = null;

  const drawLoop = (now) => {
    ctx.clearRect(0, 0, w, h);

    if (trail.length === 0) {
      rafId = null;
      return;
    }

    ctx.imageSmoothingEnabled = false;

    for (let i = 0; i < trail.length; i++) {
      const pt = trail[i];
      pt.life -= 0.075;
      if (pt.life <= 0) continue;

      const img = frames[pt.frame];
      if (!img || !img.complete || img.naturalWidth === 0) continue;

      const ratio = (i + 1) / trail.length;
      const waveY = Math.sin(now * 0.012 + i * 0.65) * 3;
      const size = 24 + ratio * 14;

      ctx.globalAlpha = pt.life * 0.32 * ratio;
      ctx.drawImage(img, pt.x - 2, pt.y - 2 + waveY, size, size);
    }

    ctx.globalAlpha = 1;
    while (trail.length && trail[0].life <= 0) trail.shift();

    if (trail.length > 0 && !document.hidden) {
      rafId = requestAnimationFrame(drawLoop);
    } else {
      ctx.clearRect(0, 0, w, h);
      rafId = null;
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const last = trail[trail.length - 1];
      if (!last || Math.abs(x - last.x) + Math.abs(y - last.y) > 10) {
        const frame = Math.floor(performance.now() / 116) % FRAME_COUNT;
        trail.push({ x, y, life: 1, frame });
        if (trail.length > MAX_TRAIL) trail.shift();
        if (!rafId) rafId = requestAnimationFrame(drawLoop);
      }
    },
    { passive: true }
  );
}
