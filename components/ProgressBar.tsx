'use client';

import { motion } from 'framer-motion';

type Props = {
  pct: number;
  status: string;
};

const LABELS: Record<string, string> = {
  idle: '', fetching_info: 'Fetching...', ready: '',
  downloading: 'Downloading', converting: 'Converting',
  done: 'Complete', error: 'Failed',
};

export function ProgressBar({ pct, status }: Props) {
  const label = LABELS[status] || status;
  const active = status === 'downloading' || status === 'converting';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '11px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}{active && pct > 0 ? ` ${Math.round(pct)}%` : ''}
        </span>
      </div>
      <div style={{ height: '2px', background: 'rgba(255,255,255,0.03)', borderRadius: '1px', overflow: 'hidden' }}>
        <motion.div
          style={{ height: '100%', borderRadius: '1px', background: 'linear-gradient(90deg, #C4001D, #FF0000)' }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(pct, 100)}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
    </div>
  );
}