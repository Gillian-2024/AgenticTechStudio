# ADR-0005: 基模分工——剧本用 DeepSeek v4.1-flash，动画用 MiniMax-M4

- 日期：2026-12-08
- 状态：accepted
- 决策人：gillian

## Y-Statement

在 agentic-tech-studio 全 Agent 流水线已搭好、需要给各角色指定基模的背景下，面对「哪家基模做剧本、哪家做动画」的问题，我们决定 **剧本用 DeepSeek v4.1-flash、动画用 MiniMax-M4**，而非全部用同一家或 Kimi，以取得更强的剧本事实核对与更好看的动态成片，接受两家模型入口不一致带来的工程成本。

## Context

流水线各角色（编剧、动画师）可跑在不同基模上。2026-12-08 做了一轮 e01「互联网」对比：三家基模（DeepSeek v4.1-flash / Kimi k3.1-pro / MiniMax-M4）各跑「剧本→时间线→动画→导图」全流水线，产出隔离在 `episodes/bench/`；随后固定剧本（DeepSeek 版）只换动画师，做纯画面对比。

- 剧本环节：DeepSeek 唯一真打开 RFC/MDN 一手原文、主动标注推断；Kimi 最精简；MiniMax 无联网、核对空转。
- 画面环节（同剧本）：静态抽帧看 Kimi 构图更满；但成片动态上 MiniMax 更好（密集岛链、镜头更活），最终由用户看片判定 MiniMax 胜出。
- MiniMax 在两次任务中都主动列出「与剧本/规范的偏差」清单，自曝短板。

## Decision

- **文本类工作（课程大纲、剧本、文书）默认 `streamlake/deepseek-v4.1-flash`**（2026-12-08 用户提出，与本轮实测一致：它事实核对最扎实，e03 主动下载并核对 6 篇 RFC）。
- 动画师角色默认 `minimax/MiniMax-M4`。
- **审查/复核类角色一律用 `moonshot/kimi-k3.1-pro`**（复核员、小白测试员、验收员）：DeepSeek 是文本产出方、MiniMax 是画面产出方，「写的和查的不能同一个 Agent」；Kimi 本轮未在任何环节当产出方，且剧本 40 次工具调用全一手核对、画面 qa 0 fail。
  - 未验证项：尚未单独测过「Kimi 复核 DeepSeek 剧本」的挑错质量，S02 先跑通，另开 Kimi vs MiniMax 同稿复核小对照后再定死。

## Consequences

- 正向：剧本事实核对最实；动态成片观感最好；实测路径可复现（`episodes/bench/`）。
- 负向：MiniMax 在 Mify 网关无原生 Claude Code 别名，需 headless 入口或 `haiku` 别名映射（已把 `ANTHROPIC_DEFAULT_HAIKU_MODEL` 指向 `minimax/MiniMax-M4`）；两家入口不同，一季生产要在主会话（DeepSeek）里外挂 headless（MiniMax）派动画师。
- 后续可能触发的 ADR：若更多集验证发现结论不稳，或某家发版后能力变化，重测并 supersede 本条。

## Sources

- 本仓库 bench 实测：`episodes/bench/{deepseek-v4.1-flash,kimi-k3.1-pro,minimax-m4}/e01/`（三家全流水线）、`episodes/bench/{kimi-anim__ds-script,minimax-anim__ds-script}/e01/`（固定剧本纯画面对比），成片 `/private/tmp/ats-render/out/bench-*.mp4`。
- 模型可用性与工具调用验证：Mify 网关 `api.llm.mioffice.cn/anthropic`，`claude -p --model <id>` 端到端各模型均通过 tool_use。
