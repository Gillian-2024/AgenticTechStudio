# AgenticTechStudio

用多个 AI Agent 分工协作，把计算机知识做成面向小白、有趣且讲得对的科普短视频。从排课、写剧本、核对事实到动画成片，每一步都由 Agent 完成，人只在三个节点审核。整个流水线和每次踩的坑都公开在这个仓库里。

**样片 01：插入排序**（48 秒）

![样片 01 片段预览（无声）](samples/01-insertion-sort/v4.4/preview.gif)

https://github.com/user-attachments/assets/d10df2fb-7a2c-4e20-aaba-bd4314350cec

[下载完整 MP4](samples/01-insertion-sort/v4.4/insertion-sort-v4.4.1.mp4) · [制作过程](samples/01-insertion-sort/README.md)

## 现在到哪了

| 项 | 状态 |
|---|---|
| 样片 01「插入排序」 | ✅ 定稿，可在线看 |
| 课程地图 | ✅ 13 季、100 集（[地图](curriculum/map.md)） |
| 第一季「计算机网络」 | 🟡 8 集剧本已过复核和人审，E06/E07 小修中；共用角色素材包已做好，接下来 8 集并行做动画（[大纲](curriculum/s01-network/outline.md)） |
| 第二季起 | ⏳ 未开始 |
| 技术练习：自建加密隧道，弄懂路由与加密原理 | ⏳ 未开始 |
| 速通补齐必要的技术基础 | ⏳ 未开始 |

## 怎么做的

**内容**：先按计算机学科排出课程（参照 ACM/IEEE CS2023），再到字节跳动 Seed 开源的 MGA 数据集里按知识点找现成的故事和比喻。MGA 里有大量把技术知识改写成冒险故事的文本，但原文也有错，只当素材用，不直接当剧本（[ADR-0003](decisions/0003-curriculum-first.md)）。

**画面**：动画全部由代码渲染（HTML/SVG），配音先行，动作踩在念到的字上。选这条路的理由见 [视频生成路线调研](research/video-generation-paths.md)。

**质量**：写的和查的永远不是同一个 Agent。剧本里每条事实说法都要对照一手来源（RFC、官方文档、教材）核实，再让一个 Agent 扮演小白复述，抓出容易误解的地方。

## 流水线

```mermaid
flowchart TB
    subgraph L1["① 课程规划 · 每季一次"]
        direction LR
        A1["列知识点<br/><small>临时 Agent</small>"] --> A3["对照素材<br/><small>临时 Agent</small>"]
        A2["抽样 MGA<br/><small>脚本</small>"] --> A3
        A3 --> A4["排课程地图<br/><small>临时 Agent</small>"]
        A4 --> A5["写季大纲<br/><small>临时 Agent</small>"]
        A5 --> A6["核对大纲<br/><small>复核员 Agent</small>"]
        A6 --> H1{"人审大纲"}
        H1 -- "否" --> A5
    end

    subgraph L2["② 剧本 · 每集一次"]
        direction LR
        B1["写剧本<br/><small>编剧 Agent</small>"] --> S1["配音 + 节奏检查<br/><small>脚本</small>"]
        S1 -- "不达标" --> B1
        S1 --> C1{"准确吗？讲得懂吗？<br/><small>复核员 Agent<br/>小白测试员 Agent</small>"}
        C1 -- "否：修一轮" --> B1
        C1 -- "是" --> H2{"人审剧本"}
        H2 -- "否" --> B1
    end

    subgraph L3["③ 画面与发布 · 每集一次"]
        direction LR
        D1["做动画、音效、封面<br/><small>动画师 Agent</small>"] --> C3{"验收通过？<br/><small>验收员 Agent</small>"}
        C3 -- "否：修一轮" --> D1
        C3 -- "是" --> D3["导出 MP4<br/><small>脚本</small>"]
        D3 --> H3{"人审视频"}
        H3 -- "否：微调" --> D1
        H3 -- "是" --> D4["发布<br/><small>主会话</small>"]
    end

    L1 ==>|大纲通过| L2
    L2 ==>|剧本通过| L3

    classDef agent fill:#e3edff,stroke:#3b6fd8,color:#1b2a4a
    classDef human fill:#ffe9c7,stroke:#e08a00,stroke-width:2px,color:#4a2c00
    classDef script fill:#f1f1f1,stroke:#999,stroke-dasharray:4 3,color:#333
    class A1,A3,A4,A5,A6,B1,C1,D1,C3 agent
    class H1,H2,H3 human
    class A2,S1,D3,D4 script
```

> **蓝色 = Agent，橙色 = 人审，灰色虚线 = 脚本或主会话。** 固定角色 Agent 定义在 [`.claude/agents/`](.claude/agents/)：编剧、复核员、小白测试员、动画师、验收员；写的和查的永远不是同一个 Agent。主会话负责编排：派 Agent、汇总、提交，需要人审时发一条带一键跳转链接的审核任务（[做法](docs/review-tasks.md)）。
>
> 图外规则：准确性关卡修一轮仍不过，退回季大纲重想；验收只修一轮；每集踩到的坑写回对应 skill 和验收清单。

各环节用到的工具：

| 环节 | 做什么 | 产物 | 工具 |
|---|---|---|---|
| 课程 | 列知识点、MGA 抽样、对照素材、排课程地图和季大纲 | `curriculum/`、`research/` | `scripts/mga_sample.py`、`scripts/map_topics.py` |
| 剧本 | 改编素材、开头 3 秒抛出认知反差 | 分镜表 `eNN.md` | `concept-explainer`、`hook-pacing` skill |
| 准确性 | 说法逐条核对一手来源，标比喻边界和简化；独立审查 + 小白复述 | 剧本内四张表 | `fact-gate` skill |
| 配音 | 配音先行，按实际时长排时间线，带逐字时间戳 | `timeline.json`、`voiceover.m4a` | `scripts/build_timeline.py`、`scripts/pacing_report.py`、`voice-beat-sync` skill |
| 动画 | 代码渲染 HTML 动画，动作踩在词上；配音效与封面 | `index.html`（确定性 `seek(t)`） | `character-rig` skill、[动画质量规范](research/motion-quality-spec.md) |
| 验收 | 验收员 Agent 截帧检查状态、字幕、节拍、瑕疵 | 缺陷清单 | `scripts/qa_check.js`、`scripts/keyframes.js` |
| 导出 | 逐帧截图 + ffmpeg 合成，嵌入封面 | MP4 | `scripts/render_frames.js` |

## 做了什么

| 日期 | 进展 |
|---|---|
| 11-24 | 立项；调研 MGA 数据集和视频生成路线，选定代码渲染；筛出首批 AI/CS 故事，选「插入排序」做样片（[MGA](research/mga-dataset.md)、[路线](research/video-generation-paths.md)、[筛选](research/mga-story-samples.md)） |
| 11-26 | 样片 01 迭代到 v3；沉淀讲解、配音节拍、角色骨架三个 skill 和验收脚本 |
| 11-30 | 样片 01 定稿（钩子、气口、音效、封面）；改为课程先行：132 个知识点、MGA 全量抽样对照、13 季课程地图；第一季 8 集剧本过事实复核和小白测试；新增 `hook-pacing`、`fact-gate` 两个 skill 和五个固定角色 Agent；人审接入任务清单（[知识点](research/curriculum-topics.md)、[抽样](research/mga-sampling.md)、[对照表](research/mga-topic-coverage.md)） |

## 想自己做一遍，可以怎么做

样片的完整渲染和验收步骤见 [样片 01](samples/01-insertion-sort/README.md)。素材从这些资料开始：

- 论文：[Reformulation for Pretraining Data Augmentation](https://arxiv.org/abs/2502.04235)（ICLR 2026）
- 数据集：[ByteDance-Seed/mga-fineweb-edu](https://huggingface.co/datasets/ByteDance-Seed/mga-fineweb-edu)（原名 MAGACorpus，ODC-By 许可）
- 筛选故事样本：`pip install pyarrow`，从数据集下载 parquet 分片，运行 `python scripts/filter_mga_stories.py <分片>.parquet --out picks.jsonl`

## 数据署名

本仓库引用的样本取自 MGA-FineWeb-Edu（ByteDance-Seed），上游为 FineWeb-Edu 与 Common Crawl，依 [ODC-By 1.0](https://opendatacommons.org/licenses/by/1-0/) 授权。引用内容经转述，原网页版权归各原作者所有；如原作者要求移除，请提 Issue。

## 仓库结构

```text
README.md            项目说明（本文件）
curriculum/          课程地图与各季大纲
decisions/           关键决策记录（ADR）
docs/                流程说明（人工审核任务）
research/            调研结论与动画质量规范
scripts/             筛选、配音时间线、渲染、验收脚本
assets/              可复用角色（mouse-rig、第一季素材包）与配音节拍工具
.claude/agents/      编剧、复核员、小白测试员、动画师、验收员五个角色
.claude/skills/      讲解方法、配音节拍、角色骨架、钩子节奏、准确性关卡五个 skill
samples/             样片（各版剧本与动画代码都保留；渲染视频只放定稿）
```
