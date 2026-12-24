/**
 * Render 3 tab gọn sạch bên trong 1 khung Bio Card duy nhất:
 * - Tiểu sử: Discord Live Presence + dòng giới thiệu + tag topic (Anime, Game, Music, LOL) + lưới 6 link kết nối trực tiếp
 * - Cày Thuê: Bảng giá Silver Palace tương tác gọn + tự tính tạm tính + copy đơn
 * - Donate: Techcombank VietQR + Copy STK + Facebook
 */

const CONNECT_ICONS = {
  youtube:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
  instagram:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  github:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/></svg>',
  facebook:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>',
  steam:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.387 3.387 0 0 1 1.912-.588c.064 0 .127.003.19.008l2.861-4.142V8.91a4.528 4.528 0 0 1 4.524-4.524 4.528 4.528 0 0 1 4.524 4.524 4.528 4.528 0 0 1-4.524 4.524h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.606 0 11.979 0z"/></svg>',
  roblox:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M5.16 0L0 18.84 18.84 24 24 5.16 5.16 0zm9.57 14.73l-5.46-1.49 1.49-5.46 5.46 1.49-1.49 5.46z"/></svg>',
  ext:
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
};

export function renderConnect(profile) {
  const dcUrl = `https://discord.com/users/${profile.discord.userId}`;
  const topics = ['Anime', 'Game', 'Music', 'LOL', 'TFT', 'Lọ'];
  const links = [
    { label: 'YouTube', href: 'https://www.youtube.com/@congdatngo1310', icon: 'youtube' },
    { label: 'Instagram', href: 'https://www.instagram.com/congdatngo_1310/', icon: 'instagram' },
    { label: 'GitHub', href: 'https://github.com/Yudogamer123', icon: 'github' },
    { label: 'Facebook', href: 'https://www.facebook.com/ngonguyencongdat/', icon: 'facebook' },
    { label: 'Steam', href: 'https://steamcommunity.com/profiles/76561199055824118/', icon: 'steam' },
    { label: 'Roblox', href: 'https://www.roblox.com/search/users?keyword=ThieuGiaHoNgoo', icon: 'roblox' },
  ];

  return `
    <div class="tab-panel fade-in">
      <!-- Live Discord Activity Strip -->
      <a class="dc-presence-card" href="${dcUrl}" target="_blank" rel="noopener noreferrer">
        <div class="dc-avatar-box">
          <img id="dc-mini-avatar" src="${profile.discord.fallbackAvatar}" alt="Discord Avatar" class="dc-mini-avatar" />
          <span id="dc-mini-dot" class="status-dot status-online"></span>
        </div>
        <div class="dc-info">
          <div class="dc-top-row">
            <span class="dc-handle" id="dc-mini-name">@${profile.discord.username}</span>
            <span class="dc-live-pill"><span class="live-dot"></span>LIVE</span>
          </div>
          <p class="dc-activity" id="dc-mini-activity">${profile.discord.fallbackActivity}</p>
          <span class="dc-elapsed" id="dc-mini-elapsed" hidden></span>
        </div>
      </a>

      <!-- Short Bio + Topic Tags -->
      <div class="bio-summary-block">
        <p class="bio-summary-line">Sở thích</p>
        <div class="topic-tags-row">
          ${topics.map((t) => `<span class="topic-tag">${t}</span>`).join('')}
        </div>
      </div>

      <!-- Clean 2-Column Direct Connections Grid (6 Links) -->
      <div class="connect-section-label">KẾT NỐI</div>
      <div class="connect-grid">
        ${links
          .map(
            (item) => `
          <a class="connect-tile" href="${item.href}" target="_blank" rel="noopener noreferrer">
            <span class="connect-tile-left">
              <span class="connect-tile-ic">${CONNECT_ICONS[item.icon]}</span>
              <span class="connect-tile-name">${item.label}</span>
            </span>
            <span class="connect-tile-ext">${CONNECT_ICONS.ext}</span>
          </a>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderBoosting(profile) {
  const b = profile.boosting;
  const pickBtn = (item) => `
    <button type="button" class="sp-row sp-pickable" data-sp-id="${item.id}" data-sp-name="${item.name}" data-sp-num="${item.num}">
      <span>${item.name}</span>
      <strong>${item.price}</strong>
    </button>
  `;

  return `
    <div class="tab-panel fade-in">
      <div class="sp-compact-board" style="--sp-bg: url('../${b.bgImage}')">
        <div class="sp-compact-head">
          <div>
            <div class="sp-compact-title">${b.game}</div>
            <div class="sp-compact-sub">${b.tagline}</div>
          </div>
          <button type="button" class="sp-combo-chip sp-pickable" data-sp-id="${b.comboMap.id}" data-sp-name="${b.comboMap.title}" data-sp-num="${b.comboMap.num}">
            Combo 12 Map • <strong>${b.comboMap.price}</strong>
          </button>
        </div>

        <div class="sp-scroll-area">
          <div class="sp-mini-group">
            <div class="sp-mini-label">CLEAR MAP (Bấm để chọn)</div>
            <div class="sp-mini-grid">${b.clearMap.map(pickBtn).join('')}</div>
          </div>

          <div class="sp-mini-group">
            <div class="sp-mini-label">NHIỆM VỤ &amp; MINIGAMES</div>
            <div class="sp-mini-grid">
              ${b.quests.map(pickBtn).join('')}
              ${b.minigames.map(pickBtn).join('')}
            </div>
            <button type="button" class="sp-special-row sp-pickable" data-sp-id="${b.specialQuest.id}" data-sp-name="${b.specialQuest.title}" data-sp-num="${b.specialQuest.num}">
              <span>★ ${b.specialQuest.title}</span>
              <strong>${b.specialQuest.price}</strong>
            </button>
          </div>

          <div class="sp-mini-group">
            <div class="sp-mini-label">CÀY DAILY</div>
            <div class="sp-mini-grid">${b.daily.map(pickBtn).join('')}</div>
          </div>
        </div>

        <div class="sp-compact-foot">
          <div class="sp-est-sum">
            <span id="sp-est-count">0 mục</span> • <strong id="sp-est-total">0k</strong>
          </div>
          <div class="sp-foot-btns">
            <button type="button" class="btn-miku-sm" id="sp-copy-order">Copy đơn</button>
            <a href="${profile.donate.facebookUrl}" target="_blank" rel="noopener noreferrer" class="btn-outline-sm">Inbox FB &nearr;</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderDonate(profile) {
  const d = profile.donate;
  return `
    <div class="tab-panel fade-in">
      <div class="donate-compact-card">
        <div class="donate-qr-sm">
          <img src="${d.qrImage}" alt="Mã QR Donate Techcombank của Ngô Nguyễn Công Đạt" />
        </div>
        <div class="donate-compact-info">
          <div class="donate-bank-tag">${d.bank} • VIETQR</div>
          <div class="donate-holder">${d.accountName}</div>
          <div class="donate-stk-sm">${d.accountNumber}</div>
          <div class="donate-compact-btns">
            <button type="button" class="btn-miku-sm" data-copy-val="${d.accountRaw}" data-copy-label="STK ${d.bank}">Copy STK</button>
          </div>
        </div>
      </div>
    </div>
  `;
}
