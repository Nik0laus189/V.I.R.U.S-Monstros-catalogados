/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fundo: '#050a06',
        fundo2: '#070d08',
        painel: '#0c160e',
        painel2: '#112015',
        borda: '#1f4e2a',
        fosforo: '#39ff14',
        verde: '#4ade80',
        ambar: '#ffb000',
        perigo: '#ff3b3b',
        texto: '#d6f5dc',
        oliva: '#7fb08a',
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
        crt: ['VT323', '"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
