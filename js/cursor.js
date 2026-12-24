/**
 * Con trỏ động pixel Miku (trích xuất trực tiếp 8 khung hình trong suốt từ Wait_1_96.ani)
 * kèm hiệu ứng đuôi lượn sóng sắc nét.
 */
export function initAniCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cursorEl = document.getElementById('miku-cursor');
  const canvas = document.getElementById('cursor-trail-canvas');
  if (!cursorEl || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const FRAME_COUNT = 8;
  const FRAME_MS = 116; // 7 jiffies from Wait_1_96.ani
  const frames = [];

  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.src = `assets/cursor/frame_${i}.png`;
    frames.push(img);
  }

  let frameIdx = 0;
  setInterval(() => {
    frameIdx = (frameIdx + 1) % FRAME_COUNT;
    cursorEl.src = `assets/cursor/frame_${frameIdx}.png`;
  }, FRAME_MS);

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const trail = [];
  const MAX_TRAIL = 20;

  const spotifyWrap = document.querySelector('.spotify-embed-wrap');
  if (spotifyWrap) {
    spotifyWrap.addEventListener('pointerenter', () => {
      cursorEl.style.opacity = '0';
    });
    spotifyWrap.addEventListener('pointerleave', () => {
      cursorEl.style.opacity = '1';
    });
  }

  window.addEventListener('pointermove', (e) => {
    cursorEl.style.opacity = '1';
    // Hotspot of Wait_1_96.ani arrow tip is near top-left (2, 2)
    const x = e.clientX;
    const y = e.clientY;
    cursorEl.style.transform = `translate3d(${x - 2}px, ${y - 2}px, 0)`;

    const last = trail[trail.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) > 4) {
      trail.push({ x, y, life: 1, frame: frameIdx });
      if (trail.length > MAX_TRAIL) trail.shift();
    }
  });

  const drawLoop = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    for (let i = 0; i < trail.length; i++) {
      const pt = trail[i];
      pt.life -= 0.045;
      if (pt.life <= 0) continue;

      const img = frames[pt.frame];
      if (!img || !img.complete || img.naturalWidth === 0) continue;

      const ratio = (i + 1) / trail.length;
      const waveY = Math.sin(performance.now() * 0.01 + i * 0.6) * 3.5;
      const size = 28 + ratio * 16;

      ctx.save();
      ctx.globalAlpha = pt.life * 0.36 * ratio;
      ctx.drawImage(img, pt.x - 2, pt.y - 2 + waveY, size, size);
      ctx.restore();
    }

    while (trail.length && trail[0].life <= 0) trail.shift();
    requestAnimationFrame(drawLoop);
  };

  requestAnimationFrame(drawLoop);
}
