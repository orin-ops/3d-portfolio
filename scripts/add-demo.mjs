#!/usr/bin/env node
// 把一个独立的 three.js 作品导入到 public/demos/<slug>/
// 用法：npm run add-demo -- <作品目录> <slug>
//   - 作品是 Vite 项目：自动安装依赖，并以相对路径（base ./）构建到目标目录
//   - 作品是纯静态文件夹（含 index.html）：原样复制
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const [sourceArg, slug] = process.argv.slice(2);

function fail(message) {
  console.error(`\n[失败] ${message}\n`);
  process.exit(1);
}

function run(command, cwd) {
  console.log(`\n> ${command}`);
  const result = spawnSync(command, { cwd, stdio: 'inherit', shell: true });
  if (result.status !== 0) fail(`命令执行失败：${command}`);
}

if (!sourceArg || !slug) {
  fail('用法：npm run add-demo -- <作品目录> <slug>\n例如：npm run add-demo -- "D:\\projects\\my-scene" my-scene');
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  fail(`slug "${slug}" 不合法：只能使用小写字母、数字和连字符，例如 city-night`);
}

const source = resolve(sourceArg);
const target = join(root, 'public', 'demos', slug);
if (!existsSync(source) || !statSync(source).isDirectory()) fail(`找不到作品目录：${source}`);
if (source === root || target.startsWith(source + '\\') || target.startsWith(source + '/')) {
  fail('作品目录不能是本网站目录本身或它的上级目录');
}

const pkgPath = join(source, 'package.json');
rmSync(target, { recursive: true, force: true });

if (existsSync(pkgPath)) {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  if (!deps.vite) {
    fail('这个作品有 package.json，但没有使用 Vite，脚本无法自动构建，需要手动处理');
  }
  if (!existsSync(join(source, 'node_modules'))) run('npm install --no-audit --no-fund', source);
  run(`npx vite build --base ./ --outDir "${target}" --emptyOutDir`, source);
} else {
  if (!existsSync(join(source, 'index.html'))) fail('作品目录里既没有 package.json 也没有 index.html');
  cpSync(source, target, { recursive: true });
}

if (!existsSync(join(target, 'index.html'))) fail(`构建结果里没有 index.html：${target}`);

const ASSET_EXT = 'glb|gltf|bin|hdr|exr|ktx2|basis|png|jpe?g|webp|avif|svg|fbx|obj|mtl|stl|ply|mp3|ogg|wav|mp4|webm|json|wasm|drc|ttf|woff2?';
const RISKY = {
  '.html': [/\s(?:src|href)=["']\/(?!\/)[^"']*["']/g],
  '.css': [/url\(\s*["']?\/(?!\/)[^)"']*/g],
  '.js': [
    new RegExp(`(["'\`])\\/(?!\\/)[^"'\`\\s]*\\.(?:${ASSET_EXT})\\1`, 'gi'),
    /\.set(?:Decoder|Transcoder)?Path\(\s*["'`]\/(?!\/)[^"'`]*["'`]/g,
  ],
};

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const warnings = [];
for (const file of walk(target)) {
  const patterns = RISKY[extname(file).toLowerCase()];
  if (!patterns) continue;
  const text = readFileSync(file, 'utf8');
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      warnings.push(`${relative(root, file)}: ${match[0].trim().slice(0, 120)}`);
    }
  }
}

console.log(`\n[完成] 作品已导入到 ${relative(root, target)}`);
if (warnings.length) {
  console.log('\n[注意] 发现以 "/" 开头的绝对路径，放到网站子目录后很可能加载失败，需要在作品源码里改成相对路径：');
  for (const w of warnings.slice(0, 30)) console.log(`  - ${w}`);
  if (warnings.length > 30) console.log(`  ……还有 ${warnings.length - 30} 处`);
}
console.log(`\n下一步：在 src/data/demos.ts 里添加 slug 为 "${slug}" 的作品信息，然后运行 npm run check。\n`);
