// mix.mjs — 人声 + 音乐 + 音效 三轨混音
//
// 音乐：全程恒定音量，只在片头/片尾留白略微抬高
// 音效：独立轨，固定低增益，不参与音乐的电平包络
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const timing = JSON.parse(fs.readFileSync('timing.json', 'utf8'));
const DUR = timing.duration;

const BED = -13;          // 音乐正片电平（dB）
const EDGE_BOOST = 3.5;   // 片头/片尾留白抬高
const SFX_GAIN = -9;      // 音效固定电平（dB）

const firstSpeech = timing.segments[0]?.start ?? 0;
const lastSpeechEnd = timing.segments[timing.segments.length - 1]?.end ?? DUR;

const bedGain = Math.pow(10, BED / 20);
const edgeGain = Math.pow(10, (BED + EDGE_BOOST) / 20);
const sfxGain = Math.pow(10, SFX_GAIN / 20);

const headEnd = Math.max(0.2, firstSpeech - 0.1);
const tailStart = Math.min(DUR - 0.3, lastSpeechEnd + 0.1);

// 分段包络：每段 [起点, 终点, 起点音量, 终点音量]
const ramp = [
  [0.0, 0.8, 0, edgeGain],                                     // 片头淡入
  [0.8, Math.max(0.81, headEnd - 0.35), edgeGain, edgeGain],   // 片头保持抬高
  [Math.max(0.81, headEnd - 0.35), headEnd, edgeGain, bedGain],// 进入正片
  [headEnd, tailStart, bedGain, bedGain],                      // 正片恒定
  [tailStart, tailStart + 0.5, bedGain, edgeGain],             // 片尾抬高
  [tailStart + 0.5, Math.max(0.1, DUR - 1.0), edgeGain, edgeGain],
  [Math.max(0.1, DUR - 1.0), DUR, edgeGain, 0],                // 淡出
].filter(([a, b]) => b > a + 0.001);

let expr = '0';
for (let i = ramp.length - 1; i >= 0; i--) {
  const [a, b, va, vb] = ramp[i];
  const lerp = `${va.toFixed(5)}+(${vb.toFixed(5)}-${va.toFixed(5)})*(t-${a.toFixed(3)})/${(b - a).toFixed(3)}`;
  expr = i === ramp.length - 1
    ? `if(lt(t,${b.toFixed(3)}),${lerp},0)`
    : `if(lt(t,${b.toFixed(3)}),${lerp},${expr})`;
}

console.log(`  音乐 ${BED} dB（片头尾 ${(BED + EDGE_BOOST).toFixed(1)} dB），音效 ${SFX_GAIN} dB`);
console.log(`  片头留白至 ${headEnd.toFixed(2)}s，片尾留白自 ${tailStart.toFixed(2)}s，总长 ${DUR.toFixed(2)}s`);

const hasSfx = fs.existsSync('audio/sfx.wav');

const chain = hasSfx
  ? `[v][m][s]amix=inputs=3:duration=first:normalize=0[pre]`
  : `[v][m]amix=inputs=2:duration=first:normalize=0[pre]`;

const pre =
  `[0:a]aresample=48000,apad=whole_dur=${DUR}[v];` +
  `[1:a]aresample=48000,volume='${expr}':eval=frame[m];` +
  (hasSfx ? `[2:a]aresample=48000,apad=whole_dur=${DUR},volume=${sfxGain.toFixed(4)}[s];` : '');

const filter = pre + chain + `;[pre]alimiter=limit=0.95,aresample=48000[o]`;

const args = ['-y', '-v', 'error', '-i', 'audio/voice.wav', '-i', 'audio/music.wav'];
if (hasSfx) args.push('-i', 'audio/sfx.wav');
args.push('-filter_complex', filter, '-map', '[o]', '-ac', '2', '-t', String(DUR), 'audio/final.wav');

execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log('  → audio/final.wav');