# AGENTS.md

本文件面向在本仓库工作的 AI 代理与新贡献者，约定仓库结构、写作约定与可用的技能配置。

## 仓库定位

人教版小学数学一至六年级知识点库 + 讲解视频口播稿模板。内容全部为 Markdown，没有构建步骤、没有依赖、没有测试。

## 目录

| 路径 | 内容 |
| --- | --- |
| `knowledge/grade-{1..6}.md` | 知识点库，每条含知识要点、易错点、生活情境素材、建议时长、难度 |
| `templates/` | 五段式口播稿模板与写作规范 |
| `examples/` | 成稿示例，作为风格标杆 |
| `docs/agents/` | 工程技能（to-tickets、triage、to-spec 等）所需的仓库约定 |

## 写作约定

- 中文正文，使用中文标点；中英文、数字与中文之间加空格。
- 知识点条目保持固定五要素，顺序不变。
- 口播稿严格走五段式：开场钩子 → 新知讲解 → 例题演示 → 易错提醒 → 总结练习。
- 只使用该年级及以前的知识解释，不超纲。
- 文件统一 LF 换行（见 `.gitattributes`）。

## Agent skills

### Issue tracker

Issues live as GitHub issues in `qwer120158285-netizen/primary-math-script`. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles use their default label strings (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.