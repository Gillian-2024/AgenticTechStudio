# 第一季「计算机网络」事实核对

> 核对日期：2026-11-30。RFC 状态取自 rfc-editor.org 的 rfc-index.txt 和 datatracker 页头，正文段落取自 rfc-editor.org/rfc/rfcNNNN.txt。
> 判定：✅ 属实 / ⚠️ 需改措辞 / ❌ 不实，删掉。

## RFC 状态总表

| RFC | 标题 | 状态（截至 2026-11-30） | 结论 |
|---|---|---|---|
| 791 | Internet Protocol | 有效，Internet Standard（STD 5），被 1349/2474/6864 等更新 | 可引 |
| 894 | Transmission of IP Datagrams over Ethernet Networks | 有效，STD 41 | 可引（§Frame Format：数据字段最大 1500 octets） |
| 1918 | Address Allocation for Private Internets | 有效，BCP 5，被 RFC 6761 更新 | 可引 |
| 1812 | Requirements for IP Version 4 Routers | 有效，被 RFC 2644、6633 更新 | 可引 |
| 4271 | A Border Gateway Protocol 4 (BGP-4) | 有效，Draft Standard，被多篇更新（7606、8212、9687 等） | 可引 |
| 1034 / 1035 | Domain names - concepts and facilities / implementation | 有效，STD 13，被大量 RFC 更新（2181、2308、4033 等） | 可引 |
| 768 | User Datagram Protocol | 有效，STD 6，未被废止 | 可引 |
| 8200 | IPv6 Specification | 有效，STD 86 | 可引 |
| 9293 | Transmission Control Protocol | 有效，STD 7，废止 RFC 793 | 可引 |
| 3550 | RTP | 有效，STD 64 | 可引 |
| 9110 | HTTP Semantics | 有效，STD 97，**废止 RFC 2818** | 改引 9110 §4.2.2 |
| 2818 | HTTP Over TLS | **已被 RFC 9110 废止** | 不再作为主引 |
| 8446 | TLS 1.3 | **已被 RFC 9846（2026-07）废止** | 改引 RFC 9846 |

## E1 网中之网

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| 钩子「互联网，其实不是一张网」/ 互联网是网络的网络 | ✅ | RFC 791 §1.2 Scope（"interconnected systems of packet-switched computer communication networks"）；MDN How the web works | 钩子是修辞，与核心句一致 |
| 每个小网络自己管自己、靠路由器连通、没有总中心 | ✅ | RFC 4271 §1（自治系统各自管理路由）；RFC 1034 §2.2 DNS design goals（分布式） | 「没有总中心」指转发层面；DNS 根服务器存在，但不是转发中心，旁白不必展开 |
| 1969-10-29 ARPANET 首条消息只发出「LO」 | ✅ | https://www.lk.cs.ucla.edu/internet_first_words.html（22:30，UCLA→SRI，发出 l、o 后崩溃） | 严格说是「l」「o」两个字母，约一小时后完整 login 成功 |

## E2 切成小包送

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| 钩子「你发的一张照片，是拆成上千份寄出去的」 | ⚠️ | RFC 894 Frame Format（以太网 IP 数据报最大 1500 octets）；RFC 9293 §3.7 Segmentation | 重算：每包 1500 字节，去掉 IP+TCP 头 40 字节，净载约 1460 字节。2 MB ≈ 1,437 包，4 MB ≈ 2,873 包，「上千」成立。但聊天软件发图常压缩到几百 KB（约 150–350 包），且「份」容易被理解成照片被切成上千块碎图。改为「一张几 MB 的原图，要拆成上千个小包」 |
| 「2 MB 照片按约 1500 字节一包，约 1400 包」 | ⚠️ | 同上 | 按 1500 毛长算 ≈1,398；按净载 1460 算 ≈1,437。旁白说「上千个」即可，不给精确数 |
| ARPANET 从 1969 年起就用分组交换 | ✅ | https://www.computinghistory.org.uk/det/5613/ | 「world's first packet-switched wide area computer network」 |
| 包可以走不同路、可能乱序到达 | ✅ | RFC 791 §1.2 Scope（"no mechanisms to augment end-to-end data reliability, flow control, sequencing"） | IP 不保证顺序；排序由 TCP 负责（RFC 9293 §3.4） |
| 路由由路由器选，不是包自己选 | ✅ | RFC 1812 §2.2.3 Routers | |

## E3 每扇门都有门牌

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| IPv4 地址 32 位 | ✅ | RFC 791 §2.3 Function Description, Addressing（"fixed length of four octets (32 bits)"） | |
| 写成 4 段 0–255 | ✅ | RFC 791 §2.3（四个 octet，每个 8 位） | 点分十进制写法是惯例，RFC 791 本身未规定文本格式；旁白可用 |
| IPv6 地址 128 位 | ✅ | RFC 8200 §1；地址结构见 RFC 4291 §2 | |
| 192.168.x.x 是私有地址，只在内网用 | ✅ | RFC 1918 §3 Private Address Space（192.168.0.0–192.168.255.255） | |
| IP 经常变、家里设备对外共用一个地址（NAT） | ✅ | RFC 1918 §3（私有地址不在公网路由，需地址转换） | 「换个 Wi-Fi 就换」属实 |
| 画面门牌 192.168.1.23 | ✅ | RFC 1918 §3 | 在私有范围内 |

## E4 门怎么指路

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| 钩子「每扇门都不知道整条路怎么走」 | ✅ | RFC 1812 §2.2.3 Routers；§5.2.4 | 路由器按路由表决定下一跳，不保存端到端路径 |
| 逐跳转发，按路由表选下一跳 | ✅ | RFC 1812 §2.2.3（"routing table or forwarding table"）、§2.2.7（next hop IP address） | |
| 路由表按前缀分组、路由器互相通报更新 | ✅ | RFC 1812 §2.2.5.2、§5.2.4.3 Next Hop Address（"Longest Match"）；RFC 4271 §1 | |
| 不同网络之间靠 BGP 交换路由 | ✅ | RFC 4271 §1 Introduction（inter-Autonomous System routing protocol） | |

## E5 互联网电话簿

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| 钩子「你输的网址，电脑根本看不懂」 | ⚠️ | RFC 1034 §2.2 | 电脑本身就在做 DNS 解析，说它「看不懂」不准。真正不认网址的是 IP 转发：包上只能写 IP。改为「路上的门根本不认」，与 E3/E4 门牌比喻衔接 |
| DNS 把域名翻成 IP 地址 | ✅ | RFC 1034 §2.2；MDN Glossary: DNS | 也能查别的记录类型，本集不展开 |
| DNS 分层、分布式，结果会缓存 | ✅ | RFC 1034 §2.2 DNS design goals（"distributed... local caching to improve performance"）；§4.3.1 | |
| 一层层问：根 → 顶级域 → 具体域 | ✅ | RFC 1034 §4.3.1 Queries and responses、§5.3.3 | 实际解析器有缓存时会跳过上层 |

## E6 先打三声招呼

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| 建连是 SYN → SYN-ACK → ACK 三步（三次握手） | ✅ | RFC 9293 §3.5 Establishing a Connection；§3.4（步骤 2、3 合并成一条，称 three-way handshake） | |
| 握手同时同步双方初始序号 | ✅ | RFC 9293 §3.4（"the two TCP peers must synchronize on each other's initial sequence numbers"） | |
| 旁白「先握手，之后一直送」 | ✅ | RFC 9293 §3.5、§3.8 | 每个连接握一次 |
| 「双方都知道对方在线、能收到」 | ✅ | RFC 9293 §3.4 | 握手确认双向序号都被对方确认 |

## E7 稳的和快的

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| UDP 不保证到达、不保证顺序、无连接 | ✅ | RFC 768 Introduction（"delivery and duplicate protection are not guaranteed"；有序可靠请用 TCP） | |
| TCP 可靠、有序字节流，丢失重传 | ✅ | RFC 9293 §2.2 Key TCP Concepts、§3.8.1 Retransmission Timeout | |
| 实时游戏、语音常用 UDP | ✅ | RFC 3550 §2.1、§3（RTP 通常跑在 UDP 上）；Kurose & Ross 第 3 章 | |
| 钩子「打游戏卡顿时，丢包反而是故意不补的」 | ⚠️ | RFC 768；RFC 3550 Introduction（RTP 不负责可靠送达） | 把「卡顿」和「不补」放一起，暗示不补导致卡顿，因果颠倒；也不是所有游戏都这样。改为「很多网络游戏里，丢掉的包是故意不补的」 |
| 衔接「看直播的时候，好像没人这么客气」 | ⚠️ | RFC 8216（HLS，基于 HTTP/TCP） | 主流直播分发（HLS/DASH）走 HTTP over TCP（或 QUIC），并非「不握手」。改成「打游戏、打语音电话」 |
| UDP 上层可自己补发（QUIC） | ✅ | RFC 9000 §1、§13 | 本集不提 |

## E8 加了锁的信

| 说法 | 判定 | 来源 | 备注 |
|---|---|---|---|
| HTTPS = HTTP over TLS | ✅（来源需改） | RFC 9110 §4.2.2 https URI Scheme；MDN Glossary: HTTPS | RFC 2818 已被 RFC 9110 废止，改引 9110 |
| TLS 提供加密、完整性、服务器身份验证 | ✅（来源需改） | RFC 9846 Abstract、§1（"prevent eavesdropping, tampering, and message forgery"） | RFC 8446 已被 RFC 9846（2026-07）废止，仍是 TLS 1.3 |
| 核心句「看不到也改不了里面的内容」 | ⚠️ | RFC 9846 §1 | TLS 不能阻止中间人篡改字节，只能让篡改被发现、连接失败。改为「看不到里面的内容，偷改了也会被发现」 |
| 不加密的 HTTP 内容在路上是明文 | ✅ | MDN Glossary: HTTPS；RFC 9110 §17（Security Considerations） | |
| 钩子「没有小锁的网页，你填的密码路上谁都能看」 | ⚠️ | 同上 | 能看到的是传输路径上的设备（同一 Wi-Fi、运营商、路由器），不是「谁都能」。改为「路上经过的门都能看到」，正好对应画面 |
| 门卫仍能看到 IP 和要去哪个网站 | ✅ | RFC 9846 §4.2（server_name 明文发送）；ECH 仍未普遍部署 | |
| 钓鱼网站也可以有小锁 / 合法证书 | ✅ | FBI IC3 公告 PSA190610（2019-06-10）https://www.ic3.gov/PSA/2019/PSA190610 （"Do not trust a website just because it has a lock icon"）；德国 BSI「Encryption and certificates」页「Note on the padlock symbol」 | 政府机构来源，可用 |

## outline.md 改动清单（原文 → 新文）

| # | 原文 | 新文 |
|---|---|---|
| 1 | 「你发的一张照片，是拆成上千份寄出去的。」 | 「你发的一张几 MB 的原图，要拆成上千个小包寄出去。」 |
| 2 | 「你输的网址，电脑根本看不懂。」 | 「你输的网址，路上的门根本不认。」 |
| 3 | 下集：「可看直播的时候，好像没人这么客气？」 | 下集：「可打游戏、打语音电话的时候，好像没人这么客气？」 |
| 4 | 「打游戏卡顿时，丢包反而是故意不补的。」 | 「很多网络游戏里，丢掉的包是故意不补的。」 |
| 5 | 「没有小锁的网页，你填的密码路上谁都能看。」 | 「没有小锁的网页，你填的密码，路上经过的门都能看到。」 |
| 6 | 路上的门只能转交，看不到也改不了里面的内容。 | 路上的门只能转交，看不到里面的内容，偷改了也会被发现。 |
| 7 | \| HTTPS = HTTP over TLS \| RFC 9110（HTTP 语义）、RFC 2818 \| | \| HTTPS = HTTP over TLS \| RFC 9110 §4.2.2（RFC 2818 已被 RFC 9110 废止） \| |
| 8 | \| RFC 8446（TLS 1.3）；制作前确认是否已有更新版本 \| | \| RFC 9846（TLS 1.3，2026-07 发布，废止 RFC 8446） \| |
| 9 | \| 钓鱼网站也可以有合法证书 \| 制作前补一个权威来源（如浏览器厂商或安全机构说明），未核前旁白不写 \| | \| 钓鱼网站也可以有合法证书 \| FBI IC3 PSA190610（2019）；德国 BSI「Encryption and certificates」 \| |
| 10 | ；搜索结果中有一篇日文文章称 TLS 1.3 已由 RFC 9846 修订，未打开核对，制作 E8 前需确认 | ；已核：RFC 8446 已被 RFC 9846（2026-07）废止：https://datatracker.ietf.org/doc/rfc9846/ |