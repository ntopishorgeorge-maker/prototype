import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths work at any repository sub-path.
  base: './',
  plugins: [react()],
});
