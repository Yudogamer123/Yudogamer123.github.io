/**
 * Bộ đếm Lượt xem (+1 mắt mỗi người vào web) & Lượt thả tym (+1 tim khi bấm)
 * sử dụng backend miễn phí Abacus API (có fallback localStorage khi offline).
 */
const API_BASE = 'https://abacus.jasoncameron.dev';

async function apiHit(ns, key) {
  const res = await fetch(`${API_BASE}/hit/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('hit failed');
  const data = await res.json();
  return Number(data.value);
}

async function apiGet(ns, key) {
  const res = await fetch(`${API_BASE}/get/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`, { cache: 'no-store' });
  if (res.status === 404) return 0;
  if (!res.ok) throw new Error('get failed');
  const data = await res.json();
  return Number(data.value || 0);
}

function spawnHeartBurst(originBtn) {
  const rect = originBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 7; i++) {
    const el = document.createElement('span');
    el.className = 'heart-burst';
    el.textContent = '♥';
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty('--bx', `${(Math.random() - 0.5) * 90}px`);
    el.style.setProperty('--by', `${-36 - Math.random() * 64}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }
}

export function initCounters(namespace, showToast) {
  const viewsEl = document.getElementById('stat-views');
  const likesEl = document.getElementById('stat-likes');
  const likeBtn = document.getElementById('like-btn');

  const viewsCacheKey = `cdn-views-cache-${namespace}`;
  const likesCacheKey = `cdn-likes-cache-${namespace}`;

  // 1. Views: +1 per visitor session on real backend
  const loadViews = async () => {
    const seenKey = `cdn-seen-${namespace}`;
    const alreadyCounted = sessionStorage.getItem(seenKey) === '1';
    try {
      const val = alreadyCounted
        ? await apiGet(namespace, 'views').catch(() => apiHit(namespace, 'views'))
        : await apiHit(namespace, 'views');
      sessionStorage.setItem(seenKey, '1');
      localStorage.setItem(viewsCacheKey, String(val));
      viewsEl.textContent = String(val);
    } catch {
      let local = Number(localStorage.getItem(viewsCacheKey) || 0);
      if (!alreadyCounted) {
        local += 1;
        sessionStorage.setItem(seenKey, '1');
        localStorage.setItem(viewsCacheKey, String(local));
      }
      viewsEl.textContent = String(local);
    }
  };

  // 2. Likes: fetch real global total on load, +1 when clicking Heart button
  const likedKey = `cdn-liked-${namespace}`;
  let hasLiked = localStorage.getItem(likedKey) === '1';
  likeBtn.classList.toggle('is-liked', hasLiked);

  const loadLikes = async () => {
    try {
      const val = await apiGet(namespace, 'likes');
      localStorage.setItem(likesCacheKey, String(val));
      likesEl.textContent = String(val);
    } catch {
      likesEl.textContent = localStorage.getItem(likesCacheKey) || '0';
    }
  };

  likeBtn.addEventListener('click', async () => {
    spawnHeartBurst(likeBtn);
    if (hasLiked) {
      showToast('Bạn đã thả tym cho CongDatNgo rồi ♥');
      return;
    }

    hasLiked = true;
    localStorage.setItem(likedKey, '1');
    likeBtn.classList.add('is-liked');

    try {
      const val = await apiHit(namespace, 'likes');
      localStorage.setItem(likesCacheKey, String(val));
      likesEl.textContent = String(val);
    } catch {
      const next = Number(likesEl.textContent || 0) + 1;
      localStorage.setItem(likesCacheKey, String(next));
      likesEl.textContent = String(next);
    }
    showToast('Cảm ơn bạn đã thả tym (+1 ♥)');
  });

  loadViews();
  loadLikes();
}
