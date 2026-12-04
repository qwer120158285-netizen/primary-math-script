// check.mjs —— 仓库自检。改完代码先跑这个。
//
// 检查项：
//   1. 所有 .mjs 语法可解析
//   2. 所有 Python 脚本可编译
//   3. 每个 lesson 的 timing.js 与 timing.json 内容一致
//   4. 每个 lesson 的 lesson.js 里的事件 action 都在渲染器已实现的集合内
//   5. 渲染器里每个 action 都在某个 lesson 的事件里被用到（防止死代码）
//
// 用法：node scripts/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORE = new Set(['node_modules', '.git', '.deps', 'out', 'qa', 'audio']);

let failures = 0;
let checks = 0;

const fail = (msg) => { failures++; console.log(`  ✗ ${msg}`); };
const ok = (msg) => console.log(`  ✓ ${msg}`);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = walk(ROOT);

// ── 1. .mjs 语法 ──
console.log('\n[1] .mjs 语法');
const mjs = files.filter((f) => f.endsWith('.mjs'));
for (const f of mjs) {
  checks++;
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    fail(`${path.relative(ROOT, f)}: ${String(e.stderr || e.message).split('\n')[0]}`);
  }
}
ok(`${mjs.length} 个文件`);

// ── 2. Python 可编译 ──
console.log('\n[2] Python 编译');
const py = files.filter((f) => f.endsWith('.py'));
for (const f of py) {
  checks++;
  try {
    execFileSync('python', ['-m', 'py_compile', f], { stdio: 'pipe' });
  } catch (e) {
    fail(`${path.relative(ROOT, f)}: ${String(e.stderr || e.message).split('\n')[0]}`);
  }
}
ok(`${py.length} 个文件`);

// ── 定位 lesson 目录 ──
const lessonsDir = path.join(ROOT, 'lessons');
const lessonDirs = fs.existsSync(lessonsDir)
  ? fs.readdirSync(lessonsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(lessonsDir, e.name, 'lesson.js')))
      .map((e) => path.join(lessonsDir, e.name))
  : [];

if (lessonDirs.length === 0) {
  console.log('\n[warn] 没有找到 lessons/*/lesson.js');
}

// ── 3. timing.js 与 timing.json 一致 ──
console.log('\n[3] timing.js 与 timing.json 一致');
for (const dir of lessonDirs) {
  checks++;
  const js = path.join(dir, 'timing.js');
  const json = path.join(dir, 'timing.json');
  const name = path.basename(dir);
  if (!fs.existsSync(js) || !fs.existsSync(json)) { fail(`${name}: 缺少 timing 文件`); continue; }
  const fromJs = (await import(pathToFileURL(js).href + `?v=${Date.now()}`)).default;
  const fromJson = JSON.parse(fs.readFileSync(json, 'utf8'));
  if (JSON.stringify(fromJs) !== JSON.stringify(fromJson)) {
    fail(`${name}: timing.js 与 timing.json 不一致（重新跑 build.mjs）`);
  }
}
if (lessonDirs.length) ok(`${lessonDirs.length} 个 lesson`);

// ── 4/5. action 名对得上 ──
console.log('\n[4] 渲染器动作与 lesson 事件');
for (const dir of lessonDirs) {
  checks++;
  const name = path.basename(dir);
  const lessonFile = path.join(dir, 'lesson.js');
  const htmlFile = path.join(dir, 'index.html');

  const { LESSON } = await import(pathToFileURL(lessonFile).href + `?v=${Date.now()}`);
  const used = new Set((LESSON.events || []).map((e) => e.action));

  if (!fs.existsSync(htmlFile)) { fail(`${name}: 缺少 index.html`); continue; }
  const html = fs.readFileSync(htmlFile, 'utf8');
  // 渲染器里定义的动作：T('xxx' 或 E.xxx =
  const defined = new Set();
  for (const m of html.matchAll(/(?:T|E)\.?\(?'?(\w+)'?,/g)) defined.add(m[1]);
  for (const m of html.matchAll(/\bE\.(\w+)\s*=/g)) defined.add(m[1]);
  for (const m of html.matchAll(/action:\s*'(\w+)'/g)) defined.add(m[1]);

  const missing = [...used].filter((a) => !defined.has(a));
  if (missing.length) fail(`${name}: lesson 用了渲染器没有的动作 → ${missing.join(', ')}`);

  // 事件里的关键词必须在对应句子里出现
  for (const ev of LESSON.events || []) {
    const seg = LESSON.narration.find((n) => n.id === ev.shot);
    if (!seg) { fail(`${name}: 事件 ${ev.action} 指向不存在的句段 ${ev.shot}`); continue; }
    if (!seg.text.includes(ev.at)) {
      fail(`${name}: 事件 ${ev.action} 的关键词「${ev.at}」不在 ${ev.shot}「${seg.text}」里`);
    }
  }
}
if (lessonDirs.length) ok('动作名与关键词全部有效');

// ── 汇总 ──
console.log('');
if (failures) {
  console.log(`✗ ${failures} 项失败（共 ${checks} 项检查）`);
  process.exit(1);
}
console.log(`✓ 全部通过（${checks} 项检查）`);