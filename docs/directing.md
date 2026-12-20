# 从口播到视听审片

先定一个动作，让观众看到问题、跟着猜、看见实验怎样改变判断。保持角色造型和字幕安全框。对照前后变化时保留机位，观察局部差异时再靠近。镜头变化要有理由。

## 谁在什么时候做什么

| 阶段 | 执行人 | 交付与复核 |
|---|---|---|
| 剧本、人审和配音后 | [动画导演](../.claude/agents/animation-director.md) | 读台词、实际时间线和试验假设。写每镜的场景、证据、动作、转折和待答时间 |
| 交动画师前 | [表演导演](../.claude/agents/performance-director.md) | 在同一表补视线、道具起止位置和角色反应。自称“比特”。纯道具镜可不出场 |
| 交动画师前 | [声音导演](../.claude/agents/sound-designer.md) | 补音效动作、语气、音乐转折、留白。另写符合混音脚本的 music.json |
| 动画和混音 | 动画师 | 按时间线和导演表制作。检查动作三帧、静音可读性、揭晓前末帧。导出真实的 sfx.json |
| 配乐后 | [视听审片员](../.claude/agents/av-reviewer.md) | 先静音看，再闭眼听，再合看。与导演意图核对差异，给出实测时间和复验点。不参与该片创作 |
| 发布前 | 作者 | 看的是最终交付的带声音视频。待改内容先返工，重新审片 |

每集沿用一个目录，三个创作角色依次修改 `direction.json` 的各自字段。若重录台词，应重新生成时间线并复核所有关联声点。[季工作流](../.claude/workflows/README.md) 从第三季起在制作前接入导演表，混音后用 `stage: 'review'` 单独审片。也可以由主会话按表逐步执行，检查脚本只离线读取文件。

## 保留辨识度，避免套用同一集

- 动画导演先对照前一集的开头、主道具、验证方式和结尾。给出本集最能说明原理的动作。做截图题时可保留遮挡只换上下文，做数量换算时用同一批物件换数法，做空间不足时让两份文件在同一柜子里争位置。只有需要验证同一条件时才原样复用机位。
- [比特的动作组件](../assets/characters/bit/README.md)提供姿势、朝向和手部坐标。先试[动作样例](../assets/characters/bit/demo.html)，核实抓取前后物体位置。角色不必每镜在场。
- `music.json` 可用 `"rests":[[5.2,6.0],[12.1,13.5]]` 声明两次配乐留白，秒数以成片为准。拼接和交叉淡化完成后才撤乐，区间外各用 80 毫秒过渡，保留人声和动作音。原创完整混音已经包含配乐时，跳过换乐步骤，用 `media` 指向最终 MP4。将实际声点记录在 sfx.json。

## 复核节奏与交付音轨

保留 `pacing_report.py` 的完整输出。它按每镜从第一个词到最后一个词的跨度统计口播，句内停顿也会计入。逐项复听过快、过密或过长的区间。需要观众自己数或回答的镜头，写清要看什么、几秒后揭晓。不得将超限改记为通过。

原有导出命令仍使用旁白与动作音。已有完整混音时，执行 `sh scripts/export_mp4.sh frames final.m4a cover.png 155.319 final.mp4 --premixed`，示例秒数替换成实际片长。脚本核对 AAC、时长、综合响度和真峰值后原样封装音频。该片不再运行换乐脚本。复验时检查最终 MP4。

## 首帧和尾帧

新导演流程从分镜起在 direction.json 顶层维护 bookends。开场把具体冲突摆进第一帧，例如 AAA 能保存、牛牛却超出限制。不要先播固定片头。末镜按本集需要选择一种收尾，例如回到原题、给出可收藏的步骤、请观众换个条件试一次，或用前一件事引出下一集。动作、角色和声点一起结束，不要求每集念口号。导览要能找到集号，季终要能按题回看。

导演写首帧 first_frame、收尾动作 last_action、最终画面 last_frame 和目的 intent。声音导演核对 sound_mark，允许有意静音。片尾停留按画面信息量设计。确定时间线前试读一遍，确保不会挤压讲解。检查输出的 tail_seconds 从最后一句口播结束算到成片末尾，可能包括无口播镜头、动作和声音。

## 最小示例

示例为独立的三镜练习，展示同一画面先提问再揭晓。实际工程直接使用 `scripts/build_timeline.py` 输出的 `timeline.json`，不手工重写时间。每个镜号从 1 起按顺序对应。时间均为全片绝对秒数。

`timeline.json`

```json
{"total":9,"shots":[
  {"shot":1,"start":0,"end":3,"vo_start":0.1,"vo_end":2.7,"line":"下载怎么才十？"},
  {"shot":2,"start":3,"end":6,"vo_start":3.1,"vo_end":5,"line":"还有哪里不同？"},
  {"shot":3,"start":6,"end":9,"vo_start":6.1,"vo_end":8.8,"line":"看，是单位。"}
]}
```

`direction.json`

```json
{"bookends":{
  "first_frame":"下载窗的 10 MB/s 旁露出套餐的 80 Mb/s",
  "last_action":"比特把小写 b 与大写 B 圈出来",
  "last_frame":"账单与下载窗的数字同屏，两个单位保持高亮",
  "intent":"让观众再看下载窗口时先认单位",
  "sound_mark":"两次点按跟随高亮，末句留清楚"
},"shots":[
  {"shot":1,"scene":"书桌","framing":"中景","beat":"setup","action":"账单已在下载窗旁，比特把它推近","performance":"比特拿起听筒","sound":"纸张擦过桌面"},
  {"shot":2,"scene":"屏幕","framing":"特写","beat":"question","action":"两行数字对齐，最后一秒不揭晓","sound":"静音","hold":1},
  {"shot":3,"scene":"屏幕","framing":"特写","beat":"reveal","action":"保持对齐，只圈出 b 和 B","performance":"手指从数字滑到单位","sound":"轻点两次"}
]}
```

`sfx.json`

```json
{"paper":[0.33],"tap":[6.45,6.8]}
```

- 必填 `shot`、`scene`、`framing`、`action`。用一致的场景和景别名称，不要给同一机位起不同的名字来美化统计。
- 可补 `performance`、`sound` 和 `beat`。beat 可取 setup、demo（默认）、question、pause、reveal、reversal、resolve。pause 表示整镜无口播。sound 填“静音”或 silence 时，脚本会比对该镜是否仍触发音效。
- `hold` 由导演按答题难度指定，表示本镜口播结束至镜尾要留的秒数。整镜无口播时写 `silent: true` 到时间线。跨镜思考时间分别记录。剧本与可见答案先后仍须看画面。
- 音效也支持事件数组，例如 `[{"time":0.33,"type":"paper"}]`。秒数用 time 或 t，名称可用 type、kind、name、cue 或 pitch。给出 shot 时会核对镜号，给出绝对秒数 end 时还会检查拖尾是否进入后面的静音镜。音高只代表标识，不代表听感。

## 检查命令

在选定目录准备示例中的文件，从仓库根目录执行。检查计划仅需 Python 标准库，抽查成片另需本机 FFmpeg。

```sh
python3 scripts/director_check.py timeline.json direction.json
python3 scripts/director_check.py timeline.json direction.json --sfx sfx.json --json
python3 scripts/director_check.py timeline.json direction.json --sfx sfx.json --media final.mp4 --require-bookends --edge-dir review/frames --json
python3 -B -m unittest discover -s tests
node tests/test_director_workflow.js
node tests/test_bit_act.js
node tests/test_frame_audit.js
```

文件缺失、镜号错配、时间线错误、参数不合法或解码失败返回非零状态。平稳构图、节奏重复等创作线索只提示复看，不按镜头数量评分。保留教学对照需要的持续镜头。

| 报告字段 | 口径与用途 |
|---|---|
| bookends、edge_frames | 前者为导演计划与口播后可用秒数。指定 --edge-dir 时从主视频轨另取 first.png、last.png，忽略封面附件。审片员仍需检查文字、动作和声音。旧稿未提供计划时可省略 --require-bookends |
| longest_layout、longest_framing、longest_performance | 按持续秒数找最长连续同场景同景别、同景别或同一表演备注。来自导演表，无法证明动画已落实 |
| turns、notes | 提问、停顿、揭晓和反转的时间。对照计划与真实旁白尾隙，检查反转是否给出反应，或是否从头到尾同景别 |
| effects | 统计清单中的触发次数和所在镜号。同镜多声按一次占用计算，至少三镜有音效且镜号差全部相同时标注等距模式。复查是否有实际动作依据 |
| media.closest_pairs | 从实际竖屏成片每秒取 4 帧，灰度缩到 24×40，截中间第 7 到 28 行，比较相邻镜中点样本的像素绝对差均值。列最接近的三对，0 表示抽样相同。短镜可能采到同一帧，内容相似不一定构图相同 |
| media.mix_levels | 实际混音下采样至单声道 8 kHz，分别测相关镜头口播段和镜尾段 RMS dBFS。null 表示没有该时间段，-inf 表示数字零。数值包含背景音乐，不能据此判断咬字或替代全片 LUFS 检查 |

复审时把实际镜号、秒数、观众可能误解的点和修改动作交给相应角色。技术检查、模拟审片和真实留存数据要分开记录。不能将“处理完成”当成发布许可。
