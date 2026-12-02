import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink: '#111111', paper: '#ffffff', soft: '#f5f5f2', gold: '#f5c542', line: '#deded9', muted: '#707070' }, fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Space Grotesk', 'sans-serif'] } } },
  plugins: []
};

export default config;
