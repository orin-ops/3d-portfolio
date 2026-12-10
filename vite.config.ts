import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  base: './',
  optimizeDeps: {
    // public/demos 和 examples 里有大量独立页面，不能让依赖预扫描把它们当成入口
    entries: ['index.html', 'demo.html'],
  },
  build: {
    rolldownOptions: {
      input: {
        main: page('./index.html'),
        demo: page('./demo.html'),
      },
    },
  },
});
