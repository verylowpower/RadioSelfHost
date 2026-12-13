import { EventEmitter } from 'node:events';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOOLS_DIR = path.resolve(__dirname, '..', 'tools');
const CS_PATH = path.join(TOOLS_DIR, 'WasapiLoopback.cs');
const EXE_PATH = path.join(TOOLS_DIR, 'WasapiLoopback.exe');
const CSC_PATH = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';

function ensureLoopbackBinary() {
  let needsBuild = !fs.existsSync(EXE_PATH);
  if (!needsBuild && fs.existsSync(CS_PATH)) {
    const csStat = fs.statSync(CS_PATH);
    const exeStat = fs.statSync(EXE_PATH);
    if (csStat.mtimeMs > exeStat.mtimeMs) {
      needsBuild = true;
    }
  }

  if (!needsBuild) return EXE_PATH;

  if (!fs.existsSync(CSC_PATH)) {
    throw new Error(`Không tìm thấy trình biên dịch C# tại ${CSC_PATH}`);
  }
  if (!fs.existsSync(CS_PATH)) {
    throw new Error(`Không tìm thấy mã nguồn ${CS_PATH}`);
  }

  execFileSync(
    CSC_PATH,
    ['/nologo', '/optimize+', '/platform:x64', `/out:${EXE_PATH}`, CS_PATH],
    { windowsHide: true },
  );

  return EXE_PATH;
}

export class SystemAudioCapture extends EventEmitter {
  constructor() {
    super();
    this.proc = null;
    this.active = false;
    this.sampleRate = 48000;
    this.leftover = Buffer.alloc(0);
    this.stderrBuf = '';
  }

  start(sampleRate = 48000) {
    const targetRate = Number(sampleRate) || 48000;
    if (this.active && this.proc && this.sampleRate === targetRate) {
      return;
    }

    this.stop();

    const exePath = ensureLoopbackBinary();
    this.sampleRate = targetRate;
    this.active = true;
    this.leftover = Buffer.alloc(0);
    this.stderrBuf = '';

    const proc = spawn(exePath, ['--rate', String(targetRate)], {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });

    this.proc = proc;

    proc.stdout.on('data', (chunk) => {
      if (!this.active || this.proc !== proc) return;
      const combined = this.leftover.length > 0 ? Buffer.concat([this.leftover, chunk]) : chunk;
      const alignedLen = combined.length - (combined.length % 4);

      if (alignedLen > 0) {
        this.emit('pcm', combined.subarray(0, alignedLen));
      }

      this.leftover =
        alignedLen < combined.length ? Buffer.from(combined.subarray(alignedLen)) : Buffer.alloc(0);
    });

    proc.stderr.on('data', (chunk) => {
      if (this.proc !== proc) return;
      this.stderrBuf += chunk.toString('utf8');
      const lines = this.stderrBuf.split(/\r?\n/);
      this.stderrBuf = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const info = JSON.parse(trimmed);
          if (info.event === 'ready') {
            this.emit('status', {
              active: true,
              detail: `Đang thu WASAPI (${info.inputRate}Hz ${info.channels}ch → ${info.outputRate}Hz)`,
            });
          } else if (info.event === 'error') {
            this.emit('status', {
              active: this.active,
              error: info.message || 'Lỗi thu âm thanh Windows',
            });
          }
        } catch {
          // ignore non-JSON diagnostic line
        }
      }
    });

    proc.on('error', (err) => {
      if (this.proc === proc) {
        this.active = false;
        this.proc = null;
        this.emit('status', {
          active: false,
          error: `Không thể chạy WasapiLoopback: ${err.message}`,
        });
      }
    });

    proc.on('exit', () => {
      if (this.proc === proc) {
        const wasActive = this.active;
        this.active = false;
        this.proc = null;
        this.leftover = Buffer.alloc(0);
        if (wasActive) {
          this.emit('status', { active: false });
        }
      }
    });

    this.emit('status', {
      active: true,
      detail: 'Đang khởi tạo bộ thu âm thanh Windows...',
    });
  }

  stop() {
    const wasActive = this.active;
    this.active = false;
    this.leftover = Buffer.alloc(0);

    const proc = this.proc;
    this.proc = null;

    if (proc) {
      try {
        proc.kill();
      } catch {
        // ignore
      }
    }

    if (wasActive) {
      this.emit('status', { active: false });
    }
  }
}
