// lesson.js — 除数是两位数的除法（四上第6单元）
//
// 与 cnm_p079 的差别：核心不是圆形切分，而是竖式试商。
// 这正好检验 schema 能否承载不同题型 —— 换的是 events 的动作集合和渲染器的绘制函数，
// 而「稿子 → 配音 → 词级对齐 → 画面卡词」这条链路完全不变。
//
// 这个文件里没有秒数，也没有字幕文案。

export const LESSON = {
  id: 'cnm_p106',
  grade: 4,
  semester: '上',

  taxonomy: {
    name: '除数是两位数的除法',
    chapter: '四年级上册 第6单元 除数是两位数的除法',
    domain: '数与代数',
    type: 'procedural',
    description: '会计算除数是两位数的除法，先用整十数试商。',
    mastery_criteria: ['能试商并调商', '能计算三位数除以两位数'],
    diagnostic_question: { question: '96÷12 的商是多少？', answer: '8' },
    source: 'https://github.com/xiaoyang111222/cn-math-taxonomy',
    license: 'CC BY-NC 4.0',
  },

  voice: { name: 'zh-CN-XiaoxiaoNeural', rate: '-5%' },

  narration: [
    { id: 'n01', text: '一百九十二元，分给每个人二十四元。', pauseAfter: 0.40 },
    { id: 'n02', text: '能分给几个人？我们要求一百九十二除以二十四。', pauseAfter: 0.42 },
    { id: 'n03', text: '除数是两位数，先用整十数来试商。', pauseAfter: 0.40 },
    { id: 'n04', text: '把二十四看作二十，想一想一百九十二里有几个二十。', pauseAfter: 0.42 },
    { id: 'n05', text: '九个二十是一百八十，那就先试九。', pauseAfter: 0.42 },
    { id: 'n06', text: '九乘二十四等于二百一十六，比一百九十二大，说明商大了。', pauseAfter: 0.45 },
    { id: 'n07', text: '商大了就把商调小，改成八。', pauseAfter: 0.40 },
    { id: 'n08', text: '八乘二十四等于一百九十二，正好分完。', pauseAfter: 0.45 },
    { id: 'n09', text: '所以一百九十二除以二十四等于八。', pauseAfter: 0.45 },
    { id: 'n10', text: '注意，试商大了要调小，试商小了要调大。', pauseAfter: 0.45 },
    { id: 'n11', text: '练一题，二百八十八除以二十四等于多少？', pauseAfter: 0.55 },
    { id: 'n12', text: '想二十乘十是二百，二十乘十一还小。', pauseAfter: 0.42 },
    { id: 'n13', text: '试十二，正好整除，答案是十二。', pauseAfter: 1.2 },
  ],

  events: [
    { shot: 'n01', at: '一百九十二', action: 'moneyIn' },
    { shot: 'n01', at: '二十四', action: 'perPerson' },
    { shot: 'n02', at: '除以', action: 'formula' },
    { shot: 'n03', at: '整十数', action: 'roundHint' },
    { shot: 'n04', at: '几个二十', action: 'estimate' },
    { shot: 'n05', at: '试九', action: 'try9' },
    { shot: 'n06', at: '二百一十六', action: 'tooBig' },
    { shot: 'n07', at: '调小', action: 'adjustDown' },
    { shot: 'n08', at: '正好', action: 'exact' },
    { shot: 'n09', at: '等于八', action: 'answer' },
    { shot: 'n10', at: '调大', action: 'rule' },
    { shot: 'n11', at: '二百八十八', action: 'practice' },
    { shot: 'n12', at: '还小', action: 'practiceEstimate' },
    { shot: 'n13', at: '答案是', action: 'practiceAnswer' },
  ],

  objects: [
    { id: 'dividend', semantic: '被除数（要分的总数）', color: '#3D6E8F' },
    { id: 'divisor', semantic: '除数（每人分多少）', color: '#E4572E' },
    { id: 'quotient', semantic: '商（分给几人）', color: '#2E9E5B' },
    { id: 'tooBig', semantic: '超出被除数（试商过大）', color: '#D7263D' },
    { id: 'paper', semantic: '纸面', color: '#FFFDF8' },
    { id: 'ink', semantic: '墨色', color: '#23201C' },
  ],
};