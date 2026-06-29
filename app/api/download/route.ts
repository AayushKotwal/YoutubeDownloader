import { NextRequest, NextResponse } from 'next/server';
import { DownloadRequestSchema } from '@/lib/validators';
import { downloadVideo, downloadAudio } from '@/lib/ytdlp';
import { randomUUID } from 'node:crypto';
import { createReadStream, stat } from 'node:fs';
import { unlink, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { Readable } from 'node:stream';

const statAsync = promisify(stat);



type JobStatus = 'downloading' | 'converting' | 'done' | 'error';

type JobState = {
  pct: number;
  status: JobStatus;
  error?: string;
  filePath?: string;
  filename?: string;
  createdAt: number;
};

const jobStore = new Map<string, JobState>();

export function getJobState(jobId: string): JobState | undefined {
  return jobStore.get(jobId);
}

export function updateJobState(jobId: string, update: Partial<JobState>): void {
  const existing = jobStore.get(jobId);
  if (existing) {
    jobStore.set(jobId, { ...existing, ...update });
  }
}


setInterval(() => {
  const now = Date.now();
  for (const [jobId, job] of jobStore.entries()) {
    if (now - job.createdAt > 30 * 60 * 1000) { // 30 minutes
      jobStore.delete(jobId);
    }
  }
}, 5 * 60 * 1000);



const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || './tmp/downloads';
const MAX_FILE_SIZE_MB = parseInt(process.env.MAX_FILE_SIZE_MB || '500', 10);
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;



export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = DownloadRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'INVALID_REQUEST', message: parsed.error.errors[0]?.message || 'Invalid request.' } },
        { status: 400 }
      );
    }

    const { url, format, quality } = parsed.data;
    const jobId = randomUUID().slice(0, 10);
    const ext = format === 'mp4' ? 'mp4' : 'mp3';

    const timestamp = Date.now();
    const filename = `yt-vault-${jobId}-${timestamp}.${ext}`;
    const filePath = join(DOWNLOAD_DIR, filename);

    await mkdir(DOWNLOAD_DIR, { recursive: true });

    jobStore.set(jobId, {
      pct: 0,
      status: 'downloading',
      filePath,
      filename,
      createdAt: Date.now(),
    });

    const isVideo = format === 'mp4';
    const qualityLabel = quality.replace('p', '').replace('k', '');

    let ytFormat: string;
    if (isVideo) {
      const height = parseInt(qualityLabel, 10);
      ytFormat = `bestvideo[height<=${height}][ext=mp4]+bestaudio[ext=m4a]/best[height<=${height}][ext=mp4]/best`;
    } else {
      ytFormat = 'bestaudio/best';
    }

    // Start download in background
    void (async () => {
      try {
        if (isVideo) {
          await downloadVideo(url, ytFormat, filePath, (pct) => {
            updateJobState(jobId, { pct: Math.round(pct) });
          });
        } else {
          updateJobState(jobId, { status: 'converting' });
          await downloadAudio(url, qualityLabel as '128' | '192' | '320', filePath, (pct) => {
            updateJobState(jobId, { pct: Math.round(pct) });
          });
        }

        const stats = await statAsync(filePath);
        if (stats.size > MAX_FILE_SIZE_BYTES) {
          await unlink(filePath);
          updateJobState(jobId, {
            status: 'error',
            error: `File exceeds maximum size of ${MAX_FILE_SIZE_MB}MB.`,
          });
          return;
        }

       
        updateJobState(jobId, { status: 'done', pct: 100 });
        console.log(`[Job ${jobId}] Completed successfully`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[Job ${jobId}] Error: ${message}`);
        try {
          await unlink(filePath);
        } catch { /* ignore */ }
        updateJobState(jobId, {
          status: 'error',
          error: message.includes('RATE_LIMITED') ? 'Rate limited by YouTube.' : 'Download failed.',
        });
      }
    })();

    return NextResponse.json({ jobId, filename });
  } catch (err) {
    console.error('[POST Error]', err);
    return NextResponse.json(
      { error: { code: 'UNKNOWN', message: 'Failed to start download.' } },
      { status: 500 }
    );
  }
}



export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json(
      { error: { code: 'MISSING_JOB_ID', message: 'Job ID is required.' } },
      { status: 400 }
    );
  }

  const job = jobStore.get(jobId);
  if (!job || !job.filePath || job.status !== 'done') {
    return NextResponse.json(
      { error: { code: 'NOT_READY', message: 'Download is not ready yet.' } },
      { status: 404 }
    );
  }

  try {
    const stats = await statAsync(job.filePath);
    const nodeStream = createReadStream(job.filePath);

    const webStream = Readable.toWeb(nodeStream);

    const response = new NextResponse(webStream as ReadableStream, {
      headers: {
        'Content-Type': job.filename?.endsWith('.mp3') ? 'audio/mpeg' : 'video/mp4',
        'Content-Disposition': `attachment; filename="${job.filename}"`,
        'Content-Length': String(stats.size),
      },
    });

    nodeStream.on('close', async () => {
      try {
        await unlink(job.filePath!);
      } catch { /* ignore */ }
      
      setTimeout(() => jobStore.delete(jobId), 60000);
    });

    return response;
  } catch (err) {
    console.error('[GET Error]', err);
    return NextResponse.json(
      { error: { code: 'FILE_ERROR', message: 'Failed to stream the file.' } },
      { status: 500 }
    );
  }
}