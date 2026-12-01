# Cover: run from repo root after saving a scene frame to /tmp/sp-cov.png (seek 57.5).
import base64
E='episodes/s01-network/sp/'
img=base64.b64encode(open('/tmp/sp-cov.png','rb').read()).decode()
open(E+'cover.html','w').write('''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>按下回车之后 封面</title><style>
*{margin:0;padding:0}html,body{width:1080px;height:1920px;overflow:hidden;font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
#bg{position:absolute;inset:0;background:url(data:image/png;base64,'''+img+''') center/cover}
h1{position:absolute;left:60px;width:830px;top:260px;text-align:center;font-size:150px;line-height:1.15;font-weight:900;color:#3b2a5e;letter-spacing:6px}
h1 b{color:#ff7a2f}
#sub{position:absolute;left:475px;transform:translateX(-50%);top:640px;white-space:nowrap;padding:16px 32px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:56px;font-weight:800}
</style></head><body><div id="bg"></div><h1>按下<b>回车</b><br>之后</h1><div id="sub">网页是怎么来的</div></body></html>''')
