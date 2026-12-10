#!/usr/bin/env node
// 校验 src/data/demos.ts 与 public/ 下的文件是否一一对应
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { demos } from '../src/data/demos.ts';

const root = resolve(import.meta.dirname, '..');
const publicDir = join(root, 'public');
const errors = [];
const warnings = [];
const seen = new Set();

for (const demo of demos) {
  const label = `作品 "${demo.slug}"`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(demo.slug)) errors.push(`${label}：slug 只能使用小写字母、数字和连字符`);
  if (seen.has(demo.slug)) errors.push(`${label}：slug 重复`);
  seen.add(demo.slug);

  if (!demo.title?.trim()) errors.push(`${label}：缺少标题 title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(demo.date ?? '')) errors.push(`${label}：date 必须是 YYYY-MM-DD 格式`);
  if (!existsSync(join(publicDir, 'demos', demo.slug, 'index.html'))) {
    errors.push(`${label}：找不到 public/demos/${demo.slug}/index.html`);
  }

  if (!demo.cover) warnings.push(`${label}：没有封面图，将使用自动生成的占位封面`);
  else if (!existsSync(join(publicDir, demo.cover))) errors.push(`${label}：找不到封面图 public/${demo.cover}`);
}

const demosDir = join(publicDir, 'demos');
if (existsSync(demosDir)) {
  for (const entry of readdirSync(demosDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !seen.has(entry.name)) {
      warnings.push(`public/demos/${entry.name} 没有在 demos.ts 中登记，网站上不会显示`);
    }
  }
}

for (const w of warnings) console.log(`[提示] ${w}`);
for (const e of errors) console.error(`[错误] ${e}`);

if (errors.length) {
  console.error(`\n检查未通过：${errors.length} 个错误`);
  process.exit(1);
}
console.log(`\n检查通过：共 ${demos.length} 个作品`);
