import { LOCAL_PLAYLIST } from './local-playlist.js';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function initLocalPlayer() {
  const coverEl = document.getElementById('mp-cover');
  const titleEl = document.getElementById('mp-title');
  const curEl = document.getElementById('mp-current');
  const durEl = document.getElementById('mp-duration');
  const progressBar = document.getElementById('mp-progress');
  const progressFill = document.getElementById('mp-progress-fill');

  const listBtn = document.getElementById('mp-list-btn');
  const tracklistEl = document.getElementById('mp-tracklist');

  const shuffleBtn = document.getElementById('mp-shuffle');
  const prevBtn = document.getElementById('mp-prev');
  const playBtn = document.getElementById('mp-play');
  const nextBtn = document.getElementById('mp-next');
  const repeatBtn = document.getElementById('mp-repeat');
  const iconPlay = document.getElementById('mp-icon-play');
  const iconPause = document.getElementById('mp-icon-pause');

  const lyricsTrack = document.getElementById('mp-lyrics-track');
  const linePrev = document.getElementById('mp-line-prev');
  const lineActive = document.getElementById('mp-line-active');
  const lineNext = document.getElementById('mp-line-next');

  const audio = new Audio();
  audio.preload = 'auto';

  let idx = 0;
  let lastLyricIdx = -1;
  let isShuffle = false;
  let isRepeat = false;

  const syncPlayIcons = () => {
    const playing = !audio.paused;
    iconPlay.hidden = playing;
    iconPause.hidden = !playing;
  };

  const renderTracklist = () => {
    tracklistEl.innerHTML = LOCAL_PLAYLIST.map(
      (tr, i) => `
      <button type="button" class="mp-track-item ${i === idx ? 'active' : ''}" data-idx="${i}">
        <img src="${tr.cover}" alt="" class="mp-track-thumb" loading="lazy" />
        <span class="mp-track-name">${tr.title}</span>
      </button>`
    ).join('');
  };

  const updateLyrics = (timeSec, immediate = false) => {
    const tr = LOCAL_PLAYLIST[idx];
    const lines = tr?.lyrics || [];
    if (!lines.length) {
      linePrev.textContent = '';
      lineActive.textContent = `♪ ${tr?.title || ''} ♪`;
      lineNext.textContent = '';
      return;
    }

    let activeIdx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (timeSec >= lines[i].time) activeIdx = i;
      else break;
    }

    if (activeIdx === lastLyricIdx && !immediate) return;
    lastLyricIdx = activeIdx;

    if (activeIdx === -1) {
      linePrev.textContent = '';
      lineActive.textContent = `♪ ${tr.title} ♪`;
      lineNext.textContent = lines[0]?.text || '';
    } else {
      linePrev.textContent = activeIdx > 0 ? lines[activeIdx - 1].text : '';
      lineActive.textContent = lines[activeIdx]?.text || '';
      lineNext.textContent = activeIdx + 1 < lines.length ? lines[activeIdx + 1].text : '';
    }

    if (!immediate && lyricsTrack) {
      lyricsTrack.classList.remove('is-shifting');
      void lyricsTrack.offsetWidth;
      lyricsTrack.classList.add('is-shifting');
    }
  };

  const loadTrack = (newIdx, autoPlay = false) => {
    idx = (newIdx + LOCAL_PLAYLIST.length) % LOCAL_PLAYLIST.length;
    const tr = LOCAL_PLAYLIST[idx];
    coverEl.src = tr.cover;
    titleEl.textContent = tr.title;
    curEl.textContent = '0:00';
    durEl.textContent = '0:00';
    progressFill.style.width = '0%';
    audio.src = tr.src;
    lastLyricIdx = -2;
    updateLyrics(0, true);
    renderTracklist();
    if (autoPlay) audio.play().catch(() => {});
  };

  const nextTrack = () => {
    if (isShuffle && LOCAL_PLAYLIST.length > 1) {
      let rand = idx;
      while (rand === idx) rand = Math.floor(Math.random() * LOCAL_PLAYLIST.length);
      loadTrack(rand, true);
    } else {
      loadTrack(idx + 1, true);
    }
  };

  loadTrack(0, false);

  audio.addEventListener('play', syncPlayIcons);
  audio.addEventListener('pause', syncPlayIcons);
  audio.addEventListener('loadedmetadata', () => {
    durEl.textContent = formatTime(audio.duration);
  });
  audio.addEventListener('timeupdate', () => {
    curEl.textContent = formatTime(audio.currentTime);
    if (audio.duration > 0) {
      const pct = (audio.currentTime / audio.duration) * 100;
      progressFill.style.width = `${pct.toFixed(2)}%`;
      progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    updateLyrics(audio.currentTime, false);
  });
  audio.addEventListener('ended', () => {
    if (isRepeat) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else {
      nextTrack();
    }
  });

  playBtn.addEventListener('click', () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });
  prevBtn.addEventListener('click', () => loadTrack(idx - 1, true));
  nextBtn.addEventListener('click', nextTrack);

  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.setAttribute('aria-pressed', String(isShuffle));
  });
  repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.setAttribute('aria-pressed', String(isRepeat));
  });

  listBtn.addEventListener('click', () => {
    const open = tracklistEl.hidden;
    tracklistEl.hidden = !open;
    listBtn.setAttribute('aria-expanded', String(open));
  });

  tracklistEl.addEventListener('click', (e) => {
    const item = e.target.closest('.mp-track-item');
    if (item) loadTrack(Number(item.dataset.idx), true);
  });

  const seekAt = (clientX) => {
    const dur = audio.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const rect = progressBar.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const targetTime = pct * dur;
    audio.currentTime = targetTime;
    curEl.textContent = formatTime(targetTime);
    progressFill.style.width = `${(pct * 100).toFixed(2)}%`;
    progressBar.setAttribute('aria-valuenow', String(Math.round(pct * 100)));
    updateLyrics(targetTime, true);
  };

  let dragging = false;
  progressBar.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragging = true;
    progressBar.setPointerCapture?.(e.pointerId);
    seekAt(e.clientX);
  });
  progressBar.addEventListener('pointermove', (e) => {
    if (dragging) seekAt(e.clientX);
  });
  progressBar.addEventListener('pointerup', (e) => {
    dragging = false;
    progressBar.releasePointerCapture?.(e.pointerId);
  });
  progressBar.addEventListener('click', (e) => {
    seekAt(e.clientX);
  });

  return {
    play: () => {
      if (!audio.muted) audio.play().catch(() => {});
    },
    setMuted: (val) => {
      audio.muted = val;
    },
  };
}
