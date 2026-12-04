# 视频流水线

知识点 → 有声讲解视频（竖屏 9:16、约 50 秒）的构建方式。渲染引擎是 `motion-showreel` 技能，本仓库只提供数据、配音、混音与驱动脚本。

## 核心原则

**画面与字幕的一切时间，都来自配音本身。** 稿子里的秒数、渲染器里的文案，都不存在：时间只有一个来源，就是 TTS 实测的词级时间戳。

## 三步流程

1. **整篇配音先出** —— `build.mjs` 逐句合成，句间插入停顿，拼成一条完整音轨。这条音轨的时长就是整条视频的时长。
2. **词级强制对齐** —— edge-tts 在合成时同时返回每个词的起止时间（`boundary="WordBoundary"`），与音频出自同一次合成，无需二次对齐工具。
3. **画面卡在词上** —— `lesson.js` 的 `events` 只声明「说到哪个词时做什么动作」，构建时换算成绝对秒数。

## 文件

一个知识点一个目录，如 `lessons/cnm_p079/`。

| 文件 | 作用 | 谁写 |
| --- | --- | --- |
| `lesson.js` | **唯一数据接口**。稿子 + 事件绑定到词。没有秒数，没有字幕文案 | 人 / 生成器 |
| `build.mjs` | 合成 → 对齐 → 时间轴 → 音乐 → 混音 | 复制，不改 |
| `edge_synth.py` | edge-tts 合成，同时导出词级时间戳 | 复制，不改 |
| `index.html` | 渲染器。只读时间轴，不含任何知识点的内容 | 复制，不改 |
| `motion.js` | 动效工具函数（来自 motion-showreel） | 复制，不改 |
| `timeline.js` | 时间轴的导出面，供渲染器与音乐共用 | 复制，不改 |
| `mix.mjs` | 三轨混音 | 复制，不改 |
| `score.mjs` | 音乐轨（纯音乐，恒定音量） | 复制，不改 |
| `score-sfx.mjs` | 音效轨（与音乐分离） | 复制，不改 |
| `timing.js` / `timing.json` | 构建产物，自动生成 | `build.mjs` |

**只有 `lesson.js` 因知识点而变。其余文件是冻结的渲染器，换知识点时原样复制。**

## lesson.js 的结构

```js
export const LESSON = {
  id: 'cnm_p079', grade: 3, semester: '上',
  taxonomy: { /* 溯源字段，来自知识图谱，用于署名 */ },
  voice: { name: 'zh-CN-XiaoxiaoNeural', rate: '-5%' },

  // 口播稿。id 即镜头 id。pauseAfter 是这句之后的停顿（秒）
  narration: [
    { id: 'n01', text: '一块月饼，要分给四个小朋友。', pauseAfter: 0.45 },
  ],

  // 画面事件：at 是「说到哪个词」，words 是这个词在稿子里的原文
  events: [
    { shot: 'n03', at: '对半', action: 'cut1' },
  ],

  // 语义色：图与公式共用同一套映射
  objects: [ { id: 'part', semantic: '其中一份', color: '#E4572E' } ],
};
```

`action` 的取值必须落在渲染器已实现的动作里。当前支持：`cakeIn` `kidsIn` `fairHint` `cut1` `cut2` `cutDone` `equalFrame` `highlight` `fractionIn` `denominator` `numerator` `cross` `compare` `outro`。

**`at` 匹配不到会直接报错退出**，不会悄悄错位。

## 运行

```bash
cd lessons/cnm_p079
node build.mjs                      # 配音 + 对齐 + 音乐 + 混音 → audio/final.wav
node <skill>/scripts/render.mjs . --size 1080x1920 --fps 30 --out out/picture.mp4
ffmpeg -i out/picture.mp4 -i audio/final.wav -c:v copy -c:a aac -shortest out/final.mp4
```

`build.mjs` 会把源长度、句段时间、每个画面事件的时间打在终端上，据此核对节奏。

## 声音分工

| 轨 | 电平 | 说明 |
| --- | --- | --- |
| 人声 | 基准 | edge-tts 晓晓，语速 −5% |
| 音乐 | 全程恒定 −13 dB | 片头片尾留白抬 3.5 dB，最后 1 秒淡出 |
| 音效 | 固定 −9 dB | 与音乐分离，避免叠加造成电平跳变 |

**音乐不做逐句避让。** 逐句压低再抬起会形成忽大忽小的听感；恒定低音量更稳。音乐轨内部的自然起伏（换和弦时约 2 dB）是正常的。

## 依赖

全部放在仓库根的 `.deps/`（已在 `.gitignore` 中）：

| 依赖 | 用途 |
| --- | --- |
| `ffmpeg` / `ffprobe` | 音频解码、拼接、混音、封装 |
| Playwright + Chromium | 渲染引擎取帧 |
| Python `edge-tts`（装在 `.deps/pylibs`） | 配音与词级时间戳 |

首次准备见 `scripts/setup-deps.ps1`。

## 已知坑

- **代理**：本机 HTTP 代理会截断到 edge-tts 与 npm 的 TLS 连接。跑构建前清空 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量。
- **CLI 传参**：`"-5%"` 会被 argparse 当成选项，中文也会因编码损坏。所以 `edge_synth.py` 一律读环境变量。
- **Chromium 启动**：Playwright 默认走命名管道（`--remote-debugging-pipe`），在受限环境下会报 `spawn EPERM`。用 `CHROME_PATH` 指向 `.deps/browsers/...` 并设置独立的 `TMP` / `TEMP`。
- **audio.mjs 固定输出 `audio/music.wav`**：音乐与音效要分两次构建，中间及时改名或复制。