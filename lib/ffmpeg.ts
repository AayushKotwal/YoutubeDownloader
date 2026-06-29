import { spawn } from 'node:child_process';
import { unlink } from 'node:fs/promises';

// Use system ffmpeg from PATH or env var
const FFMPEG_PATH = process.env.FFMPEG_PATH || 'ffmpeg';

export async function convertToMp3(
  inputPath: string,
  outputPath: string,
  bitrate: string,
  onProgress?: (pct: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const args = [
      '-i', inputPath,
      '-vn',
      '-ar', '44100',
      '-ac', '2',
      '-b:a', `${bitrate}k`,
      '-f', 'mp3',
      '-y',
      outputPath,
    ];

    const ffmpeg = spawn(FFMPEG_PATH, args);

    let stderr = '';

    ffmpeg.stderr.on('data', (data: Buffer) => {
      stderr += data.toString();
      
      // Parse time progress
      const timeMatch = stderr.match(/time=(\d+):(\d+):(\d+\.\d+)/);
      if (timeMatch && onProgress) {
        const hours = parseInt(timeMatch[1]);
        const minutes = parseInt(timeMatch[2]);
        const seconds = parseFloat(timeMatch[3]);
        const currentTime = hours * 3600 + minutes * 60 + seconds;
        
        // Get duration from earlier in output
        const durationMatch = stderr.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
        let totalDuration = 240;
        if (durationMatch) {
          const dh = parseInt(durationMatch[1]);
          const dm = parseInt(durationMatch[2]);
          const ds = parseFloat(durationMatch[3]);
          totalDuration = dh * 3600 + dm * 60 + ds;
        }
        
        const pct = Math.min((currentTime / totalDuration) * 100, 100);
        onProgress(pct);
      }
    });

    ffmpeg.on('close', async (code) => {
      if (code === 0) {
        try { await unlink(inputPath); } catch { /* ignore */ }
        resolve();
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });

    ffmpeg.on('error', (err) => {
      reject(new Error(`ffmpeg failed: ${err.message}`));
    });
  });
}