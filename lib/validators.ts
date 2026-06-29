import { z } from 'zod';

const YOUTUBE_PATTERNS = [
  /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]{11}(&.*)?$/i,
  /^https?:\/\/(www\.)?youtube\.com\/shorts\/[\w-]{11}(\?.*)?$/i,
  /^https?:\/\/(www\.)?youtube\.com\/live\/[\w-]{11}(\?.*)?$/i,
  /^https?:\/\/youtu\.be\/[\w-]{11}(\?.*)?$/i,
  /^https?:\/\/(www\.)?youtube\.com\/v\/[\w-]{11}(\?.*)?$/i,
];

export const UrlSchema = z
  .string()
  .min(1, 'URL is required')
  .refine(
    (url) => {
      // Block playlist URLs explicitly
      if (url.includes('list=') || url.includes('playlist')) {
        return false;
      }
      return YOUTUBE_PATTERNS.some((pattern) => pattern.test(url));
    },
    {
      message:
        'Invalid or unsupported YouTube URL. Only single video URLs (watch, shorts, live, youtu.be) are supported. Playlist URLs are not allowed.',
    }
  );

export const DownloadRequestSchema = z.object({
  url: UrlSchema,
  format: z.enum(['mp4', 'mp3']),
  quality: z.enum(['360p', '480p', '720p', '1080p', '128k', '192k', '320k']),
});

export const VideoInfoSchema = z.object({
  title: z.string(),
  thumbnail: z.string().url(),
  duration: z.number().nonnegative(),
  uploader: z.string(),
  formats: z.array(
    z.object({
      quality: z.string().optional(),
      filesize: z.number().optional(),
      filesize_approx: z.number().optional(),
      height: z.number().optional(),
      width: z.number().optional(),
      ext: z.string(),
      vcodec: z.string().optional(),
      acodec: z.string().optional(),
    })
  ),
});

export type DownloadRequest = z.infer<typeof DownloadRequestSchema>;
export type VideoInfo = z.infer<typeof VideoInfoSchema>;