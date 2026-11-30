# 知识点 × MGA 素材对照表（2026-11-30）

## 结论

- 132 个知识点（清单实际是 132 个，不是 130）全部判定：**现成可用 71、可迁移 40、缺失 21、未判定 0**。
- 素材最足的学科：程序设计（8 个里 7 个现成）、信息安全（11/8）、数据库（10/7）、计算机网络（13/9）。
- **第一季建议做「计算机网络」**：现成 9 个，而且故事共用一个「互联网王国」设定（数据包是信使、路由器是魔法门、IP 是门牌、DNS 是电话簿），能连成一季的连续剧。程序设计现成率最高，但只有 8 个知识点、故事各自独立，适合作第二季或穿插。
- 机器学习最缺（15 个里只有 4 个现成、6 个缺失），大模型相关（ml-10～ml-15）基本要自己写。

## 方法

脚本：`scripts/map_topics.py`（`/tmp/mga-venv/bin/python scripts/map_topics.py` 复现），输出每个知识点前 20 候选到 `/tmp/mga-topic-candidates.json`。

1. **召回**：对 5,709 条故事 × 132 个知识点打分。得分 = 3 × genre 中文核心词命中数 + 1 × 英文关键词命中数。
   - 英文：清单「关键词」列逐个短语，在正文前 1500 字符和 raw_text 前 500 字符里做词边界、不分大小写匹配，每个关键词最多计 1 次。
   - 中文：每个知识点人工补 2–4 个核心词（脚本内 `ZH` 字典），子串匹配 genre。
2. **精排**：人工读每个知识点前 4 条候选的 genre 和正文开头，判定类别。代表故事只写一句话自述设定，不抄正文。
3. 表中「候选数」= 总得分>0 的条数 / 其中 genre 命中的条数。genre 命中数很大（如 ai-01 836、ml-13 464）通常是泛词假阳性，不代表素材多。

已知局限：
- 中文子串匹配会误命中：「注意力」命中「吸引注意力」，「代理」命中代理服务器，「交换」命中交换机，「向量」命中攻击向量，「延迟」命中内存延迟。这几个知识点判定为缺失前已逐条确认。
- 只读了每个知识点前 4 条。判为缺失的，第 5–20 名里仍可能有可用素材，但前 4 名已经是得分最高的。
- 判定看的是 genre 和正文开头，没有核对全文的知识准确性。

## 各学科汇总

| 学科 | 知识点 | 现成 | 可迁移 | 缺失 | 未判定 | 现成率 |
|---|---|---|---|---|---|---|
| 数据表示（dr） | 10 | 4 | 4 | 2 | 0 | 40% |
| 计算机组成原理（ca） | 12 | 8 | 3 | 1 | 0 | 67% |
| 操作系统（os） | 12 | 5 | 4 | 3 | 0 | 42% |
| 计算机网络（net） | 13 | 9 | 2 | 2 | 0 | 69% |
| 数据库（db） | 10 | 7 | 3 | 0 | 0 | 70% |
| 程序设计（prog） | 8 | 7 | 1 | 0 | 0 | 88% |
| 数据结构与算法（alg） | 11 | 5 | 4 | 2 | 0 | 45% |
| 软件工程（se） | 10 | 5 | 3 | 2 | 0 | 50% |
| 编译原理（cmp） | 10 | 5 | 4 | 1 | 0 | 50% |
| 信息安全（sec） | 11 | 8 | 2 | 1 | 0 | 73% |
| 人工智能（ai） | 10 | 4 | 5 | 1 | 0 | 40% |
| 机器学习（ml） | 15 | 4 | 5 | 6 | 0 | 27% |
| 合计 | 132 | 71 | 40 | 21 | 0 | 54% |

## 明细

| id | 看完能说出 | 类别 | 候选数（总/genre） | 代表故事（设定 + url） | 备注 |
|---|---|---|---|---|---|
| dr-01 | 计算机只认 0 和 1，因为电路最容易稳定区分「通电/断电」两种状态 | 可迁移 | 1275 / 28 | 上班族靠二进制翻译器解决工作难题（https://thetempleofdivinity.com/2023/07/25/embrace-binary-wonders-decode-with-our-superseoplus-binary-translator/） | 无直接讲「为何只认0/1」；借用 dr-02 的二进制故事框架 |
| dr-02 | 二进制怎么数数：每一位是 2 的幂 | 现成可用 | 25 / 25 | 未来世界主角用二进制计数序列和数字电路破解难题（http://www.electronicspoint.com/binary-count-sequence-t223033.html） |  |
| dr-03 | 字节是 8 个比特，KB/MB/GB 是怎么换算的 | 可迁移 | 32 / 4 | 电脑里的内存地址是小精灵的家，字节是它们的玩具（https://mail.webappcodes.com.cp-27.webhostbox.net/what-is-a-memory-location） | 讲内存地址不讲单位换算 |
| dr-04 | 文字在电脑里是一张「字符→编号」的对照表（ASCII、Unicode） | 现成可用 | 22 / 10 | 普通网民遇到字符集与编码的奇妙经历（http://www.w3.org/International/questions/qa-doc-charset.en.html） |  |
| dr-05 | 乱码的原因：存和读用了不同的编码表 | 可迁移 | 8 / 8 | 普通网民遇到字符集与编码的奇妙经历（http://www.w3.org/International/questions/qa-doc-charset.en.html） | 同 dr-04 故事，可延伸出乱码情节 |
| dr-06 | 图片是一格格像素，每个像素用红绿蓝三个数表示 | 缺失 | 23 / 14 | — | 前排是 AI 生成图像故事，不讲像素/RGB |
| dr-07 | 声音变成数字靠「采样」：每秒量很多次波形的高度 | 缺失 | 5 / 3 | — | 无采样题材 |
| dr-08 | 压缩为什么能变小：去掉重复（无损）或去掉人感觉不到的部分（有损） | 现成可用 | 3 / 3 | 少年冒险者一路遇到需要压缩数据的难题（https://www.coursehero.com/tutors-problems/Computer-Science/11515493-Data-and-Images-Please-respond-to-the-following-Lossless-and-loss/） |  |
| dr-09 | 为什么 0.1+0.2 不等于 0.3：小数在二进制里存不精确 | 现成可用 | 9 / 1 | Intel 处理器拟人化，算 1+1 得到 1.99999999486（http://everything2.com/title/1%252B1%253D1.99999999486） | 「1+1≠2」夸张，原文需核实，改编时换成 0.1+0.2 |
| dr-10 | 负数怎么存：补码让减法变成加法 | 可迁移 | 2 / 2 | 计算机世界冒险者遇到补码最小数取反的怪事（https://barafael.github.io/negating-minimum-representable-number-in-twos-complement/） | 讲的是边界情况，基础补码需自补 |
| ca-01 | 晶体管是一个用电控制的开关，芯片里有几十亿个 | 现成可用 | 114 / 111 | 少年冒险者穿越晶体管到集成电路的发展史（https://doclecture.net/1-39519.html） |  |
| ca-02 | 逻辑门（与、或、非）用开关组合做出判断 | 可迁移 | 3 / 2 | 男孩 Tom 用感知机学会布尔「与」逻辑（https://cboard.cprogramming.com/general-ai-programming/67207-logic-perceptrons.html） | 从 AI 感知机故事迁移 |
| ca-03 | 加法器：用逻辑门就能算二进制加法 | 缺失 | 0 / 0 | — | 0 候选 |
| ca-04 | 电脑的五大部件：运算器、控制器、存储器、输入、输出 | 可迁移 | 1 / 0 | 科技王国里电脑各部件拟人化分工（https://taylorluk.com/qa/quick-answer-what-is-a-part-of-computer.html） | 讲部件拟人，非五大部件框架 |
| ca-05 | CPU 一直在重复「取指令—解码—执行」 | 可迁移 | 32 / 30 | CPU 是电脑的大脑，指挥各部门干活（https://smallbusiness.chron.com/importance-computer-cpu-54856.html） | 未讲取指-解码-执行循环 |
| ca-06 | 主频 GHz 是什么：CPU 每秒「打拍子」的次数 | 现成可用 | 19 / 3 | 上班族买电脑时被 CPU 和主板时钟速度搞糊涂（http://superuser.com/questions/508441/cpu-and-motherboard-clock-speeds） |  |
| ca-07 | 为什么要分内存和硬盘：快的贵且断电丢，慢的便宜且能保存 | 现成可用 | 85 / 83 | 主人公闯关电脑内部，每层存储是一个关卡（https://www.techgeekbuzz.com/blog/memory-hierarchy/） |  |
| ca-08 | 缓存：把常用的东西放在 CPU 手边 | 现成可用 | 6 / 5 | CPU 是城堡，缓存是城堡里的秘密仓库（https://www.professormesser.com/tag/cache/page/2/） |  |
| ca-09 | 多核 CPU：一个芯片里装了几个能各自干活的处理器 | 现成可用 | 10 / 2 | 多核 CPU 和实时操作系统两个角色的互动（http://www.wisegeek.com/what-is-a-real-time-operating-system.htm） |  |
| ca-10 | GPU 为什么适合画图和 AI：成千上万个简单核心同时算 | 现成可用 | 4 / 3 | CPU、GPU、DPU 拟人化在高科技世界冒险（https://www.missioncriticalmagazine.com/articles/93507-the-fourth-revolution-and-the-role-of-the-dpu?v=preview） |  |
| ca-11 | 流水线：CPU 像流水线工人一样同时处理多条指令的不同步骤 | 现成可用 | 2 / 1 | 处理器王国里的流水线冒险（https://www.ques10.com/p/34835/explain-pipelining-in-arm-processor/） |  |
| ca-12 | 机器语言和汇编：CPU 真正能读懂的指令长什么样 | 现成可用 | 23 / 4 | 代码王国里计算机与汇编语言的冒险（https://freesoftforpc.com/advantages-of-assembly-language/） |  |
| os-01 | 操作系统是管家：替所有程序管理 CPU、内存、硬盘和设备 | 可迁移 | 29 / 7 | 电脑王国里 CPU 是大脑、RAM 是记忆宫殿（https://slidetodoc.com/the-cpu-the-real-computer-the-cpu-is/） | 无专讲操作系统的故事，从部件拟人框架迁移 |
| os-02 | 开机时发生了什么：从固件到加载操作系统 | 缺失 | 4 / 2 | — | 候选为线程/项目管理，跑题 |
| os-03 | 程序和进程的区别：菜谱和正在做的菜 | 可迁移 | 3 / 3 | 编程世界里一群小进程收发信号（https://rdbt.no/process-scheduling-nice-and-renice/） | 讲进程调度与信号，不讲程序vs进程 |
| os-04 | 为什么一个 CPU 能「同时」开很多软件：快速轮流切换 | 缺失 | 12 / 1 | — | 前排讲编译器代码调度，跑题 |
| os-05 | 线程：一个进程里的多个分工 | 现成可用 | 14 / 10 | threading 模块拟人化，线程们在电脑世界冒险（https://www.delftstack.com/howto/python/start-thread-in-python/） |  |
| os-06 | 虚拟内存：每个程序都以为自己独占一整块内存 | 现成可用 | 11 / 3 | 电脑世界里虚拟内存的故事加小测验（https://viatitechnologies.com/how-to-fix-virtual-memory-problems/） | 来源是「修复虚拟内存不足」教程，需核对原理部分 |
| os-07 | 内存不够时电脑为什么变卡：把内存内容挪到硬盘（交换） | 缺失 | 5 / 3 | — | 「交换」误命中交换机/密钥交换，跑题 |
| os-08 | 文件系统：硬盘上用目录树和索引找文件 | 可迁移 | 14 / 3 | 硬盘是巨大的图书馆，读写头是找书的小精灵（https://todaygk.in/hard-disk-drive/） | 图书馆比喻可套目录与索引 |
| os-09 | 删除文件为什么还能恢复：通常只是删掉了索引 | 现成可用 | 8 / 7 | 未来世界主角为保护隐私研究格式化与数据恢复（https://classroom.synonym.com/formatting-totally-erase-hard-drive-21480.html） |  |
| os-10 | 死锁：两个程序互相等对方先放手 | 现成可用 | 1 / 1 | 数据库管理员 Tom 处理一次数据库死锁（https://thwack.solarwinds.com/community/solarwinds-community/geek-speak/blog/2016/06/18/the-cause-of-every-deadlock-in-sql-server） |  |
| os-11 | 驱动程序：让操作系统认识新硬件的翻译 | 现成可用 | 22 / 9 | 驱动程序是保护各硬件的小卫士（http://mindprod.com/bgloss/driver.html） | 比喻偏差：驱动应是「翻译」而非「卫士」 |
| os-12 | 权限与用户模式：为什么装软件要输密码 | 可迁移 | 4 / 1 | 程序像小管家，按权限访问文件（http://www.gnu.org/software/libc/manual/html_node/Testing-File-Access.html） | 讲文件权限，可延伸到管理员权限 |
| net-01 | 互联网是许多网络互相连起来的网络 | 现成可用 | 1456 / 1437 | 互联网是神奇王国，网络设备是王国居民（http://hanauma.org/info/en/?search=Portal:Internet） |  |
| net-02 | 数据是切成小包分别送的（分组交换） | 现成可用 | 12 / 4 | 电脑是城堡、数据包是小信使、路由器是魔法门（https://www.userlinux.com/what-is-a-default-gateway/） |  |
| net-03 | IP 地址是每台设备的门牌号 | 现成可用 | 78 / 33 | 科技王国里的角色解释 IP 地址分配（https://www.physicsforums.com/threads/ip-address-assignment.111738/） |  |
| net-04 | DNS 是互联网的电话簿：把网址翻成 IP 地址 | 现成可用 | 39 / 35 | DNS 各角色拟人化完成一次查询冒险（https://10t.co/tag/dns/） |  |
| net-05 | 网络分层：每层只管一件事（TCP/IP 四层） | 现成可用 | 14 / 5 | 主人公在虚拟网络世界逐层闯关 TCP/IP 与 OSI（http://superuser.com/questions/647016/does-tcp-ip-model-has-4-layers-or-5-layers） |  |
| net-06 | TCP 三次握手：先确认双方都在线再传数据 | 可迁移 | 7 / 6 | TCP 和 UDP 是两个性格不同的角色（https://hondapeople.org/and-pdf/1050-compare-and-contrast-tcp-and-udp-protocols-pdf-469-952.php） | 无握手故事，从 TCP 角色延伸 |
| net-07 | TCP 和 UDP 的区别：可靠到达 vs 快但可能丢 | 现成可用 | 6 / 6 | TCP 和 UDP 是两个性格不同的角色（https://hondapeople.org/and-pdf/1050-compare-and-contrast-tcp-and-udp-protocols-pdf-469-952.php） |  |
| net-08 | 打开一个网页的全过程 | 可迁移 | 58 / 34 | 互联网王国里 HTTP 与 Web 服务器的互动（https://serverlogic3.com/is-http-the-same-as-web-server/） | 只覆盖 HTTP 段，全链路需自串 |
| net-09 | HTTP 和 HTTPS：后者给通信加了锁 | 现成可用 | 110 / 101 | 少年网购时 SSL 证书像超级英雄保护他（http://zghosting.com/hosting-articles/definition-of-ssl-certificates/） |  |
| net-10 | 路由器怎么决定包往哪走 | 现成可用 | 45 / 42 | 互联网王国里路由器和 IP 地址的冒险（http://benttreecounseling.org/tag/internet-routing/） |  |
| net-11 | Wi-Fi 是用无线电波传数据 | 现成可用 | 54 / 51 | 小科学家 Lily 探索 5GHz Wi-Fi 的奥秘（https://techoftomorrow.de/2019/12/15/what-is-the-5ghz-wifi/） |  |
| net-12 | 带宽和延迟不是一回事：水管粗细 vs 水流到的时间 | 缺失 | 10 / 4 | — | 「延迟」命中的是内存延迟，跑题 |
| net-13 | CDN：把内容复制到离你近的服务器 | 缺失 | 4 / 0 | — | 无 CDN 题材 |
| db-01 | 为什么不用 Excel 存所有数据：数据库支持多人同时读写和海量数据 | 可迁移 | 224 / 208 | 学校数据库里学生是用户、老师是管理员（https://www.techantena.com/4405/database-users-and-administrators/） | 教案体，讲角色不讲为何不用 Excel |
| db-02 | 关系表：行是一条记录，列是一个属性 | 现成可用 | 22 / 1 | 主人公穿越到由关系型数据库构成的世界（https://sapevobe.com/sqlservertip/6670/what-is-a-relational-database-management-system/ob3k7005ityefd） |  |
| db-03 | 主键：给每条记录一个不重复的身份证号 | 现成可用 | 27 / 7 | 数据库管理员遇到的主键外键趣事（https://codeofcode.org/lessons/primary-keys-and-foreign-keys/） |  |
| db-04 | SQL：用接近英语的语句向数据库提问 | 现成可用 | 54 / 51 | SQL 是帮数据库王国找东西的小精灵（https://hl-services.de/en/our-services/trainings-and-workshops/sql-training/） |  |
| db-05 | 连接（JOIN）：把两张表按共同字段拼起来 | 现成可用 | 31 / 31 | 主人公在数据世界用 JOIN 解谜（https://textbooks.cs.ksu.edu/cc520/04-joins/index.print.html） |  |
| db-06 | 索引：像书的目录，让查找不用一页页翻 | 现成可用 | 24 / 22 | 电脑世界里数据和索引变成有生命的角色（http://dev.mysql.com/doc/refman/5.5/en/column-indexes.html） |  |
| db-07 | 事务：转账要么全成功要么全不算 | 现成可用 | 12 / 11 | 公司因事务处理不当闹出一连串事故（https://datasagar.com/acid-properties-of-transaction-atomicity-consistency-isolation-durability/） |  |
| db-08 | 并发冲突：两个人同时改同一条数据怎么办 | 可迁移 | 11 / 11 | DataLand 里主人公遇到事务与并发的冒险（http://worshipthetech.com/sql-recovery/） | 并发只是穿插 |
| db-09 | NoSQL：不用表格结构存数据的另一类数据库 | 可迁移 | 9 / 0 | Cassandra 和 MongoDB 拟人化比特点（https://www.tutoraspire.com/cassandra-vs-mongodb/） | 讲两种 NoSQL 对比，未讲与关系表的区别 |
| db-10 | SQL 注入：把恶意语句混进输入框 | 现成可用 | 5 / 4 | 少年 Tom 遭遇 SQL 注入攻击的惊险故事（https://www.ijettcs.org/IJAIEM_SC.php?ord=982www.scopus.com/inward/record.uri?eid=3-s2.0-85091581185&doi=10.2648%2Fj.surfcoat.2020.126437&partnerID=40&md5=71aef91f172f3cdf2a75e70536c1b6） | url 为期刊列表页，来源可疑 |
| prog-01 | 程序是一串写给计算机的、不能有歧义的步骤 | 可迁移 | 1431 / 1271 | 少年 Alex 在冒险中认识源代码（https://kyrrex.com/glossary/source-code） | 讲源代码，不讲「无歧义步骤」 |
| prog-02 | 变量是贴了名字的盒子 | 现成可用 | 58 / 39 | 魔法世界少年学习数据类型、容器和值（http://yamenso.com/data-types-in-java/） |  |
| prog-03 | 条件判断：如果……就……否则 | 现成可用 | 58 / 27 | 编程小天才 Lily 用条件语句解决难题（https://alien-pbl.fsktm.um.edu.my/ur/problems/compute-grade-of-student/） |  |
| prog-04 | 循环：让计算机重复做一件事 | 现成可用 | 44 / 13 | 小动物们在编程世界用 for 循环冒险（https://www.wikitechy.com/tutorials/c-programming/for-loop-in-c） |  |
| prog-05 | 函数：把一段步骤打包起个名字，随时调用 | 现成可用 | 66 / 59 | 编程小天才在代码王国学会函数（http://www.cs.yale.edu/homes/aspnes/pinewiki/C(2f)Functions.html） |  |
| prog-06 | 递归：函数自己调用自己，问题越拆越小 | 现成可用 | 15 / 7 | 冒险者 Lily 探索递归的奥秘（https://codeyz.com/uncategorized/recursion-basics/） |  |
| prog-07 | 面向对象：把数据和操作它的方法装在一起 | 现成可用 | 63 / 15 | 面向对象四大支柱是四只小动物，像麦当劳做鸡块（https://max-beneke.medium.com/inheritance-polymorphism-and-the-mcdonalds-chicken-sandwich-342d36122699?source=post_internal_links---------6-------------------------------） |  |
| prog-08 | Bug 从哪来、怎么调试 | 现成可用 | 37 / 23 | 程序员开发中遇到各种有趣错误和调试经历（https://www.billyokeyo.com/posts/effective-debugging-techniques/） | 候选中 4fb11c1 是《金甲虫》文学评论，跑题 |
| alg-01 | 算法是解决问题的明确步骤，菜谱就是一种算法 | 可迁移 | 188 / 188 | 小主人公用条件、循环和函数在虚拟世界闯关（https://cratecode.com/info/programming-logic-and-algorithms） | 「算法」genre 命中过泛，无菜谱类故事 |
| alg-02 | 数组和链表：连续排座 vs 手拉手 | 可迁移 | 38 / 10 | 中学生 Tom 用 Python 实现链表（https://www.daniweb.com/programming/software-development/threads/338430/quick-linked-list-question） | 无数组 vs 链表对照 |
| alg-03 | 栈和队列：后进先出 vs 先进先出 | 缺失 | 3 / 3 | — | 命中协议栈、消息队列，跑题 |
| alg-04 | 时间复杂度（大 O）：数据量变大时，耗时怎么增长 | 可迁移 | 5 / 0 | 排序算法拟人化，比赛谁快（https://mgtuts.com/housing-planning/question-which-sort-is-used-in-stl.html） | 可从排序赛跑延伸出大 O |
| alg-05 | 二分查找：每次排除一半，翻字典找词 | 现成可用 | 12 / 0 | 男孩 Timmy 寻宝时对比顺序查找和二分查找（http://platform-binary-options-best-try.pw/serial-and-binary-search-program-in-c-9056.php） | 来源域名为二元期权垃圾站，需核对正文 |
| alg-06 | 排序算法：冒泡排序和归并排序为什么快慢不同 | 现成可用 | 20 / 13 | 排序算法拟人化，比赛谁快（https://mgtuts.com/housing-planning/question-which-sort-is-used-in-stl.html） |  |
| alg-07 | 哈希表：用计算直接算出东西放在哪 | 现成可用 | 9 / 7 | 电脑世界少年用哈希算法解决问题（https://wow-essays.com/program-design-and-data-structures-essay-example） |  |
| alg-08 | 树：文件夹、家谱都是树结构 | 现成可用 | 34 / 28 | 代码王国里二叉树角色的故事（https://programmingvalley.com/book/binary-trees/） |  |
| alg-09 | 图：地图、社交关系用「点和线」表示 | 可迁移 | 5 / 5 | 数字王国里按顺序过关，每关是一张有向图（https://www.geeksforgeeks.org/gate-gate-cs-2014-set-1-question-22/?ref=rp） | 讲拓扑排序，可套点和线 |
| alg-10 | 导航怎么找最短路：Dijkstra 算法 | 现成可用 | 3 / 2 | 科学家 Alex 用 Dijkstra 治城市堵车（https://codeshive.com/product/programming-assignment-4-dijkstras-algorithm-implementation-solved/） |  |
| alg-11 | 有些问题再快的电脑也算不完（如旅行商问题） | 缺失 | 2 / 2 | — | 命中 BrainPrint、勒索软件，跑题 |
| se-01 | 写软件不只是写代码：需求、设计、开发、测试、上线、维护 | 现成可用 | 126 / 60 | 科技王国一群角色走完软件开发生命周期（https://www.majortests.com/essay/Software-Development-Higher-Computing-536541.html） |  |
| se-02 | 瀑布和敏捷：一次规划到底 vs 小步快跑 | 现成可用 | 3 / 3 | 开发团队用 Scrum 渡过项目难关（http://www.allweb.gr/scrum-methodology.html） | 只讲敏捷，瀑布需自补 |
| se-03 | 版本控制：代码的「时光机」和多人协作工具 | 现成可用 | 11 / 10 | Git 是一个神奇的文件管理盒子（https://ibrahimbelkhiria.com/mastering-git-and-version-control-in-software-development/） |  |
| se-04 | 测试：用自动检查确认改动没把旧功能弄坏 | 现成可用 | 68 / 63 | 「Crazy App」上线前没做单元测试闹出问题（https://yonatankra.com/understanding-unit-tests-in-javascript-5-frameworks/） |  |
| se-05 | 模块化：把大系统拆成可独立替换的部件 | 可迁移 | 14 / 12 | 三种数据库架构比作三种城市交通（http://www.exploredatabase.com/2014/02/parallel-database-architectures.html） | 城市交通框架可套模块化 |
| se-06 | API：软件之间约定好的「点菜单」 | 可迁移 | 18 / 16 | 互联网世界少年遇到 REST API 和错误码（https://loopedback.com/2020/07/25/devnet-class-week-2-everything-you-will-need-for-the-devasc-regarding-rest-apis-acronyms-design-status-codes-webhooks-troubleshooting/） | 偏错误码，点菜单比喻需自写 |
| se-07 | 技术债：图快留下的隐患以后要加倍还 | 可迁移 | 3 / 2 | 用日常场景讲技术债（https://discoverbigfish.com/blog/what-is-technical-debt.html） | 科普文非故事体 |
| se-08 | 代码评审：上线前让同事看一遍 | 缺失 | 1 / 0 | — | 仅 1 条候选，跑题 |
| se-09 | 灰度发布：新版本先给一小部分人用 | 缺失 | 1 / 1 | — | 无灰度题材 |
| se-10 | 开源软件：源代码公开、任何人可查看和改进 | 现成可用 | 6 / 2 | 编程与开源软件的魔法世界（https://www.vedova.org/training/missions/） |  |
| cmp-01 | 为什么需要编程语言：人写机器码太难 | 可迁移 | 123 / 95 | Forth 语言的发展故事（http://metaglossary.com/meanings/589842/） | 讲单一语言史 |
| cmp-02 | 编译和解释：整本翻译 vs 同声传译 | 现成可用 | 13 / 9 | 小主人公用 Python 编译器和解释器解决难题（https://dias-irnos.com/best-python-online-compiler/nmi31637cf8-） |  |
| cmp-03 | 编译器的流水线：词法、语法、语义、生成代码 | 现成可用 | 10 / 7 | 少年在代码世界冒险，逐步遇到编译器各阶段（https://astrosaurus.me/posts/javascript-syntax） |  |
| cmp-04 | 词法分析：把代码切成一个个「单词」（token） | 可迁移 | 3 / 0 | 少年在代码世界冒险，逐步遇到编译器各阶段（https://astrosaurus.me/posts/javascript-syntax） | 取其中词法阶段展开 |
| cmp-05 | 语法树：把代码按结构组织成一棵树 | 可迁移 | 28 / 0 | 少年在代码世界冒险，逐步遇到编译器各阶段（https://astrosaurus.me/posts/javascript-syntax） | 取其中语法阶段展开 |
| cmp-06 | 语法错误 vs 运行时错误：编译器能抓住哪些错 | 现成可用 | 27 / 26 | Java 编程错误是捣乱的小精灵（http://computerklinika.com/syntax-error/fix-a-syntax-error-in-a-java-program-is-a.php） |  |
| cmp-07 | 类型检查：防止把文字当数字加 | 现成可用 | 11 / 2 | 编程王国的小角色认识类型检查（https://writeach.com/posts/-MBjiyDXywrAW2kl5MO_/Type-checking-in-programming-languages） |  |
| cmp-08 | 编译优化：编译器替你把代码改得更快 | 缺失 | 19 / 19 | — | 「优化」命中业务优化、神经网络，跑题 |
| cmp-09 | 即时编译（JIT）：边运行边编译热门代码 | 可迁移 | 33 / 4 | Java 虚拟机的趣味故事（http://www.webnewswire.com/2017/04/27/working-of-java-virtual-machine-jvm-in-java/） | 讲 JVM，JIT 需自补 |
| cmp-10 | 垃圾回收：自动收走不再用的内存 | 现成可用 | 11 / 2 | Java 垃圾回收拟人化（http://www.se-radio.net/2016/04/se-radio-episode-255-monica-beckwith-on-java-garbage-collection/） |  |
| sec-01 | 安全三要素：保密、完整、可用 | 可迁移 | 812 / 805 | 信息是小精灵，网络威胁是小怪兽（https://www.swissinfo.ch/eng/digital-information-eludes-security-measures/3627366） | 讲安全意识，未讲三要素 |
| sec-02 | 密码为什么要长：暴力破解的次数随长度爆炸式增长 | 现成可用 | 96 / 92 | 网络小英雄对抗黑客的暴力破解（https://mukhost.com/how-to-protect-brute-force-attacks/） |  |
| sec-03 | 网站不存你的明文密码：存的是哈希值 | 可迁移 | 23 / 8 | 公元前一万年的哈希函数历史故事（http://blog.tyrannyofthemouse.com/2011/11/another-explanation-of-hash-functions.html?showComment=1321306983976） | 讲哈希原理，需接到密码存储 |
| sec-04 | 双因素认证：密码之外再加一道「你拥有的东西」 | 现成可用 | 22 / 10 | 少年 Tom 密码被盗后启用多步认证（https://manchestertimes.co.uk/2021/05/08/google-is-making-everyone-add-two-step-login-to-accounts-as-passwords-too-easy-to-hack/） |  |
| sec-05 | 对称加密：同一把钥匙上锁和开锁 | 现成可用 | 145 / 88 | 主人公在虚拟世界冒险中学到对称与公钥加密（https://www.differencebetween.com/difference-between-symmetric-key-encryption-and-vs-public-key-encryption/） |  |
| sec-06 | 公钥加密：公开的锁，私有的钥匙 | 现成可用 | 27 / 8 | 少年 Alex 解开 RSA 谜题拯救世界（https://crypto.stackexchange.com/questions/31564/how-secure-is-plain-old-rsa?noredirect=1） |  |
| sec-07 | 数字签名和证书：确认对方真是它自称的那个网站 | 现成可用 | 27 / 8 | 数字签名是保护信息的超级英雄（http://www.stophatedumptrump.com/signatures） |  |
| sec-08 | 钓鱼：骗你自己交出密码 | 现成可用 | 76 / 52 | 13 岁 Tom 在网上遇到钓鱼邮件（https://febyte.com/6-tips-that-help-in-detecting-and-avoiding-phishing-emails/） |  |
| sec-09 | 恶意软件的几种类型：病毒、蠕虫、勒索软件 | 现成可用 | 166 / 109 | 电脑里的病毒和恶意软件拟人化作恶（https://store.credufun.id/what-exactly-is-cyber-antivirus/） |  |
| sec-10 | 缓冲区溢出：往装不下的地方硬塞数据 | 缺失 | 39 / 1 | — | 命中整数溢出/ROP，无缓冲区溢出入门故事 |
| sec-11 | DDoS：用海量请求把服务器挤瘫 | 现成可用 | 24 / 5 | Cyberland 遭遇 DDoS 攻击（https://homeworkcorp.com/write-an-original-brief-essay-of-300-words-or-more-about-defending-against-ddos-2/） |  |
| ai-01 | 什么是人工智能：让机器完成通常需要人类智能的任务 | 可迁移 | 836 / 836 | 学生用 Word 智能功能写作文（https://aossea.com/blog/the-role-of-ai-in-microsoft-365-enhancing-user-experiences/） | genre 全是「人工智能」泛命中，无讲定义的 |
| ai-02 | 图灵测试：能不能让人分不清对面是人还是机器 | 可迁移 | 78 / 0 | 未来世界的 Loebner 奖人工智能竞赛（https://www.wikitribune.com/wt/news/article/86805/?revisionID=86850） | 科幻背景，需补测试规则 |
| ai-03 | 规则系统：早期 AI 靠人手写「如果……就……」 | 现成可用 | 37 / 31 | 电脑世界里专家系统的发展故事（http://www.docstoc.com/docs/126392081/Artificial-Intelligence-and-Expert-Systems） |  |
| ai-04 | 搜索：AI 下棋时在一棵可能性树里找最好的一步 | 可迁移 | 5 / 2 | IBM 科学家开发下棋程序（https://designrubicon.com/heuristic-computer-science/） | 讲启发式，非博弈树 |
| ai-05 | 从写规则到学规律：机器学习换了思路 | 可迁移 | 128 / 126 | 聪明小孩 Tom 用机器学习解决生活难题（http://www.meetup.com/Girl-Develop-It-Philadelphia/events/175850262/） | 未对比写规则 vs 学规律 |
| ai-06 | 计算机视觉：机器怎么「看」图片 | 现成可用 | 57 / 7 | 计算机视觉算法是一个个小英雄（http://computervision.cam/computer-vision-algorithms.htm） |  |
| ai-07 | 自然语言处理：让机器处理人话 | 现成可用 | 73 / 10 | 科技王国卡通角色讲自然语言处理（https://www.ns-businesshub.com/technology/prof-christopher-manning-natural-language-processing/） |  |
| ai-08 | 智能体（Agent）：能感知环境、做决定、采取行动的程序 | 缺失 | 5 / 5 | — | 「代理」命中代理服务器，全部跑题 |
| ai-09 | AI 的偏见从数据里来 | 现成可用 | 19 / 18 | 求职者因招聘 AI 偏见被不公平对待（https://aitopics.org/doc/news:0F24FDC0） |  |
| ai-10 | AI 的可解释性：为什么很难说清模型为何这样判断 | 可迁移 | 6 / 1 | 用生活故事讲可解释 AI（https://www.usaii.org/ai-insights/explainable-ai-xai-should-ml-and-ai-engineers-care） | 偏应用场景 |
| ml-01 | 训练和预测：先用旧数据学，再对新数据下判断 | 可迁移 | 40 / 30 | 芬兰用机器学习预测风暴停电（https://techxplore.com/news/2019-07-machine-blackouts-storms.html） | 讲预测应用，训练环节需自补 |
| ml-02 | 监督、无监督、强化学习：有答案学、无答案找规律、试错拿奖励 | 现成可用 | 45 / 6 | 高中生 Lily 探索监督与无监督学习（https://vinodsblog.com/2019/03/31/supervised-vs-unsupervised-machine-learning/） | 强化学习需另补（24f644a） |
| ml-03 | 线性回归：用一条直线拟合数据 | 现成可用 | 8 / 2 | 侦探用最小二乘回归破案（http://slideplayer.com/slide/2342943/） |  |
| ml-04 | 损失函数：用一个数衡量模型错得有多离谱 | 可迁移 | 5 / 1 | 游戏角色靠平均绝对误差提升自己（https://www.statology.org/mean-absolute-error-python/） | 只讲 MAE |
| ml-05 | 梯度下降：蒙着眼下山，每步往最陡的方向走 | 可迁移 | 5 / 2 | 专家把梯度消失比作路上的大坑（https://www.wikiwand.com/en/Vanishing_gradient_problem） | 讲梯度消失，非梯度下降本身 |
| ml-06 | 过拟合：只会背题不会举一反三 | 缺失 | 5 / 0 | — | 无过拟合题材 |
| ml-07 | 神经网络：一层层加权求和再「激活」 | 现成可用 | 50 / 43 | 大脑里的神经元拟人化冒险（https://www.geeksforgeeks.org/introduction-artificial-neural-network-set-2/） |  |
| ml-08 | 反向传播：把错误从输出层一层层往回分摊 | 可迁移 | 8 / 1 | 神经网络是 Neuronopolis 城，神经元是居民（https://discuss.boardinfinity.com/t/what-is-the-difference-between-back-propagation-and-forward-propagation/4862） | 可延伸出误差回传 |
| ml-09 | 卷积神经网络：用小窗口扫图片找特征 | 现成可用 | 10 / 4 | 森林小动物用神奇「大脑网络」完成任务（http://dprogrammer.org/convolutional-neural-network-cnn） |  |
| ml-10 | 词向量：把词变成一串数字，意思近的词数字也近 | 缺失 | 14 / 11 | — | 「向量」命中攻击向量/编程向量，跑题 |
| ml-11 | 大语言模型的本质：根据前文预测下一个词 | 可迁移 | 15 / 14 | 科技王国里 ChatGPT 的童话（https://smartchunks.com/science-behind-chatgpt-understanding-nlp/） | 讲 ChatGPT 原理泛，未聚焦下一个词 |
| ml-12 | Token：大模型读写的最小单位不一定是一个字 | 缺失 | 3 / 3 | — | 命中 StringTokenizer、银行卡 tokenization，跑题 |
| ml-13 | 注意力机制与 Transformer：每个词决定该关注哪些别的词 | 缺失 | 466 / 464 | — | 「注意力」命中「吸引注意力」等套话，466 条候选全是假阳性 |
| ml-14 | 预训练与微调：先读遍书，再专门练某项活 | 缺失 | 2 / 0 | — | 仅 2 条弱候选 |
| ml-15 | 幻觉：大模型为什么会一本正经地编造 | 缺失 | 0 / 0 | — | 0 候选 |

## 原文问题记录

- dr-09 代表故事（4c8c590）称 Intel 处理器算 1+1 得 1.99999999486，整数加法不会这样，改编时换成 0.1+0.2 的浮点例子。
- os-11（79df16c）把驱动程序比作「保护硬件的卫士」，和「翻译」的本义不符。
- prog-08 候选里有《金甲虫》（The Gold-Bug）文学评论，因 bug 一词误入故事集。
- alg-05（362aa1c）、db-10（6f27d33）来源分别是二元期权垃圾站和期刊列表页，正文质量需复核。
- os-06（b0fcfe5）、ca-07 部分候选源自「修复硬盘/虚拟内存」类教程，原理段可能浅。
- 大量 genre 是套话（「激发兴趣」「吸引注意力」），正文开头高度同质（Once upon a time, in a magical world of computers…），改编时开场要重写。

## 可批量迁移的故事框架

| 框架 | 来源例 | 可套知识点 |
|---|---|---|
| 「XX 王国」拟人化：设备/协议是居民，数据是信使 | 17ffb39、cce6518、80d68f1 | net-01～net-13 全学科；也可平移到 os（进程是居民、OS 是管家） |
| 闯关电脑内部，每层是一个关卡 | 430abcc（存储层次） | ca-07、ca-08、os-06、os-07、net-05（分层） |
| 部件拟人分工：CPU 是大脑、RAM 是记忆宫殿 | 8da7edb、8f56105 | ca-04、ca-05、ca-06、os-01、os-11 |
| 两个性格相反的角色对照 | 9931f24（TCP vs UDP）、3b03df2（Cassandra vs MongoDB） | net-07、alg-02、alg-03、cmp-02、sec-05/06、se-02、db-09、ml-02 |
| 算法拟人赛跑 | 54ea6f6（排序算法比赛） | alg-04、alg-05、alg-06、alg-10、alg-11 |
| 小动物/小精灵学技能 | 76ff18e（for 循环）、a71d5b5（OOP 四只动物）、58aea4b（CNN） | prog-02～prog-07、ml-07、ml-09 |
| 少年网上遇险后学会防护 | 16e4c35（钓鱼）、48bdc6b（多步认证）、6f27d33（SQL 注入） | sec-02、sec-04、sec-08、sec-09、sec-11、db-10、net-09 |
| 公司/团队事故复盘 | a9bbe3d（事务）、e417fc8（没测试的 Crazy App） | db-07、db-08、se-04、se-07、se-09 |
| 编译器流水线冒险 | 75c4bc1 | cmp-03、cmp-04、cmp-05、cmp-06、cmp-08 |
