import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// O build gera um único index.html (dist/) que abre direto no navegador, sem servidor.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
});
