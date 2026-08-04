/**
 * 把 dist-single 的构建产物内联成一个 HTML 文件。
 * 内联后 <script type="module"> 无须再取外部文件，file:// 双击即可打开使用。
 *
 *   node scripts/inline-html.mjs
 */

import { readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'dist-single');
const out = join(dir, '六爻装卦.html');

/** JS 里若含 </script> 字样（只可能在字符串中），转义之免得提前闭合标签 */
const guard = (js) => js.replace(/<\/script/gi, '<\\/script');

/**
 * 以替换函数插入，避免 replace 把内容里的 $& $' 之类当作特殊记号
 * （压缩后的 bundle 里确有 $&，一经展开就会把标签本身塞进 JS）
 */
const put = (html, tag, text) => html.replace(tag, () => text);

let html = await readFile(join(dir, 'index.html'), 'utf8');

// 待内联的标签，逐个替换后再核对是否确已不存
const pending = [];

// 1. 内联 JS
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi)];
for (const [tag, src] of scripts) {
  const code = await readFile(join(dir, src.replace(/^\.?\//, '')), 'utf8');
  html = put(html, tag, `<script type="module">\n${guard(code)}\n</script>`);
  pending.push(tag);
}

// 2. 内联 CSS
const links = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/gi)];
for (const [tag, href] of links) {
  const css = await readFile(join(dir, href.replace(/^\.?\//, '')), 'utf8');
  html = put(html, tag, `<style>\n${css}\n</style>`);
  pending.push(tag);
}

const left = pending.filter((tag) => html.includes(tag));
if (left.length > 0 || scripts.length === 0) {
  console.error('⚠️  内联未完成：', left.length ? left : '未找到入口 script');
  process.exit(1);
}

// 3. 图标转 data URI，去掉指向外部文件的 apple-touch-icon
const favicon = await readFile(join(root, 'public', 'favicon.svg'), 'utf8');
const dataUri = `data:image/svg+xml;base64,${Buffer.from(favicon).toString('base64')}`;
html = html
  .replace(
    /<link\b[^>]*\brel="icon"[^>]*>/i,
    () => `<link rel="icon" type="image/svg+xml" href="${dataUri}" />`,
  )
  .replace(/<link\b[^>]*\brel="apple-touch-icon"[^>]*>\s*/i, '');

await writeFile(out, html, 'utf8');

// 4. 清掉零散产物，只留那一个文件
for (const name of await readdir(dir)) {
  if (name !== '六爻装卦.html') await rm(join(dir, name), { recursive: true, force: true });
}

const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`单文件已生成：dist-single/六爻装卦.html（${kb} KB）`);
