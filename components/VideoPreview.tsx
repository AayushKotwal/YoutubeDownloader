'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDuration } from '@/lib/utils';

type Props = {
  title: string;
  thumbnail: string;
  duration: number;
  uploader: string;
};

export function VideoPreview({ title, thumbnail, duration, uploader }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        gap: '16px',
        padding: '16px',
        borderRadius: '16px',
        background: 'rgba(255, 255, 255, 0.02)',
        border: '1px solid rgba(255, 255, 255, 0.04)',
      }}
    >
      <div style={{ position: 'relative', flexShrink: 0, width: '128px', aspectRatio: '16/9', borderRadius: '10px', overflow: 'hidden' }}>
        <Image src={thumbnail} alt={title} fill style={{ objectFit: 'cover' }} sizes="128px" />
        <div style={{
          position: 'absolute',
          bottom: '4px',
          right: '4px',
          background: 'rgba(0,0,0,0.8)',
          color: '#fff',
          fontSize: '10px',
          fontFamily: 'ui-monospace, monospace',
          padding: '2px 6px',
          borderRadius: '4px',
        }}>
          {formatDuration(duration)}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0, flex: 1 }}>
        <h3 style={{
          fontSize: '14px',
          fontWeight: 500,
          color: '#fff',
          lineHeight: 1.4,
          margin: 0,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}>
          {title}
        </h3>
        <p style={{ fontSize: '12px', color: '#555', margin: '6px 0 0 0' }}>{uploader}</p>
      </div>
    </motion.div>
  );
}