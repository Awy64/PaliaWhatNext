import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mist: '#edf4f0',
        spruce: '#0f3d32',
        fern: '#245c4f',
        goldleaf: '#d1a84a',
        ember: '#a84f32',
        dusk: '#23314f'
      },
      boxShadow: {
        float: '0 24px 60px rgba(15, 61, 50, 0.15)'
      },
      fontFamily: {
        display: ['"Avenir Next"', '"Trebuchet MS"', 'sans-serif'],
        body: ['"IBM Plex Sans"', '"Segoe UI"', 'sans-serif']
      }
    }
  },
  plugins: []
} satisfies Config;
