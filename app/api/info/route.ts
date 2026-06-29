import { NextRequest, NextResponse } from 'next/server';
import { getVideoInfo } from '@/lib/ytdlp';
import { UrlSchema } from '@/lib/validators';
import { ZodError } from 'zod';

type InfoResponse = {
  title: string;
  thumbnail: string;
  duration: number;
  uploader: string;
  formats: Array<{
    quality: string;
    filesize: number | null;
    height: number | null;
    ext: string;
  }>;
};

type ErrorResponse = {
  error: {
    code: string;
    message: string;
  };
};

export async function POST(request: NextRequest): Promise<NextResponse<InfoResponse | ErrorResponse>> {
  try {
    const body = await request.json();
    const parsed = UrlSchema.safeParse(body.url);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_URL',
            message: parsed.error.errors[0]?.message || 'Invalid URL provided.',
          },
        },
        { status: 400 }
      );
    }

    const metadata = await getVideoInfo(parsed.data);

    // Filter and deduplicate formats by approximate resolution
    const seenQualities = new Set<string>();
    const formats = metadata.formats
      .filter((f) => f.vcodec !== 'none' && f.height && f.height >= 360)
      .map((f) => ({
        quality: `${f.height}p`,
        filesize: f.filesize || f.filesize_approx || null,
        height: f.height || null,
        ext: f.ext,
      }))
      .filter((f) => {
        if (seenQualities.has(f.quality)) return false;
        seenQualities.add(f.quality);
        return true;
      })
      .sort((a, b) => (a.height || 0) - (b.height || 0));

    const response: InfoResponse = {
      title: metadata.title,
      thumbnail: metadata.thumbnail,
      duration: metadata.duration,
      uploader: metadata.uploader || metadata.channel || 'Unknown',
      formats,
    };

    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    if (message === 'PRIVATE_VIDEO') {
      return NextResponse.json(
        { error: { code: 'PRIVATE_VIDEO', message: 'This video is private.' } },
        { status: 403 }
      );
    }
    if (message === 'RATE_LIMITED') {
      return NextResponse.json(
        { error: { code: 'RATE_LIMITED', message: 'YouTube is rate-limiting requests. Try again later.' } },
        { status: 429 }
      );
    }
    if (message === 'UNAVAILABLE') {
      return NextResponse.json(
        { error: { code: 'UNAVAILABLE', message: 'This video is unavailable or has been removed.' } },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: { code: 'UNKNOWN', message: 'Failed to fetch video information.' } },
      { status: 500 }
    );
  }
}