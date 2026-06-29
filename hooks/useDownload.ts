import { useState, useCallback, useRef } from 'react';
import axios from 'axios';

type DownloadStatus =
  | 'idle'
  | 'fetching_info'
  | 'ready'
  | 'downloading'
  | 'converting'
  | 'done'
  | 'error';

type VideoInfo = {
  title: string;
  thumbnail: string;
  duration: number;
  uploader: string;
  formats: Array<{
    quality: string;
    filesize: number | null;
    height: number | null;
    ext: string;
  }>;
};

type DownloadState = {
  url: string;
  videoInfo: VideoInfo | null;
  status: DownloadStatus;
  progress: number;
  error: string | null;
  format: 'mp4' | 'mp3';
  quality: string;
  jobId: string | null;
};

export function useDownload() {
  const [url, setUrl] = useState('');
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [status, setStatus] = useState<DownloadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [format, setFormat] = useState<'mp4' | 'mp3'>('mp4');
  const [quality, setQuality] = useState('720p');
  const [jobId, setJobId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setUrl('');
    setVideoInfo(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
    setFormat('mp4');
    setQuality('720p');
    setJobId(null);
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const fetchInfo = useCallback(async () => {
    if (!url.trim()) return;

    setStatus('fetching_info');
    setError(null);
    setProgress(0);

    abortRef.current = new AbortController();

    try {
      const response = await axios.post(
        '/api/info',
        { url: url.trim() },
        { signal: abortRef.current.signal }
      );

      const data = response.data as VideoInfo;
      setVideoInfo(data);
      setStatus('ready');

      // Auto-select best available quality
      const availableQualities = data.formats.map((f) => f.quality);
      if (availableQualities.includes('1080p')) {
        setQuality('1080p');
      } else if (availableQualities.includes('720p')) {
        setQuality('720p');
      } else if (availableQualities.includes('480p')) {
        setQuality('480p');
      } else {
        setQuality('360p');
      }
    } catch (err) {
      if (axios.isCancel(err)) return;

      const axiosErr = axios.isAxiosError(err) ? err : null;
      const serverError = axiosErr?.response?.data?.error;

      if (serverError) {
        setError(serverError.message || 'Failed to fetch video info.');
      } else {
        setError('Network error. Please try again.');
      }
      setStatus('error');
    }
  }, [url]);

  const startDownload = useCallback(async () => {
    if (!videoInfo || !url) return;

    setStatus('downloading');
    setError(null);
    setProgress(0);

    abortRef.current = new AbortController();

    try {
      const response = await axios.post(
        '/api/download',
        {
          url: url.trim(),
          format,
          quality,
        },
        { signal: abortRef.current.signal }
      );

      const { jobId: newJobId, filename } = response.data as {
        jobId: string;
        filename: string;
      };

      setJobId(newJobId);
      // Status will be updated by SSE listener in useSSE hook
    } catch (err) {
      if (axios.isCancel(err)) return;

      const axiosErr = axios.isAxiosError(err) ? err : null;
      const serverError = axiosErr?.response?.data?.error;

      if (serverError) {
        setError(serverError.message || 'Failed to start download.');
      } else {
        setError('Network error. Please try again.');
      }
      setStatus('error');
    }
  }, [url, videoInfo, format, quality]);

  return {
    url,
    setUrl,
    videoInfo,
    status,
    progress,
    error,
    format,
    setFormat,
    quality,
    setQuality,
    jobId,
    fetchInfo,
    startDownload,
    reset,
  };
}