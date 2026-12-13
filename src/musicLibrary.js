import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { parseFile } from 'music-metadata';

export const MUSIC_DIR = path.resolve(process.cwd(), 'music');
export const SUPPORTED_EXTENSIONS = new Set([
  '.mp3',
  '.wav',
  '.flac',
  '.ogg',
  '.m4a',
  '.aac',
  '.opus',
  '.webm',
]);

fs.mkdirSync(MUSIC_DIR, { recursive: true });

const metadataCache = new Map();

function encodeId(relPosix) {
  return Buffer.from(relPosix, 'utf8').toString('base64url');
}

function decodeId(id) {
  try {
    return Buffer.from(id, 'base64url').toString('utf8');
  } catch {
    return null;
  }
}

function isSupportedAudioFile(fileName) {
  if (fileName.startsWith('.')) return false;
  const ext = path.extname(fileName).toLowerCase();
  return SUPPORTED_EXTENSIONS.has(ext);
}

async function scanDirectory(dir, relPrefix = '', depth = 0, out = []) {
  if (depth > 3) return out;

  let entries;
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(dir, entry.name);
    const relPosix = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      await scanDirectory(fullPath, relPosix, depth + 1, out);
    } else if (entry.isFile() && isSupportedAudioFile(entry.name)) {
      out.push({ fullPath, relPosix, fileName: entry.name });
    }
  }

  return out;
}

async function readTrackMetadata(entry) {
  const stat = await fsp.stat(entry.fullPath);
  const cached = metadataCache.get(entry.relPosix);

  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return cached.track;
  }

  const baseName = path.basename(entry.fileName, path.extname(entry.fileName));
  let title = baseName;
  let artist = '';
  let album = '';
  let duration = 0;

  try {
    const meta = await parseFile(entry.fullPath, { duration: true });
    if (meta.common?.title) title = meta.common.title.trim();
    if (meta.common?.artist) artist = meta.common.artist.trim();
    if (meta.common?.album) album = meta.common.album.trim();
    if (typeof meta.format?.duration === 'number' && Number.isFinite(meta.format.duration)) {
      duration = meta.format.duration;
    }
  } catch {
    // Fallback to filename when embedded tags cannot be parsed
  }

  const track = {
    id: encodeId(entry.relPosix),
    fileName: entry.fileName,
    relativePath: entry.relPosix,
    title,
    artist,
    album,
    duration,
    size: stat.size,
  };

  metadataCache.set(entry.relPosix, {
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    track,
  });

  return track;
}

export async function listTracks() {
  fs.mkdirSync(MUSIC_DIR, { recursive: true });
  const files = await scanDirectory(MUSIC_DIR);
  const tracks = await Promise.all(files.map((file) => readTrackMetadata(file)));
  tracks.sort((a, b) => a.relativePath.localeCompare(b.relativePath, 'vi'));
  return tracks;
}

export async function getTrackFilePath(id) {
  if (!id || typeof id !== 'string') return null;
  const relPosix = decodeId(id);
  if (!relPosix) return null;

  const resolved = path.resolve(MUSIC_DIR, ...relPosix.split('/'));
  const musicPrefix = MUSIC_DIR.endsWith(path.sep) ? MUSIC_DIR : `${MUSIC_DIR}${path.sep}`;
  if (!resolved.startsWith(musicPrefix)) {
    return null;
  }

  if (!isSupportedAudioFile(path.basename(resolved))) {
    return null;
  }

  try {
    const stat = await fsp.stat(resolved);
    if (!stat.isFile()) return null;
    return resolved;
  } catch {
    return null;
  }
}

export async function deleteTrack(id) {
  const filePath = await getTrackFilePath(id);
  if (!filePath) return false;

  const relPosix = path.relative(MUSIC_DIR, filePath).split(path.sep).join('/');
  await fsp.unlink(filePath);
  metadataCache.delete(relPosix);
  return true;
}

function sanitizeFileName(originalName) {
  // Decode UTF-8 if multer received latin1-encoded header bytes
  let decoded = originalName;
  try {
    const utf8 = Buffer.from(originalName, 'latin1').toString('utf8');
    if (!utf8.includes('\ufffd')) {
      decoded = utf8;
    }
  } catch {
    decoded = originalName;
  }

  const base = path.basename(decoded);
  const ext = path.extname(base).toLowerCase();
  const stem = path
    .basename(base, path.extname(base))
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .trim();

  const safeStem = stem || `track-${Date.now()}`;
  return `${safeStem}${ext}`;
}

export function createUploadMiddleware() {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(MUSIC_DIR, { recursive: true });
      cb(null, MUSIC_DIR);
    },
    filename: (_req, file, cb) => {
      const sanitized = sanitizeFileName(file.originalname || 'audio.mp3');
      const ext = path.extname(sanitized);
      const stem = path.basename(sanitized, ext);
      let candidate = sanitized;
      if (fs.existsSync(path.join(MUSIC_DIR, candidate))) {
        candidate = `${stem}-${Date.now()}${ext}`;
      }
      cb(null, candidate);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: 100 * 1024 * 1024, // 100 MB per file
      files: 50,
    },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!SUPPORTED_EXTENSIONS.has(ext)) {
        cb(new Error(`Định dạng không hỗ trợ: ${ext || 'unknown'}`));
        return;
      }
      cb(null, true);
    },
  });
}
