import { PROFILE } from './data.js';
import { syncDiscordProfile, hydrateDiscordCard } from './discord.js';
import { initAmbientCanvas } from './ambient.js';
import { initAniCursor } from './cursor.js';
import { initCounters } from './counters.js';
import { initLocalPlayer } from './local-player.js';
import { renderConnect, renderBoosting, renderDonate } from './renderers.js';

let isMuted = false;
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

async function copyText(value, label) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(`Đã sao chép ${label}: ${value}`);
  } catch {
    showToast(`${label}: ${value}`);
  }
}

/* Global Click SFX */
function initClickSfx() {
  const baseAudio = new Audio(PROFILE.clickSfx);
  baseAudio.preload = 'auto';

  window.addEventListener('pointerdown', () => {
    if (isMuted) return;
    const sfx = baseAudio.cloneNode();
    sfx.volume = 0.55;
    sfx.play().catch(() => {});
  });
}

/* Minimalist Typewriter Intro Splash */
function initIntroSplash(playerCtrl) {
  const splash = document.getElementById('intro-splash');
  const typedEl = document.getElementById('intro-typed');
  if (!splash || !typedEl) return;

  const targetText = PROFILE.nickname;
  let idx = 0;
  const typeStep = () => {
    if (idx <= targetText.length) {
      typedEl.textContent = targetText.slice(0, idx);
      idx++;
      setTimeout(typeStep, 110);
    }
  };
  typeStep();

  splash.addEventListener('click', () => {
    splash.classList.add('is-hidden');
    document.body.classList.remove('is-intro-locked');
    document.body.classList.add('is-revealed');
    setTimeout(() => document.body.classList.add('is-entered'), 820);
    playerCtrl?.play();
  });
}

/* Interactive Miku "About Me" Widget Modal */
function initMikuWidgetModal() {
  const modal = document.getElementById('widget-modal');
  const openBtn = document.getElementById('open-widget-btn');
  const closeBtn = document.getElementById('close-widget-btn');
  if (!modal || !openBtn || !closeBtn) return;

  const openModal = () => {
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    setTimeout(() => {
      modal.hidden = true;
    }, 240);
  };

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  modal.querySelectorAll('[data-widget-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.widgetCopy, btn.dataset.widgetLabel || 'ID');
    });
  });
}

/* Live YouTube Video Background (stationary GPU layer — zero cursor lag) */
function initLiveBg() {
  const bgYtWrap = document.getElementById('bg-yt-wrap');
  if (bgYtWrap && PROFILE.youtubeBgId) {
    const id = PROFILE.youtubeBgId;
    bgYtWrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1" allow="autoplay; encrypted-media" title="Live Video Wallpaper"></iframe>`;
  }
}

/* Refined 3D Perspective Tilt + Specular Glare (cached rect, zero layout thrash) */
function initBioCard3DMotion() {
  const card = document.getElementById('bio-card');
  if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let rect = null;
  let targetRx = 0;
  let targetRy = 0;
  let currentRx = 0;
  let currentRy = 0;
  let gx = 50;
  let gy = 50;
  let hovering = false;
  let rafId = null;

  const animate = () => {
    currentRx += (targetRx - currentRx) * 0.14;
    currentRy += (targetRy - currentRy) * 0.14;
    const scale = hovering ? 1.008 : 1;
    card.style.transform = `perspective(1200px) rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg) scale3d(${scale}, ${scale}, 1)`;
    if (hovering) {
      card.style.setProperty('--gx', `${gx.toFixed(1)}%`);
      card.style.setProperty('--gy', `${gy.toFixed(1)}%`);
    }
    if (hovering || Math.abs(currentRx) > 0.04 || Math.abs(currentRy) > 0.04) {
      rafId = requestAnimationFrame(animate);
    } else {
      card.style.transform = '';
      rafId = null;
    }
  };

  card.addEventListener(
    'pointerenter',
    () => {
      rect = card.getBoundingClientRect();
      hovering = true;
      card.classList.add('is-tilting');
      if (!rafId) rafId = requestAnimationFrame(animate);
    },
    { passive: true }
  );

  card.addEventListener(
    'pointermove',
    (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      targetRx = (0.5 - py) * 8.5;
      targetRy = (px - 0.5) * 8.5;
      gx = px * 100;
      gy = py * 100;
    },
    { passive: true }
  );

  card.addEventListener(
    'pointerleave',
    () => {
      hovering = false;
      rect = null;
      targetRx = 0;
      targetRy = 0;
      card.classList.remove('is-tilting');
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      rect = null;
    },
    { passive: true }
  );
}

/* Sound Mute / Unmute Floating Button */
function initSoundToggle(playerCtrl) {
  const soundBtn = document.getElementById('sound-toggle-btn');
  const iconOn = document.getElementById('icon-sound-on');
  const iconOff = document.getElementById('icon-sound-off');

  soundBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    iconOn.hidden = isMuted;
    iconOff.hidden = !isMuted;
    playerCtrl?.setMuted(isMuted);
    showToast(isMuted ? 'Đã tắt âm thanh' : 'Đã bật âm thanh');
  });
}

function initClock() {
  const el = document.getElementById('vn-clock');
  const update = () => {
    const t = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
    el.textContent = `VN ${t}`;
  };
  update();
  setInterval(update, 1000);
}

function initTheme() {
  const root = document.documentElement;
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    localStorage.setItem('cdn-theme', theme);
    sunIcon.hidden = theme === 'light';
    moonIcon.hidden = theme === 'dark';
  };

  applyTheme(localStorage.getItem('cdn-theme') || 'dark');
  document.getElementById('theme-btn').addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
}

function bindBoostingEstimator(stage) {
  const selected = new Map();
  const countEl = stage.querySelector('#sp-est-count');
  const totalEl = stage.querySelector('#sp-est-total');
  const copyBtn = stage.querySelector('#sp-copy-order');
  if (!countEl || !totalEl || !copyBtn) return;

  const updateSummary = () => {
    let total = 0;
    selected.forEach((item) => {
      total += item.num;
    });
    countEl.textContent = `${selected.size} mục`;
    totalEl.textContent = `${total}k`;
  };

  stage.querySelectorAll('.sp-pickable').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.spId;
      if (selected.has(id)) {
        selected.delete(id);
        btn.classList.remove('is-selected');
      } else {
        selected.set(id, { name: btn.dataset.spName, num: Number(btn.dataset.spNum || 0) });
        btn.classList.add('is-selected');
      }
      updateSummary();
    });
  });

  copyBtn.addEventListener('click', () => {
    if (selected.size === 0) {
      showToast('Hãy bấm chọn ít nhất 1 mục cày thuê trước nhé!');
      return;
    }
    const items = Array.from(selected.values()).map((i) => `- ${i.name} (${i.num}k)`).join('\n');
    const total = Array.from(selected.values()).reduce((s, i) => s + i.num, 0);
    const msg = `Chào CongDatNgo, mình muốn đặt đơn Silver Palace:\n${items}\nTổng tạm tính: ${total}k`;
    copyText(msg, 'Đơn cày thuê');
  });
}

function initRouter() {
  const stage = document.getElementById('main-stage');
  const tabs = document.querySelectorAll('.bio-tab');

  const renderTab = (tabName) => {
    tabs.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    switch (tabName) {
      case 'boosting':
        stage.innerHTML = renderBoosting(PROFILE);
        bindBoostingEstimator(stage);
        break;
      case 'donate':
        stage.innerHTML = renderDonate(PROFILE);
        break;
      case 'connect':
      default:
        stage.innerHTML = renderConnect(PROFILE);
        hydrateDiscordCard();
        break;
    }

    stage.querySelectorAll('[data-copy-val]').forEach((el) => {
      el.addEventListener('click', () => {
        copyText(el.dataset.copyVal, el.dataset.copyLabel || 'ID');
      });
    });
  };

  const syncFromHash = () => {
    const hash = window.location.hash.replace('#', '') || 'connect';
    const valid = ['connect', 'boosting', 'donate'];
    renderTab(valid.includes(hash) ? hash : 'connect');
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.location.hash = btn.dataset.tab;
    });
  });

  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
}

/* Looping Typewriter on Main Profile Name (CongDatNgo) */
function initNameTypewriter() {
  const el = document.getElementById('bio-name-typed');
  if (!el) return;
  const full = PROFILE.nickname;
  let idx = full.length;
  let deleting = true;

  const tick = () => {
    el.textContent = full.slice(0, idx);
    if (!deleting && idx === full.length) {
      deleting = true;
      setTimeout(tick, 2200);
      return;
    }
    if (deleting && idx === 0) {
      deleting = false;
      setTimeout(tick, 450);
      return;
    }
    idx += deleting ? -1 : 1;
    setTimeout(tick, deleting ? 75 : 120);
  };

  setTimeout(tick, 1800);
}

/* ---------- Bootstrap ---------- */
initClickSfx();
initAniCursor();
initLiveBg();
initBioCard3DMotion();
initNameTypewriter();
initClock();
initTheme();
const playerCtrl = initLocalPlayer();
initSoundToggle(playerCtrl);
initIntroSplash(playerCtrl);
initMikuWidgetModal();
initCounters(PROFILE.counterNamespace, showToast);
initRouter();
syncDiscordProfile(PROFILE.discord);
initAmbientCanvas(document.getElementById('ambient-canvas'));
