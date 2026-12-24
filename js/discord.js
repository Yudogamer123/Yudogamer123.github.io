/**
 * Đồng bộ Avatar, trạng thái Online/Idle/DND, hoạt động & bộ đếm thời gian chơi game từ Discord qua Lanyard API.
 */
let latestDiscordState = null;
let elapsedTimer = null;

function formatElapsed(startMs) {
  const diff = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function hydrateDiscordCard() {
  if (!latestDiscordState) return;
  const { avatarUrl, status, username, activityName, activityDetail, startMs } = latestDiscordState;

  const miniAvatar = document.getElementById('dc-mini-avatar');
  const miniDot = document.getElementById('dc-mini-dot');
  const miniName = document.getElementById('dc-mini-name');
  const miniAct = document.getElementById('dc-mini-activity');
  const miniTime = document.getElementById('dc-mini-elapsed');

  if (miniAvatar && avatarUrl) miniAvatar.src = avatarUrl;
  if (miniDot) miniDot.className = `status-dot status-${status}`;
  if (miniName) miniName.textContent = `@${username}`;
  if (miniAct) {
    miniAct.textContent = activityDetail
      ? `${activityName} — ${activityDetail}`
      : activityName;
  }

  clearInterval(elapsedTimer);
  if (miniTime) {
    if (startMs) {
      miniTime.hidden = false;
      const tick = () => {
        const el = document.getElementById('dc-mini-elapsed');
        if (el) el.textContent = `🎮 ${formatElapsed(startMs)}`;
      };
      tick();
      elapsedTimer = setInterval(tick, 1000);
    } else {
      miniTime.hidden = true;
    }
  }
}

export async function syncDiscordProfile(discordConfig) {
  const avatarEl = document.getElementById('discord-avatar');
  const statusDot = document.getElementById('discord-status-dot');

  const applyFallback = () => {
    latestDiscordState = {
      avatarUrl: discordConfig.fallbackAvatar,
      status: discordConfig.fallbackStatus,
      username: discordConfig.username,
      activityName: discordConfig.fallbackActivity,
      activityDetail: '',
      startMs: null,
    };
    if (avatarEl) avatarEl.src = latestDiscordState.avatarUrl;
    if (statusDot) statusDot.className = `status-dot status-${latestDiscordState.status}`;
    hydrateDiscordCard();
  };

  if (!discordConfig.userId) {
    applyFallback();
    return;
  }

  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${discordConfig.userId}`);
    if (!res.ok) throw new Error('Lanyard request failed');
    const json = await res.json();
    const data = json?.data;
    if (!data?.discord_user) throw new Error('Invalid Lanyard payload');

    const { id, avatar, global_name, username } = data.discord_user;
    let avatarUrl = discordConfig.fallbackAvatar;
    if (avatar) {
      const ext = avatar.startsWith('a_') ? 'gif' : 'png';
      avatarUrl = `https://cdn.discordapp.com/avatars/${id}/${avatar}.${ext}?size=256`;
    }

    const status = data.discord_status || 'offline';
    if (avatarEl) avatarEl.src = avatarUrl;
    if (statusDot) {
      statusDot.className = `status-dot status-${status}`;
      statusDot.title = `Discord: ${status}`;
    }

    const labelName = global_name || username || discordConfig.username;
    let activityName = `${labelName} đang ${status} trên Discord`;
    let activityDetail = '';
    let startMs = null;

    if (data.listening_to_spotify && data.spotify) {
      activityName = `Spotify: ${data.spotify.song}`;
      activityDetail = data.spotify.artist;
      startMs = data.spotify.timestamps?.start || null;
    } else if (Array.isArray(data.activities) && data.activities.length > 0) {
      const custom = data.activities.find((a) => a.type === 4);
      const act = data.activities.find((a) => a.type !== 4);
      if (act) {
        activityName = act.name;
        activityDetail = act.details || act.state || '';
        startMs = act.timestamps?.start || null;
      } else if (custom?.state) {
        activityName = custom.state;
      }
    }

    latestDiscordState = {
      avatarUrl,
      status,
      username: username || discordConfig.username,
      activityName,
      activityDetail,
      startMs,
    };
    hydrateDiscordCard();
  } catch {
    applyFallback();
  }
}
