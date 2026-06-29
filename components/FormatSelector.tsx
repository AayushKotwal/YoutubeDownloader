'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatBytes } from '@/lib/utils';

type Format = {
  quality: string;
  filesize: number | null;
  height: number | null;
  ext: string;
};

type Props = {
  formats: Format[];
  selectedFormat: 'mp4' | 'mp3';
  selectedQuality: string;
  onFormatChange: (format: 'mp4' | 'mp3') => void;
  onQualityChange: (quality: string) => void;
};

const VIDEO_QUALITIES = [
  { label: '360p', value: '360p' },
  { label: '480p', value: '480p' },
  { label: '720p', value: '720p' },
  { label: '1080p', value: '1080p' },
];

const AUDIO_BITRATES = [
  { label: '128k', value: '128k' },
  { label: '192k', value: '192k' },
  { label: '320k', value: '320k' },
];

export function FormatSelector({ formats, selectedFormat, selectedQuality, onFormatChange, onQualityChange }: Props) {
  const [tab, setTab] = useState<'video' | 'audio'>(selectedFormat === 'mp4' ? 'video' : 'audio');

  useEffect(() => { setTab(selectedFormat === 'mp4' ? 'video' : 'audio'); }, [selectedFormat]);

  const available = new Set(formats.map((f) => f.quality));

  return (
    <div>
      {/* Segmented control */}
      <div style={{
        display: 'flex',
        gap: '4px',
        padding: '4px',
        borderRadius: '12px',
        background: 'rgba(255, 255, 255, 0.03)',
        width: 'fit-content',
        marginBottom: '16px',
      }}>
        <button
          onClick={() => { setTab('video'); onFormatChange('mp4'); }}
          style={{
            padding: '8px 20px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: tab === 'video' ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
            color: tab === 'video' ? '#fff' : '#555',
          }}
        >
          Video
        </button>
        <button
          onClick={() => { setTab('audio'); onFormatChange('mp3'); }}
          style={{
            padding: '8px 20px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: tab === 'audio' ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
            color: tab === 'audio' ? '#fff' : '#555',
          }}
        >
          Audio
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, x: tab === 'video' ? -6 : 6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: tab === 'video' ? 6 : -6 }}
          transition={{ duration: 0.2 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
        >
          {tab === 'video' ? VIDEO_QUALITIES.map((q) => {
            const isAvail = available.has(q.value);
            const isSel = selectedQuality === q.value;
            const size = formats.find((f) => f.quality === q.value)?.filesize;

            return (
              <button
                key={q.value}
                onClick={() => isAvail && onQualityChange(q.value)}
                disabled={!isAvail}
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px',
                  border: '1.5px solid',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: isAvail ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s',
                  background: isSel ? 'rgba(196, 0, 29, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                  borderColor: isSel ? 'rgba(196, 0, 29, 0.4)' : 'rgba(255, 255, 255, 0.06)',
                  color: isSel ? '#fff' : isAvail ? '#888' : '#333',
                  opacity: isAvail ? 1 : 0.4,
                }}
              >
                <span>{q.label}</span>
                {size && <span style={{ marginLeft: '6px', fontSize: '11px', color: '#444', fontFamily: 'ui-monospace' }}>~{formatBytes(size)}</span>}
              </button>
            );
          }) : AUDIO_BITRATES.map((b) => {
            const isSel = selectedQuality === b.value;
            return (
              <button
                key={b.value}
                onClick={() => onQualityChange(b.value)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px',
                  border: '1.5px solid',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  background: isSel ? 'rgba(196, 0, 29, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                  borderColor: isSel ? 'rgba(196, 0, 29, 0.4)' : 'rgba(255, 255, 255, 0.06)',
                  color: isSel ? '#fff' : '#888',
                }}
              >
                {b.label}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}