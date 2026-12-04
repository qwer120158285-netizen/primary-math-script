// build.mjs —— 一条龙：合成配音 → 词级对齐 → 构建时间轴 → 音乐 → 混音
//
// 流程：
//   1. 整篇稿子先配音，得到唯一的时间真相
//   2. 每句话合成时同时拿到词级时间戳（强制对齐）
//   3. 输出 timeline，词的时间就是画面事件的时间
//
// 用法：node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LESSON } from './lesson.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEPS = path.resolve(HERE, '../../.deps');
const PY = path.join(DEPS, 'pylibs');
const AUDIO = path.join(HERE, 'audio');
const CACHE = path.join(AUDIO, 'edge-cache');

const HEAD = 1.2;         // 片头留白（让音乐先铺开，也给画面入场时间）
const TAIL = 2.2;         // 片尾留白（口诀停留）

fs.mkdirSync(AUDIO, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const envBase = { ...process.env, PYTHONPATH: PY };
delete envBase.HTTP_PROXY; delete envBase.HTTPS_PROXY;
delete envBase.http_proxy; delete envBase.https_proxy;

const voice = LESSON.voice?.name || 'zh-CN-XiaoxiaoNeural';
const rate = LESSON.voice?.rate || '-5%';

// ── 1. 逐句合成，拿到音频 + 词级时间 ──
const synths = [];

for (const seg of LESSON.narration) {
  const mp3 = path.join(CACHE, `${seg.id}.mp3`);
  const wordsJson = path.join(CACHE, `${seg.id}.words.json`);
  const wav = path.join(CACHE, `${seg.id}.wav`);
  const meta = path.join(CACHE, `${seg.id}.meta.json`);

  let needSynthesize = true;
  if (fs.existsSync(meta)) {
    const m = JSON.parse(fs.readFileSync(meta, 'utf8'));
    if (m.text === seg.text && m.voice === voice && m.rate === rate) needSynthesize = false;
  }

  if (needSynthesize) {
    process.stdout.write(`  synth ${seg.id} ... `);
    execFileSync('python', [path.join(HERE, 'edge_synth.py')], {
      stdio: 'ignore',
      windowsHide: true,
      timeout: 120000,
      env: {
        ...envBase,
        EDGE_TEXT: seg.text,
        EDGE_VOICE: voice,
        EDGE_RATE: rate,
        EDGE_OUT: mp3,
        EDGE_WORDS: wordsJson,
      },
    });
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mp3, '-ar', '48000', '-ac', '2', wav],
      { stdio: 'ignore', windowsHide: true });
    fs.writeFileSync(meta, JSON.stringify({ text: seg.text, voice, rate }, null, 2));
    console.log('ok');
  } else {
    console.log(`  synth ${seg.id} ... cached`);
  }

  const w = JSON.parse(fs.readFileSync(wordsJson, 'utf8'));
  const dur = Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
      '-of', 'csv=p=0', wav], { encoding: 'utf8' }).trim()
  );

  synths.push({ seg, wav, words: w.words, dur });
}

// ── 2. 拼接：句间插入停顿，同时平移词时间 ──
const timelineSegs = [];
const concatFiles = [];
let cursor = HEAD;

const sil = (t) => {
  const p = path.join(AUDIO, `sil_${t.toFixed(3)}.wav`);
  if (!fs.existsSync(p)) {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi',
      '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(t), p], { stdio: 'ignore', windowsHide: true });
  }
  return p;
};

if (HEAD > 0) concatFiles.push(sil(HEAD));

for (const s of synths) {
  const start = cursor;
  const words = s.words.map((w) => ({
    text: w.text,
    start: Number((start + w.start).toFixed(4)),
    end: Number((start + w.end).toFixed(4)),
  }));

  timelineSegs.push({
    id: s.seg.id,
    text: s.seg.text,
    start: Number(start.toFixed(4)),
    end: Number((start + s.dur).toFixed(4)),
    words,
  });

  concatFiles.push(s.wav);
  cursor += s.dur;

  const pause = s.seg.pauseAfter ?? 0.4;
  if (pause > 0) {
    concatFiles.push(sil(pause));
    cursor += pause;
  }
}

concatFiles.push(sil(TAIL));
cursor += TAIL;
const DURATION = Number(cursor.toFixed(4));

// 拼接整条人声轨
const listPath = path.join(AUDIO, 'concat.txt');
fs.writeFileSync(listPath,
  concatFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n') + '\n', 'utf8');

execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0',
  '-i', listPath, '-ar', '48000', '-ac', '2', path.join(AUDIO, 'voice.wav')],
  { stdio: 'ignore', windowsHide: true });

// ── 3. 解析事件：把「说到某个词」换算成绝对秒数 ──
const events = [];
const problems = [];

for (const ev of LESSON.events) {
  const seg = timelineSegs.find((s) => s.id === ev.shot);
  if (!seg) { problems.push(`event ${ev.action}: no shot ${ev.shot}`); continue; }

  const joined = seg.words.map((w) => w.text).join('');
  const idx = joined.indexOf(ev.at);
  if (idx < 0) {
    problems.push(`event ${ev.action}: "${ev.at}" not found in ${ev.shot} ("${seg.text}")`);
    continue;
  }

  let acc = 0;
  let word = seg.words[0];
  for (const w of seg.words) {
    if (acc + w.text.length > idx) { word = w; break; }
    acc += w.text.length;
  }

  events.push({
    action: ev.action,
    shot: ev.shot,
    at: ev.at,
    // 提前 0.12s 触发，让动画在词被说出时已经完成大半
    t: Number(Math.max(0, word.start - 0.12).toFixed(4)),
    wordStart: word.start,
    wordEnd: word.end,
  });
}

if (problems.length) {
  console.error('\n✗ 对齐失败：');
  for (const p of problems) console.error('   ' + p);
  process.exit(1);
}

// ── 4. 写时间轴 ──
const timing = {
  duration: DURATION,
  voice,
  rate,
  segments: timelineSegs,
  events: events.sort((a, b) => a.t - b.t),
};

fs.writeFileSync(path.join(HERE, 'timing.json'), JSON.stringify(timing, null, 2), 'utf8');
fs.writeFileSync(path.join(HERE, 'timing.js'),
  `// 自动生成，勿手改。由 build.mjs 从 edge-tts 实测词级时间戳生成。\nexport default ${JSON.stringify(timing, null, 2)};\n`,
  'utf8');

// 兼容 narration.mjs 的格式
fs.writeFileSync(path.join(AUDIO, 'narration.json'), JSON.stringify({
  source: { type: 'user-script', provenance: 'user-provided', file: 'lesson.js' },
  alignment: 'tts-segments',
  provider: { id: 'edge-tts', model: voice, voice },
  duration: DURATION,
  file: 'audio/voice.wav',
  segments: timelineSegs.map((s) => ({ id: s.id, text: s.text, start: s.start, end: s.end })),
  missing: [],
}, null, 2), 'utf8');

// ── 汇总 ──
console.log('');
console.log(`✓ 配音总长 ${DURATION.toFixed(2)}s  |  ${timelineSegs.length} 句  |  ${events.length} 个画面事件`);
console.log('');
console.log('  句段                     词数   起点     终点');
for (const s of timelineSegs) {
  console.log(`  ${s.id}  ${s.text.slice(0, 14).padEnd(16)} ${String(s.words.length).padStart(2)}  ${s.start.toFixed(2).padStart(6)}  ${s.end.toFixed(2).padStart(6)}`);
}
console.log('');
console.log('  画面事件（卡在词上）');
for (const e of events) {
  console.log(`  ${e.t.toFixed(2).padStart(6)}s  ${e.shot} ‹${e.at}› → ${e.action}`);
}

// ── 5. 音乐 + 音效 + 混音 ──
// 注意：audio.mjs 固定输出 audio/music.wav，所以两条音轨要依次构建并及时改名
const SKILL = 'C:/Users/qwer1/.agents/skills/motion-showreel';
const MUSIC = path.join(HERE, 'audio/music.wav');
const SFX = path.join(HERE, 'audio/sfx.wav');

const buildScore = (file) =>
  execFileSync(process.execPath, [path.join(SKILL, 'scripts/audio.mjs'), 'build', file],
    { stdio: 'ignore', windowsHide: true, cwd: HERE });

try {
  console.log('');
  console.log('  音效轨 ...');
  buildScore('score-sfx.mjs');
  fs.copyFileSync(MUSIC, SFX);
  console.log('  → audio/sfx.wav');

  console.log('  音乐轨 ...');
  buildScore('score.mjs');
  console.log('  → audio/music.wav');

  console.log('  混音 ...');
  execFileSync(process.execPath, [path.join(HERE, 'mix.mjs')], { stdio: 'inherit', cwd: HERE });
} catch (e) {
  console.warn('  ⚠ 音乐/混音失败（画面与配音仍然可用）:', e.message.split('\n')[0]);
}