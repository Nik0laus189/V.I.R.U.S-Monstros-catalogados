import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// O build gera um único index.html (docs/, a pasta que o GitHub Pages publica) que abre direto no navegador, sem servidor.
export default defineConfig({
  build: { outDir: 'docs' },
  plugins: [react(), viteSingleFile()],
});
