// build-video.mjs —— 从 lesson 目录产出一条完整成片
//
// 用法：
//   node scripts/build-video.mjs lessons/cnm_p079
//
// 步骤：build.mjs（配音+对齐+音乐+混音）→ render.mjs（取帧）→ ffmpeg（封装）
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEPS = path.join(ROOT, '.deps');
const SKILL = 'C:/Users/qwer1/.agents/skills/motion-showreel';

const arg = process.argv[2];
if (!arg) {
  console.error('用法: node scripts/build-video.mjs lessons/<id>');
  process.exit(1);
}
const dir = path.resolve(ROOT, arg);
if (!fs.existsSync(path.join(dir, 'lesson.js'))) {
  console.error(`找不到 ${arg}/lesson.js`);
  process.exit(1);
}

// 环境：ffmpeg 与 Chromium 都在 .deps 里
const env = { ...process.env };
env.PATH = `${path.join(DEPS, 'bin')}${path.delimiter}${env.PATH || ''}`;
env.CHROME_PATH = path.join(DEPS, 'browsers/chromium-1187/chrome-win/chrome.exe');
env.TMP = path.join(DEPS, 'tmp');
env.TEMP = env.TMP;
delete env.HTTP_PROXY; delete env.HTTPS_PROXY;
delete env.http_proxy; delete env.https_proxy;
fs.mkdirSync(env.TMP, { recursive: true });

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { cwd: dir, env, stdio: 'inherit', windowsHide: true, ...opts });
const node = (args) => run(process.execPath, args);

// 1. 数据 → 配音 → 时间轴 → 音频
console.log('\n[1/3] 构建数据与音频');
node(['build.mjs']);

// 2. 取帧
const timing = JSON.parse(fs.readFileSync(path.join(dir, 'timing.json'), 'utf8'));
const DUR = timing.duration;

console.log('\n[2/3] 渲染画面');
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
node([path.join(SKILL, 'scripts/render.mjs'), '.',
  '--size', '1080x1920', '--fps', '30', '--workers', '2',
  '--out', 'out/picture.mp4']);

// 3. 封装音轨
console.log('\n[3/3] 封装');
run('ffmpeg', ['-y', '-v', 'error',
  '-i', 'out/picture.mp4', '-i', 'audio/final.wav',
  '-filter_complex', `[1:a]apad,atrim=0:${DUR},asetpts=PTS-STARTPTS[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k',
  '-shortest', 'out/final.mp4']);

const size = fs.statSync(path.join(dir, 'out/final.mp4')).size;
console.log(`\n✓ out/final.mp4  ${DUR.toFixed(2)}s  ${(size / 1048576).toFixed(2)} MB`);