# AgenticTechStudio

拿开源数据集里的现成故事当剧本，让 AI 从剧本一路做到成片，产出一组面向小白、有趣的 AI / 计算机科普短视频。主打一个全 AI Native 流程的跑通（决策记录见 [ADR-0002](decisions/0002-ai-native-pipeline-as-core.md)）。

**样片 01：插入排序**（48 秒）

![样片 01 片段预览（无声）](samples/01-insertion-sort/v4.4/preview.gif)

https://github.com/user-attachments/assets/d10df2fb-7a2c-4e20-aaba-bd4314350cec

[下载完整 MP4](samples/01-insertion-sort/v4.4/insertion-sort-v4.4.1.mp4) · [制作过程](samples/01-insertion-sort/README.md)

## 在做什么

字节跳动 Seed 开源的 MGA 数据集里，有大量把技术知识改写成冒险故事的文本。比如「主人公闯进电脑内部，每一层内存就是一道关卡」。

我把这些故事当作现成剧本，交给多个前沿大模型分工：改写剧本、设计画面、生成视频、配音合成。我只负责定方向和验收。过程全部公开在这个仓库里。

## 顺带摸清的事

为了把流程跑通，过程中顺带弄明白了这些：

- **素材从哪来**：MGA 为什么要把同一篇文章改写成故事、问答、教案等多种版本（一种给大模型扩充训练数据的方法）。[调研](research/mga-dataset.md)
- **素材能不能用**：从 24 万行里筛出 1,021 条 AI / 计算机主题的故事，并核清了许可证要求。故事模板化，要重写才能当剧本。[筛选](research/mga-story-samples.md)
- **模型怎么分工**：哪些画面交给视频模型直接生成，哪些让模型写代码渲染，各家的价格和能力差异。结论是代码渲染为主、视频模型点缀。[调研](research/video-generation-paths.md)
- **环境怎么搭**：自己在服务器上搭一条加密隧道，弄懂网络路由和加密的原理。（进行中）

## 做了什么

| 日期 | 进展 |
|---|---|
| 11-24 | 立项；核对 MGA 数据集（[调研](research/mga-dataset.md)）、选定代码渲染路线（[调研](research/video-generation-paths.md)）；筛出 1,021 条 AI/CS 故事，选「插入排序」做首条样片（[筛选](research/mga-story-samples.md)） |
| 11-26 | 样片 01 迭代到 v3（[样片](samples/01-insertion-sort/README.md)）；沉淀讲解、配音节拍、角色骨架三个 skill 和验收脚本 |
| 11-30 | 新增开头钩子 skill `hook-pacing` 与节奏检查脚本；样片 01 定稿 v4.4.1：开头第一句抛反差、段落间留气口、加音效和封面，演示改为「出列—右挪—插入」，成片可在线看（[看片](samples/01-insertion-sort/README.md)）；转向课程先行：列出 132 个知识点，从 MGA 全部 1000 个分片均匀抽样筛出 5,709 条故事，逐个知识点标注素材「现成 / 可迁移 / 缺失」（[知识点](research/curriculum-topics.md)、[抽样](research/mga-sampling.md)、[对照表](research/mga-topic-coverage.md)）；排出 13 季 100 集课程地图，写好第一季「计算机网络」8 集大纲，主角定名小老鼠「比特」；第一季 46 条事实说法逐条对照 RFC 等一手来源核实，改 7 处措辞；新增准确性关卡 `fact-gate` skill，画出全流程图；第一季 8 集剧本初稿完成，过独立复核和小白复述测试；定义编剧、复核员、小白测试员、动画师、验收员五个固定角色；人工审核接入任务清单，每条带一键跳转链接（[地图](curriculum/map.md)、[S01](curriculum/s01-network/outline.md)、[核对](curriculum/s01-network/fact-check.md)） |

正在进行：

- [ ] 第一季：8 集剧本待人审；E06/E07 二次复核中；之后 8 集并行做动画，季末加番外「按下回车之后」
- [ ] 技术练习：自己在服务器上搭一条加密隧道，弄懂路由与加密原理
- [ ] 速通补齐必要的技术基础

## 流水线

```mermaid
flowchart TB
    subgraph L1["① 课程规划 · 每季一次"]
        direction LR
        A1["列知识点<br/><small>132 个</small>"] --> A3["对照素材<br/><small>现成 / 迁移 / 缺失</small>"]
        A2["抽样 MGA<br/><small>5,709 条故事</small>"] --> A3
        A3 --> A4["排课程地图<br/><small>13 季</small>"]
        A4 --> A5["写季大纲<br/><small>钩子 · 比喻 · 术语</small>"]
        A5 --> A6["核对大纲<br/><small>RFC 等一手来源</small>"]
    end

    subgraph L2["② 剧本与配音 · 每集一次"]
        direction LR
        B1["写剧本<br/><small>screenwriter</small>"] --> C1{"准确吗？<br/><small>fact-reviewer + novice-tester</small>"}
        C1 -- "否：改措辞" --> B1
        C1 -- "是" --> B2["生成配音<br/><small>build_timeline.py</small>"]
        B2 --> C2{"节奏达标？<br/><small>pacing_report.py</small>"}
        C2 -- "否" --> B1
    end

    subgraph L3["③ 画面与发布 · 每集一次"]
        direction LR
        D1["做动画<br/><small>animator</small>"] --> D2["配音效与封面"]
        D2 --> C3{"验收通过？<br/><small>qa-inspector</small>"}
        C3 -- "否：修一轮" --> D1
        C3 -- "是" --> D3["导出 MP4"]
        D3 --> C4{"人工审视频<br/><small>审核任务</small>"}
        C4 -- "否：微调" --> D1
        C4 -- "是" --> D4["发布"]
    end

    L1 ==>|大纲定稿| L2
    L2 ==>|节奏达标| L3
```

> 小字是负责的角色（定义在 `.claude/agents/`）或脚本；写的和查的永远不是同一个角色。主会话负责派活、汇总、提交，需要人审的环节发审核任务，带一键跳转链接（[做法](docs/review-tasks.md)）。
>
> 图外规则：准确性关卡修一轮仍不过，退回季大纲重想；验收只修一轮；每集踩到的坑写回对应 skill 和验收清单。

| 环节 | 做什么 | 产物 | 工具 |
|---|---|---|---|
| 课程 | 列知识点、MGA 抽样、对照素材、排课程地图和季大纲 | `curriculum/`、`research/` | `scripts/mga_sample.py`、`scripts/map_topics.py` |
| 剧本 | 改编素材、开头 3 秒抛出认知反差 | `script-vN.md` 分镜表 | `concept-explainer`、`hook-pacing` skill |
| 准确性 | 说法逐条核对一手来源，标比喻边界和简化；独立审查 + 小白复述 | 剧本内四张表 | `fact-gate` skill |
| 配音 | 配音先行，按实际时长排时间线，带逐字时间戳 | `timeline.json`、`voiceover.m4a` | `scripts/build_timeline.py`、`scripts/pacing_report.py`、`voice-beat-sync` skill |
| 动画 | 代码渲染 HTML 动画，动作踩在词上；配音效与封面 | `index.html`（确定性 `seek(t)`） | `character-rig` skill、[动画质量规范](research/motion-quality-spec.md) |
| 验收 | 由动画以外的角色检查：状态、字幕、节拍、截图 | `qa-report.json` | `scripts/qa_check.js`、`scripts/keyframes.js` |
| 导出 | 逐帧截图 + ffmpeg 合成，嵌入封面 | MP4 | `scripts/render_frames.js` |

验收只修一轮，不做无限打磨。每轮踩到的坑都写回规范的验收清单。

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
assets/              可复用角色（mouse-rig）与配音节拍工具
.claude/agents/      编剧、复核员、小白测试员、动画师、验收员五个角色
.claude/skills/      讲解方法、配音节拍、角色骨架、钩子节奏、准确性关卡五个 skill
samples/             样片（剧本、动画、配音）
```

每条样片的定稿 MP4 放在样片目录里，README 顶部有预览动图和播放器；中间版本不进仓库，可按样片 README 的命令自行渲染。
