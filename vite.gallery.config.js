import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/proto-spike/',
  publicDir: false,
  build: {
    outDir: 'site-dist',
    emptyOutDir: true,
    rollupOptions: { input: resolve('gallery/index.html') },
  },
  plugins: [{
    name: 'gallery-root',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'index.html',
        source: '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./gallery/"><title>Proto Spike gallery</title></head><body><a href="./gallery/">Open the gallery</a></body></html>',
      });
    },
  }],
});
