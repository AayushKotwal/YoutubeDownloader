import YtDlpWrap from 'yt-dlp-wrap';
import { spawn } from 'child_process';
import { createWriteStream } from 'fs';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

// ── Types ───────────────────────────────────────────────────────────────────

type YtDlpFormat = {
  format_id: string;
  ext: string;
  quality?: string;
  width?: number;
  height?: number;
  filesize?: number;
  filesize_approx?: number;
  vcodec?: string;
  acodec?: string;
  abr?: number;
  vbr?: number;
  fps?: number;
  asr?: number;
  audio_channels?: number;
};

export type VideoMetadata = {
  id: string;
  title: string;
  thumbnail: string;
  duration: number;
  uploader: string;
  formats: YtDlpFormat[];
  filesize_approx?: number;
  webpage_url: string;
  original_url: string;
  description?: string;
  upload_date?: string;
  view_count?: number;
  like_count?: number;
  channel?: string;
  channel_id?: string;
  channel_url?: string;
  extractor?: string;
  extractor_key?: string;
  playlist?: string | null;
  playlist_index?: number | null;
  thumbnails?: Array<{ url: string; id: string; height?: number; width?: number }>;
  tags?: string[];
  categories?: string[];
  age_limit?: number;
  availability?: string;
  is_live?: boolean;
  was_live?: boolean;
  live_status?: string | null;
  chapters?: Array<{ title: string; start_time: number; end_time: number }>;
  heatmap?: Array<{ start_time: number; end_time: number; value: number }>;
  requested_formats?: YtDlpFormat[];
  requested_subtitles?: Record<string, unknown>;
  requested_automatic_captions?: Record<string, unknown>;
  subtitles?: Record<string, unknown>;
  automatic_captions?: Record<string, unknown>;
  comments?: unknown[];
  __info_json?: unknown;
};

export type DownloadProgress = {
  percent: number;
  totalBytes?: number;
  downloadedBytes?: number;
  speed?: string;
  eta?: string;
};

// ── Binary resolution ───────────────────────────────────────────────────────

const BINARY_PATH = process.env.YTDLP_BINARY_PATH || 'yt-dlp';

const ytDlp = new YtDlpWrap(BINARY_PATH);

// ── Internal helpers ────────────────────────────────────────────────────────

async function ensureDir(filePath: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true });
}

function parseYtDlpProgress(line: string): DownloadProgress | null {
  // yt-dlp progress lines look like:
  // [download]  12.3% of ~123.45MiB at  5.67MiB/s ETA 00:15
  const match = line.match(
    /\[download\]\s+([\d.]+)%\s+of\s+(?:~)?([\d.]+[KMGTPEZY]i?B)\s+at\s+([\d.]+[KMGTPEZY]i?B\/s)\s+ETA\s+([\d:]+)/
  );
  if (!match) return null;

  const [, percentStr, totalBytes, speed, eta] = match;
  const percent = parseFloat(percentStr);

  return {
    percent: Math.min(percent, 100),
    totalBytes: parseFloat(totalBytes),
    downloadedBytes: undefined,
    speed,
    eta,
  };
}

// ── Public API ─────────────────────────────────────────────────────────────

export async function getVideoInfo(url: string): Promise<VideoMetadata> {
  const args = ['--dump-json', '--no-playlist', '--no-warnings', url];

  try {
    const output = await ytDlp.execPromise(args);
    const parsed: VideoMetadata = JSON.parse(output);
    return parsed;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    if (errorMessage.includes('Private video')) {
      throw new Error('PRIVATE_VIDEO');
    }
    if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
      // Retry once with sleep interval
      try {
        const retryArgs = [
          '--dump-json',
          '--no-playlist',
          '--no-warnings',
          '--sleep-interval',
          '2',
          '--max-sleep-interval',
          '5',
          url,
        ];
        const output = await ytDlp.execPromise(retryArgs);
        const parsed: VideoMetadata = JSON.parse(output);
        return parsed;
      } catch (retryErr) {
        throw new Error('RATE_LIMITED');
      }
    }
    if (errorMessage.includes('not available') || errorMessage.includes('removed')) {
      throw new Error('UNAVAILABLE');
    }
    throw new Error('UNKNOWN');
  }
}

export async function downloadVideo(
  url: string,
  format: string,
  outputPath: string,
  onProgress: (pct: number) => void
): Promise<void> {
  await ensureDir(outputPath);

  const args = [
    '--no-playlist',
    '--no-warnings',
    '-f',
    format,
    '-o',
    outputPath,
    '--newline',
    '--progress',
    url,
  ];

  return new Promise((resolve, reject) => {
    const process = spawn(BINARY_PATH, args);

    let lastPercent = 0;

    process.stdout.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n');
      for (const line of lines) {
        const progress = parseYtDlpProgress(line);
        if (progress) {
          lastPercent = progress.percent;
          onProgress(lastPercent);
        }
      }
    });

    process.stderr.on('data', (data: Buffer) => {
      const err = data.toString();
      if (err.includes('429') || err.includes('rate limit')) {
        reject(new Error('RATE_LIMITED'));
        return;
      }
      // stderr often contains non-fatal warnings; only reject on explicit errors
      if (err.includes('ERROR:')) {
        reject(new Error(err));
      }
    });

    process.on('close', (code) => {
      if (code === 0) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`yt-dlp exited with code ${code}`));
      }
    });

    process.on('error', (err) => {
      reject(err);
    });
  });
}

export async function downloadAudio(
  url: string,
  bitrate: '128' | '192' | '320',
  outputPath: string,
  onProgress: (pct: number) => void
): Promise<void> {
  await ensureDir(outputPath);

  // Download best audio, then convert to MP3 with specified bitrate
  const tempPath = outputPath.replace(/\.mp3$/, '.tmp.m4a');

  const args = [
    '--no-playlist',
    '--no-warnings',
    '-f',
    'bestaudio/best',
    '-o',
    tempPath,
    '--newline',
    '--progress',
    url,
  ];

  return new Promise((resolve, reject) => {
    const process = spawn(BINARY_PATH, args);

    let lastPercent = 0;

    process.stdout.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n');
      for (const line of lines) {
        const progress = parseYtDlpProgress(line);
        if (progress) {
          lastPercent = progress.percent;
          onProgress(lastPercent * 0.7); // Reserve 30% for conversion
        }
      }
    });

    process.stderr.on('data', (data: Buffer) => {
      const err = data.toString();
      if (err.includes('429') || err.includes('rate limit')) {
        reject(new Error('RATE_LIMITED'));
        return;
      }
      if (err.includes('ERROR:')) {
        reject(new Error(err));
      }
    });

    process.on('close', async (code) => {
      if (code !== 0) {
        reject(new Error(`yt-dlp exited with code ${code}`));
        return;
      }

      // Now convert to MP3
      const { convertToMp3 } = await import('./ffmpeg');
      try {
        await convertToMp3(tempPath, outputPath, bitrate, (convPct) => {
          onProgress(70 + convPct * 0.3);
        });
        onProgress(100);
        resolve();
      } catch (convErr) {
        reject(convErr);
      }
    });

    process.on('error', (err) => {
      reject(err);
    });
  });
}