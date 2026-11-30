# ADR-0003: 课程先行，MGA 退为素材库

- 日期：2026-11-30
- 状态：accepted（修订 [ADR-0002](0002-ai-native-pipeline-as-core.md) 的素材定位）
- 决策人：Gillian

## Y-Statement

In the context of 做成体系的小白计算机科普视频, facing「拿现成故事当剧本」只能做出零散单条、选题由手头素材决定, we decided 先按计算机学科排课程地图、再到 MGA 里按知识点取材 over 继续故事先行, to achieve 一组前后衔接、知识准确的系列课, accepting 缺素材的知识点要自己写，且每集多一道准确性关卡。

## Context

样片 01 跑通了单集流程。做第二条之前发现：故事先行的选题是随机的，前后集接不上；MGA 原文也有事实错误（抽读中发现浮点误差示例写错），不能直接用。

## Decision

- 流水线前面加「课程规划」层：知识点清单 → MGA 抽样对照 → 课程地图 → 季大纲 → 大纲核对 → 人审。
- MGA 按知识点标「现成 / 可迁移 / 缺失」，只作素材和比喻来源。
- 每集剧本过 `fact-gate`：说法逐条核对一手来源，独立复核 + 小白复述测试。
- ADR-0002 的核心（跑通全 AI Native 流程）不变。

## Consequences

- 正向：系列有先后依赖和统一角色；讲错的概率下降。
- 负向：每集多两个审查 Agent；大模型等缺素材的季要自写。

## Sources

- 课程体系参照 ACM/IEEE CS2023，见 [research/curriculum-topics.md](../research/curriculum-topics.md)
- 素材覆盖数据见 [research/mga-topic-coverage.md](../research/mga-topic-coverage.md)
