// timeline.js — 时间源。纯 ES 模块，页面与 score.mjs 共用。
// 数据来自 timing.js（由 build.mjs 从 edge-tts 词级时间戳生成）。
// 这个文件不含任何手写秒数。
import TIMING from './timing.js';

export const BPM = 100;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const b = (n) => n * BEAT;

export const DUR = TIMING.duration;

// 镜头 = 口播句段
export const SHOTS = TIMING.segments.map((s) => ({ id: s.id, t0: s.start, t1: s.end }));

// 画面事件（已换算成绝对秒数，卡在词上）
export const EVENTS = TIMING.events;

// 逐词时间轴：字幕高亮用
export const WORDS = TIMING.segments.flatMap((s) =>
  s.words.map((w) => ({ ...w, seg: s.id }))
);

// 句段（含词）
export const SEGMENTS = TIMING.segments;

// 事件查询：按动作名取时间
export function eventTime(action) {
  const e = EVENTS.find((x) => x.action === action);
  return e ? e.t : null;
}

// 当前说了哪个词
export function currentWord(t) {
  for (const w of WORDS) {
    if (t >= w.start && t < w.end) return w;
  }
  return null;
}

// 音效：句子切换 + 关键事件
export const CUES = (() => {
  const c = [];
  for (const s of SHOTS.slice(1)) c.push({ t: s.t0, sfx: 'whoosh' });
  const loud = { cut1: 'tick', cut2: 'tick', highlight: 'impact', cross: 'impact', outro: 'shimmer' };
  for (const e of EVENTS) {
    if (loud[e.action]) c.push({ t: e.t, sfx: loud[e.action] });
  }
  return c.sort((a, x) => a.t - x.t);
})();

// 刻意停留：句间停顿 + 片尾
export const HOLDS = (() => {
  const h = [];
  for (let i = 1; i < SEGMENTS.length; i++) {
    const prevEnd = SEGMENTS[i - 1].end;
    if (SEGMENTS[i].start - prevEnd > 0.2) h.push([prevEnd, SEGMENTS[i].start]);
  }
  h.push([SEGMENTS[SEGMENTS.length - 1].end, DUR]);
  return h;
})();

export const DROPS = EVENTS.filter((e) => ['highlight', 'cross'].includes(e.action)).map((e) => e.t);