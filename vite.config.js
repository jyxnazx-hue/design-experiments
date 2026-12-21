import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        negativeSpace: resolve(__dirname, 'experiments/negative-space-ui/index.html'),
      },
    },
  },
});