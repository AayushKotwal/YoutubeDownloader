'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ParticleBackground } from '@/components/ParticleBackground';
import { DownloadForm } from '@/components/DownloadForm';
import { VideoPreview } from '@/components/VideoPreview';
import { FormatSelector } from '@/components/FormatSelector';
import { ProgressBar } from '@/components/ProgressBar';
import { DownloadHistory, addToHistory } from '@/components/DownloadHistory';
import { Footer } from '@/components/Footer';
import { useDownload } from '@/hooks/useDownload';
import { useSSE } from '@/hooks/useSSE';
import { AboutModal } from '@/components/AboutModal';

export default function HomePage() {
  const {
    url, setUrl, videoInfo, status, progress, error,
    format, setFormat, quality, setQuality, jobId,
    fetchInfo, startDownload, reset,
  } = useDownload();

  const sseState = useSSE(jobId);
  const [downloadComplete, setDownloadComplete] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const displayProgress = jobId ? sseState.pct : progress;
  const displayStatus = jobId ? sseState.status : status;

  useEffect(() => {
    if (displayStatus === 'done' && !downloadComplete && videoInfo && jobId) {
      setDownloadComplete(true);
      addToHistory({ url, title: videoInfo.title, thumbnail: videoInfo.thumbnail, format, quality });
    }
    if (displayStatus === 'downloading' || displayStatus === 'converting') {
      setDownloadComplete(false);
    }
  }, [displayStatus, downloadComplete, videoInfo, jobId, url, format, quality]);

  const isReady = status === 'ready';
  const isDownloading = status === 'downloading' || status === 'converting' || (jobId && (displayStatus === 'downloading' || displayStatus === 'converting'));
  const isDone = displayStatus === 'done';
  const isError = displayStatus === 'error';
  const showProgress = isDownloading || isDone || isError;

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: '#050505' }}>
      <ParticleBackground />

      {/* Ambient glow */}
      <div style={{
        position: 'fixed',
        top: '20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '800px',
        height: '600px',
        background: 'radial-gradient(ellipse, rgba(196, 0, 29, 0.04) 0%, transparent 60%)',
        pointerEvents: 'none',
        zIndex: 1,
      }} />

      {/* Top right about button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        onClick={() => setShowAbout(true)}
        style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 100,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '12px',
          padding: '10px 16px',
          color: '#444',
          fontSize: '12px',
          fontWeight: 500,
          cursor: 'pointer',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(196, 0, 29, 0.3)';
          e.currentTarget.style.color = '#888';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
          e.currentTarget.style.color = '#444';
        }}
      >
        About
      </motion.button>

      <div style={{
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        minHeight: '100vh',
        padding: '120px 20px 60px',
        maxWidth: '520px',
        margin: '0 auto',
      }}>
        
        {/* Title with staggered animation */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: 'center', marginBottom: '56px' }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
            }}
          >
            <svg width="48" height="48" viewBox="0 0 64 64" fill="none" style={{ 
              flexShrink: 0,
              filter: 'drop-shadow(0 0 20px rgba(196, 0, 29, 0.4))',
              transition: 'filter 0.3s ease',
            }}>
              <path d="M62.603 16.596a8.06 8.06 0 0 0-5.669-5.669C51.964 9.57 31.96 9.57 31.96 9.57s-20.005.04-24.976 1.397a8.06 8.06 0 0 0-5.669 5.669C0 21.607 0 32 0 32s0 10.393 1.356 15.404a8.06 8.06 0 0 0 5.669 5.669C11.995 54.43 32 54.43 32 54.43s20.005 0 24.976-1.356a8.06 8.06 0 0 0 5.669-5.669C64 42.434 64 32 64 32s-.04-10.393-1.397-15.404z" fill="#FF0000"/>
              <path d="M25.592 41.612L42.187 32l-16.596-9.612z" fill="#FFFFFF"/>
            </svg>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontSize: 'clamp(32px, 6vw, 48px)',
                fontWeight: 100,
                letterSpacing: '-0.04em',
                color: '#FFFFFF',
                margin: 0,
                lineHeight: 1,
                textShadow: '0 0 80px rgba(196, 0, 29, 0.15)',
              }}
            >
              Youtube Downloader
            </motion.h1>
          </motion.div>
          
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: '48px',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, #C4001D, transparent)',
              margin: '24px auto 0',
              borderRadius: '1px',
            }}
          />
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            style={{ fontSize: '15px', color: '#333', margin: '16px 0 0 0', fontWeight: 300, letterSpacing: '0.02em' }}
          >
            YouTube. Simplified.
          </motion.p>
        </motion.div>

        
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: '100%' }}
        >
          <DownloadForm
            url={url}
            setUrl={setUrl}
            status={status}
            error={error}
            onSubmit={fetchInfo}
            onClear={reset}
          />

          <AnimatePresence>
            {videoInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 20 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <VideoPreview
                  title={videoInfo.title}
                  thumbnail={videoInfo.thumbnail}
                  duration={videoInfo.duration}
                  uploader={videoInfo.uploader}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isReady && videoInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <FormatSelector
                  formats={videoInfo.formats}
                  selectedFormat={format}
                  selectedQuality={quality}
                  onFormatChange={setFormat}
                  onQualityChange={setQuality}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isReady && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                style={{ marginTop: '28px' }}
              >
                <button
                  onClick={startDownload}
                  disabled={!!isDownloading}
                  style={{
                    width: '100%',
                    padding: '18px',
                    borderRadius: '16px',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '15px',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    cursor: isDownloading ? 'not-allowed' : 'pointer',
                    opacity: isDownloading ? 0.5 : 1,
                    background: isDownloading 
                      ? '#111' 
                      : 'linear-gradient(135deg, #C4001D 0%, #FF0000 100%)',
                    boxShadow: isDownloading 
                      ? 'none' 
                      : '0 8px 32px rgba(196, 0, 29, 0.25)',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseDown={(e) => { if (!isDownloading) e.currentTarget.style.transform = 'scale(0.97)'; }}
                  onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  {isDownloading && (
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      height: '3px',
                      width: `${displayProgress}%`,
                      background: 'linear-gradient(90deg, #FF0000, #FF6699)',
                      transition: 'width 0.3s ease',
                      borderRadius: '0 0 0 16px',
                    }} />
                  )}
                  {isDownloading ? `Downloading ${Math.round(displayProgress)}%` : format === 'mp4' ? 'Download Video' : 'Download Audio'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showProgress && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ marginTop: '20px' }}
              >
                <ProgressBar pct={displayProgress} status={displayStatus} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isError && !isDone && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{ marginTop: '20px', textAlign: 'center' }}
              >
                <p style={{ fontSize: '14px', color: '#C4001D', fontWeight: 500 }}>{sseState.error || 'Download failed'}</p>
                <button
                  onClick={reset}
                  style={{
                    marginTop: '12px',
                    padding: '10px 20px',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'transparent',
                    color: '#555',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                    e.currentTarget.style.color = '#888';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.color = '#555';
                  }}
                >
                  Try Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isDone && jobId && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
                style={{ marginTop: '20px', textAlign: 'center' }}
              >
                <a
                  href={`/api/download?jobId=${jobId}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '14px 28px',
                    borderRadius: '14px',
                    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05))',
                    border: '1px solid rgba(34, 197, 94, 0.2)',
                    color: '#22c55e',
                    fontSize: '15px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 24px rgba(34, 197, 94, 0.1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(34, 197, 94, 0.08))';
                    e.currentTarget.style.color = '#4ade80';
                    e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(34, 197, 94, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05))';
                    e.currentTarget.style.color = '#22c55e';
                    e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.2)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 24px rgba(34, 197, 94, 0.1)';
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download Ready
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* History */}
        <div style={{ width: '100%', marginTop: '40px' }}>
          <DownloadHistory onSelectUrl={(u) => { setUrl(u); fetchInfo(); }} />
        </div>

        {/* Footer */}
        <div style={{ width: '100%', marginTop: '40px' }}>
          <Footer />
        </div>
      </div>

      {/* About Modal */}
      <AnimatePresence>
        {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
      </AnimatePresence>
    </div>
  );
}