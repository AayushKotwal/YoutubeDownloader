'use client';

import { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Props = {
  url: string;
  setUrl: (url: string) => void;
  status: string;
  error: string | null;
  onSubmit: () => void;
  onClear: () => void;
};

export function DownloadForm({ url, setUrl, status, error, onSubmit, onClear }: Props) {
  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
      setTimeout(onSubmit, 100);
    } catch { /* silent */ }
  }, [setUrl, onSubmit]);

  const isLoading = status === 'fetching_info';

  return (
    <div>
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
          onPaste={() => setTimeout(onSubmit, 50)}
          placeholder="Paste YouTube link..."
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '20px 56px 20px 24px',
            fontSize: '16px',
            color: '#FFFFFF',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1.5px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '20px',
            outline: 'none',
            fontFamily: 'inherit',
            transition: 'all 0.3s ease',
            boxSizing: 'border-box',
            opacity: isLoading ? 0.5 : 1,
            cursor: isLoading ? 'not-allowed' : 'text',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'rgba(196, 0, 29, 0.4)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.boxShadow = '0 0 40px rgba(196, 0, 29, 0.08)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />

        <div style={{
          position: 'absolute',
          right: '8px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          alignItems: 'center',
        }}>
          {url && (
            <button
              onClick={onClear}
              style={{
                padding: '10px',
                background: 'transparent',
                border: 'none',
                color: '#444',
                cursor: 'pointer',
                transition: 'color 0.15s',
                display: 'flex',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#888')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#444')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
          <button
            onClick={handlePaste}
            style={{
              padding: '10px',
              background: 'transparent',
              border: 'none',
              color: '#444',
              cursor: 'pointer',
              transition: 'color 0.15s',
              display: 'flex',
              alignItems: 'center',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#888')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#444')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              marginTop: '12px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.02) 50%, transparent 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 2s infinite',
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && !isLoading && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              marginTop: '12px',
              fontSize: '13px',
              color: '#C4001D',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}