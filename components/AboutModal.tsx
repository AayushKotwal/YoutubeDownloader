'use client';

import { motion } from 'framer-motion';

type Props = {
  onClose: () => void;
};

export function AboutModal({ onClose }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(20px)',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: '100%',
          maxWidth: '480px',
          maxHeight: '80vh',
          overflow: 'auto',
          borderRadius: '24px',
          background: 'linear-gradient(180deg, #111 0%, #0a0a0a 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          padding: '40px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 200, letterSpacing: '-0.02em', margin: 0 }}>About</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#444',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#444')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #C4001D, #FF0000)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: 700,
            color: '#fff',
          }}>
            AK
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 4px 0' }}>Aayush</h3>
            <p style={{ fontSize: '13px', color: '#666', margin: 0 }}>Student & Developer</p>
          </div>
        </div>

        <div style={{ color: '#888', fontSize: '14px', lineHeight: 1.7, marginBottom: '32px' }}>
          <p style={{ margin: '0 0 16px 0' }}>
            Youtube Downloader is a personal project built by me to explore modern web technologies and provide a clean, 
            ad-free YouTube downloading experience.
          </p>
          <p style={{ margin: '0 0 16px 0' }}>
            Built with Next.js 15, TypeScript, yt-dlp, and a lot of coffee. This is not a commercial product,
            it's a learning exercise and a tool I wanted to try building.
          </p>
          <p style={{ margin: 0 }}>
            Use responsibly. Respect copyright. Download only content you have permission to access.
          </p>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <h4 style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#444', margin: '0 0 16px 0' }}>Tech Stack</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {['Next.js 15', 'TypeScript', 'yt-dlp', 'ffmpeg', 'Tailwind CSS'].map((tech) => (
              <span key={tech} style={{
                padding: '6px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                fontSize: '12px',
                color: '#666',
              }}>
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div style={{ paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ fontSize: '12px', color: '#333', margin: 0, textAlign: 'center' }}>
            2026. A miniproject by Aayush.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}