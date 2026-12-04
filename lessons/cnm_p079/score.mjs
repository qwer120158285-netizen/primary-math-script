// score.mjs — 配乐轨（纯音乐，不含音效）
// 音效单独走 score-sfx.mjs，避免和音乐叠在一条轨上造成音量忽大忽小。
//
// 声音方向：温柔、明亮、平稳。教学视频的 BGM 只做垫底，不做情绪起伏。
import { DUR, BPM } from './timeline.js';
export { DUR };

export default function score(S) {
  S.tempo(BPM);

  const pad = S.bus('pad', { gain: 0.34, reverb: 0.55, highpass: 220 });
  const mallets = S.bus('mallets', { gain: 0.30, reverb: 0.35 });
  const perc = S.bus('perc', { gain: 0.16, reverb: 0.2 });

  const bar = S.bar(1);
  const bars = Math.max(1, Math.round(DUR / bar));

  // F 大调：Fmaj7 → Dm7 → Bbmaj7 → Csus4
  const prog = [
    ['F2', 'maj7'],
    ['D2', 'min7'],
    ['Bb1', 'maj7'],
    ['C2', 'sus4'],
  ];

  // F 五声动机
  const motif = [
    ['A4', 'C5', 'F5', 'C5'],
    ['D5', 'A4', 'F4', 'A4'],
    ['Bb4', 'D5', 'F5', 'D5'],
    ['C5', 'F5', 'C5', 'G4'],
  ];

  for (let b = 0; b < bars; b++) {
    const [root, q] = prog[b % prog.length];
    const t = S.bar(b);
    const first = b === 0;
    const last = b === bars - 1;

    if (!last) {
      pad.add(
        S.pad(S.chord(S.midi(root) + 12, q), bar * 0.95, {
          cutoff: first ? 800 : 1500,
          attack: first ? 0.9 : 0.3,
        }),
        t,
        { gain: first ? 0.55 : 0.8 }
      );
    }

    const line = motif[b % motif.length];
    for (let k = 0; k < 4; k++) {
      if (last && k > 1) break;
      // 每拍音量一致，不做强弱起伏 —— 恒定才不扰人
      mallets.add(S.mallet(line[k], 1.4, { material: 'marimba', bright: 0.42 }),
        t + S.beat(k), { gain: 0.46, pan: (k - 1.5) * 0.1 });
    }

    for (let k = 0; k < 4; k++) {
      perc.add(S.hat({ decay: 0.03 }), t + S.beat(k + 0.5), { gain: 0.1, pan: 0.25 });
    }

    if (b % 2 === 0) {
      perc.add(S.bass(root, bar * 0.9, { cutoff: 300, sub: 0.25 }), t, { gain: 0.3 });
    }
  }
}