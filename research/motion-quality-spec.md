# 动画质量规范（v1，2026-11-26）

动画 Agent 写代码时必须遵守，验收 Agent 按「验收清单」逐条检查。

来源：OpenDesign（commit `5fdcc3d`）的 `design-templates/hyperframes/`、`skills/motion-design/`，以及 vibe-motion 的 `disney-animation-rule-skill`。规则为摘要转述，括号内是出处。

## 1. 时间线

- 画面跟配音走：每个镜头的起止时间读 `timeline.json`，不在代码里写死秒数。
- 关键动作踩在词上：用 `timeline.json` 的逐字时间戳（`words`）对齐，不把一句平均切分。做法见 `.claude/skills/voice-beat-sync`。
- 每个镜头分三段：入场（前 30%）、停留（中间 40%，只留一个轻微的环境动效）、收束（后 30%）。（hyperframes motion-principles）
- 第一个动作延后 0.1–0.3 秒开始，不从镜头第 0 秒起。（同上）
- 最慢的镜头节奏至少是最快镜头的 3 倍慢；不要所有动作都用 0.4–0.5 秒。（同上）
- 片头钩子段与全片节奏的量化指标（首句起声、句间停顿、画面变化间隔、语速、人声占比）见 `.claude/skills/hook-pacing`。

## 2. 动作

- 角色动作分阶段：预备（下蹲）→ 起跳 → 越过 → 落地挤压 → 回弹稳住。挤压只出现在加速和落地附近，不持续存在。（Disney skill）
- 次级动作晚于主动作开始、晚于主动作停下：牌子比身体晚半拍，尾巴最后甩停。（Disney skill）
- 缓动方向：入场用 out，离场用 in，两个位置之间用 inOut；不对所有属性用同一个线性进度。（hyperframes、Disney skill）
- 快动作必须有预备和回落；有生命的东西走弧线，机械的东西走直线。（motion-design）
- 讲解时先让对象出现，再让它变化；关系变化时标签不消失。（motion-design）
- 全片有一个贯穿的对象（这里是那排小老鼠），避免变成一张张互不相关的字卡。（motion-design）

## 3. 镜头与转场

- 镜头之间必须有转场；转场本身就是离场，最后一个镜头除外。（hyperframes）
- 比较时推近到两只老鼠；连续交换时镜头跟随主角横移；镜头运动 0.9–1.8 秒，inOut。
- 转场带含义：交叉淡化表示「接着讲」，硬切表示「注意」。（hyperframes motion-principles）

## 4. 画面

- 每帧至少 3 层：背景（带 2–5 个缓慢呼吸的装饰物）、主体、强调元素。静止的装饰物显得死。（hyperframes house-style）
- 一个强调色；背景全片一致；不用纯黑纯白；不用全屏线性渐变（编码后有色带）。（house-style）
- 字号下限：标题 60px，正文 20px，数字标签 16px；数字用等宽数字。（house-style）
- 不要：渐变文字、全部居中堆叠、emoji 当图标、紫蓝渐变。（house-style、anti-ai-slop）

## 5. 确定性（渲染必需）

- 所有画面状态是时间的纯函数：`state = f(t)`；`window.seek(t)` 调用后停止自动播放，只渲染 t 时刻。
- 不用 `Date.now`、不用不带种子的随机数，不依赖上一帧的状态。
- 必须暴露 `window.__state(t)`，返回 t 时刻的业务状态（如 `{order:[...]}`），供验收程序核对。（样片 01 v2 漏了这条，导致首轮只能看图核对）

## 验收清单

验收 Agent 只抽查一轮，最多修一次（motion-design 的「有限验收」）：

1. 程序检查：每个镜头的数组状态与分镜一致；字幕与 `timeline.json` 的旁白一致；无控制台报错。
2. 截图检查：开头、每次交换的落地瞬间、结尾，共不超过 12 帧，必须真看图：有无遮挡、溢出、文字压住角色。
3. 动作检查：交换镜头截「预备、空中、落地」三帧，确认有下蹲、弧线和挤压。
4. 音画检查：每句旁白念到的数字出现时，画面上正在处理那个数字。
5. 判缺陷前先对照 `timeline.json`：截图落在镜头之间的转场里时，元素滑出画面属于正常离场，不算缺陷。（样片 01 v3 曾把转场误判为「队伍跑偏」）
6. 验收由动画 Agent 以外的角色执行，并截满清单要求的时刻，不只抽几帧。（样片 01 v2、v3 中，动画 Agent 自检都漏掉了缺陷）
7. 节奏检查：`python scripts/pacing_report.py <timeline.json>` 输出首句起声、句间停顿、语速、人声占比，对照 hook-pacing §2。

## 画幅（2026-11-30 起）

所有新片只出竖屏 1080×1920（9:16），B 站、抖音、视频号、小红书通用。平台 UI 遮挡区取多家来源中最严的值：上 200px（状态栏、关注/推荐切换）、下 460px（账号名、文案、进度条）、右 190px（点赞评论分享列）、左 60px 缓冲。字幕、标题、关键数字和文字标签只放在 x 60–890、y 200–1460 的安全框里，字幕底边不低于 1440px。安全框只约束文字，不约束构图：背景和场景铺满全画面（含遮挡区），构图以画面正中 x=540 对称，主体放在 y 400–1300、占宽度约 80%，下方用地面或场景延伸填满。各平台 UI 会改版，数值是起点。

来源：[竖屏安全区预算表](https://www.databrush.com/article.php?id=571)（抖音实测，下 461px、右 194px）、[TikTok 安全区指南 2026](https://brandeal.ai/zh/blog/tiktok-safe-zone-guide)、[抖音/视频号封面安全区](https://jiangren.com.au/learn/ai-image/gpt-image-2-douyin-tiktok)。渲染脚本默认竖屏，旧横屏样片用 `VIDEO_SIZE=1920x1080` 重渲。

## 字幕（2026-11-30 起）

短视频字幕的原则是省空间、提阅读速度、不添乱。

- **去掉** 。，、；：。停顿处用一个空格，或者在停顿处切成下一张字幕卡。
- **保留** ？！…（语气、未说完）、《》“”（片名、引用）、·（外文名）、—（打断、转折）。
- **竖屏每张卡一行**，不超过 14 个字，在停顿处断开。一句话太长就拆成连续几张卡，每张只在自己那段话念的时候显示，不出现第三行。
- 字幕卡由 `scripts/subtitles.py` 按逐字时间戳生成，写进 `timeline.json` 每镜的 `subs`；动画只读 `subs`，不直接显示旁白原文 `line`。
- 避开会被播放器当成标签或转义的字符：`< > \`。

来源：[中文字幕格式规范（优达学城字幕组）](https://github.com/udacity-china-translation/srt-translation-2017-07-Vanhesling/blob/master/tools/%E4%B8%AD%E6%96%87%E5%AD%97%E5%B9%95%E6%A0%BC%E5%BC%8F%E8%A7%84%E8%8C%83.md)（行中不留逗号、行尾不留句号、逗号用空格代替）、[中文字幕风格表（Taption，参照 Netflix 指南）](https://www.taption.com/blog/zh-CN/traditional-chinese-subtitle-style-guide-zh-CN)（不用句号、9:16 单行 12 字左右）。

## 响度（2026-11-30 起）

国内平台都没有公开响度规范，业内通行做法是整片 -16 LUFS 左右、真峰值不超过 -1 dBTP。导出 MP4 时用 ffmpeg `loudnorm=I=-16:TP=-1.5:LRA=11` 做两遍规范化。样片 01 v4.4.1 实测 -22.3 LUFS，偏小。

来源：[流媒体响度归一化技术参考](https://mazufa.com/zh/loudness-reference)（国内平台未公布规范）、EBU R128 / ITU-R BS.1770。
