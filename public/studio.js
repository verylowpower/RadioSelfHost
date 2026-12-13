const ICONS = {
  radio:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8" /></svg>',
  stop:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><rect x="5" y="5" width="14" height="14" /></svg>',
  play:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>',
  pause:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>',
  trash:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>',
  volume:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></svg>',
  globe:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" /></svg>',
  mic:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" /></svg>',
  repeat:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></svg>',
  plus:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>',
  headphones:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3v4ZM3 19a2 2 0 0 0 2 2h1v-6H3v4Z" /></svg>',
  eye:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>',
};

const el = {
  stationNameInput: document.getElementById('stationNameInput'),
  onAirBadge: document.getElementById('onAirBadge'),
  uptimeText: document.getElementById('uptimeText'),
  listenerBadge: document.getElementById('listenerBadge'),
  testChimeBtn: document.getElementById('testChimeBtn'),
  goLiveBtn: document.getElementById('goLiveBtn'),
  globalNotice: document.getElementById('globalNotice'),

  musicAudio: document.getElementById('musicAudio'),
  deckTitle: document.getElementById('deckTitle'),
  deckArtist: document.getElementById('deckArtist'),
  elapsedTime: document.getElementById('elapsedTime'),
  durationTime: document.getElementById('durationTime'),
  seekSlider: document.getElementById('seekSlider'),
  prevBtn: document.getElementById('prevBtn'),
  playPauseBtn: document.getElementById('playPauseBtn'),
  nextBtn: document.getElementById('nextBtn'),
  shuffleBtn: document.getElementById('shuffleBtn'),
  repeatBtn: document.getElementById('repeatBtn'),
  musicVolSlider: document.getElementById('musicVolSlider'),
  musicVolVal: document.getElementById('musicVolVal'),
  monitorToggle: document.getElementById('monitorToggle'),
  monitorVolSlider: document.getElementById('monitorVolSlider'),
  monitorVolVal: document.getElementById('monitorVolVal'),

  dropzone: document.getElementById('dropzone'),
  uploadBtn: document.getElementById('uploadBtn'),
  uploadInput: document.getElementById('uploadInput'),
  reloadTracksBtn: document.getElementById('reloadTracksBtn'),
  searchInput: document.getElementById('searchInput'),
  trackCountBadge: document.getElementById('trackCountBadge'),
  playlistList: document.getElementById('playlistList'),

  wsStatusBadge: document.getElementById('wsStatusBadge'),
  masterMeterFill: document.getElementById('masterMeterFill'),
  masterVolSlider: document.getElementById('masterVolSlider'),
  masterVolVal: document.getElementById('masterVolVal'),
  streamStatsText: document.getElementById('streamStatsText'),

  sysStatusBadge: document.getElementById('sysStatusBadge'),
  winSysCaptureBtn: document.getElementById('winSysCaptureBtn'),
  sysCaptureBtn: document.getElementById('sysCaptureBtn'),
  sysVolSlider: document.getElementById('sysVolSlider'),
  sysVolVal: document.getElementById('sysVolVal'),
  autoMediaToggle: document.getElementById('autoMediaToggle'),
  detectedMediaApp: document.getElementById('detectedMediaApp'),
  detectedMediaText: document.getElementById('detectedMediaText'),
  sysLabelInput: document.getElementById('sysLabelInput'),
  sysLabelApplyBtn: document.getElementById('sysLabelApplyBtn'),
  sysNotice: document.getElementById('sysNotice'),

  micStatusBadge: document.getElementById('micStatusBadge'),
  micDeviceSelect: document.getElementById('micDeviceSelect'),
  micToggleBtn: document.getElementById('micToggleBtn'),
  pttBtn: document.getElementById('pttBtn'),
  micMeterFill: document.getElementById('micMeterFill'),
  micVolSlider: document.getElementById('micVolSlider'),
  micVolVal: document.getElementById('micVolVal'),
  duckToggle: document.getElementById('duckToggle'),
  duckLevelSlider: document.getElementById('duckLevelSlider'),
  duckLevelVal: document.getElementById('duckLevelVal'),
  micMonitorToggle: document.getElementById('micMonitorToggle'),
};

const state = {
  tracks: [],
  filteredTracks: [],
  currentTrackIndex: -1,
  shuffle: false,
  repeatMode: 'all', // 'all' | 'one'
  isBroadcasting: false,
  startedAt: null,
  audioListeners: 0,
  pageListeners: 0,
  micLatched: false,
  micPtt: false,
  winSysActive: false,
  detectedMedia: null,
  sysStream: null,
  micStream: null,
  ws: null,
  lastMeterSentAt: 0,
  lastLocalLevel: 0,
  lastServerLevel: 0,
  lastServerMeterAt: 0,
  seeking: false,
};

const audio = {
  ctx: null,
  initialized: false,
  mixBus: null,
  masterGain: null,
  masterLimiter: null,
  masterAnalyser: null,
  pcmWorklet: null,
  silentSink: null,

  musicSource: null,
  musicGain: null,
  musicDuckGain: null,
  monitorGain: null,

  sysSource: null,
  sysGain: null,
  sysDuckGain: null,

  micSource: null,
  micFilter: null,
  micComp: null,
  micGain: null,
  micGateGain: null,
  micMonitorGain: null,
  micAnalyser: null,
};

function showGlobalNotice(message, type = 'warn') {
  if (!message) {
    el.globalNotice.classList.add('hidden');
    el.globalNotice.textContent = '';
    return;
  }
  el.globalNotice.className = `notice ${type === 'error' ? 'notice-error' : 'notice-warn'}`;
  el.globalNotice.textContent = message;
  el.globalNotice.classList.remove('hidden');
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatUptime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function isMicActive() {
  return state.micLatched || state.micPtt;
}

async function ensureAudioEngine() {
  if (!audio.ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new AudioCtx({ sampleRate: 48000 });
  }

  if (audio.ctx.state === 'suspended') {
    await audio.ctx.resume();
  }

  if (audio.initialized) {
    return audio.ctx;
  }

  await audio.ctx.audioWorklet.addModule('/pcm-processor.js');

  audio.mixBus = audio.ctx.createGain();
  audio.masterGain = audio.ctx.createGain();
  audio.masterGain.gain.value = Number(el.masterVolSlider.value) / 100;

  audio.masterLimiter = audio.ctx.createDynamicsCompressor();
  audio.masterLimiter.threshold.value = -1.5;
  audio.masterLimiter.knee.value = 2;
  audio.masterLimiter.ratio.value = 16;
  audio.masterLimiter.attack.value = 0.002;
  audio.masterLimiter.release.value = 0.1;

  audio.masterAnalyser = audio.ctx.createAnalyser();
  audio.masterAnalyser.fftSize = 256;

  audio.pcmWorklet = new AudioWorkletNode(audio.ctx, 'pcm-processor', {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [2],
  });

  audio.silentSink = audio.ctx.createGain();
  audio.silentSink.gain.value = 0;

  audio.mixBus.connect(audio.masterGain);
  audio.masterGain.connect(audio.masterLimiter);
  audio.masterLimiter.connect(audio.masterAnalyser);
  audio.masterAnalyser.connect(audio.pcmWorklet);
  audio.pcmWorklet.connect(audio.silentSink);
  audio.silentSink.connect(audio.ctx.destination);

  // Music Deck graph
  audio.musicSource = audio.ctx.createMediaElementSource(el.musicAudio);
  audio.musicGain = audio.ctx.createGain();
  audio.musicGain.gain.value = Number(el.musicVolSlider.value) / 100;
  audio.musicDuckGain = audio.ctx.createGain();
  audio.musicDuckGain.gain.value = 1;
  audio.monitorGain = audio.ctx.createGain();
  audio.monitorGain.gain.value = el.monitorToggle.checked
    ? Number(el.monitorVolSlider.value) / 100
    : 0;

  audio.musicSource.connect(audio.musicGain);
  audio.musicGain.connect(audio.musicDuckGain);
  audio.musicDuckGain.connect(audio.mixBus);
  audio.musicDuckGain.connect(audio.monitorGain);
  audio.monitorGain.connect(audio.ctx.destination);

  // System audio ducking & gain nodes
  audio.sysGain = audio.ctx.createGain();
  audio.sysGain.gain.value = Number(el.sysVolSlider.value) / 100;
  audio.sysDuckGain = audio.ctx.createGain();
  audio.sysDuckGain.gain.value = 1;
  audio.sysGain.connect(audio.sysDuckGain);
  audio.sysDuckGain.connect(audio.mixBus);

  // Mic chain
  audio.micFilter = audio.ctx.createBiquadFilter();
  audio.micFilter.type = 'highpass';
  audio.micFilter.frequency.value = 80;

  audio.micComp = audio.ctx.createDynamicsCompressor();
  audio.micComp.threshold.value = -22;
  audio.micComp.knee.value = 12;
  audio.micComp.ratio.value = 4;
  audio.micComp.attack.value = 0.004;
  audio.micComp.release.value = 0.16;

  audio.micGain = audio.ctx.createGain();
  audio.micGain.gain.value = Number(el.micVolSlider.value) / 100;

  audio.micGateGain = audio.ctx.createGain();
  audio.micGateGain.gain.value = 0;

  audio.micMonitorGain = audio.ctx.createGain();
  audio.micMonitorGain.gain.value = 0;

  audio.micAnalyser = audio.ctx.createAnalyser();
  audio.micAnalyser.fftSize = 256;

  audio.micFilter.connect(audio.micComp);
  audio.micComp.connect(audio.micGain);
  audio.micGain.connect(audio.micAnalyser);
  audio.micGain.connect(audio.micGateGain);
  audio.micGateGain.connect(audio.mixBus);
  audio.micGateGain.connect(audio.micMonitorGain);
  audio.micMonitorGain.connect(audio.ctx.destination);

  audio.pcmWorklet.port.onmessage = (event) => {
    const { pcm, level } = event.data || {};
    if (typeof level === 'number') {
      state.lastLocalLevel = level;
      const now = performance.now();
      const serverFresh = now - state.lastServerMeterAt < 350 ? state.lastServerLevel : 0;
      const combinedLevel = Math.max(level, serverFresh);
      const pct = Math.min(100, Math.round(combinedLevel * 115));
      el.masterMeterFill.style.width = `${pct}%`;

      if (
        state.isBroadcasting &&
        state.ws &&
        state.ws.readyState === WebSocket.OPEN &&
        now - state.lastMeterSentAt > 100
      ) {
        state.lastMeterSentAt = now;
        state.ws.send(JSON.stringify({ type: 'meter', level: Number(level.toFixed(3)) }));
      }
    }

    if (
      pcm &&
      state.isBroadcasting &&
      state.ws &&
      state.ws.readyState === WebSocket.OPEN
    ) {
      if (state.ws.bufferedAmount < 512 * 1024) {
        state.ws.send(pcm);
      }
    }
  };

  audio.initialized = true;
  startMicMeterLoop();
  return audio.ctx;
}

function startMicMeterLoop() {
  const data = new Uint8Array(128);
  const tick = () => {
    if (audio.micAnalyser && state.micStream) {
      audio.micAnalyser.getByteTimeDomainData(data);
      let peak = 0;
      for (let i = 0; i < data.length; i += 1) {
        const v = Math.abs(data[i] - 128) / 128;
        if (v > peak) peak = v;
      }
      const pct = isMicActive() ? Math.min(100, Math.round(peak * 180)) : Math.min(100, Math.round(peak * 70));
      el.micMeterFill.style.width = `${pct}%`;
    } else {
      el.micMeterFill.style.width = '0%';
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function getCurrentDuckFactor() {
  const active = isMicActive() && Boolean(state.micStream);
  const shouldDuck = active && el.duckToggle.checked;
  return shouldDuck ? Number(el.duckLevelSlider.value) / 100 : 1.0;
}

function sendSystemMixUpdate() {
  if (!state.ws || state.ws.readyState !== WebSocket.OPEN) return;
  state.ws.send(
    JSON.stringify({
      type: 'system-mix',
      volume: Number(el.sysVolSlider.value) / 100,
      duckFactor: getCurrentDuckFactor(),
    }),
  );
}

function updateDuckingAndMicNodes() {
  sendSystemMixUpdate();
  if (!audio.initialized || !audio.ctx) return;

  const active = isMicActive() && Boolean(state.micStream);
  const now = audio.ctx.currentTime;

  audio.micGateGain.gain.setTargetAtTime(active ? 1 : 0, now, 0.015);
  audio.micMonitorGain.gain.setTargetAtTime(
    active && el.micMonitorToggle.checked ? 0.65 : 0,
    now,
    0.02,
  );

  const shouldDuck = active && el.duckToggle.checked;
  const targetDuck = getCurrentDuckFactor();
  const timeConst = shouldDuck ? 0.08 : 0.25;

  audio.musicDuckGain.gain.setTargetAtTime(targetDuck, now, timeConst);
  audio.sysDuckGain.gain.setTargetAtTime(targetDuck, now, timeConst);
}

function computeNowPlaying() {
  const track = state.tracks[state.currentTrackIndex];
  const musicPlaying = Boolean(track && !el.musicAudio.paused && !el.musicAudio.ended);
  const sysLabel = el.sysLabelInput.value.trim();
  const sysActive = state.winSysActive || Boolean(state.sysStream);

  if (sysActive && !musicPlaying) {
    if (el.autoMediaToggle.checked && state.detectedMedia && state.detectedMedia.title) {
      return {
        title: state.detectedMedia.title,
        artist: state.detectedMedia.artist || state.detectedMedia.app || 'Windows Audio',
        source: 'system',
        app: state.detectedMedia.app || '',
      };
    }
    return {
      title: sysLabel || 'Âm thanh máy tính (Live)',
      artist: 'Nguồn ngoài / Windows',
      source: 'system',
      app: '',
    };
  }

  if (musicPlaying && track) {
    return {
      title: track.title || track.fileName,
      artist: track.artist || (sysActive && sysLabel ? `+ ${sysLabel}` : 'Playlist Studio'),
      source: 'playlist',
    };
  }

  if (sysActive) {
    if (el.autoMediaToggle.checked && state.detectedMedia && state.detectedMedia.title) {
      return {
        title: state.detectedMedia.title,
        artist: state.detectedMedia.artist || state.detectedMedia.app || 'Windows Audio',
        source: 'system',
        app: state.detectedMedia.app || '',
      };
    }
    return {
      title: sysLabel || 'Âm thanh máy tính (Live)',
      artist: 'Nguồn ngoài / Windows',
      source: 'system',
      app: '',
    };
  }

  if (isMicActive() && state.micStream) {
    return {
      title: 'Host đang trò chuyện trực tiếp',
      artist: el.stationNameInput.value.trim() || 'Radio Của Tôi',
      source: 'mic',
    };
  }

  if (track) {
    return {
      title: track.title || track.fileName,
      artist: track.artist || 'Tạm dừng',
      source: 'playlist',
    };
  }

  return {
    title: 'Đang giữ sóng trực tiếp',
    artist: el.stationNameInput.value.trim() || 'Radio Của Tôi',
    source: 'radio',
  };
}

function sendMetadataUpdate() {
  if (!state.ws || state.ws.readyState !== WebSocket.OPEN) return;
  const track = state.tracks[state.currentTrackIndex];
  const musicPlaying = Boolean(track && !el.musicAudio.paused && !el.musicAudio.ended);

  state.ws.send(
    JSON.stringify({
      type: 'metadata',
      stationName: el.stationNameInput.value.trim() || 'Radio Của Tôi',
      micLive: isMicActive() && Boolean(state.micStream),
      musicPlaying,
      nowPlaying: computeNowPlaying(),
    }),
  );
}

function renderBroadcastUi() {
  if (state.isBroadcasting) {
    el.onAirBadge.className = 'badge badge-live';
    el.onAirBadge.innerHTML = '<span class="dot dot-pulse"></span><span>ON AIR</span>';
    el.goLiveBtn.className = 'btn btn-live-active';
    el.goLiveBtn.innerHTML = `${ICONS.stop}<span>DỪNG PHÁT SÓNG</span>`;
  } else {
    el.onAirBadge.className = 'badge';
    el.onAirBadge.innerHTML = '<span class="dot"></span><span>OFFLINE</span>';
    el.goLiveBtn.className = 'btn btn-primary';
    el.goLiveBtn.innerHTML = `${ICONS.radio}<span>BẮT ĐẦU PHÁT SÓNG</span>`;
    el.uptimeText.textContent = '00:00:00';
  }

  if (state.audioListeners > 0) {
    el.listenerBadge.className = 'badge badge-emerald';
    el.listenerBadge.innerHTML = `${ICONS.headphones}<span>Đang có ${state.audioListeners} người nghe</span>`;
  } else if (state.pageListeners > 0) {
    el.listenerBadge.className = 'badge badge-amber';
    el.listenerBadge.innerHTML = `${ICONS.eye}<span>${state.pageListeners} người đang mở trang</span>`;
  } else {
    el.listenerBadge.className = 'badge';
    el.listenerBadge.textContent = 'Chưa có người nghe';
  }
}

setInterval(() => {
  if (state.isBroadcasting && state.startedAt) {
    el.uptimeText.textContent = formatUptime(Date.now() - state.startedAt);
  }
}, 500);

function renderSystemSourceUi() {
  const anyActive = state.winSysActive || Boolean(state.sysStream);
  if (state.winSysActive) {
    el.winSysCaptureBtn.className = 'btn btn-live-active';
    el.winSysCaptureBtn.innerHTML = `${ICONS.stop}<span>Dừng thu âm thanh Windows</span>`;
  } else {
    el.winSysCaptureBtn.className = 'btn btn-amber';
    el.winSysCaptureBtn.innerHTML = `${ICONS.volume}<span>Thu âm thanh Windows (1 chạm)</span>`;
  }

  if (state.sysStream) {
    el.sysCaptureBtn.className = 'btn btn-live-active';
    el.sysCaptureBtn.innerHTML = `${ICONS.stop}<span>Dừng chia sẻ Tab</span>`;
  } else {
    el.sysCaptureBtn.className = 'btn';
    el.sysCaptureBtn.innerHTML = `${ICONS.globe}<span>Chia sẻ 1 Tab</span>`;
  }

  if (anyActive) {
    el.sysStatusBadge.className = 'badge badge-emerald';
    el.sysStatusBadge.textContent = state.winSysActive ? 'Đang thu Windows' : 'Đang thu Tab';
  } else {
    el.sysStatusBadge.className = 'badge';
    el.sysStatusBadge.textContent = 'Đang tắt';
  }
}

function renderDetectedMediaUi() {
  const media = state.detectedMedia;
  if (!media || !media.title) {
    el.detectedMediaApp.className = 'badge';
    el.detectedMediaApp.textContent = 'Chưa phát hiện';
    el.detectedMediaText.textContent = 'Chưa phát hiện nhạc đang chạy trên Windows';
    return;
  }

  const isPlaying = media.status === 'Playing';
  el.detectedMediaApp.className = isPlaying ? 'badge badge-emerald' : 'badge';
  el.detectedMediaApp.textContent = `${media.app || 'Windows'} • ${isPlaying ? 'Đang phát' : 'Tạm dừng'}`;
  el.detectedMediaText.textContent = media.artist
    ? `${media.title} — ${media.artist}`
    : media.title;
}

function connectHostSocket() {
  return new Promise((resolve, reject) => {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      resolve(state.ws);
      return;
    }

    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}/ws/host`);
    ws.binaryType = 'arraybuffer';

    ws.onopen = () => {
      state.ws = ws;
      el.wsStatusBadge.className = 'badge badge-emerald';
      el.wsStatusBadge.textContent = 'Đã kết nối Studio';
      ws.send(JSON.stringify({ type: 'auto-media-config', enabled: el.autoMediaToggle.checked }));
      sendSystemMixUpdate();
      resolve(ws);
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'host-stats') {
          state.audioListeners = msg.audioListeners || 0;
          state.pageListeners = msg.pageListeners || 0;
          if (typeof msg.isLive === 'boolean') {
            state.isBroadcasting = msg.isLive;
            state.startedAt = msg.startedAt || state.startedAt;
          }
          renderBroadcastUi();
        } else if (msg.type === 'windows-audio-status') {
          state.winSysActive = Boolean(msg.active);
          renderSystemSourceUi();
          if (msg.error) {
            el.sysNotice.className = 'notice notice-error';
            el.sysNotice.textContent = msg.error;
          } else if (state.winSysActive) {
            if (el.monitorToggle.checked) {
              el.sysNotice.className = 'notice notice-warn';
              el.sysNotice.textContent =
                'Đang thu âm thanh Windows (Spotify / Apple Music...). Nếu có dùng Music Deck song song, hãy bỏ tick "Nghe trên loa máy này" để tránh tiếng bị thu lặp.';
            } else {
              el.sysNotice.className = 'notice';
              el.sysNotice.textContent = msg.detail || 'Đang thu âm thanh Windows trực tiếp lên sóng radio.';
            }
          } else {
            el.sysNotice.className = 'notice';
            el.sysNotice.textContent =
              'Bấm Thu âm thanh Windows (1 chạm) để phát thẳng nhạc từ app Spotify, Apple Music hoặc trình duyệt lên sóng.';
          }
          sendMetadataUpdate();
        } else if (msg.type === 'media-detected') {
          state.detectedMedia = msg.media || null;
          renderDetectedMediaUi();
        } else if (msg.type === 'server-meter') {
          state.lastServerLevel = Number(msg.level) || 0;
          state.lastServerMeterAt = performance.now();
          const combined = Math.max(state.lastLocalLevel, state.lastServerLevel);
          el.masterMeterFill.style.width = `${Math.min(100, Math.round(combined * 115))}%`;
        }
      } catch {
        // ignore
      }
    };

    ws.onerror = () => {
      el.wsStatusBadge.className = 'badge badge-live';
      el.wsStatusBadge.textContent = 'Lỗi kết nối';
      reject(new Error('Không thể kết nối WebSocket Studio'));
    };

    ws.onclose = () => {
      if (state.ws === ws) {
        state.ws = null;
        state.isBroadcasting = false;
        state.startedAt = null;
        state.winSysActive = false;
        el.wsStatusBadge.className = 'badge';
        el.wsStatusBadge.textContent = 'Đã ngắt kết nối';
        renderBroadcastUi();
        renderSystemSourceUi();
      }
    };
  });
}

async function startBroadcast() {
  try {
    showGlobalNotice('');
    const ctx = await ensureAudioEngine();
    const ws = await connectHostSocket();

    state.isBroadcasting = true;
    state.startedAt = Date.now();
    ws.send(
      JSON.stringify({
        type: 'start-broadcast',
        sampleRate: ctx.sampleRate,
        stationName: el.stationNameInput.value.trim() || 'Radio Của Tôi',
      }),
    );
    sendMetadataUpdate();
    renderBroadcastUi();
    el.streamStatsText.innerHTML =
      'Đang mã hóa MP3 192kbps trực tiếp. Người nghe có thể nhấn Play tại trang chính <code>/</code>.';
  } catch (err) {
    showGlobalNotice(err.message || 'Không thể bắt đầu phát sóng.', 'error');
  }
}

function stopBroadcast() {
  state.isBroadcasting = false;
  state.startedAt = null;
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify({ type: 'stop-broadcast' }));
  }
  renderBroadcastUi();
  el.streamStatsText.innerHTML =
    'Đã dừng phát sóng. Nhấn <strong>BẮT ĐẦU PHÁT SÓNG</strong> để mở lại luồng.';
}

el.goLiveBtn.addEventListener('click', () => {
  if (state.isBroadcasting) {
    stopBroadcast();
  } else {
    startBroadcast();
  }
});

el.stationNameInput.addEventListener('change', () => {
  sendMetadataUpdate();
});

// Test Chime (pleasant 3-note arpeggio generated directly into mixBus)
el.testChimeBtn.addEventListener('click', async () => {
  const ctx = await ensureAudioEngine();
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const start = now + idx * 0.14;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

    osc.connect(gain);
    gain.connect(audio.mixBus);
    if (el.monitorToggle.checked) {
      gain.connect(audio.monitorGain);
    }

    osc.start(start);
    osc.stop(start + 0.48);
  });
});

// ==================== MUSIC DECK & PLAYLIST ====================

async function fetchTracks() {
  try {
    const res = await fetch('/api/host/tracks');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Lỗi tải playlist');

    const previousId = state.tracks[state.currentTrackIndex]?.id || null;
    state.tracks = Array.isArray(data.tracks) ? data.tracks : [];
    if (previousId) {
      state.currentTrackIndex = state.tracks.findIndex((t) => t.id === previousId);
    }
    filterAndRenderPlaylist();
  } catch (err) {
    showGlobalNotice(err.message, 'error');
  }
}

function filterAndRenderPlaylist() {
  const query = el.searchInput.value.trim().toLowerCase();
  state.filteredTracks = state.tracks.filter((track) => {
    if (!query) return true;
    return (
      track.title.toLowerCase().includes(query) ||
      (track.artist || '').toLowerCase().includes(query) ||
      track.fileName.toLowerCase().includes(query)
    );
  });

  el.trackCountBadge.textContent = `${state.tracks.length} bài`;
  el.playlistList.innerHTML = '';

  if (state.filteredTracks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'notice';
    empty.textContent =
      state.tracks.length === 0
        ? 'Thư mục music/ hiện chưa có bài hát nào. Kéo thả file nhạc vào khung phía trên hoặc copy file vào f:\\RadioHost\\music.'
        : 'Không tìm thấy bài hát khớp từ khóa.';
    el.playlistList.appendChild(empty);
    return;
  }

  state.filteredTracks.forEach((track) => {
    const realIndex = state.tracks.findIndex((t) => t.id === track.id);
    const isCurrent = realIndex === state.currentTrackIndex;

    const item = document.createElement('div');
    item.className = `track-item${isCurrent ? ' active' : ''}`;

    const activeBar = document.createElement('div');
    activeBar.className = 'track-active-bar';
    activeBar.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'track-info';
    info.innerHTML = `
      <div class="track-name">${escapeHtml(track.title || track.fileName)}</div>
      <div class="track-meta">
        <span>${escapeHtml(track.artist || 'Chưa rõ nghệ sĩ')}</span>
        <span class="mono">${formatTime(track.duration)}</span>
      </div>
    `;
    info.addEventListener('click', () => {
      playTrackAtIndex(realIndex);
    });

    const actions = document.createElement('div');
    actions.className = 'track-actions';

    const playBtn = document.createElement('button');
    playBtn.className = 'btn btn-sm btn-icon';
    const isThisPlaying = isCurrent && !el.musicAudio.paused;
    playBtn.innerHTML = isThisPlaying ? ICONS.pause : ICONS.play;
    playBtn.title = isThisPlaying ? 'Tạm dừng' : 'Phát bài này';
    playBtn.setAttribute('aria-label', `${isThisPlaying ? 'Tạm dừng' : 'Phát'} ${track.title || track.fileName}`);
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isCurrent) {
        togglePlayPause();
      } else {
        playTrackAtIndex(realIndex);
      }
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-sm btn-icon';
    delBtn.innerHTML = ICONS.trash;
    delBtn.title = 'Xóa file khỏi thư mục music/';
    delBtn.setAttribute('aria-label', `Xóa ${track.title || track.fileName}`);
    delBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm(`Xóa bài "${track.title || track.fileName}" khỏi thư mục music/?`)) return;
      await deleteTrackById(track.id);
    });

    actions.append(playBtn, delBtn);
    item.append(activeBar, info, actions);
    el.playlistList.appendChild(item);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function deleteTrackById(id) {
  try {
    const res = await fetch(`/api/host/tracks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể xóa file');
    }
    const currentTrack = state.tracks[state.currentTrackIndex];
    if (currentTrack && currentTrack.id === id) {
      el.musicAudio.pause();
      el.musicAudio.removeAttribute('src');
      state.currentTrackIndex = -1;
      el.deckTitle.textContent = 'Chưa chọn bài hát';
      el.deckArtist.textContent = '';
    }
    await fetchTracks();
    sendMetadataUpdate();
  } catch (err) {
    showGlobalNotice(err.message, 'error');
  }
}

async function playTrackAtIndex(index) {
  if (index < 0 || index >= state.tracks.length) return;
  await ensureAudioEngine();

  const track = state.tracks[index];
  state.currentTrackIndex = index;
  el.musicAudio.src = `/api/host/tracks/${encodeURIComponent(track.id)}/audio`;
  el.musicAudio.load();

  el.deckTitle.textContent = track.title || track.fileName;
  el.deckArtist.textContent = track.artist || track.fileName;
  el.seekSlider.disabled = false;

  try {
    await el.musicAudio.play();
  } catch (err) {
    showGlobalNotice(`Không thể phát bài "${track.title}": ${err.message}`, 'error');
  }

  updatePlayButtonUi();
  filterAndRenderPlaylist();
  sendMetadataUpdate();
}

async function togglePlayPause() {
  if (state.tracks.length === 0) {
    showGlobalNotice('Chưa có bài hát nào trong thư mục music/. Hãy thêm nhạc trước.', 'warn');
    return;
  }

  await ensureAudioEngine();

  if (state.currentTrackIndex === -1) {
    await playTrackAtIndex(0);
    return;
  }

  if (el.musicAudio.paused) {
    await el.musicAudio.play();
  } else {
    el.musicAudio.pause();
  }
  updatePlayButtonUi();
  filterAndRenderPlaylist();
  sendMetadataUpdate();
}

function playNextTrack() {
  if (state.tracks.length === 0) return;

  if (state.repeatMode === 'one' && state.currentTrackIndex >= 0) {
    el.musicAudio.currentTime = 0;
    el.musicAudio.play().catch(() => {});
    return;
  }

  if (state.shuffle && state.tracks.length > 1) {
    let nextIdx = state.currentTrackIndex;
    while (nextIdx === state.currentTrackIndex) {
      nextIdx = Math.floor(Math.random() * state.tracks.length);
    }
    playTrackAtIndex(nextIdx);
    return;
  }

  const nextIdx = (state.currentTrackIndex + 1) % state.tracks.length;
  playTrackAtIndex(nextIdx);
}

function playPrevTrack() {
  if (state.tracks.length === 0) return;
  if (el.musicAudio.currentTime > 4) {
    el.musicAudio.currentTime = 0;
    return;
  }
  const prevIdx =
    state.currentTrackIndex <= 0 ? state.tracks.length - 1 : state.currentTrackIndex - 1;
  playTrackAtIndex(prevIdx);
}

function updatePlayButtonUi() {
  const playing = Boolean(state.currentTrackIndex >= 0 && !el.musicAudio.paused && !el.musicAudio.ended);
  el.playPauseBtn.innerHTML = playing
    ? `${ICONS.pause}<span>Tạm dừng</span>`
    : `${ICONS.play}<span>Phát nhạc</span>`;
}

el.playPauseBtn.addEventListener('click', togglePlayPause);
el.nextBtn.addEventListener('click', playNextTrack);
el.prevBtn.addEventListener('click', playPrevTrack);

el.shuffleBtn.addEventListener('click', () => {
  state.shuffle = !state.shuffle;
  el.shuffleBtn.className = state.shuffle ? 'btn btn-sm btn-amber' : 'btn btn-sm';
});

el.repeatBtn.addEventListener('click', () => {
  state.repeatMode = state.repeatMode === 'all' ? 'one' : 'all';
  el.repeatBtn.className = state.repeatMode === 'one' ? 'btn btn-sm btn-amber' : 'btn btn-sm';
  el.repeatBtn.innerHTML = `${ICONS.repeat}<span>${state.repeatMode === 'one' ? 'Lặp 1 bài' : 'Lặp tất cả'}</span>`;
});

el.musicAudio.addEventListener('timeupdate', () => {
  if (state.seeking) return;
  const cur = el.musicAudio.currentTime || 0;
  const dur = el.musicAudio.duration || 0;
  el.elapsedTime.textContent = formatTime(cur);
  el.durationTime.textContent = formatTime(dur);
  if (dur > 0) {
    el.seekSlider.max = String(dur);
    el.seekSlider.value = String(cur);
  }
});

el.musicAudio.addEventListener('ended', () => {
  playNextTrack();
});

el.musicAudio.addEventListener('play', () => {
  updatePlayButtonUi();
  filterAndRenderPlaylist();
  sendMetadataUpdate();
});

el.musicAudio.addEventListener('pause', () => {
  updatePlayButtonUi();
  filterAndRenderPlaylist();
  sendMetadataUpdate();
});

el.seekSlider.addEventListener('input', () => {
  state.seeking = true;
  el.elapsedTime.textContent = formatTime(Number(el.seekSlider.value));
});

el.seekSlider.addEventListener('change', () => {
  el.musicAudio.currentTime = Number(el.seekSlider.value);
  state.seeking = false;
});

el.musicVolSlider.addEventListener('input', () => {
  const val = Number(el.musicVolSlider.value);
  el.musicVolVal.textContent = `${val}%`;
  if (audio.musicGain && audio.ctx) {
    audio.musicGain.gain.setTargetAtTime(val / 100, audio.ctx.currentTime, 0.02);
  }
});

function syncMonitorGain() {
  const val = Number(el.monitorVolSlider.value);
  el.monitorVolVal.textContent = `${val}%`;
  if (audio.monitorGain && audio.ctx) {
    const gain = el.monitorToggle.checked ? val / 100 : 0;
    audio.monitorGain.gain.setTargetAtTime(gain, audio.ctx.currentTime, 0.02);
  }
}

el.monitorToggle.addEventListener('change', syncMonitorGain);
el.monitorVolSlider.addEventListener('input', syncMonitorGain);

el.masterVolSlider.addEventListener('input', () => {
  const val = Number(el.masterVolSlider.value);
  el.masterVolVal.textContent = `${val}%`;
  if (audio.masterGain && audio.ctx) {
    audio.masterGain.gain.setTargetAtTime(val / 100, audio.ctx.currentTime, 0.02);
  }
});

el.searchInput.addEventListener('input', filterAndRenderPlaylist);
el.reloadTracksBtn.addEventListener('click', fetchTracks);

// Upload handlers
async function uploadFiles(fileList) {
  if (!fileList || fileList.length === 0) return;
  const formData = new FormData();
  for (const file of fileList) {
    formData.append('files', file);
  }

  try {
    el.uploadBtn.disabled = true;
    el.uploadBtn.textContent = 'Đang tải lên...';
    const res = await fetch('/api/host/tracks/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Tải lên thất bại');
    await fetchTracks();
    showGlobalNotice('');
  } catch (err) {
    showGlobalNotice(err.message, 'error');
  } finally {
    el.uploadBtn.disabled = false;
    el.uploadBtn.innerHTML = `${ICONS.plus}<span>Thêm nhạc</span>`;
    el.uploadInput.value = '';
  }
}

el.uploadBtn.addEventListener('click', () => el.uploadInput.click());
el.uploadInput.addEventListener('change', () => uploadFiles(el.uploadInput.files));

el.dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  el.dropzone.classList.add('dragover');
});

el.dropzone.addEventListener('dragleave', () => {
  el.dropzone.classList.remove('dragover');
});

el.dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  el.dropzone.classList.remove('dragover');
  if (e.dataTransfer?.files?.length) {
    uploadFiles(e.dataTransfer.files);
  }
});

// ==================== SYSTEM / TAB AUDIO CAPTURE ====================

function stopSystemCapture() {
  if (audio.sysSource) {
    try {
      audio.sysSource.disconnect();
    } catch {
      // ignore
    }
    audio.sysSource = null;
  }

  if (state.sysStream) {
    state.sysStream.getTracks().forEach((t) => t.stop());
    state.sysStream = null;
  }

  renderSystemSourceUi();
  sendMetadataUpdate();
}

async function startSystemCapture() {
  try {
    await ensureAudioEngine();

    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
      systemAudio: 'include',
    });

    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) {
      stream.getTracks().forEach((t) => t.stop());
      el.sysNotice.className = 'notice notice-warn';
      el.sysNotice.textContent =
        'Trình duyệt không trả về luồng âm thanh từ cửa sổ vừa chọn (hoặc bạn chưa bật "Share audio"). Hãy bấm nút "Thu âm thanh Windows (1 chạm)" bên trái để thu trực tiếp không cần qua trình duyệt!';
      return;
    }

    // Video track is only requested so getDisplayMedia works consistently; keep it disabled
    stream.getVideoTracks().forEach((t) => {
      t.enabled = false;
    });

    state.sysStream = stream;
    audio.sysSource = audio.ctx.createMediaStreamSource(stream);
    audio.sysSource.connect(audio.sysGain);

    audioTracks[0].addEventListener('ended', () => {
      stopSystemCapture();
    });

    renderSystemSourceUi();

    if (el.monitorToggle.checked) {
      el.sysNotice.className = 'notice notice-warn';
      el.sysNotice.textContent =
        'Lưu ý: Nếu bạn chia sẻ Toàn màn hình trong khi đang bật "Nghe trên loa máy này" ở Music Deck, nhạc từ Music Deck có thể bị thu lặp lại.';
    } else {
      el.sysNotice.className = 'notice';
      el.sysNotice.textContent =
        'Đang thu âm thanh Tab trình duyệt trực tiếp vào sóng radio.';
    }

    sendMetadataUpdate();
  } catch (err) {
    if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
      showGlobalNotice(`Lỗi chia sẻ Tab: ${err.message}`, 'error');
    }
  }
}

el.winSysCaptureBtn.addEventListener('click', async () => {
  try {
    await ensureAudioEngine();
    const ws = await connectHostSocket();
    if (state.winSysActive) {
      ws.send(JSON.stringify({ type: 'stop-windows-audio' }));
    } else {
      sendSystemMixUpdate();
      ws.send(JSON.stringify({ type: 'start-windows-audio' }));
      if (!state.isBroadcasting) {
        el.sysNotice.className = 'notice notice-warn';
        el.sysNotice.textContent =
          'Đã bật thu âm thanh Windows! Hãy bấm "BẮT ĐẦU PHÁT SÓNG" ở góc trên để phát ra cho người nghe.';
      }
    }
  } catch (err) {
    showGlobalNotice(err.message || 'Không thể bật thu âm thanh Windows.', 'error');
  }
});

el.sysCaptureBtn.addEventListener('click', () => {
  if (state.sysStream) {
    stopSystemCapture();
  } else {
    startSystemCapture();
  }
});

el.sysVolSlider.addEventListener('input', () => {
  const val = Number(el.sysVolSlider.value);
  el.sysVolVal.textContent = `${val}%`;
  if (audio.sysGain && audio.ctx) {
    audio.sysGain.gain.setTargetAtTime(val / 100, audio.ctx.currentTime, 0.02);
  }
  sendSystemMixUpdate();
});

el.autoMediaToggle.addEventListener('change', () => {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(
      JSON.stringify({
        type: 'auto-media-config',
        enabled: el.autoMediaToggle.checked,
      }),
    );
  }
  sendMetadataUpdate();
});

el.sysLabelApplyBtn.addEventListener('click', sendMetadataUpdate);
el.sysLabelInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendMetadataUpdate();
});

// ==================== HOST MICROPHONE & AUTO-DUCKING ====================

async function refreshMicDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) return;
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const mics = devices.filter((d) => d.kind === 'audioinput');
    const prev = el.micDeviceSelect.value;

    el.micDeviceSelect.innerHTML = '<option value="">Mặc định của hệ thống</option>';
    mics.forEach((mic, idx) => {
      const opt = document.createElement('option');
      opt.value = mic.deviceId;
      opt.textContent = mic.label || `Micro ${idx + 1}`;
      el.micDeviceSelect.appendChild(opt);
    });

    if (prev && mics.some((m) => m.deviceId === prev)) {
      el.micDeviceSelect.value = prev;
    }
  } catch {
    // ignore
  }
}

async function ensureMicStream() {
  await ensureAudioEngine();
  if (state.micStream && audio.micSource) {
    return state.micStream;
  }

  const selectedId = el.micDeviceSelect.value;
  const constraints = {
    audio: {
      deviceId: selectedId ? { exact: selectedId } : undefined,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: false,
    },
  };

  const stream = await navigator.mediaDevices.getUserMedia(constraints);
  state.micStream = stream;
  audio.micSource = audio.ctx.createMediaStreamSource(stream);
  audio.micSource.connect(audio.micFilter);

  await refreshMicDevices();
  return stream;
}

function stopMicHardware() {
  state.micLatched = false;
  state.micPtt = false;
  if (audio.micSource) {
    try {
      audio.micSource.disconnect();
    } catch {
      // ignore
    }
    audio.micSource = null;
  }
  if (state.micStream) {
    state.micStream.getTracks().forEach((t) => t.stop());
    state.micStream = null;
  }
  renderMicUi();
  updateDuckingAndMicNodes();
  sendMetadataUpdate();
}

function renderMicUi() {
  const active = isMicActive() && Boolean(state.micStream);
  if (active) {
    el.micStatusBadge.className = 'badge badge-live';
    el.micStatusBadge.innerHTML = '<span class="dot dot-pulse"></span><span>MIC ON AIR</span>';
    el.micToggleBtn.className = state.micLatched ? 'btn btn-live-active' : 'btn';
    el.micToggleBtn.innerHTML = `${ICONS.mic}<span>${state.micLatched ? 'Tắt Mic (Alt+M)' : 'Bật / Tắt Mic (Alt+M)'}</span>`;
  } else {
    el.micStatusBadge.className = 'badge';
    el.micStatusBadge.textContent = 'Mic tắt';
    el.micToggleBtn.className = 'btn';
    el.micToggleBtn.innerHTML = `${ICONS.mic}<span>Bật / Tắt Mic (Alt+M)</span>`;
  }
}

async function toggleMicLatched() {
  try {
    if (state.micLatched) {
      state.micLatched = false;
    } else {
      await ensureMicStream();
      state.micLatched = true;
    }
    renderMicUi();
    updateDuckingAndMicNodes();
    sendMetadataUpdate();
  } catch (err) {
    showGlobalNotice(`Không thể mở Micro: ${err.message}`, 'error');
  }
}

async function setPtt(active) {
  if (active) {
    try {
      await ensureMicStream();
      state.micPtt = true;
    } catch (err) {
      showGlobalNotice(`Không thể mở Micro: ${err.message}`, 'error');
      state.micPtt = false;
    }
  } else {
    state.micPtt = false;
  }
  renderMicUi();
  updateDuckingAndMicNodes();
  sendMetadataUpdate();
}

el.micToggleBtn.addEventListener('click', toggleMicLatched);

el.pttBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  setPtt(true);
});
window.addEventListener('pointerup', () => {
  if (state.micPtt) setPtt(false);
});
window.addEventListener('pointercancel', () => {
  if (state.micPtt) setPtt(false);
});

el.micDeviceSelect.addEventListener('change', async () => {
  if (state.micStream) {
    const wasLatched = state.micLatched;
    stopMicHardware();
    if (wasLatched) {
      await toggleMicLatched();
    }
  }
});

el.micVolSlider.addEventListener('input', () => {
  const val = Number(el.micVolSlider.value);
  el.micVolVal.textContent = `${val}%`;
  if (audio.micGain && audio.ctx) {
    audio.micGain.gain.setTargetAtTime(val / 100, audio.ctx.currentTime, 0.02);
  }
});

el.duckToggle.addEventListener('change', updateDuckingAndMicNodes);
el.duckLevelSlider.addEventListener('input', () => {
  el.duckLevelVal.textContent = `${el.duckLevelSlider.value}%`;
  updateDuckingAndMicNodes();
});
el.micMonitorToggle.addEventListener('change', updateDuckingAndMicNodes);

// Keyboard shortcuts: Alt+M toggle mic, hold backtick (`) for PTT when not typing
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

  if (e.altKey && e.key.toLowerCase() === 'm') {
    e.preventDefault();
    toggleMicLatched();
    return;
  }

  if (!isTyping && e.code === 'Backquote' && !e.repeat) {
    e.preventDefault();
    setPtt(true);
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Backquote' && state.micPtt) {
    setPtt(false);
  }
});

// Initialize Studio
refreshMicDevices();
fetchTracks();
connectHostSocket().catch(() => {});
renderBroadcastUi();
renderSystemSourceUi();
renderDetectedMediaUi();
renderMicUi();
