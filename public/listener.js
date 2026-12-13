const el = {
  stationTitle: document.getElementById('stationTitle'),
  liveBadge: document.getElementById('liveBadge'),
  pinBox: document.getElementById('pinBox'),
  pinInput: document.getElementById('pinInput'),
  pinSubmitBtn: document.getElementById('pinSubmitBtn'),
  pinError: document.getElementById('pinError'),
  eqBox: document.getElementById('eqBox'),
  eqBars: Array.from(document.querySelectorAll('.eq-bar')),
  micBanner: document.getElementById('micBanner'),
  nowSource: document.getElementById('nowSource'),
  nowTitle: document.getElementById('nowTitle'),
  nowArtist: document.getElementById('nowArtist'),
  playBtn: document.getElementById('playBtn'),
  syncBtn: document.getElementById('syncBtn'),
  muteBtn: document.getElementById('muteBtn'),
  volumeSlider: document.getElementById('volumeSlider'),
  volumeVal: document.getElementById('volumeVal'),
  playerStatus: document.getElementById('playerStatus'),
  radioAudio: document.getElementById('radioAudio'),
};

const STORAGE_PIN_KEY = 'radio_listener_pin';

const state = {
  requiresPin: false,
  pin: localStorage.getItem(STORAGE_PIN_KEY) || '',
  stationName: 'Radio Của Tôi',
  isLive: false,
  micLive: false,
  nowPlaying: {
    title: 'Host chưa bắt đầu phát sóng',
    artist: '',
    source: 'idle',
  },
  userWantsPlay: false,
  isPlaying: false,
  lastMeterLevel: 0,
  lastMeterAt: 0,
  ws: null,
  reconnectTimer: null,
  audioRetryTimer: null,
};

const LISTENER_ICONS = {
  play:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>',
  stop:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><rect x="5" y="5" width="14" height="14" /></svg>',
  loader:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>',
  volumeOn:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></svg>',
  volumeOff:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="m22 9-6 6M16 9l6 6" /></svg>',
  music:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>',
  system:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><rect x="2" y="3" width="20" height="14" /><path d="M8 21h8M12 17v4" /></svg>',
  mic:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" /></svg>',
  radio:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><circle cx="12" cy="12" r="2" /><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49" /></svg>',
};

const SOURCE_LABELS = {
  playlist: { icon: LISTENER_ICONS.music, label: 'NHẠC PLAYLIST' },
  system: { icon: LISTENER_ICONS.system, label: 'ÂM THANH MÁY TÍNH' },
  mic: { icon: LISTENER_ICONS.mic, label: 'HOST TALK-OVER' },
  radio: { icon: LISTENER_ICONS.radio, label: 'PHÁT TRỰC TIẾP' },
  idle: { icon: LISTENER_ICONS.radio, label: 'ĐANG CHỜ PHÁT SÓNG' },
};

function buildStreamUrl() {
  const params = new URLSearchParams({ t: String(Date.now()) });
  if (state.pin) {
    params.set('pin', state.pin);
  }
  return `/stream?${params.toString()}`;
}

function buildWsUrl() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const params = new URLSearchParams();
  if (state.pin) {
    params.set('pin', state.pin);
  }
  const qs = params.toString();
  return `${proto}//${location.host}/ws/listener${qs ? `?${qs}` : ''}`;
}

function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;

  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: state.nowPlaying?.title || state.stationName,
      artist: state.nowPlaying?.artist || (state.micLive ? 'Host đang nói trực tiếp' : 'Live Radio'),
      album: state.stationName,
    });

    navigator.mediaSession.setActionHandler('play', () => {
      startPlayback();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      stopPlayback();
    });
    navigator.mediaSession.setActionHandler('stop', () => {
      stopPlayback();
    });
  } catch {
    // Ignore unsupported MediaSession operations
  }
}

function renderState() {
  document.title = `${state.stationName} • Live Radio`;
  el.stationTitle.textContent = state.stationName;

  if (state.isLive) {
    el.liveBadge.className = 'badge badge-live';
    el.liveBadge.innerHTML = '<span class="dot dot-pulse"></span><span>LIVE</span>';
    el.playBtn.disabled = false;
    el.syncBtn.disabled = !state.userWantsPlay;
  } else {
    el.liveBadge.className = 'badge';
    el.liveBadge.innerHTML = '<span class="dot"></span><span>OFFLINE</span>';
    el.playBtn.disabled = true;
    el.syncBtn.disabled = true;
  }

  el.micBanner.classList.toggle('hidden', !(state.isLive && state.micLive));

  const srcKey = state.isLive ? state.nowPlaying?.source || 'radio' : 'idle';
  if (state.isLive && srcKey === 'system' && state.nowPlaying?.app) {
    const safeApp = state.nowPlaying.app.replace(/[<>&"]/g, '');
    el.nowSource.innerHTML = `${LISTENER_ICONS.music}<span>${safeApp.toUpperCase()}</span>`;
  } else {
    const srcMeta = SOURCE_LABELS[srcKey] || SOURCE_LABELS.radio;
    el.nowSource.innerHTML = `${srcMeta.icon}<span>${srcMeta.label}</span>`;
  }

  if (state.isLive) {
    el.nowTitle.textContent = state.nowPlaying?.title || 'Đang phát sóng trực tiếp';
    el.nowArtist.textContent = state.nowPlaying?.artist || state.stationName;
  } else {
    el.nowTitle.textContent = 'Host chưa bắt đầu phát sóng';
    el.nowArtist.textContent = 'Khi đài bật ON AIR, nút Nghe Radio sẽ sáng lên tự động.';
  }

  if (state.userWantsPlay && state.isLive) {
    el.playBtn.className = 'btn btn-live-active play-big';
    el.playBtn.innerHTML = state.isPlaying
      ? `${LISTENER_ICONS.stop}<span>Tạm dừng nghe</span>`
      : `${LISTENER_ICONS.loader}<span>Đang kết nối luồng...</span>`;
  } else {
    el.playBtn.className = 'btn btn-primary play-big';
    el.playBtn.innerHTML = `${LISTENER_ICONS.play}<span>Nghe Radio</span>`;
  }

  el.eqBox.classList.toggle('active', state.isLive && state.isPlaying);
  updateMediaSession();
}

function startPlayback() {
  if (!state.isLive) return;
  clearTimeout(state.audioRetryTimer);

  state.userWantsPlay = true;
  el.playerStatus.textContent = 'Đang kết nối tới luồng âm thanh trực tiếp...';
  el.radioAudio.src = buildStreamUrl();
  el.radioAudio.load();

  el.radioAudio
    .play()
    .then(() => {
      state.isPlaying = true;
      el.playerStatus.textContent = 'Đang phát trực tiếp (MP3 192kbps)';
      renderState();
    })
    .catch((err) => {
      state.isPlaying = false;
      if (err.name === 'NotAllowedError') {
        state.userWantsPlay = false;
        el.playerStatus.textContent = 'Nhấn nút "Nghe Radio" để bắt đầu phát trên thiết bị.';
      } else {
        el.playerStatus.textContent = 'Không thể phát luồng âm thanh, đang thử kết nối lại...';
        scheduleAudioRetry();
      }
      renderState();
    });

  renderState();
}

function stopPlayback() {
  clearTimeout(state.audioRetryTimer);
  state.userWantsPlay = false;
  state.isPlaying = false;
  el.radioAudio.pause();
  el.radioAudio.removeAttribute('src');
  el.radioAudio.load();
  el.playerStatus.textContent = state.isLive ? 'Đã tạm dừng nghe.' : 'Đài đang offline.';
  renderState();
}

function scheduleAudioRetry() {
  clearTimeout(state.audioRetryTimer);
  if (!state.userWantsPlay || !state.isLive) return;
  state.audioRetryTimer = setTimeout(() => {
    if (state.userWantsPlay && state.isLive) {
      startPlayback();
    }
  }, 2000);
}

el.playBtn.addEventListener('click', () => {
  if (state.userWantsPlay) {
    stopPlayback();
  } else {
    startPlayback();
  }
});

el.syncBtn.addEventListener('click', () => {
  if (state.isLive) {
    startPlayback();
  }
});

el.radioAudio.addEventListener('playing', () => {
  state.isPlaying = true;
  el.playerStatus.textContent = 'Đang phát trực tiếp (MP3 192kbps)';
  renderState();
});

el.radioAudio.addEventListener('waiting', () => {
  if (state.userWantsPlay && state.isLive) {
    el.playerStatus.textContent = 'Đang đệm âm thanh (buffering)...';
  }
});

el.radioAudio.addEventListener('error', () => {
  state.isPlaying = false;
  if (state.userWantsPlay && state.isLive) {
    el.playerStatus.textContent = 'Mất kết nối luồng âm thanh, đang tự động nối lại...';
    scheduleAudioRetry();
  }
  renderState();
});

el.radioAudio.addEventListener('ended', () => {
  state.isPlaying = false;
  if (state.userWantsPlay && state.isLive) {
    scheduleAudioRetry();
  }
  renderState();
});

// Volume controls
el.radioAudio.volume = Number(el.volumeSlider.value) / 100;

el.volumeSlider.addEventListener('input', () => {
  const val = Number(el.volumeSlider.value);
  el.volumeVal.textContent = `${val}%`;
  el.radioAudio.volume = val / 100;
  if (val > 0 && el.radioAudio.muted) {
    el.radioAudio.muted = false;
    el.muteBtn.innerHTML = LISTENER_ICONS.volumeOn;
  }
});

el.muteBtn.addEventListener('click', () => {
  el.radioAudio.muted = !el.radioAudio.muted;
  el.muteBtn.innerHTML = el.radioAudio.muted ? LISTENER_ICONS.volumeOff : LISTENER_ICONS.volumeOn;
});

// Equalizer animation driven by WS meter level
function animateEqualizer() {
  const now = performance.now();
  const active = state.isLive && state.isPlaying;
  const freshMeter = now - state.lastMeterAt < 500 ? state.lastMeterLevel : 0;

  el.eqBars.forEach((bar, i) => {
    if (!active) {
      bar.style.height = '8px';
      return;
    }
    const wave = Math.abs(Math.sin(now * 0.008 + i * 0.65));
    const energy = Math.max(0.08, freshMeter * 1.15);
    const height = Math.round(8 + Math.min(46, energy * 46 * (0.45 + wave * 0.75)));
    bar.style.height = `${height}px`;
  });

  requestAnimationFrame(animateEqualizer);
}
requestAnimationFrame(animateEqualizer);

// WebSocket state sync
function connectListenerSocket() {
  clearTimeout(state.reconnectTimer);
  if (state.ws && (state.ws.readyState === WebSocket.OPEN || state.ws.readyState === WebSocket.CONNECTING)) {
    return;
  }

  const ws = new WebSocket(buildWsUrl());
  state.ws = ws;

  ws.onopen = () => {
    el.pinBox.classList.add('hidden');
    el.pinError.classList.add('hidden');
    if (!state.userWantsPlay) {
      el.playerStatus.textContent = state.isLive
        ? 'Đài đang phát sóng — Nhấn Nghe Radio để bắt đầu.'
        : 'Đã kết nối máy chủ. Đang chờ Host phát sóng.';
    }
  };

  ws.onmessage = (event) => {
    let msg;
    try {
      msg = JSON.parse(event.data);
    } catch {
      return;
    }

    if (msg.type === 'state') {
      const wasLive = state.isLive;
      state.stationName = msg.stationName || 'Radio Của Tôi';
      state.isLive = Boolean(msg.isLive);
      state.micLive = Boolean(msg.micLive);
      if (msg.nowPlaying) {
        state.nowPlaying = msg.nowPlaying;
      }

      if (!state.isLive && wasLive) {
        state.isPlaying = false;
        el.radioAudio.pause();
        el.radioAudio.removeAttribute('src');
        el.playerStatus.textContent = 'Host đã dừng phát sóng.';
      } else if (state.isLive && !wasLive && state.userWantsPlay) {
        startPlayback();
      } else if (state.isLive && !state.userWantsPlay) {
        el.playerStatus.textContent = 'Đài đang phát sóng — Nhấn Nghe Radio để bắt đầu.';
      }

      renderState();
    } else if (msg.type === 'meter') {
      state.lastMeterLevel = Number(msg.level) || 0;
      state.lastMeterAt = performance.now();
    }
  };

  ws.onclose = () => {
    if (state.ws === ws) {
      state.ws = null;
    }
    if (state.requiresPin) {
      // Could be wrong PIN or temporary network drop; recheck status before retrying
      el.playerStatus.textContent = 'Mất kết nối tới máy chủ, đang thử lại...';
    }
    state.reconnectTimer = setTimeout(connectListenerSocket, 2500);
  };
}

async function init() {
  try {
    const res = await fetch('/api/public/status');
    const data = await res.json();
    state.requiresPin = Boolean(data.requiresPin);
    state.stationName = data.stationName || 'Radio Của Tôi';
    state.isLive = Boolean(data.isLive);
    state.micLive = Boolean(data.micLive);
    if (data.nowPlaying) {
      state.nowPlaying = data.nowPlaying;
    }
    renderState();

    if (state.requiresPin && !state.pin) {
      el.pinBox.classList.remove('hidden');
      el.playerStatus.textContent = 'Vui lòng nhập mã PIN từ Host.';
      return;
    }

    connectListenerSocket();
  } catch {
    el.playerStatus.textContent = 'Không thể kết nối tới máy chủ Radio.';
    setTimeout(init, 3000);
  }
}

async function submitPin() {
  const candidate = el.pinInput.value.trim();
  if (!candidate) return;
  state.pin = candidate;
  localStorage.setItem(STORAGE_PIN_KEY, candidate);
  el.pinError.classList.add('hidden');

  if (state.ws) {
    state.ws.close();
    state.ws = null;
  }

  // Test authorization quickly against WS
  const ws = new WebSocket(buildWsUrl());
  ws.onopen = () => {
    ws.close();
    el.pinBox.classList.add('hidden');
    connectListenerSocket();
  };
  ws.onerror = () => {
    el.pinError.classList.remove('hidden');
    localStorage.removeItem(STORAGE_PIN_KEY);
    state.pin = '';
  };
}

el.pinSubmitBtn.addEventListener('click', submitPin);
el.pinInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitPin();
});

init();
