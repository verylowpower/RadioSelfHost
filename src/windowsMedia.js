import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';

const PS_SCRIPT = `
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'
})[0]

function Await-WinRt($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    return $netTask.Result
}

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime] | Out-Null
$mgr = Await-WinRt ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

$lastJson = ''
while ($true) {
    $list = @()
    try {
        $sessions = $mgr.GetSessions()
        foreach ($s in $sessions) {
            try {
                $pb = $s.GetPlaybackInfo()
                $status = if ($pb -and $pb.PlaybackStatus) { $pb.PlaybackStatus.ToString() } else { 'Unknown' }
                $info = Await-WinRt ($s.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
                $title = if ($info -and $info.Title) { [string]$info.Title } else { '' }
                $artist = if ($info -and $info.Artist) { [string]$info.Artist } else { '' }
                $album = if ($info -and $info.AlbumTitle) { [string]$info.AlbumTitle } else { '' }
                $appId = if ($s.SourceAppUserModelId) { [string]$s.SourceAppUserModelId } else { '' }
                if ($title -ne '') {
                    $list += [PSCustomObject]@{
                        appId  = $appId
                        status = $status
                        title  = $title
                        artist = $artist
                        album  = $album
                    }
                }
            } catch {}
        }
    } catch {}

    $json = ConvertTo-Json -InputObject @($list) -Compress
    if ($json -ne $lastJson) {
        $lastJson = $json
        [Console]::Out.WriteLine($json)
        [Console]::Out.Flush()
    }
    Start-Sleep -Milliseconds 1500
}
`;

function mapAppName(appId) {
  const lower = (appId || '').toLowerCase();
  if (lower.includes('spotify')) return 'Spotify';
  if (lower.includes('applemusic')) return 'Apple Music';
  if (lower.includes('itunes')) return 'iTunes';
  if (lower.includes('chrome')) return 'Chrome';
  if (lower.includes('msedge') || lower.includes('edge')) return 'Edge';
  if (lower.includes('firefox')) return 'Firefox';
  if (lower.includes('zune') || lower.includes('mediaplayer')) return 'Windows Media';
  return 'Ứng dụng Windows';
}

function isDedicatedMusicApp(appName) {
  return appName === 'Spotify' || appName === 'Apple Music' || appName === 'iTunes';
}

function normalizeSession(raw) {
  const app = mapAppName(raw.appId);
  const title = (raw.title || '').trim();
  let artist = (raw.artist || '').trim();
  let album = (raw.album || '').trim();

  // Apple Music on Windows often combines "Artist — Album" into Artist
  if (app === 'Apple Music' && !album && artist.includes(' — ')) {
    const sepIdx = artist.indexOf(' — ');
    const cleanArtist = artist.slice(0, sepIdx).trim();
    const cleanAlbum = artist.slice(sepIdx + 3).trim();
    if (cleanArtist) {
      artist = cleanArtist;
      album = cleanAlbum;
    }
  }

  return {
    app,
    appId: raw.appId || '',
    status: raw.status || 'Unknown',
    title,
    artist,
    album,
    updatedAt: Date.now(),
  };
}

function pickBestMedia(rawSessions) {
  if (!Array.isArray(rawSessions) || rawSessions.length === 0) {
    return null;
  }

  const normalized = rawSessions.map(normalizeSession).filter((s) => Boolean(s.title));
  if (normalized.length === 0) return null;

  const playing = normalized.filter((s) => s.status === 'Playing');
  if (playing.length > 0) {
    const musicPlaying = playing.find((s) => isDedicatedMusicApp(s.app));
    return musicPlaying || playing[0];
  }

  const pausedMusic = normalized.find((s) => isDedicatedMusicApp(s.app));
  return pausedMusic || normalized[0];
}

export class WindowsMediaMonitor extends EventEmitter {
  constructor() {
    super();
    this.proc = null;
    this.latest = null;
    this.stdoutBuf = '';
    this.running = false;
  }

  start() {
    if (this.running || process.platform !== 'win32') return;
    this.running = true;
    this.stdoutBuf = '';

    const encoded = Buffer.from(PS_SCRIPT, 'utf16le').toString('base64');
    const proc = spawn(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
      {
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      },
    );

    this.proc = proc;

    proc.stdout.on('data', (chunk) => {
      if (!this.running || this.proc !== proc) return;
      this.stdoutBuf += chunk.toString('utf8');
      const lines = this.stdoutBuf.split(/\r?\n/);
      this.stdoutBuf = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed);
          const sessions = Array.isArray(parsed) ? parsed : [parsed];
          const best = pickBestMedia(sessions);

          const prev = this.latest;
          const changed =
            (!prev && best) ||
            (prev && !best) ||
            (prev &&
              best &&
              (prev.title !== best.title ||
                prev.artist !== best.artist ||
                prev.album !== best.album ||
                prev.app !== best.app ||
                prev.status !== best.status));

          if (changed) {
            this.latest = best;
            this.emit('update', this.latest);
          }
        } catch {
          // ignore malformed partial line
        }
      }
    });

    proc.on('exit', () => {
      if (this.proc === proc) {
        this.proc = null;
        if (this.running) {
          setTimeout(() => {
            if (this.running) {
              this.running = false;
              this.start();
            }
          }, 3000);
        }
      }
    });
  }

  getLatest() {
    return this.latest;
  }

  stop() {
    this.running = false;
    const proc = this.proc;
    this.proc = null;
    if (proc) {
      try {
        proc.kill();
      } catch {
        // ignore
      }
    }
  }
}
