import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import {
  getListenerPin,
  isListenerAuthorized,
  isLocalHostRequest,
  requireHost,
} from './security.js';
import {
  MUSIC_DIR,
  createUploadMiddleware,
  deleteTrack,
  getTrackFilePath,
  listTracks,
} from './musicLibrary.js';
import { StreamHub } from './streamHub.js';
import { SystemAudioCapture } from './systemAudio.js';
import { WindowsMediaMonitor } from './windowsMedia.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
app.disable('x-powered-by');
app.use(express.json());

const streamHub = new StreamHub();
const systemAudio = new SystemAudioCapture();
const mediaMonitor = new WindowsMediaMonitor();
const upload = createUploadMiddleware();

let autoMediaSync = true;
let hostMusicPlaying = false;

const state = {
  stationName: (process.env.STATION_NAME || 'Radio Của Tôi').trim() || 'Radio Của Tôi',
  isLive: false,
  startedAt: null,
  micLive: false,
  nowPlaying: {
    title: 'Chưa phát nhạc',
    artist: '',
    source: 'idle',
  },
};

const hostWss = new WebSocketServer({ noServer: true });
const listenerWss = new WebSocketServer({ noServer: true });

let activeHostWs = null;

function broadcastToListeners(payload) {
  const serialized = JSON.stringify(payload);
  for (const client of listenerWss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
}

function broadcastState() {
  broadcastToListeners({
    type: 'state',
    stationName: state.stationName,
    isLive: state.isLive,
    startedAt: state.startedAt,
    micLive: state.micLive,
    nowPlaying: state.nowPlaying,
  });
}

function sendToHost(payload) {
  if (!activeHostWs || activeHostWs.readyState !== WebSocket.OPEN) return;
  activeHostWs.send(JSON.stringify(payload));
}

function sendHostStats() {
  sendToHost({
    type: 'host-stats',
    isLive: state.isLive,
    startedAt: state.startedAt,
    audioListeners: streamHub.clients.size,
    pageListeners: listenerWss.clients.size,
  });
}

function applyAutoMediaNowPlaying(forceBroadcast = false) {
  if (!autoMediaSync || hostMusicPlaying) return false;
  const media = mediaMonitor.getLatest();
  if (!media || !media.title || media.status !== 'Playing') {
    return false;
  }

  const nextNowPlaying = {
    title: String(media.title).slice(0, 120),
    artist: String(media.artist || media.app || '').slice(0, 120),
    source: 'system',
    app: String(media.app || '').slice(0, 40),
  };

  const changed =
    forceBroadcast ||
    state.nowPlaying.title !== nextNowPlaying.title ||
    state.nowPlaying.artist !== nextNowPlaying.artist ||
    state.nowPlaying.app !== nextNowPlaying.app ||
    state.nowPlaying.source !== nextNowPlaying.source;

  state.nowPlaying = nextNowPlaying;
  if (changed) {
    broadcastState();
  }
  return true;
}

systemAudio.on('pcm', (buf) => {
  streamHub.pushSystemPcm(buf);
});

systemAudio.on('status', (status) => {
  sendToHost({
    type: 'windows-audio-status',
    active: Boolean(status.active),
    detail: status.detail || '',
    error: status.error || '',
  });
});

mediaMonitor.on('update', (media) => {
  sendToHost({ type: 'media-detected', media });
  applyAutoMediaNowPlaying();
});

streamHub.on('level', (level) => {
  if (!state.isLive) return;
  broadcastToListeners({ type: 'meter', level });
  sendToHost({ type: 'server-meter', level });
});

streamHub.on('clients', () => {
  sendHostStats();
});

streamHub.on('change', () => {
  if (!streamHub.isLive && state.isLive) {
    state.isLive = false;
    state.startedAt = null;
    state.micLive = false;
    broadcastState();
    sendHostStats();
  }
});

// Public Listener pages & static assets
app.get('/', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.get('/styles.css', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'styles.css'));
});

app.get('/listener.js', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'listener.js'));
});

app.get('/api/public/status', (_req, res) => {
  res.json({
    requiresPin: Boolean(getListenerPin()),
    stationName: state.stationName,
    isLive: state.isLive,
    startedAt: state.startedAt,
    micLive: state.micLive,
    nowPlaying: state.nowPlaying,
  });
});

app.get('/stream', (req, res) => {
  if (!isListenerAuthorized(req)) {
    return res.status(401).type('text/plain').send('Unauthorized: Invalid listener PIN.');
  }
  return streamHub.attachHttpClient(req, res);
});

// Host-only Studio pages & assets (localhost only)
app.get('/studio', requireHost, (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'studio.html'));
});

app.get('/studio.js', requireHost, (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'studio.js'));
});

app.get('/pcm-processor.js', requireHost, (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'pcm-processor.js'));
});

// Host-only APIs (localhost only)
app.get('/api/host/tracks', requireHost, async (_req, res) => {
  try {
    const tracks = await listTracks();
    res.json({ tracks, musicDir: MUSIC_DIR });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Không thể đọc thư mục nhạc.' });
  }
});

app.post('/api/host/tracks/upload', requireHost, (req, res) => {
  upload.array('files', 50)(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload thất bại.' });
    }
    try {
      const tracks = await listTracks();
      return res.json({
        uploaded: (req.files || []).length,
        tracks,
      });
    } catch (scanErr) {
      return res.status(500).json({ error: scanErr.message || 'Lỗi đọc danh sách nhạc.' });
    }
  });
});

app.delete('/api/host/tracks/:id', requireHost, async (req, res) => {
  try {
    const ok = await deleteTrack(req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Không tìm thấy bài hát.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Không thể xóa bài hát.' });
  }
});

app.get('/api/host/tracks/:id/audio', requireHost, async (req, res) => {
  const filePath = await getTrackFilePath(req.params.id);
  if (!filePath) {
    return res.status(404).type('text/plain').send('Track not found');
  }
  return res.sendFile(filePath);
});

const server = http.createServer(app);

server.on('upgrade', (req, socket, head) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname;
  } catch {
    socket.destroy();
    return;
  }

  if (pathname === '/ws/host') {
    if (!isLocalHostRequest(req)) {
      socket.write('HTTP/1.1 403 Forbidden\r\nContent-Type: text/plain\r\n\r\nForbidden');
      socket.destroy();
      return;
    }

    hostWss.handleUpgrade(req, socket, head, (ws) => {
      hostWss.emit('connection', ws, req);
    });
    return;
  }

  if (pathname === '/ws/listener') {
    if (!isListenerAuthorized(req)) {
      socket.write('HTTP/1.1 401 Unauthorized\r\nContent-Type: text/plain\r\n\r\nUnauthorized');
      socket.destroy();
      return;
    }

    listenerWss.handleUpgrade(req, socket, head, (ws) => {
      listenerWss.emit('connection', ws, req);
    });
    return;
  }

  socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
  socket.destroy();
});

hostWss.on('connection', (ws) => {
  if (activeHostWs && activeHostWs !== ws && activeHostWs.readyState === WebSocket.OPEN) {
    activeHostWs.close(4000, 'Replaced by a newer Studio session');
  }

  activeHostWs = ws;
  sendHostStats();
  sendToHost({
    type: 'windows-audio-status',
    active: systemAudio.active,
    detail: systemAudio.active ? 'Đang thu âm thanh Windows' : '',
  });
  sendToHost({
    type: 'media-detected',
    media: mediaMonitor.getLatest(),
  });

  ws.on('message', (data, isBinary) => {
    if (activeHostWs !== ws) return;

    if (isBinary) {
      const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
      streamHub.pushPcm(buf);
      return;
    }

    let msg;
    try {
      msg = JSON.parse(data.toString('utf8'));
    } catch {
      return;
    }

    if (!msg || typeof msg !== 'object') return;

    switch (msg.type) {
      case 'start-broadcast': {
        if (typeof msg.stationName === 'string' && msg.stationName.trim()) {
          state.stationName = msg.stationName.trim().slice(0, 80);
        }
        const sampleRate = Number(msg.sampleRate) || 48000;
        streamHub.start(sampleRate, state.stationName);
        state.isLive = true;
        state.startedAt = streamHub.startedAt;
        applyAutoMediaNowPlaying();
        broadcastState();
        sendHostStats();
        break;
      }

      case 'stop-broadcast': {
        systemAudio.stop();
        streamHub.stop();
        state.isLive = false;
        state.startedAt = null;
        state.micLive = false;
        broadcastState();
        sendHostStats();
        break;
      }

      case 'start-windows-audio': {
        try {
          systemAudio.start(streamHub.sampleRate || 48000);
          applyAutoMediaNowPlaying(true);
        } catch (err) {
          sendToHost({
            type: 'windows-audio-status',
            active: false,
            error: err.message || 'Không thể bật thu âm thanh Windows',
          });
        }
        break;
      }

      case 'stop-windows-audio': {
        systemAudio.stop();
        streamHub.clearSystemQueue();
        break;
      }

      case 'system-mix': {
        streamHub.setSystemMixParams({
          volume: msg.volume,
          duckFactor: msg.duckFactor,
        });
        break;
      }

      case 'auto-media-config': {
        autoMediaSync = Boolean(msg.enabled);
        if (autoMediaSync) {
          applyAutoMediaNowPlaying(true);
        }
        break;
      }

      case 'metadata': {
        if (typeof msg.stationName === 'string' && msg.stationName.trim()) {
          state.stationName = msg.stationName.trim().slice(0, 80);
          streamHub.stationName = state.stationName;
        }
        if (typeof msg.micLive === 'boolean') {
          state.micLive = msg.micLive;
        }
        if (typeof msg.musicPlaying === 'boolean') {
          hostMusicPlaying = msg.musicPlaying;
        }

        const incomingSource = String(msg.nowPlaying?.source || 'radio').slice(0, 32);
        const appliedAuto =
          !hostMusicPlaying &&
          incomingSource !== 'mic' &&
          applyAutoMediaNowPlaying(false);

        if (!appliedAuto && msg.nowPlaying && typeof msg.nowPlaying === 'object') {
          state.nowPlaying = {
            title: String(msg.nowPlaying.title || 'Đang phát sóng').slice(0, 120),
            artist: String(msg.nowPlaying.artist || '').slice(0, 120),
            source: incomingSource,
            app: msg.nowPlaying.app ? String(msg.nowPlaying.app).slice(0, 40) : '',
          };
        }
        broadcastState();
        break;
      }

      case 'meter': {
        // Mixed master level (Studio + Windows Audio) is emitted by streamHub 'level'
        break;
      }

      default:
        break;
    }
  });

  ws.on('close', () => {
    if (activeHostWs === ws) {
      activeHostWs = null;
      systemAudio.stop();
      if (state.isLive || streamHub.isLive) {
        streamHub.stop();
        state.isLive = false;
        state.startedAt = null;
        state.micLive = false;
        broadcastState();
      }
    }
  });
});

listenerWss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'state',
      stationName: state.stationName,
      isLive: state.isLive,
      startedAt: state.startedAt,
      micLive: state.micLive,
      nowPlaying: state.nowPlaying,
    }),
  );

  sendHostStats();

  ws.on('close', () => {
    sendHostStats();
  });
});

function getNetworkAddresses() {
  const ifaces = os.networkInterfaces();
  const tailscaleIps = [];
  const lanIps = [];

  for (const [name, entries] of Object.entries(ifaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family !== 'IPv4' || entry.internal) continue;
      const octets = entry.address.split('.').map(Number);
      const isTailscaleCgnat =
        octets.length === 4 && octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127;

      if (isTailscaleCgnat || name.toLowerCase().includes('tailscale')) {
        tailscaleIps.push(entry.address);
      } else {
        lanIps.push(entry.address);
      }
    }
  }

  return { tailscaleIps, lanIps };
}

server.listen(PORT, HOST, () => {
  mediaMonitor.start();
  const pin = getListenerPin();
  const { tailscaleIps, lanIps } = getNetworkAddresses();

  console.log('');
  console.log('=======================================================');
  console.log('  Personal Internet Radio Server đang chạy!');
  console.log('-------------------------------------------------------');
  console.log(`  Host Studio (chỉ mở trên máy này): http://localhost:${PORT}/studio`);
  if (tailscaleIps.length > 0) {
    tailscaleIps.forEach((ip) => {
      console.log(`  Người nghe qua Tailscale         : http://${ip}:${PORT}/`);
    });
  } else {
    console.log('  Người nghe qua Tailscale         : Chưa kết nối (chạy .\\start-tailscale.ps1)');
  }
  if (lanIps.length > 0) {
    lanIps.forEach((ip) => {
      console.log(`  Người nghe cùng Wi-Fi / LAN      : http://${ip}:${PORT}/`);
    });
  }
  console.log(`  Thư mục nhạc                     : ${MUSIC_DIR}`);
  console.log(`  Listener PIN                     : ${pin ? 'Đang bật' : 'Không dùng PIN'}`);
  console.log('=======================================================');
  console.log('');
});

function shutdown() {
  systemAudio.stop();
  mediaMonitor.stop();
  streamHub.stop();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
