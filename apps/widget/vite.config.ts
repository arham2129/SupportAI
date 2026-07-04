import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/embed.ts'),
      name: 'SupportAIWidget',
      fileName: 'embed',
      formats: ['iife'],
    },
    outDir: path.resolve(__dirname, '../../server/public/widget'),
    emptyOutDir: false,
    rollupOptions: {
      external: [],
      output: {
        inlineDynamicImports: true,
      },
    },
    target: 'es2017',
    minify: 'terser',
  },
});
