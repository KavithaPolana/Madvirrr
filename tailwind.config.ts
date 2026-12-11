import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        border: 'var(--line)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        paper: 'var(--paper)',
        accent: 'var(--or)',
        teal: 'var(--teal)',
        indigo: 'var(--ind)',
        gold: 'var(--gold)',
        danger: 'var(--red)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Bricolage Grotesque', 'Inter', 'sans-serif'],
      },
      maxWidth: {
        site: '1320px',
      },
      borderRadius: {
        pill: '999px',
        card: '24px',
        panel: '40px',
      },
    },
  },
  plugins: [],
};

export default config;
