'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Footer() {
  const [open, setOpen] = useState(false);

  return (
    <footer style={{ textAlign: 'center' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: 'none',
          border: 'none',
          color: '#888',
          fontSize: '12px',
          cursor: 'pointer',
          padding: '8px 16px',
          borderRadius: '8px',
          transition: 'all 0.2s',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = '#ccc';
          e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = '#888';
          e.currentTarget.style.background = 'transparent';
        }}
      >
        Legal
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '16px 0', maxWidth: '400px', margin: '0 auto' }}>
              <p style={{ fontSize: '12px', color: '#aaa', lineHeight: 1.6, margin: '0 0 8px 0' }}>
                This tool is for personal use only. No data is stored server-side. 
                URLs are processed ephemerally and discarded immediately.
              </p>
              <p style={{ fontSize: '12px', color: '#999', lineHeight: 1.6, margin: 0 }}>
                Downloading copyrighted content without permission may violate YouTube's Terms of Service.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p style={{ fontSize: '11px', color: '#555', margin: '12px 0 0 0' }}>
        Youtube Downloader
      </p>
    </footer>
  );
}