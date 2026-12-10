import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './gallery-tests',
  use: { baseURL: 'http://127.0.0.1:4174', browserName: 'chromium' },
  webServer: {
    command: 'npx vite preview --config vite.gallery.config.js --host 127.0.0.1 --port 4174 --strictPort',
    url: 'http://127.0.0.1:4174/proto-spike/gallery/',
    reuseExistingServer: false,
  },
});
