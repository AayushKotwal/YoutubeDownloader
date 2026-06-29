import { useState, useEffect, useRef } from 'react';

type SSEStatus = 'downloading' | 'converting' | 'done' | 'error';

type SSEState = {
  pct: number;
  status: SSEStatus;
  error: string | null;
};

export function useSSE(jobId: string | null): SSEState {
  const [state, setState] = useState<SSEState>({
    pct: 0,
    status: 'downloading',
    error: null,
  });

  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!jobId) {
      setState({ pct: 0, status: 'downloading', error: null });
      return;
    }

    // Reset state for new job
    setState({ pct: 0, status: 'downloading', error: null });

    let reconnectAttempts = 0;
    const maxReconnects = 5;

    const connect = () => {
      if (esRef.current) {
        esRef.current.close();
      }

      const es = new EventSource(`/api/progress?jobId=${jobId}`);
      esRef.current = es;

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as {
            pct: number;
            status: SSEStatus;
            error?: string;
          };

          setState({
            pct: data.pct,
            status: data.status,
            error: data.error || null,
          });

          // Reset reconnects on successful message
          reconnectAttempts = 0;

          // Close connection when done or error (after a delay to ensure state is set)
          if (data.status === 'done' || data.status === 'error') {
            setTimeout(() => {
              es.close();
              esRef.current = null;
            }, 2000);
          }
        } catch {
          // Ignore malformed messages
        }
      };

      es.onerror = () => {
        es.close();
        esRef.current = null;

        reconnectAttempts++;
        if (reconnectAttempts <= maxReconnects) {
          const delay = Math.min(reconnectAttempts * 1000, 5000);
          setTimeout(() => {
            if (esRef.current === null) { // Only reconnect if not already connected
              connect();
            }
          }, delay);
        }
      };

      es.onopen = () => {
        reconnectAttempts = 0;
      };
    };

    connect();

    return () => {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
    };
  }, [jobId]);

  return state;
}