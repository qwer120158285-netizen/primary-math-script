// lesson.js — 知识点视频的唯一数据接口
//
// 设计原则（三步流程）：
//   1. 稿子写好后先整篇配音，配音的时间就是整条视频的时间表
//   2. edge-tts 合成时同时给出每个词的精确时间（强制对齐）
//   3. 画面卡在词上，而不是卡在手写的秒数上
//
// 所以：这个文件里**没有秒数**，也**没有字幕文案**。
//   字幕 = narration 的原文，逐词高亮由词级时间戳驱动
//   画面事件 = 绑定到某个词，词什么时候被说出来，动画就在什么时候发生

export const LESSON = {
  id: 'cnm_p079',
  grade: 3,
  semester: '上',

  taxonomy: {
    name: '认识几分之一',
    chapter: '三年级上册 第6单元 分数的初步认识',
    domain: '数与代数',
    type: 'conceptual',
    description: '初步认识几分之一，知道把一个整体平均分成几份，其中一份就是几分之一。',
    mastery_criteria: ['能说出几分之一表示什么', '能写出简单的几分之一'],
    diagnostic_question: { question: '分数的分母表示什么？', answer: '把整体平均分成了几份' },
    source: 'https://github.com/xiaoyang111222/cn-math-taxonomy',
    license: 'CC BY-NC 4.0',
  },

  voice: { name: 'zh-CN-XiaoxiaoNeural', rate: '-5%' },

  // 口播稿：12 句。id 即镜头 id。
  // pauseAfter：这句之后的停顿（秒），给观众消化时间
  narration: [
    { id: 'n01', text: '一块月饼，要分给四个小朋友。', pauseAfter: 0.45 },
    { id: 'n02', text: '每人分到的一样多，才公平。', pauseAfter: 0.40 },
    { id: 'n03', text: '先把它对半切开。', pauseAfter: 0.40 },
    { id: 'n04', text: '再从中间切开，就成四块一样大的。', pauseAfter: 0.42 },
    { id: 'n05', text: '这种分法，叫平均分。', pauseAfter: 0.45 },
    { id: 'n06', text: '其中这一块，就是这块月饼的四分之一。', pauseAfter: 0.45 },
    { id: 'n07', text: '四分之一，写作一斜杠四。', pauseAfter: 0.40 },
    { id: 'n08', text: '下面这个四，叫分母，表示平均分成四份。', pauseAfter: 0.45 },
    { id: 'n09', text: '上面这个一，叫分子，表示取其中一份。', pauseAfter: 0.45 },
    { id: 'n10', text: '但要是随便切，大小不一样，就不行。', pauseAfter: 0.45 },
    { id: 'n11', text: '必须是平均分，每份才是几分之一。', pauseAfter: 0.50 },
    { id: 'n12', text: '记住：平均分成几份，每份就是几分之一。', pauseAfter: 1.2 },
  ],

  // 画面事件：at 是「说到哪个词」时触发。
  // 关键词在稿子里找不到时，构建会直接报错退出。
  events: [
    { shot: 'n01', at: '月饼', action: 'cakeIn' },
    { shot: 'n01', at: '四个', action: 'kidsIn' },
    { shot: 'n02', at: '一样多', action: 'fairHint' },
    { shot: 'n03', at: '对半', action: 'cut1' },
    { shot: 'n04', at: '中间', action: 'cut2' },
    { shot: 'n04', at: '四块', action: 'cutDone' },
    { shot: 'n05', at: '平均分', action: 'equalFrame' },
    { shot: 'n06', at: '这一块', action: 'highlight' },
    { shot: 'n07', at: '一斜杠四', action: 'fractionIn' },
    { shot: 'n08', at: '分母', action: 'denominator' },
    { shot: 'n09', at: '分子', action: 'numerator' },
    { shot: 'n10', at: '不行', action: 'cross' },
    { shot: 'n11', at: '必须是', action: 'compare' },
    { shot: 'n12', at: '记住', action: 'outro' },
  ],

  // 语义对象：图与公式共用同一套颜色
  objects: [
    { id: 'whole', semantic: '整体（一块月饼）', color: '#E8DCC8' },
    { id: 'part', semantic: '其中一份', color: '#E4572E' },
    { id: 'line', semantic: '平均分的分割线', color: '#2B2B2B' },
    { id: 'denominator', semantic: '分母（分成几份）', color: '#3D6E8F' },
    { id: 'numerator', semantic: '分子（取几份）', color: '#E4572E' },
  ],
};