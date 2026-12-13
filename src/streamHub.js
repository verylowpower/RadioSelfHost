import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const TICK_MS = 20;
const TICK_NS = 20_000_000n;

function align4(bytes) {
  return bytes - (bytes % 4);
}

class PcmFifoQueue {
  constructor(sampleRate, primeMs, maxMs, trimToMs) {
    this.chunks = [];
    this.bytes = 0;
    this.headOffset = 0;
    this.primed = false;
    this.configure(sampleRate, primeMs, maxMs, trimToMs);
  }

  configure(sampleRate, primeMs, maxMs, trimToMs) {
    const bytesPerMs = (sampleRate * 4) / 1000;
    this.primeBytes = Math.max(4, align4(Math.round(bytesPerMs * primeMs)));
    this.maxBytes = Math.max(this.primeBytes * 2, align4(Math.round(bytesPerMs * maxMs)));
    this.trimToBytes = Math.max(this.primeBytes, align4(Math.round(bytesPerMs * trimToMs)));
  }

  clear() {
    this.chunks = [];
    this.bytes = 0;
    this.headOffset = 0;
    this.primed = false;
  }

  push(buffer) {
    if (!buffer || buffer.length === 0) return;
    const len = align4(buffer.length);
    if (len <= 0) return;

    const chunk = len === buffer.length ? buffer : buffer.subarray(0, len);
    this.chunks.push(chunk);
    this.bytes += chunk.length;

    if (this.bytes > this.maxBytes) {
      let toDrop = align4(this.bytes - this.trimToBytes);
      while (toDrop > 0 && this.chunks.length > 0) {
        const head = this.chunks[0];
        const headAvail = head.length - this.headOffset;
        if (headAvail <= toDrop) {
          this.chunks.shift();
          this.headOffset = 0;
          this.bytes -= headAvail;
          toDrop -= headAvail;
        } else {
          this.headOffset += toDrop;
          this.bytes -= toDrop;
          toDrop = 0;
        }
      }
    }

    if (!this.primed && this.bytes >= this.primeBytes) {
      this.primed = true;
    }
  }

  pullInto(targetBuf) {
    if (!this.primed || this.bytes === 0) {
      return false;
    }

    const needed = targetBuf.length;
    if (this.bytes >= needed) {
      this._copyBytes(targetBuf, needed);
      return true;
    }

    // Underrun (e.g., source paused or stopped): drain remaining with a gentle fade-out
    const avail = align4(this.bytes);
    if (avail <= 0) {
      this.clear();
      return false;
    }

    this._copyBytes(targetBuf, avail);
    targetBuf.fill(0, avail);

    const availFrames = avail / 4;
    const fadeFrames = Math.min(64, availFrames);
    const fadeStart = availFrames - fadeFrames;
    for (let i = 0; i < fadeFrames; i += 1) {
      const gain = (fadeFrames - i) / fadeFrames;
      const offset = (fadeStart + i) * 4;
      targetBuf.writeInt16LE(Math.round(targetBuf.readInt16LE(offset) * gain), offset);
      targetBuf.writeInt16LE(Math.round(targetBuf.readInt16LE(offset + 2) * gain), offset + 2);
    }

    this.primed = false;
    return true;
  }

  _copyBytes(targetBuf, count) {
    let written = 0;
    while (written < count && this.chunks.length > 0) {
      const head = this.chunks[0];
      const headAvail = head.length - this.headOffset;
      const toCopy = Math.min(count - written, headAvail);

      head.copy(targetBuf, written, this.headOffset, this.headOffset + toCopy);
      written += toCopy;
      this.headOffset += toCopy;
      this.bytes -= toCopy;

      if (this.headOffset >= head.length) {
        this.chunks.shift();
        this.headOffset = 0;
      }
    }
  }
}

export class StreamHub extends EventEmitter {
  constructor() {
    super();
    this.isLive = false;
    this.sampleRate = 48000;
    this.ffmpeg = null;
    this.clients = new Set();
    this.recentChunks = [];
    this.recentBytes = 0;
    this.maxBufferBytes = 64 * 1024;
    this.stdinDraining = false;
    this.startedAt = null;
    this.stationName = 'Radio Của Tôi';

    // Jitter-buffered queues & Master Clock Pacer
    this.studioQueue = new PcmFifoQueue(48000, 60, 320, 140);
    this.sysQueue = new PcmFifoQueue(48000, 100, 360, 160);
    this.sysVolume = 1.0;
    this.sysDuckTarget = 1.0;
    this.sysGainCurrent = 1.0;
    this.lastLevelAt = 0;
    this.pacerTimer = null;
    this.nextTickNs = 0n;
    this.tickBytes = 3840;
    this.studioScratch = Buffer.allocUnsafe(this.tickBytes);
    this.sysScratch = Buffer.allocUnsafe(this.tickBytes);
  }

  start(sampleRate = 48000, stationName) {
    if (stationName) {
      this.stationName = stationName;
    }

    const normalizedRate = Number(sampleRate) || 48000;
    if (this.isLive && this.sampleRate === normalizedRate && this.ffmpeg) {
      return;
    }

    this.stop();

    if (!ffmpegPath) {
      throw new Error('FFmpeg binary not found via ffmpeg-static');
    }

    this.sampleRate = normalizedRate;
    this.isLive = true;
    this.startedAt = Date.now();
    this.stdinDraining = false;
    this.recentChunks = [];
    this.recentBytes = 0;

    this.tickBytes = align4(Math.round(((this.sampleRate * TICK_MS) / 1000) * 4));
    this.studioScratch = Buffer.allocUnsafe(this.tickBytes);
    this.sysScratch = Buffer.allocUnsafe(this.tickBytes);
    this.studioQueue.configure(this.sampleRate, 60, 320, 140);
    this.sysQueue.configure(this.sampleRate, 100, 360, 160);
    this.studioQueue.clear();
    this.sysQueue.clear();

    const proc = spawn(
      ffmpegPath,
      [
        '-hide_banner',
        '-loglevel',
        'warning',
        '-f',
        's16le',
        '-ar',
        String(this.sampleRate),
        '-ac',
        '2',
        '-i',
        'pipe:0',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '192k',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-write_xing',
        '0',
        '-id3v2_version',
        '0',
        '-f',
        'mp3',
        '-flush_packets',
        '1',
        'pipe:1',
      ],
      { stdio: ['pipe', 'pipe', 'pipe'] },
    );

    this.ffmpeg = proc;

    proc.stdin.on('error', (err) => {
      if (err.code !== 'EPIPE' && err.code !== 'ERR_STREAM_DESTROYED') {
        console.error('[StreamHub] ffmpeg stdin error:', err.message);
      }
    });

    proc.stderr.on('data', (chunk) => {
      const msg = chunk.toString('utf8').trim();
      if (msg) {
        console.warn('[FFmpeg]', msg);
      }
    });

    proc.stdout.on('data', (chunk) => {
      if (!this.isLive || this.ffmpeg !== proc) return;
      this._appendAndBroadcast(chunk);
    });

    proc.on('error', (err) => {
      console.error('[StreamHub] ffmpeg spawn error:', err);
      if (this.ffmpeg === proc) {
        this.stop();
      }
    });

    proc.on('exit', (code, signal) => {
      if (this.ffmpeg === proc && this.isLive) {
        console.warn(`[StreamHub] ffmpeg exited unexpectedly (code=${code}, signal=${signal})`);
        this.stop();
      }
    });

    this.nextTickNs = process.hrtime.bigint() + TICK_NS;
    this.pacerTimer = setTimeout(() => this._pumpClock(proc), TICK_MS);

    this.emit('change');
  }

  _pumpClock(proc) {
    if (!this.isLive || this.ffmpeg !== proc) return;

    let ticks = 0;
    let nowNs = process.hrtime.bigint();

    while (nowNs >= this.nextTickNs && ticks < 3) {
      this.nextTickNs += TICK_NS;
      this._emitMixedTick();
      ticks += 1;
      nowNs = process.hrtime.bigint();
    }

    if (nowNs >= this.nextTickNs) {
      // Resync clock if event loop paused > 60ms instead of bursting stale ticks
      this.nextTickNs = nowNs + TICK_NS;
    }

    const delayMs = Math.max(1, Number((this.nextTickNs - nowNs) / 1_000_000n));
    this.pacerTimer = setTimeout(() => this._pumpClock(proc), delayMs);
  }

  _emitMixedTick() {
    const hasStudio = this.studioQueue.pullInto(this.studioScratch);
    const hasSys = this.sysQueue.pullInto(this.sysScratch);

    const out = Buffer.allocUnsafe(this.tickBytes);
    const totalFrames = this.tickBytes / 4;
    const targetGain = this.sysVolume * this.sysDuckTarget;
    let peak = 0;

    if (!hasStudio && !hasSys) {
      out.fill(0);
    } else if (hasStudio && !hasSys) {
      this.studioScratch.copy(out);
      for (let i = 0; i < totalFrames; i += 4) {
        const offset = i * 4;
        const absMax = Math.max(
          Math.abs(out.readInt16LE(offset)),
          Math.abs(out.readInt16LE(offset + 2)),
        );
        if (absMax > peak) peak = absMax;
      }
    } else {
      for (let i = 0; i < totalFrames; i += 1) {
        this.sysGainCurrent += (targetGain - this.sysGainCurrent) * 0.002;
        const offset = i * 4;

        let l = hasStudio ? this.studioScratch.readInt16LE(offset) : 0;
        let r = hasStudio ? this.studioScratch.readInt16LE(offset + 2) : 0;

        if (hasSys) {
          l += Math.round(this.sysScratch.readInt16LE(offset) * this.sysGainCurrent);
          r += Math.round(this.sysScratch.readInt16LE(offset + 2) * this.sysGainCurrent);
        }

        if (l > 32767) l = 32767;
        else if (l < -32768) l = -32768;
        if (r > 32767) r = 32767;
        else if (r < -32768) r = -32768;

        out.writeInt16LE(l, offset);
        out.writeInt16LE(r, offset + 2);

        const absMax = Math.max(Math.abs(l), Math.abs(r));
        if (absMax > peak) peak = absMax;
      }
    }

    this._writePcmToFfmpeg(out);

    const now = Date.now();
    if (now - this.lastLevelAt >= 90) {
      this.lastLevelAt = now;
      this.emit('level', Number((peak / 32768).toFixed(3)));
    }
  }

  _appendAndBroadcast(chunk) {
    this.recentChunks.push(chunk);
    this.recentBytes += chunk.length;

    while (this.recentBytes > this.maxBufferBytes && this.recentChunks.length > 1) {
      const removed = this.recentChunks.shift();
      this.recentBytes -= removed.length;
    }

    for (const res of Array.from(this.clients)) {
      if (res.destroyed || res.writableEnded) {
        this.clients.delete(res);
        continue;
      }

      if (res.writableLength > 1024 * 1024) {
        this.clients.delete(res);
        try {
          res.end();
        } catch {
          // ignore
        }
        continue;
      }

      try {
        res.write(chunk);
      } catch {
        this.clients.delete(res);
      }
    }
  }

  _writePcmToFfmpeg(buffer) {
    if (!this.isLive || !this.ffmpeg || !this.ffmpeg.stdin?.writable || this.stdinDraining) {
      return;
    }

    try {
      const ok = this.ffmpeg.stdin.write(buffer);
      if (!ok) {
        this.stdinDraining = true;
        this.ffmpeg.stdin.once('drain', () => {
          this.stdinDraining = false;
        });
      }
    } catch {
      // Ignore write after close
    }
  }

  clearSystemQueue() {
    this.sysQueue.clear();
  }

  setSystemMixParams({ volume, duckFactor } = {}) {
    if (typeof volume === 'number' && Number.isFinite(volume)) {
      this.sysVolume = Math.max(0, Math.min(1.5, volume));
    }
    if (typeof duckFactor === 'number' && Number.isFinite(duckFactor)) {
      this.sysDuckTarget = Math.max(0.05, Math.min(1.0, duckFactor));
    }
  }

  pushSystemPcm(buffer) {
    if (!this.isLive || !buffer || buffer.length === 0) return;
    this.sysQueue.push(buffer);
  }

  pushPcm(buffer) {
    if (!this.isLive || !buffer || buffer.length === 0) return;
    this.studioQueue.push(buffer);
  }

  attachHttpClient(req, res) {
    if (!this.isLive) {
      res.status(503).type('text/plain').send('Radio stream is currently offline.');
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
      'X-Accel-Buffering': 'no',
      'icy-name': this.stationName.replace(/[\r\n]/g, ' '),
      'icy-br': '192',
      'Access-Control-Allow-Origin': '*',
    });

    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    for (const chunk of this.recentChunks) {
      if (!res.destroyed && !res.writableEnded) {
        res.write(chunk);
      }
    }

    this.clients.add(res);
    this.emit('clients', this.clients.size);

    const cleanup = () => {
      if (this.clients.delete(res)) {
        this.emit('clients', this.clients.size);
      }
    };

    req.on('close', cleanup);
    res.on('close', cleanup);
    res.on('error', cleanup);
  }

  stop() {
    if (this.pacerTimer) {
      clearTimeout(this.pacerTimer);
      this.pacerTimer = null;
    }

    const wasLive = this.isLive;
    this.isLive = false;
    this.startedAt = null;
    this.stdinDraining = false;
    this.recentChunks = [];
    this.recentBytes = 0;
    this.studioQueue.clear();
    this.sysQueue.clear();

    const proc = this.ffmpeg;
    this.ffmpeg = null;

    if (proc) {
      try {
        if (proc.stdin && !proc.stdin.destroyed) {
          proc.stdin.end();
        }
      } catch {
        // ignore
      }

      const killTimer = setTimeout(() => {
        if (!proc.killed) {
          try {
            proc.kill('SIGKILL');
          } catch {
            // ignore
          }
        }
      }, 1000);

      proc.once('exit', () => clearTimeout(killTimer));
    }

    for (const res of Array.from(this.clients)) {
      this.clients.delete(res);
      try {
        if (!res.writableEnded) {
          res.end();
        }
      } catch {
        // ignore
      }
    }

    if (wasLive) {
      this.emit('clients', 0);
      this.emit('change');
    }
  }
}
