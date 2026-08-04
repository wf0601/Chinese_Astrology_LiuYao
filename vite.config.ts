import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * 两种构建：
 *   vite build                 → dist/        网页 / PWA，可加入主屏
 *   vite build --mode single   → dist-single/ 单文件 HTML，配 scripts/inline-html.mjs 内联为一个文件
 * 单文件不装 service worker（file:// 下注册不得），亦不出 manifest。
 */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';

  return {
    base: './',
    build: single
      ? {
          outDir: 'dist-single',
          cssCodeSplit: false,
          // 图片字体等一并内联为 data URI，免得单文件还要带资源
          assetsInlineLimit: 100 * 1024 * 1024,
        }
      : {},
    plugins: [
      react(),
      tailwindcss(),
      ...(single
        ? []
        : [
            VitePWA({
              registerType: 'autoUpdate',
              includeAssets: ['icon-192.png', 'icon-512.png', 'favicon.svg'],
              manifest: {
                name: '六爻装卦 · 万年历',
                short_name: '六爻',
                description: '离线六爻自动装卦与万年历，纳甲六亲世应伏神一键排盘',
                lang: 'zh-CN',
                theme_color: '#14110e',
                background_color: '#14110e',
                display: 'standalone',
                orientation: 'portrait',
                start_url: './',
                icons: [
                  { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
                  { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
                  { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
              },
              workbox: {
                // 预缓存全部构建产物：首次打开后即可完全离线使用
                globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
                navigateFallback: 'index.html',
              },
            }),
          ]),
    ],
  };
});
