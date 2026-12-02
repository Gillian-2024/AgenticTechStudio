export const meta = {
  name: 'season-animate',
  description: '一季动画两段式生产：第一段并行做动画（门禁 + 重试）；主会话抽帧把关后，第二段验收 → 修一轮 → 导出 → 复验',
  phases: [{ title: 'Animate' }, { title: 'Inspect' }, { title: 'Fix+Export' }],
}
// args（Workflow 的 args 参数）：
//   season:  'S01'                         季号，只用于提示词
//   slug:    's01-network'                  episodes/ 和 curriculum/ 下的目录名
//   episodes:['01','02',...,'sp']           本次要跑的集
//   stage:   'animate' | 'finish'           animate=只做第一段；finish=第二段
//   notes:   { '01': '主会话抽帧看到的问题…' } finish 阶段每集的定向说明（可选）
//   ref:     参照片目录，默认样片 01 竖屏版
// 用法：先 stage:'animate' 跑，主会话用 scripts/contact_sheet.js 每集抽帧把关；
// 多集共有问题先改 .claude/agents/animator.md 再重跑 animate；只剩单集问题时跑 stage:'finish'。
const A = args || {}
const ROOT = A.root || '.'   // 仓库根目录，默认为当前工作目录（在仓库根运行）；可用 args.root 覆盖
const NP = 'NODE_PATH=$HOME/.cache/ats-tools/node_modules'
const SLUG = A.slug
const REF = A.ref || 'samples/01-insertion-sort/v4.4-vertical/'
const name = e => (e === 'sp' ? 'sp' : 'e' + e)
const dir = e => `episodes/${SLUG}/${name(e)}`
const script = e => `curriculum/${SLUG}/${name(e)}.md`
const out = e => `/private/tmp/ats-render/out/${SLUG.split('-')[0]}-${name(e)}.mp4`
const label = e => (e === 'sp' ? '番外' : '第 ' + e + ' 集')

const RULES = e => `仓库根目录：${ROOT}（所有命令在这里跑）。先完整读 .claude/agents/animator.md，里面的构图下限、静帧先行、分段写代码、导出方式都要照做。
参照片：${REF}（src/ 是结构模板）。
- 剧本：${script(e)}
- 配音时间线：${dir(e)}/timeline.json（时长以它为准，不得修改），配音 voiceover.m4a 在同一目录
- 产出目录：${dir(e)}/，源文件放 src/js/NN-*.js
- 素材包和角色表见 curriculum/${SLUG}/outline.md 和 assets/
示例地址只用文档专用值（203.0.113.x、198.51.100.x、192.0.2.x、192.168.x.x、example.com），不出现任何真实公司域名或公网 IP。
临时帧和截图放 /tmp，用完立刻删；浏览器单条命令内开关，不常驻。不要做 git 提交。`

const GATE = e => `cd ${ROOT} && test -f ${dir(e)}/index.html && ${NP} node scripts/qa_check.js ${dir(e)}/index.html ${dir(e)}/timeline.json /tmp/gate-${e} >/dev/null; echo "gate=$?"; rm -rf /tmp/gate-${e}`

async function animate(e) {
  for (let k = 0; k < 3; k++) {
    const rep = await agent(`你的角色是 animator（动画师）。本次做 ${A.season} ${label(e)}。${k ? '上一次尝试中断，src/ 里可能有残留文件，先看再续写，缺什么补什么。' : ''}
${RULES(e)}
封面主标题用集名，副标题用钩子句。每写完一镜：保存、跑 build.py、截三帧自查。
自检：${NP} node scripts/qa_check.js ${dir(e)}/index.html ${dir(e)}/timeline.json /tmp/qa-${e}；${NP} node scripts/frame_audit.js ${dir(e)}/index.html <时长> /tmp/audit-${e} 0.1，除画外待命元素和背景外清零。
这一段不导出 MP4。汇报：文件路径、qa 结果、frame_audit 剩余项、遗留问题。`, { label: `animator:${e}#${k}`, phase: 'Animate' })
    const g = await agent(`只运行这条命令并原样回复最后一行输出，不做别的：\n${GATE(e)}`, { label: `gate:${e}#${k}`, phase: 'Animate' })
    if (String(g).includes('gate=0')) return { e, status: 'built', report: String(rep).slice(0, 1500) }
  }
  return { e, status: 'blocker', why: '动画师 3 次都没产出可用 index.html' }
}

const inspect = (e, extra, tag) => agent(`你的角色是 qa-inspector（验收员）。先完整读 ${ROOT}/.claude/agents/qa-inspector.md。不要修改任何文件。
仓库根目录：${ROOT}。验收对象 ${dir(e)}/index.html${tag === 'final' ? `，以及成片 ${out(e)}（音频项要查）` : ''}。剧本 ${script(e)}，参照片 ${REF}。截帧放 /tmp/qa-${e}-insp，看完删掉。
${tag === 'final' ? '本轮是复验：只判上一轮的问题修好没有、有没有新的明显错误、构图和音频是否达标；口味类意见列「可选优化」，不影响结论。' : ''}
${extra || ''}
最后一行单独写「结论：可定稿」或「结论：需修改」。`, { label: `inspect:${e}:${tag}`, phase: 'Inspect' })

async function finish(e) {
  const note = (A.notes || {})[e] || ''
  const insp = await inspect(e, note ? `主会话抽帧看到的问题（优先核对）：${note}` : '', 'first')
  const fin = await agent(`你的角色是 animator（动画师）。你接手 ${A.season} ${label(e)} 已做好的动画（${dir(e)}/src/），按下面的缺陷清单修一轮，只修清单里的问题。
${RULES(e)}
修完重跑 qa_check 和 frame_audit，剩余项除画外待命元素和背景外清零才能导出，清不掉就不导出、写明原因。
达标后：${NP} node scripts/render_frames.js ${dir(e)}/index.html /tmp/frames-${e} <时长> 30；sh scripts/export_mp4.sh /tmp/frames-${e} ${dir(e)}/voiceover_sfx.m4a ${dir(e)}/cover.png <时长> ${out(e)}；删帧目录。
汇报：每条缺陷修了没有、qa 和 frame_audit 结果、LUFS 和峰值、MP4 路径。

缺陷清单：
${String(insp).slice(0, 4000)}`, { label: `fix+export:${e}`, phase: 'Fix+Export' })
  const again = await inspect(e, `动画师自述：\n${String(fin).slice(0, 2000)}`, 'final')
  return { e, status: /结论：可定稿/.test(String(again)) ? 'pass' : 'needs-work', final: String(fin).slice(0, 1200), inspection: String(again).slice(0, 2000) }
}

const eps = A.episodes || []
return await parallel(eps.map(e => () => (A.stage === 'finish' ? finish(e) : animate(e))))
