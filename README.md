# AgenticTechStudio

用多个 AI Agent 分工协作，把计算机知识做成面向小白、有趣且讲得对的科普短视频。从排课、写剧本、核对事实到动画成片，每一步都由 Agent 完成，人只在三个节点审核。整个流水线和每次踩的坑都公开在这个仓库里。

**12-23 更新｜新版执行器已独立只读核对第三季 61/61 条已有预约。全季 72 个档期，另有 11 个待补排。** [查看全季安排](curriculum/s03-data-representation/outline.md) · [运行排期演练](docs/scheduling.md) · [查看导演与视听复审流程](docs/directing.md)

**样片 01：插入排序**（48 秒）

| 竖屏（1080×1920，各平台发布用） | 横屏（1920×1080） |
|:---:|:---:|
| <img src="samples/01-insertion-sort/v4.4-vertical/preview.gif" width="240" alt="样片 01 竖屏片段预览"> | <img src="samples/01-insertion-sort/v4.4/preview.gif" width="420" alt="样片 01 横屏片段预览"> |
| [下载竖屏 MP4](samples/01-insertion-sort/v4.4-vertical/insertion-sort-v4.4.1-vertical.mp4?raw=1) | [下载横屏 MP4](samples/01-insertion-sort/v4.4/insertion-sort-v4.4.1.mp4?raw=1) |

动图无声，完整版请下载 MP4。[制作过程](samples/01-insertion-sort/README.md)

## 从选题到涨粉复盘

[五个运营角色与可运行示例](docs/editorial.md) 覆盖热点查证、同账号作品对照、内容策划、小白复述和增长复盘。离线脚本检查交接数据，按平台比较发布后 24 和 72 小时的转化。

## 让镜头和声音讲清楚实验

[导演流程和离线检查](docs/directing.md)把角色动机、镜位、物体动作和声音记在同一条时间线上。例如，下载速度再次下降时，保留上次的机位让观众先发现变化，再切到比特重新伸向电话的手。配乐完成后可以对实际 MP4 抽样，找出值得回看的相邻镜和需要听审的答题间隙。

## 现在到哪了

| 项 | 状态 |
|---|---|
| 样片 01「插入排序」 | ✅ 定稿，可在线看 |
| 课程地图 | 初版规划 13 季、100 个核心知识点（[地图](curriculum/map.md)） |
| 第一季「计算机网络」 | ✅ 导览、8 集、番外、总结共 11 集定稿（[大纲](curriculum/s01-network/outline.md)） |
| 第二季「程序设计」 | ✅ 9 集正片、导览和总结共 11 集定稿并排期（[大纲](curriculum/s02-programming/outline.md) · [排期记录](episodes/bench/combo/s02-publish.md)） |
| 第三季「数据表示」 | 导览、打码番外、15 集正片和总结共 18 集定稿。计划 12 月 24 日双更，之后日更至 1 月 9 日，17 个旧档期已改期并核验（[全季安排与复盘表](curriculum/s03-data-representation/outline.md)） |
| 第四季起 | 见课程地图，尚未制作 |
| 技术练习：自建加密隧道，弄懂路由与加密原理 | ⏳ 未开始 |

### 四平台预约进度

12 月 23 日通过[只读核验](docs/scheduling.md#只读核对历史预约)扫描四个平台共 171 张作品卡片。视频号 18 条、B 站 15 条、抖音 14 条、小红书 14 条均与已有预约时间一致。此前小红书待复核的 11 条均显示定时发布。实际上线另查。

下一季复制[计划模板](docs/season.example.json)，按[操作指南](docs/scheduling.md)准备素材。用[整季入口](scripts/publish_season.js)离线预览、只读查重，再按批准的计划提交或等窗口补排。已实测线上只读核验，新版提交和改期未接管在途任务。

## 怎么做的

**每季结构**　每季有独立主题、导览和总结。第一季按 [最初的结构](decisions/0004-season-guide-and-recap.md) 验证制作流程，第二季换成程序设计，测试已有角色和动画组件能否复用。第三季开始按题目难度调整集数和时长，有需要时用两到三分钟把实验讲清楚。观众即使先刷到中间一集，也能看懂问题、看到验证、带走答案。

**第三季怎么选题**　第 01 集先用导览串起七组实验，第 02 集借微信截图打码解释 GPT 为什么可能猜中被遮住的字。第 03 集从“宽带 80，下载怎么才 10？”入手，用同一次下载讲清比特和字节。上线后按集对照观看、收藏、新增关注和评论里的纠错，决定哪些题目值得继续讲。[第三季大纲](curriculum/s03-data-representation/outline.md) 附有可复制的记录表和选题示例。

**内容**：先按计算机学科排出课程（参照 ACM/IEEE CS2023），再到字节跳动 Seed 开源的 MGA 数据集里按知识点找现成的故事和比喻。MGA 里有大量把技术知识改写成冒险故事的文本，但原文也有错，只当素材用，不直接当剧本（[ADR-0003](decisions/0003-curriculum-first.md)）。

**画面**：动画全部由代码渲染（HTML/SVG），配音先行，动作踩在念到的字上。从第一季起只出竖屏 1080×1920，B 站、抖音、视频号、小红书通用。选这条路的理由见 [视频生成路线调研](research/video-generation-paths.md)。

**质量**：写的和查的永远不是同一个 Agent。剧本里每条事实说法都要对照一手来源（RFC、官方文档、教材）核实，再让一个 Agent 扮演小白复述，抓出容易误解的地方。

## 角色 Agent：怎么分工的

角色不是凭空定的，参照了两套成熟的分工：

- **传统动画流水线**：前期（编剧、分镜、角色设计）→ 中期（原画、动画）→ 后期（合成、音效、渲染导出），各环节之间设检查和导演审片。
- **教育节目的「CTW 模式」**：《芝麻街》创作团队提出的做法，制作人和学科专家一起定课程大纲，片子播出前先拿给目标观众测试看不看得懂（形成性研究）。

两套分工里，凡是规则固定的环节交给脚本，凡是人要拍板的环节留给人，剩下需要判断的才设成 Agent。再按「最小必要」筛：一个职责要单独成为 Agent，必须是「查别人的产出」，或者「必须在隔离的信息下工作」，否则就合并或交给脚本。

| 传统分工 | 这里谁来做 | 为什么单独成角色 |
|---|---|---|
| 编剧 + 分镜 | 编剧 Agent | 产出方。剧本和分镜表是同一份文件，没必要拆 |
| 学科顾问 | 复核员 Agent | 查编剧的产出；写的人不能查自己 |
| 观众测试（CTW 形成性研究） | 小白测试员 Agent | 只能看旁白和画面两列，读过资料的角色测不出小白会怎么误解 |
| 动画导演 | animation-director | 确定观众每次要看什么证据，设计机位、停顿和反转 |
| 角色表演导演 | performance-director | 安排角色动机、视线、手与道具的连续动作 |
| 原画 + 动画 + 音效实现 | 动画师 Agent | 将导演表落实到画面和触发时间 |
| 检查 / 质检 | 验收员 Agent | 查动画师的产出 |
| 视听审片 | av-reviewer | 混音后独立听看，定位故事和声画是否兑现 |
| 声音导演 | sound-designer | 挑曲、定情绪和进出点要判断，动画师顾不过来；混音规则固定，交给脚本 |
| 配音、节奏检查、渲染导出 | 脚本 | 规则固定，不需要判断 |
| 制片（派活、汇总、提交） | 主会话 | 编排者，不产出内容 |
| 导演审片 | 人 | 大纲、剧本、成片三处拍板 |

角色定义在 [`.claude/agents/`](.claude/agents/)。协同方式：主会话按流水线派 Agent，能并行的并行（第一季 8 集同时开工，每集一个动画师、一个验收员）；产出方和检查方只通过文件交接，互相看不到对方的推理过程；人审通过飞书任务发出，带一键跳转链接，等待期间流水线继续做不依赖这次审核的工作。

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
        DA["动画导演 → 表演导演 → 声音导演"] --> DB["检查导演表和时间线"] --> D0["逐镜静帧自查<br/><small>动画师 Agent</small>"] --> D1["做动画、音效、封面<br/><small>动画师 Agent</small>"]
        D1 --> P3{"抽帧把关<br/><small>主会话</small>"}
        P3 -- "共性问题：先改规则" --> D0
        P3 -- "过" --> C3{"验收通过？<br/><small>验收员 Agent</small>"}
        C3 -- "否：修一轮" --> D1
        C3 -- "是" --> M1["选曲、编排配乐<br/><small>音乐音效师 Agent</small>"]
        M1 --> D3["混音 + 导出 MP4<br/><small>脚本</small>"]
        D3 --> DC["独立视听审片"] --> H3{"人审视频"}
        H3 -- "否：微调" --> D1
        H3 -- "是" --> D4["出发布包<br/><small>脚本</small>"]
        D4 --> S1A["按平台查重与核对预约窗口"]
        S1A --> S2A["新建或编辑原稿，校验年月日与时分"]
        S2A --> H4["复核计划指纹、锁定档期、授权提交"]
        H4 --> S3A{"管理页作品、审核状态和时间均通过？"}
        S3A -- 是 --> S4A["记录预约回执，待上线核验"]
        S3A -- 否 --> S5A["保留锁，复核原稿，禁止重投"]
    end

    L1 ==>|大纲通过| L2
    L2 ==>|剧本通过| L3

    classDef agent fill:#e3edff,stroke:#3b6fd8,color:#1b2a4a
    classDef human fill:#ffe9c7,stroke:#e08a00,stroke-width:2px,color:#4a2c00
    classDef script fill:#f1f1f1,stroke:#999,stroke-dasharray:4 3,color:#333
    class A1,A3,A4,A5,A6,B1,C1,DA,D0,D1,C3,M1,DC agent
    class H1,H2,H3,H4 human
    class A2,S1,DB,D3,D4,P3,S1A,S2A,S3A,S4A,S5A script
```

> **蓝色 = Agent，橙色 = 人审，灰色虚线 = 脚本或主会话。** 角色分工见上一节；人审任务的写法见 [docs/review-tasks.md](docs/review-tasks.md)。
>
> 图外规则：准确性关卡修一轮仍不过，退回季大纲重想；验收只修一轮；每集踩到的坑写回对应 skill 和验收清单。
>
> 画面三条（第一季返工后定下，参考 [代码 MV 制作 SOP](references/code-mv-sop.md)）：
> - **静帧先行**：动画师每写完一镜，截起始、中段、关键词三帧自查，镜头平移的结束帧单独看；全部镜头过了才渲视频。拼图只用当前版本的帧。
> - **抽帧把关在修复轮之前**：一批成片出来，主会话先用 `scripts/contact_sheet.js` 每集抽 12 帧看一遍。多集共有的问题（如构图）先改动画师规则再统一返工，不交给验收员逐集挑；只有单集问题才进入验收和修复轮。
> - **先修根因再加装饰**：共性问题先找根因、定规则，再逐集改。

各环节用到的工具：

| 环节 | 做什么 | 产物 | 工具 |
|---|---|---|---|
| 课程 | 列知识点、MGA 抽样、对照素材、排课程地图和季大纲 | `curriculum/`、`research/` | `scripts/mga_sample.py`、`scripts/map_topics.py` |
| 剧本 | 改编素材、开头 3 秒抛出认知反差 | 分镜表 `eNN.md` | `concept-explainer`、`hook-pacing` skill |
| 准确性 | 说法逐条核对一手来源，标比喻边界和简化；独立审查 + 小白复述 | 剧本内四张表 | `fact-gate` skill |
| 配音 | 配音先行，按实际时长排时间线，带逐字时间戳 | `timeline.json`、`voiceover.m4a` | `scripts/build_timeline.py`、`scripts/pacing_report.py`、`voice-beat-sync` skill |
| 导演 | 逐镜安排场景、景别、表演、声音与转折 | `direction.json`、复看片段 | `scripts/director_check.py` |
| 动画 | 代码渲染 HTML 动画，动作踩在词上；配音效与封面 | `index.html`（确定性 `seek(t)`） | `character-rig` skill、[动画质量规范](research/motion-quality-spec.md) |
| 验收 | 主会话先抽帧把关；验收员 Agent 截帧检查状态、字幕、节拍、瑕疵 | 联系表、缺陷清单 | `scripts/contact_sheet.js`、`scripts/qa_check.js`、`scripts/frame_audit.js`、`scripts/keyframes.js` |
| 配乐 | 每季一套免版税曲子（主题曲 + 讲解铺底），人声出来时音乐自动压低 | `music.json`、配乐版 MP4 | `scripts/music_probe.py`、`scripts/build_bgm.py`、`scripts/mix_bgm.sh`；曲子来源见 [assets/music/LICENSES.md](assets/music/LICENSES.md) |
| 导出 | 逐帧截图 + ffmpeg 合成，嵌入竖版封面；另出 16:9 和 4:3 横版封面（`scripts/cover_wide.js`），整条音轨固定增益到 -16 LUFS | MP4 | `scripts/render_frames.js`、`scripts/export_mp4.sh` |
| 导览 / 总结 | 每季首尾各一集；总结用正片原画面闪回 | `guide.md`、`recap.md` | `scripts/grab_frames.js`（从正片页面截片段） |
| 发布 | 按实际窗口补排，已有预约编辑原稿，提交后独立回读 | 发布包、计划与预约回执 | [排期决策](scripts/schedule.js) · [四平台操作说明](docs/scheduling.md) |

## 做了什么

| 日期 | 进展 |
|---|---|
| 11-24 | 立项；调研 MGA 数据集和视频生成路线，选定代码渲染；筛出首批 AI/CS 故事，选「插入排序」做样片（[MGA](research/mga-dataset.md)、[路线](research/video-generation-paths.md)、[筛选](research/mga-story-samples.md)） |
| 11-26 | 样片 01 迭代到 v3；沉淀讲解、配音节拍、角色骨架三个 skill 和验收脚本 |
| 11-30 | 样片 01 定稿（钩子、气口、音效、封面）；改为课程先行：132 个知识点、MGA 全量抽样对照、13 季课程地图；第一季 8 集剧本过事实复核和小白测试；新增 `hook-pacing`、`fact-gate` 两个 skill；参照传统动画分工和 CTW 模式定义五个角色 Agent，第一季 8 集并行开工做动画；人审接入任务清单；改为只出竖屏；第二季「程序设计」大纲完成（[知识点](research/curriculum-topics.md)、[抽样](research/mga-sampling.md)、[对照表](research/mga-topic-coverage.md)） |
| 12-01 | 样片 01 竖屏版定稿：字幕去标点并按语音分卡，画面居中、地板不再随镜头上下浮动，修掉镜头切换时的抖动；新增逐帧排版检查脚本 `frame_audit.js`；四个平台的个人号都没有官方发布接口，改为每集出发布包（`publish_pack.py`：成片、封面、四平台文案），人手动发；第一季 8 集 + 番外竖屏动画全部出片：9 集并行，中途发现整季构图偏小，改为「静帧先行 + 主会话先抽帧把关再进修复轮」后统一返工；导出改为固定增益加限幅；参考 [代码 MV 制作 SOP](references/code-mv-sop.md)；新增音乐音效师 Agent，第一季配上统一的背景音乐（主题曲 + 讲解铺底，Pixabay 免版税）；每季新增导览和总结两集（先给地图、后做复习），第一季这两集开始制作 |
| 12-02 | 封面交付改为三种比例：竖版 9:16 加横版 16:9、4:3（B 站投稿两种都必填），新增 `cover_wide.js`，第一季 11 集补齐；总结集去掉页面里自画的季角标（和 `series_badge.sh` 叠在一起）；B 站投稿开始半自动：四个平台都有半自动脚本（`publish_bili.js`、`publish_xhs.js`、`publish_douyin.js`、`publish_wxchannels.js`）：后台标签页里填完全部字段和定时，停在发布按钮前由人点；第一季 11 集排在 12-03 到 12-13，每天小红书 12:00、其余三平台 20:00；标签改为先相关、再按 B 站热度挑，平台活动一并参加（`docs/publish-tags.md`） |
| 12-03 | 第一季「计算机网络」开播：11 集排到 12-03 到 12-13（小红书 12:00、其余 20:00 定时）；发布脚本按平台落地字段（合集、AI 声明、定时、SRT、三比例封面） |
| 12-09 | 第一季人审后十天修复：图层 z 序、景别突变、点击帧、封面集号、内嵌封面重复、响度校准到 -16 LUFS；沉淀「动作连续性硬项」进动画师、帧哈希静止和图层/景别专项进验收员 |
| 12-13 | 第二季「程序设计」全部定稿：9 集正片 + 导览 + 总结，11 集排到 12-14 到 12-23（导览 12-14 10:00 全平台、每日一集、总结 12-23 12:00）；新增合集封面 1:1（`s02-collection-cover-1x1.png`）；四个发布脚本按第二季合集名适配，修 B 站分区单级显示 / 创作声明下拉 leave 动画 / 标签加话题上限 10，修视频号短标题字符限制（不认「」和逗号、≤16 字）；`final/` 按季分两个文件夹；流水线沉淀两条硬规则：每季必含导览和总结（大纲没列也补）、发布后必须逐一核对平台实际显示的封面（`episodes/bench/combo/s02-publish.md`） |
| 12-20 | 更新第二季制作进度。第三季加入独立问题卡、复验步骤和发布后复盘，按首批反馈调整后续集数。 |
| 12-21 | 第三季 18 集审片完成，进入四平台排期。[制作流水线](.claude/workflows/season-animate.js) 接入动画、表演和声音导演，新增[角色动作库](assets/characters/bit/README.md)、[导演表检查](scripts/director_check.py)和[成片抽帧复审](scripts/frame_audit.js)。 |
| 12-22 | [四平台排期](docs/scheduling.md)接入整季计划、首日双更、日更改期、跨年选月和窗口补排。加入原稿识别、提交前持久锁、断点核验与异常暂停，补充[回执测试](tests/test_publishing.js)和[日历测试](tests/test_publish_calendar.js)。 |
| 12-23 | [整季执行器](scripts/publish_season.js)支持直接核验旧回执，修复账号识别、滚动加载、分页及双时间字段识别，保留历史同名卡片并拦截目标歧义。[测试](tests/test_receipts.js) |

## 想自己做一遍，可以怎么做

样片的完整渲染和验收步骤见 [样片 01](samples/01-insertion-sort/README.md)。素材从这些资料开始：

- 论文：[Reformulation for Pretraining Data Augmentation](https://arxiv.org/abs/2502.04235)（ICLR 2026）
- 数据集：[ByteDance-Seed/mga-fineweb-edu](https://huggingface.co/datasets/ByteDance-Seed/mga-fineweb-edu)（原名 MAGACorpus，ODC-By 许可）
- 筛选故事样本：`pip install pyarrow`，从数据集下载 parquet 分片，运行 `python scripts/filter_mga_stories.py <分片>.parquet --out picks.jsonl`

## 参考

- 动画流水线分工：[The Animation School: Careers in Animation](https://theanimationschool.co.za/blog/careers-in-animation)、[Short Film Central: Animation Production Pipeline](https://www.shortfilmcentral.com/what-is-the-animation-production-pipeline)
- CTW 模式：[Wikipedia: Sesame Street research](https://en.wikipedia.org/wiki/Sesame_Street_research)、[The First Year of Sesame Street: The Formative Research（ERIC）](https://files.eric.ed.gov/fulltext/ED047822.pdf)

## 数据署名

本仓库引用的样本取自 MGA-FineWeb-Edu（ByteDance-Seed），上游为 FineWeb-Edu 与 Common Crawl，依 [ODC-By 1.0](https://opendatacommons.org/licenses/by/1-0/) 授权。引用内容经转述，原网页版权归各原作者所有；如原作者要求移除，请提 Issue。

## 仓库结构

```text
README.md            项目说明（本文件）
curriculum/          课程地图与各季大纲
decisions/           关键决策记录（ADR）
docs/                流程说明（人工审核任务、封面规则、标签和活动）
research/            调研结论与动画质量规范
scripts/             筛选、配音时间线、渲染、验收脚本
assets/              可复用角色（mouse-rig、第一季素材包）、配音节拍工具、背景音乐许可记录（音频文件不入库）
.claude/agents/      编剧、复核员、小白测试员、动画师、验收员、音乐音效师六个角色
.claude/skills/      讲解方法、配音节拍、角色骨架、钩子节奏、准确性关卡五个 skill
samples/             样片（各版剧本与动画代码都保留；渲染视频只放定稿）
```
