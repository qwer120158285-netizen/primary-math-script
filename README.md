# 小学数学知识点 · 讲解视频口播稿

整套面向小学一至六年级数学知识点的**讲解视频口播稿**创作资料库：按教材顺序梳理知识点，配套统一的口播稿框架、写作规范与成稿示例，让每一条短视频都「讲得清楚、听得下去、记得住」。

## 适合谁用

- 做小学数学短视频、微课的老师 / 教培从业者
- 想给孩子录制讲解视频的家长
- 用 AI 批量生产课程口播稿的内容团队

## 目录结构

```
.
├── README.md                 # 你正在看的文件
├── knowledge/                # 知识点库（按年级）
│   ├── grade-1.md ~ grade-6.md
├── templates/
│   ├── script-template.md    # 口播稿框架模板（写稿时直接套用）
│   └── writing-guide.md      # 写作规范与风格指南
├── examples/
│   └── grade-3-两位数乘两位数.md   # 成稿示例，作为风格标杆
└── CONTRIBUTING.md           # 如何补充与修订
```

## 知识点库

| 年级 | 知识点文件 | 知识点数 |
| --- | --- | --- |
| 一年级 | [knowledge/grade-1.md](knowledge/grade-1.md) | 27 |
| 二年级 | [knowledge/grade-2.md](knowledge/grade-2.md) | 21 |
| 三年级 | [knowledge/grade-3.md](knowledge/grade-3.md) | 24 |
| 四年级 | [knowledge/grade-4.md](knowledge/grade-4.md) | 30 |
| 五年级 | [knowledge/grade-5.md](knowledge/grade-5.md) | 29 |
| 六年级 | [knowledge/grade-6.md](knowledge/grade-6.md) | 31 |

合计 **162 个知识点**，每个都可独立成一条视频。

每个知识点条目包含：**知识要点、易错点、生活情境素材、建议时长、难度**，便于判断是否适合做成一条视频。

## 口播稿结构

所有视频口播稿统一采用五段式：

| 段落 | 作用 | 建议占比 |
| --- | --- | --- |
| 1. 开场钩子 | 3 秒抓住注意力，抛出问题或生活情境 | ~10% |
| 2. 新知讲解 | 讲清概念与原理，配合画面演算 | ~40% |
| 3. 例题演示 | 一道由易到难的例题，边讲边算 | ~30% |
| 4. 易错提醒 | 点明学生最常见的错误 | ~10% |
| 5. 总结练习 | 一句话口诀 + 一道课后题 | ~10% |

详细框架见 [templates/script-template.md](templates/script-template.md)，写作规范见 [templates/writing-guide.md](templates/writing-guide.md)。

## 快速开始

1. 在 `knowledge/` 中选一个知识点；
2. 复制 `templates/script-template.md`，按年级和时长填写；
3. 参照 `examples/` 中的成稿校准语气与节奏；
4. 对着计时器念一遍，控制在目标时长 ±10% 以内。

## 写作原则

- **口语化**：出现在屏幕上的数学式子口播时读成完整的话。
- **不超纲**：只使用该年级及以前的知识，不用更高年级的方法解释。
- **具体化**：易错点要落到具体错误，不说「注意不要出错」。
- **短句节奏**：单句不超过 25 字，每 2～3 句一个停顿。
- **可预习可复习**：每条稿能独立看，不依赖前一条视频。

## 贡献

欢迎补充知识点、修正教材表述、提交新口播稿示例，见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可

内容依据公开教材知识点整理，采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh) 协议共享，可用于非商业用途。