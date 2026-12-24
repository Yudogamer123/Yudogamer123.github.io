/**
 * Bộ đếm Lượt xem duy nhất (1 IP / 1 máy = tối đa +1 mắt, F5 hay mở lại không tăng)
 * & Lượt thả tym (+1 tim mỗi người) qua Abacus API miễn phí.
 */
const API_BASE = 'https://abacus.jasoncameron.dev';

async function apiHit(ns, key) {
  const res = await fetch(`${API_BASE}/hit/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('hit failed');
  const data = await res.json();
  return Number(data.value || 0);
}

async function apiGet(ns, key) {
  const res = await fetch(`${API_BASE}/get/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return 0;
  if (!res.ok) throw new Error('get failed');
  const data = await res.json();
  return Number(data.value || 0);
}

async function getHashedIpKey() {
  try {
    const res = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
    if (!res.ok) return null;
    const { ip } = await res.json();
    if (!ip) return null;

    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 16);
      return `ip_${hex}`;
    }
    return `ip_${ip.replace(/[^a-zA-Z0-9]/g, '_')}`;
  } catch {
    return null;
  }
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
  const visitedKey = `cdn-visited-${namespace}`;
  const likedKey = `cdn-liked-${namespace}`;

  // 1. Unique Views: 1 IP & 1 device = strictly +1 view total (refresh/reopen/incognito on same IP won't add)
  const loadViews = async () => {
    const alreadyLocal = localStorage.getItem(visitedKey) === '1';

    try {
      let shouldCount = !alreadyLocal;

      if (shouldCount) {
        const ipKey = await getHashedIpKey();
        if (ipKey) {
          const seenIp = await apiGet(namespace, ipKey);
          if (seenIp > 0) {
            shouldCount = false;
          } else {
            await apiHit(namespace, ipKey);
          }
        }
      }

      const val = shouldCount
        ? await apiHit(namespace, 'views')
        : await apiGet(namespace, 'views');

      localStorage.setItem(visitedKey, '1');
      localStorage.setItem(viewsCacheKey, String(val));
      viewsEl.textContent = String(val);
    } catch {
      let local = Number(localStorage.getItem(viewsCacheKey) || 0);
      if (!alreadyLocal) {
        local += 1;
        localStorage.setItem(visitedKey, '1');
        localStorage.setItem(viewsCacheKey, String(local));
      }
      viewsEl.textContent = String(local);
    }
  };

  // 2. Likes: fetch real global total on load, +1 when clicking Heart button (once per device)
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
