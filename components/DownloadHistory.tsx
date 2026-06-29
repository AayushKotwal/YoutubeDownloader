'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

type Item = {
  id: string; url: string; title: string; thumbnail: string;
  format: 'mp4' | 'mp3'; quality: string; timestamp: number;
};

type Props = { onSelectUrl: (url: string) => void; };

const KEY = 'yt-vault-history';

export function DownloadHistory({ onSelectUrl }: Props) {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw).slice(0, 5));
    } catch { /* ignore */ }
  }, []);

  const clear = () => { localStorage.removeItem(KEY); setItems([]); };

  if (items.length === 0) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '11px', fontWeight: 500, color: '#333', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Recent</h3>
        <button onClick={clear} style={{ fontSize: '11px', color: '#333', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#C4001D')} onMouseLeave={(e) => (e.currentTarget.style.color = '#333')}>
          Clear
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.button
              key={item.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              onClick={() => onSelectUrl(item.url)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.015)',
                border: '1px solid transparent',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s',
                width: '100%',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.015)';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <div style={{ position: 'relative', width: '36px', height: '24px', borderRadius: '4px', overflow: 'hidden', flexShrink: 0 }}>
                <Image src={item.thumbnail} alt="" fill style={{ objectFit: 'cover' }} sizes="36px" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '12px', color: '#444', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
              </div>
              <span style={{ fontSize: '10px', color: '#333', fontFamily: 'ui-monospace', textTransform: 'uppercase' }}>{item.format} · {item.quality}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function addToHistory(item: Omit<Item, 'id' | 'timestamp'>): void {
  try {
    const existing: Item[] = JSON.parse(localStorage.getItem(KEY) || '[]');
    const updated = [{ ...item, id: crypto.randomUUID().slice(0, 8), timestamp: Date.now() }, ...existing].slice(0, 5);
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch { /* ignore */ }
}