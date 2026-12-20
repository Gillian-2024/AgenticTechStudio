# 选题到关注转化

由主会话按顺序调用角色，研究记录和真实数据留在仓库外。脚本只做离线检查和统计，不会启动模型、定时抓取或发布。

1. trend-researcher 查证热点。benchmark-analyst 提供可比较样本或明确缺口。两者都要保留来源。
2. content-planner 结合上一轮结论定一个问题和实验。screenwriter 写旁白与画面。novice-tester 先盲测再对照，fact-reviewer 独立核实。失败退回编剧。
3. 合并为单集 JSON，执行下列 review。它只检查字段、日期和审核结果，不判断事实真假。剧本确认后按[导演流程](directing.md)制作和独立审片。通过后仍须人工审核成片、标题、封面与发布时间。上一季实际收官前不发下一季。
4. 发布后由 growth-analyst 分平台整理快照并运行 report，回传下一轮策划。内容纠错优先于流量判断。

```sh
python3 scripts/editorial.py review episode.json
python3 scripts/editorial.py report snapshots.json
python3 -B -m unittest discover -s tests -p 'test_editorial.py'
```

演示数据仅说明格式。新闻用 kind=news，另填 url、observed、evidence 和 recheck_by（日期用 YYYY-MM-DD）。有配对时移除 gap，填写 strong 和 ordinary 两个对象，各含 creator、platform、url、observed、evidence、hook 和 payoff。

```json
{
 "trend":{"kind":"evergreen","angle":"速度单位","fallback":"同一份文件"},
 "comparison":{"gap":"没有同期配对","lesson":"先对照两个数字","limitation":"尚无效果证据"},
 "plan":{"question":"速度怎么差八倍","opening":"并排显示两个速度","demonstration":"八格装一盒","explanation":"八比特合一字节","counterexample":"网络开销还会降低实际速度","takeaway":"先看单位","follow_reason":"下一期看容量","metric":"每千播放关注","change":"先展示结果"},
 "novice":{"retelling":"单位不同","transfer":"每秒十六比特合多少字节","answer":"每秒两字节","passed":true,"blockers":[]},
 "facts_checked":true
}
```

按发布时间从早到晚输入。每个平台、集号、小时数仅一行。每千播放值为相应绝对数除以播放次数再乘一千。分母为零或分子缺失时返回 null。只用单条作品归因关注，不用账号净增替代。近五条在同平台同窗口取样，逐指标列有效条数和中位数。留存、纠错等额外字段原样保留。

```json
[{"platform":"demo","episode":"01","hours":24,"plays":500,"attributed_follows":3,"saves":8,"shares":2}]
```
