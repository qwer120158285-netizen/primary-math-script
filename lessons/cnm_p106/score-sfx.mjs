// score-sfx.mjs — 音效轨（与音乐分离，单独控制增益）
// 音效本身就是要"有起伏"的，所以它单独成轨，混音时给一个固定的低增益。
import { DUR, CUES } from './timeline.js';
export { DUR };

export default function score(S) {
  const sfx = S.bus('sfx', { gain: 0.42, reverb: 0.2 });

  for (const c of CUES) {
    if (c.sfx === 'whoosh') {
      // 句子切换：很轻的过渡，避免每句都"刷"一下
      sfx.add(S.whoosh(0.45), Math.max(0, c.t - 0.35), { gain: 0.18 });
    }
    if (c.sfx === 'tick') {
      sfx.add(S.tick(), c.t, { gain: 0.16 });
    }
    if (c.sfx === 'impact') {
      sfx.add(S.impact(), c.t, { gain: 0.38 });
    }
    if (c.sfx === 'shimmer') {
      sfx.add(S.shimmer(1.8), c.t, { gain: 0.3 });
    }
  }
}