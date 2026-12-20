# 比特的动作组件

`act.js` 使用原项目第二季的比特造型、青色围裙和手臂可达范围。每帧由外部时间和动作参数直接求值。对同一个镜头反复前后跳转，表情和动作保持一致。

## 接入

```html
<div id="bitLayer" style="position:absolute;inset:0;pointer-events:none"></div>
<script src="act.js"></script>
<script>
function poseForShot(t,shot,beat,open){
  const u=Math.min(1,Math.max(0,(t-beat)/0.95));
  const pickingUp = shot.shot===2;
  window.act({
    x:400,y:1190,scale:2.4,t,
    pose:pickingUp?'lift':'hesitate',
    u,talk:open,face:1,opacity:1
  });
}
</script>
```

`x`、`y` 是两脚之间的地面位置。按镜头逐帧传入秒数 `t`、当前动作进度 `u` 和口型开合度 `talk`。后两者范围 0–1，按单词或张口节律计算。镜头 02 抓起听筒，03 手停在耳边并移开一点听筒。上例中的 `beat` 使用该镜头的词级时间点。打电话同一个镜位用连续 `x`、`y` 和缩放，取景变化通过摄影机切换来做。

|参数|含义|
|---|---|
|host|默认 bitLayer，也可指定容器 id 或元素。容器内容仅用于角色。|
|face|1 面朝右，−1 面朝左，连同尾巴和听筒一起翻转。|
|target|point 和 count 可传世界坐标 [x,y]。手臂会限制可达范围，建议相对脚底向前 75–105、向上 65–115 个本地单位。|
|cordX、cordY|卷线另一端相对脚底的本地坐标，随朝向翻转，默认 148、−6。|
|mood|可选 happy、wide、flat，分别为笑眼、睁大眼、抿嘴。|
|shadow|设为 false 关闭脚底投影。|
|opacity|0 隐藏，1 正常。隐藏时仍应调用一次，防止上帧残留。|

静止身高约 200 个本地单位，灯泡出现时顶端距地约 256 个单位。身后预留 160 个单位给尾巴，身前预留 150 个单位给横置的电话和软线。所有本地位移随 `scale` 成比例放大。

## 动作

- `lift` 手持横放的红色听筒，先短暂反向蓄力再举到耳边。约 0.9 秒。
- `phone` 保持接听，`hesitate` 惊一下并转眼看向屏幕，`lower` 笑着放回。犹豫动作约 1 秒，延长表情可让 u 保持 1。
- `idle` 呼吸、眨眼、耳尾微动。`walk` 用时间推进交替迈步，横移通过外部传入的 x 控制。
- `point` 伸手指向目标，`count` 按八次点数节奏做小幅敲点，`think` 托腮思考，`lean` 倾身观察。
- `idea` 灵光一闪、`shock` 惊讶后定住、`joy` 蓄力跳起再落地、`wave` 挥手。
- 调用返回 `hand` 和 `head` 位置。手部坐标为实际到达点，头部为特效跟踪参考点。隐藏时返回 null。

## 查看与复测

打开同目录的 [demo.html](demo.html)，在控制台调用 `seek(0.27)` 和 `seek(0.60)` 查看 16 个正向和镜像组合。通过 `host` 参数指定不同的角色容器，建议容器使用唯一 ID。实际分镜通过构建脚本把 act.js 内联到动画页。先走一遍动作，再跳回同一时刻检查画面能否复现。

从项目根目录执行 `node tests/test_bit_act.js`。依赖本地 Chrome 与 puppeteer-core，浏览器路径可用 CHROME_PATH 指定。测试在离线页面比较跳转前后的截图，验证所有姿势可渲染，同一时刻的画面可复现。
