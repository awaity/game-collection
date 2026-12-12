import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    vue(),
    tailwindcss(),
    mode === 'portable' && {
      name: 'portable-font',
      enforce: 'pre',
      transform(src, id) {
        if (!id.endsWith('/src/style.css')) return;
        const font = readFileSync(new URL('./public/wash/valley.woff', import.meta.url));
        return src.replace('/wash/valley.woff', 'data:font/woff;base64,' + font.toString('base64'));
      },
    },
  ],
  build: {
    target: 'es2020',
    ...(mode === 'portable'
      ? {
          outDir: '../../dist/.portable-staging',
          copyPublicDir: false,
          modulePreload: false,
          rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
        }
      : {}),
  },
}));
