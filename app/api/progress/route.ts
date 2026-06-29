import { NextRequest, NextResponse } from 'next/server';
import { getJobState } from '../download/route';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json(
      { error: { code: 'MISSING_JOB_ID', message: 'Job ID is required.' } },
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      let finalSent = false;
      
      const send = (data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch {
          closed = true;
        }
      };

      
      const interval = setInterval(() => {
        if (closed) {
          clearInterval(interval);
          return;
        }

        const job = getJobState(jobId);

        if (!job) {
          if (!finalSent) {
            send({ pct: 0, status: 'error', error: 'Job not found.' });
            finalSent = true;
          }
          clearInterval(interval);
          closed = true;
          setTimeout(() => { try { controller.close(); } catch { } }, 1000);
          return;
        }

        
        send({
          pct: job.pct,
          status: job.status,
          error: job.error,
        });

        // If done or error, keep sending for 3 seconds then close
        if ((job.status === 'done' || job.status === 'error') && !finalSent) {
          finalSent = true;
          
         
          setTimeout(() => send({ pct: job.pct, status: job.status, error: job.error }), 500);
          setTimeout(() => send({ pct: job.pct, status: job.status, error: job.error }), 1000);
          setTimeout(() => send({ pct: job.pct, status: job.status, error: job.error }), 1500);
          
          setTimeout(() => {
            clearInterval(interval);
            closed = true;
            try { controller.close(); } catch { }
          }, 3000);
        }
      }, 300);

      // Cleanup on client disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        closed = true;
        try { controller.close(); } catch { }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}