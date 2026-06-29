import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'yt-red': '#FF0000',
        'yt-black': '#0F0F0F',
        'yt-grey': '#717171',
        'accent-crimson': '#C4001D',
        'surface': '#1A1A1A',
        'text-primary': '#FFFFFF',
        'text-secondary': '#AAAAAA',
        'text-muted': '#555555',
      },
      fontFamily: {
        display: ['Geist', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      transitionDuration: {
        'snappy': '150ms',
        'smooth': '400ms',
      },
    },
  },
  plugins: [],
};

export default config;