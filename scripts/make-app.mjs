/**
 * 由 dist-single/六爻装卦.html 打包成 macOS 应用 dist-app/六爻装卦.app。
 * 应用里就是那个单文件网页，双击即用浏览器打开；可拖进「应用程序」或程序坞。
 *
 *   node scripts/make-app.mjs      （通常经 npm run build:app 调用）
 */

import { execFileSync } from 'node:child_process';
import { chmod, copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = join(root, 'dist-single', '六爻装卦.html');

if (!existsSync(html)) {
  console.error('缺少 dist-single/六爻装卦.html，请先跑 npm run build:html');
  process.exit(1);
}
if (process.platform !== 'darwin') {
  console.error('此打包仅适用于 macOS；其他系统请直接用 dist-single/六爻装卦.html');
  process.exit(1);
}

const app = join(root, 'dist-app', '六爻装卦.app');
const contents = join(app, 'Contents');
const macos = join(contents, 'MacOS');
const resources = join(contents, 'Resources');

await rm(join(root, 'dist-app'), { recursive: true, force: true });
await mkdir(macos, { recursive: true });
await mkdir(resources, { recursive: true });

await copyFile(html, join(resources, 'chart.html'));

const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>六爻装卦</string>
  <key>CFBundleDisplayName</key><string>六爻装卦</string>
  <key>CFBundleIdentifier</key><string>local.liuyao.chart</string>
  <key>CFBundleExecutable</key><string>liuyao</string>
  <key>CFBundleIconFile</key><string>app</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleVersion</key><string>1.0</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
`;
await writeFile(join(contents, 'Info.plist'), plist, 'utf8');

// 启动脚本：交给系统默认浏览器打开随包携带的网页
const launcher = `#!/bin/bash
set -e
RES="$(cd "$(dirname "$0")/../Resources" && pwd)"
exec open "$RES/chart.html"
`;
const bin = join(macos, 'liuyao');
await writeFile(bin, launcher, 'utf8');
await chmod(bin, 0o755);

// 图标：由 public/icon-512.png 生成 icns
const src = join(root, 'public', 'icon-512.png');
if (existsSync(src)) {
  const iconset = join(root, 'dist-app', 'app.iconset');
  await mkdir(iconset, { recursive: true });
  const sizes = [16, 32, 128, 256, 512];
  for (const s of sizes) {
    for (const [px, name] of [
      [s, `icon_${s}x${s}.png`],
      [s * 2, `icon_${s}x${s}@2x.png`],
    ]) {
      execFileSync('sips', ['-z', String(px), String(px), src, '--out', join(iconset, name)], {
        stdio: 'ignore',
      });
    }
  }
  try {
    execFileSync('iconutil', ['-c', 'icns', iconset, '-o', join(resources, 'app.icns')]);
  } catch {
    console.warn('图标生成失败，已继续生成应用；应用会使用系统默认图标。');
  }
  await rm(iconset, { recursive: true, force: true });
}

// 让 Finder 立刻认得这个新应用与它的图标
try {
  execFileSync('touch', [app]);
} catch {
  /* 无关紧要 */
}

console.log(`应用已生成：dist-app/六爻装卦.app
把它拖到「应用程序」或程序坞，之后点一下即可打开，不必再开终端。`);
