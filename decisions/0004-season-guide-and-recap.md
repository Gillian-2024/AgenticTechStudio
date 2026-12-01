# ADR-0004: 每季加一集导览和一集总结

- 日期：2026-12-01
- 状态：accepted
- 决策人：项目负责人

## Y-Statement

In the context of 每季 8 集单点知识 + 1 集番外串联, facing 观众不知道这一季能学到什么、看完也没有一个复习收口, we decided 每季开头加一集「导览」、番外之后加一集「总结」 over 只靠番外串联, to achieve 先给地图、后给复盘，看完真的学明白, accepting 每季多做 2 集、总结集依赖正片定稿后才能做.

## Context

第一季做完后发现：正片每集只讲一个点，番外按真实流程把各集串成一条链，但缺两样东西。一是开播前没有「这季讲什么、角色各代表什么」的地图，新观众从中间某集进来看不懂比喻；二是番外讲的是流程，不是复习，看完没有「我学会了哪几样」的清单。教育节目的通行做法是开头给学习目标（advance organizer），结尾做检索式回顾（retrieval practice）。

## Decision

每季固定 10 集结构：**导览 → 正片 8 集 → 番外 → 总结**。

- **导览**（约 60 秒）：主角和每个配角「是谁、代表什么概念」逐个亮相；这一季能学到的 8 个知识点按集排成一条路；最后一句告诉观众从第 1 集看起。只介绍，不讲原理。
- **总结**（约 90 秒）：按集闪回正片原片段（真实画面，不重画），每个知识点配一张「重点卡」（一句话 + 一个关键词）；中间留 2 个「你还记得吗」停顿让观众自己先想；结尾是一张全季知识卡总图，观众可截图保存。
- 导览在正片之前发，总结在番外之后发；两集都用季角标「第一季·导览」「第一季·总结」，定稿和正片一样放进 `final/`。

## Consequences

- 正向：新观众从导览进入就有完整地图；总结集本身就是可收藏的复习卡，适合小红书和 B 站收藏。
- 负向：每季多 2 集制作量；总结集的闪回依赖正片定稿，正片返修后要重抽片段。
- 后续：总结的「重点卡」与发布文案的知识点标题共用同一套措辞，避免两处说法不一。

## Sources

- Ausubel, D. P. (1960). The use of advance organizers in the learning and retention of meaningful verbal material. *Journal of Educational Psychology*, 51(5), 267–272.（教育心理学经典文献，本次未在线打开原文）
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science*, 17(3), 249–255. https://pubmed.ncbi.nlm.nih.gov/16507066 （2026-12-01 核对）
