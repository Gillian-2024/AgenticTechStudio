# 知识点清单：面向零基础观众的计算机与 AI 短视频

> 粒度：一集 1 分钟，讲一个概念。字段说明：
> - **看完能说出**：观众看完后能用自己的话复述的一句话
> - **前置**：建议先看的知识点 id，「—」表示无前置
> - **难度**：入门 / 进阶
> - **关键词**：英文，用于在英文语料中匹配素材

## 参照体系

| 本清单学科 | CS2023 知识领域（KA） | 公开课参照 |
|---|---|---|
| 数据表示 | AR（Architecture and Organization）、MSF | Crash Course CS #3–#4；CS50 Week 0 |
| 计算机组成原理 | AR、SF（Systems Fundamentals） | Crash Course CS #3–#9；MIT 6.004 |
| 操作系统 | OS（Operating Systems）、SF | Crash Course CS #18–#20 |
| 计算机网络 | NC（Networking and Communication） | Crash Course CS #28–#30；CS50 Week 8 |
| 数据库 | DM（Data Management） | CS50 Week 7（SQL） |
| 程序设计、数据结构与算法 | SDF（Software Development Fundamentals）、AL（Algorithmic Foundations）、FPL | CS50 Week 1–5；Berkeley CS61A/61B；Crash Course CS #12–#14 |
| 软件工程 | SE（Software Engineering） | Crash Course CS #16 |
| 编译原理 | FPL（Foundations of Programming Languages） | Crash Course CS #11–#12；Berkeley CS61C（编译与汇编部分） |
| 信息安全 | SEC（Security） | Crash Course CS #31–#33；CS50 Week 10（Cybersecurity） |
| 人工智能、机器学习 | AI（Artificial Intelligence） | Crash Course CS #34；CS50 AI |

CS2023 共 17 个知识领域：AI、AL、AR、DM、FPL、GIT、HCI、MSF、NC、OS、PDC、SDF、SE、SEC、SEP、SF、SPD。本清单未单列的 GIT（图形）、HCI（人机交互）、PDC（并行与分布式）、SEP（社会、伦理与职业）、SPD（特定平台开发）中与大众相关的内容，散入相近学科（如 pdc 相关并入操作系统与网络，SEP 相关并入 AI）。

---

## 1. 数据表示（dr）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| dr-01 | 计算机只认 0 和 1，因为电路最容易稳定区分「通电/断电」两种状态 | — | 入门 | binary digit, bit, on off voltage, two-state switch |
| dr-02 | 二进制怎么数数：每一位是 2 的幂 | dr-01 | 入门 | binary number system, base 2 counting, place value, decimal to binary |
| dr-03 | 字节是 8 个比特，KB/MB/GB 是怎么换算的 | dr-02 | 入门 | byte, kilobyte megabyte gigabyte, data size units, 8 bits |
| dr-04 | 文字在电脑里是一张「字符→编号」的对照表（ASCII、Unicode） | dr-03 | 入门 | ASCII table, Unicode, UTF-8 encoding, character encoding |
| dr-05 | 乱码的原因：存和读用了不同的编码表 | dr-04 | 进阶 | mojibake, encoding mismatch, UTF-8 vs GBK, garbled text |
| dr-06 | 图片是一格格像素，每个像素用红绿蓝三个数表示 | dr-03 | 入门 | pixel, RGB color model, bitmap image, color depth |
| dr-07 | 声音变成数字靠「采样」：每秒量很多次波形的高度 | dr-03 | 入门 | audio sampling rate, analog to digital conversion, waveform, 44.1 kHz |
| dr-08 | 压缩为什么能变小：去掉重复（无损）或去掉人感觉不到的部分（有损） | dr-06, dr-07 | 进阶 | lossless compression, lossy compression, run-length encoding, JPEG artifacts |
| dr-09 | 为什么 0.1+0.2 不等于 0.3：小数在二进制里存不精确 | dr-02 | 进阶 | floating point, IEEE 754, rounding error, 0.1 + 0.2 |
| dr-10 | 负数怎么存：补码让减法变成加法 | dr-02 | 进阶 | two's complement, signed integer, negative binary number, integer overflow |

## 2. 计算机组成原理（ca）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| ca-01 | 晶体管是一个用电控制的开关，芯片里有几十亿个 | dr-01 | 入门 | transistor, semiconductor switch, MOSFET, transistor count |
| ca-02 | 逻辑门（与、或、非）用开关组合做出判断 | ca-01 | 入门 | logic gate, AND OR NOT gate, Boolean logic, truth table |
| ca-03 | 加法器：用逻辑门就能算二进制加法 | ca-02, dr-02 | 进阶 | half adder, full adder, ripple carry adder, binary addition circuit |
| ca-04 | 电脑的五大部件：运算器、控制器、存储器、输入、输出 | — | 入门 | von Neumann architecture, CPU memory input output, stored program computer |
| ca-05 | CPU 一直在重复「取指令—解码—执行」 | ca-04 | 入门 | fetch decode execute cycle, instruction cycle, program counter, CPU instruction |
| ca-06 | 主频 GHz 是什么：CPU 每秒「打拍子」的次数 | ca-05 | 入门 | clock speed, GHz, clock cycle, CPU clock signal |
| ca-07 | 为什么要分内存和硬盘：快的贵且断电丢，慢的便宜且能保存 | ca-04 | 入门 | RAM vs storage, volatile memory, SSD hard drive, memory hierarchy |
| ca-08 | 缓存：把常用的东西放在 CPU 手边 | ca-07 | 进阶 | CPU cache, L1 L2 L3 cache, cache hit miss, locality of reference |
| ca-09 | 多核 CPU：一个芯片里装了几个能各自干活的处理器 | ca-05 | 入门 | multi-core processor, CPU cores, parallel processing, hyper-threading |
| ca-10 | GPU 为什么适合画图和 AI：成千上万个简单核心同时算 | ca-09 | 进阶 | GPU vs CPU, parallel computing, CUDA cores, SIMD |
| ca-11 | 流水线：CPU 像流水线工人一样同时处理多条指令的不同步骤 | ca-05 | 进阶 | instruction pipelining, pipeline stages, branch prediction, pipeline hazard |
| ca-12 | 机器语言和汇编：CPU 真正能读懂的指令长什么样 | ca-05 | 进阶 | machine code, assembly language, instruction set architecture, opcode |

## 3. 操作系统（os）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| os-01 | 操作系统是管家：替所有程序管理 CPU、内存、硬盘和设备 | ca-04 | 入门 | operating system role, kernel, resource management, Windows Linux macOS |
| os-02 | 开机时发生了什么：从固件到加载操作系统 | os-01 | 入门 | boot process, BIOS UEFI, bootloader, kernel loading |
| os-03 | 程序和进程的区别：菜谱和正在做的菜 | os-01 | 入门 | process vs program, process creation, task manager, running process |
| os-04 | 为什么一个 CPU 能「同时」开很多软件：快速轮流切换 | os-03, ca-06 | 入门 | time sharing, CPU scheduling, context switch, multitasking |
| os-05 | 线程：一个进程里的多个分工 | os-03 | 进阶 | thread vs process, multithreading, concurrency, thread scheduling |
| os-06 | 虚拟内存：每个程序都以为自己独占一整块内存 | ca-07, os-03 | 进阶 | virtual memory, paging, page table, address translation |
| os-07 | 内存不够时电脑为什么变卡：把内存内容挪到硬盘（交换） | os-06 | 进阶 | swap space, page fault, thrashing, out of memory |
| os-08 | 文件系统：硬盘上用目录树和索引找文件 | ca-07 | 入门 | file system, directory tree, file allocation table, NTFS ext4 |
| os-09 | 删除文件为什么还能恢复：通常只是删掉了索引 | os-08 | 进阶 | file deletion, data recovery, secure erase, unlink inode |
| os-10 | 死锁：两个程序互相等对方先放手 | os-05 | 进阶 | deadlock, mutex lock, dining philosophers, resource contention |
| os-11 | 驱动程序：让操作系统认识新硬件的翻译 | os-01 | 入门 | device driver, hardware abstraction, plug and play, interrupt |
| os-12 | 权限与用户模式：为什么装软件要输密码 | os-01 | 进阶 | user mode kernel mode, privilege level, administrator permission, system call |

## 4. 计算机网络（net）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| net-01 | 互联网是许多网络互相连起来的网络 | — | 入门 | internet history, ARPANET, network of networks, router |
| net-02 | 数据是切成小包分别送的（分组交换） | net-01 | 入门 | packet switching, data packet, packet routing, circuit switching |
| net-03 | IP 地址是每台设备的门牌号 | net-02 | 入门 | IP address, IPv4 IPv6, public private IP, NAT |
| net-04 | DNS 是互联网的电话簿：把网址翻成 IP 地址 | net-03 | 入门 | DNS lookup, domain name system, DNS resolver, domain to IP |
| net-05 | 网络分层：每层只管一件事（TCP/IP 四层） | net-02 | 进阶 | TCP/IP model, OSI model, network layers, protocol stack |
| net-06 | TCP 三次握手：先确认双方都在线再传数据 | net-05 | 进阶 | TCP three-way handshake, SYN ACK, TCP connection, reliable transport |
| net-07 | TCP 和 UDP 的区别：可靠到达 vs 快但可能丢 | net-06 | 进阶 | TCP vs UDP, packet loss, retransmission, video streaming protocol |
| net-08 | 打开一个网页的全过程 | net-04, net-06 | 进阶 | what happens when you type a URL, HTTP request, browser rendering, web server |
| net-09 | HTTP 和 HTTPS：后者给通信加了锁 | net-08 | 入门 | HTTP vs HTTPS, TLS encryption, SSL certificate, padlock icon |
| net-10 | 路由器怎么决定包往哪走 | net-03 | 进阶 | routing table, packet forwarding, BGP, hop count |
| net-11 | Wi-Fi 是用无线电波传数据 | net-02 | 入门 | Wi-Fi radio waves, 2.4 GHz 5 GHz, wireless router, signal interference |
| net-12 | 带宽和延迟不是一回事：水管粗细 vs 水流到的时间 | net-02 | 入门 | bandwidth vs latency, ping time, Mbps, network speed test |
| net-13 | CDN：把内容复制到离你近的服务器 | net-12 | 进阶 | content delivery network, edge server, caching, latency reduction |

## 5. 数据库（db）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| db-01 | 为什么不用 Excel 存所有数据：数据库支持多人同时读写和海量数据 | os-08 | 入门 | database vs spreadsheet, DBMS, data storage, concurrent access |
| db-02 | 关系表：行是一条记录，列是一个属性 | db-01 | 入门 | relational database, table row column, record field, relational model |
| db-03 | 主键：给每条记录一个不重复的身份证号 | db-02 | 入门 | primary key, unique identifier, foreign key, table relationship |
| db-04 | SQL：用接近英语的语句向数据库提问 | db-02 | 入门 | SQL SELECT query, WHERE clause, structured query language, SQL basics |
| db-05 | 连接（JOIN）：把两张表按共同字段拼起来 | db-03, db-04 | 进阶 | SQL JOIN, inner join, left join, table join diagram |
| db-06 | 索引：像书的目录，让查找不用一页页翻 | db-04, alg-05 | 进阶 | database index, B-tree, query performance, full table scan |
| db-07 | 事务：转账要么全成功要么全不算 | db-01 | 进阶 | database transaction, ACID properties, commit rollback, atomicity |
| db-08 | 并发冲突：两个人同时改同一条数据怎么办 | db-07 | 进阶 | concurrency control, database locking, race condition, isolation level |
| db-09 | NoSQL：不用表格结构存数据的另一类数据库 | db-02 | 进阶 | NoSQL, document database, key-value store, SQL vs NoSQL |
| db-10 | SQL 注入：把恶意语句混进输入框 | db-04 | 进阶 | SQL injection attack, input sanitization, parameterized query, prepared statement |

## 6. 程序设计、数据结构与算法（prog / alg）

### 6a. 程序设计（prog）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| prog-01 | 程序是一串写给计算机的、不能有歧义的步骤 | — | 入门 | what is programming, computer program, instructions, pseudocode |
| prog-02 | 变量是贴了名字的盒子 | prog-01 | 入门 | variable assignment, data type, integer string, programming variable |
| prog-03 | 条件判断：如果……就……否则 | prog-02 | 入门 | if else statement, conditional, boolean expression, control flow |
| prog-04 | 循环：让计算机重复做一件事 | prog-03 | 入门 | for loop, while loop, iteration, infinite loop |
| prog-05 | 函数：把一段步骤打包起个名字，随时调用 | prog-04 | 入门 | function definition, parameters arguments, return value, code reuse |
| prog-06 | 递归：函数自己调用自己，问题越拆越小 | prog-05 | 进阶 | recursion, base case, recursive function, factorial |
| prog-07 | 面向对象：把数据和操作它的方法装在一起 | prog-05 | 进阶 | object-oriented programming, class and object, encapsulation, inheritance |
| prog-08 | Bug 从哪来、怎么调试 | prog-04 | 入门 | software bug, debugging, breakpoint, first computer bug moth |

### 6b. 数据结构与算法（alg）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| alg-01 | 算法是解决问题的明确步骤，菜谱就是一种算法 | prog-01 | 入门 | what is an algorithm, step-by-step procedure, algorithm examples |
| alg-02 | 数组和链表：连续排座 vs 手拉手 | prog-02 | 进阶 | array vs linked list, contiguous memory, node pointer, data structure |
| alg-03 | 栈和队列：后进先出 vs 先进先出 | alg-02 | 入门 | stack LIFO, queue FIFO, push pop, undo stack |
| alg-04 | 时间复杂度（大 O）：数据量变大时，耗时怎么增长 | alg-01 | 进阶 | Big O notation, time complexity, O(n) O(log n), algorithm efficiency |
| alg-05 | 二分查找：每次排除一半，翻字典找词 | alg-04 | 入门 | binary search, sorted array, divide in half, logarithmic time |
| alg-06 | 排序算法：冒泡排序和归并排序为什么快慢不同 | alg-04 | 进阶 | bubble sort, merge sort, sorting algorithm comparison, divide and conquer |
| alg-07 | 哈希表：用计算直接算出东西放在哪 | alg-02 | 进阶 | hash table, hash function, key-value lookup, hash collision |
| alg-08 | 树：文件夹、家谱都是树结构 | alg-02 | 入门 | tree data structure, binary tree, root node leaf, hierarchical data |
| alg-09 | 图：地图、社交关系用「点和线」表示 | alg-02 | 入门 | graph data structure, vertices edges, social network graph, adjacency |
| alg-10 | 导航怎么找最短路：Dijkstra 算法 | alg-09 | 进阶 | Dijkstra algorithm, shortest path, weighted graph, route planning |
| alg-11 | 有些问题再快的电脑也算不完（如旅行商问题） | alg-04 | 进阶 | traveling salesman problem, NP-hard, combinatorial explosion, P vs NP |

## 7. 软件工程（se）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| se-01 | 写软件不只是写代码：需求、设计、开发、测试、上线、维护 | prog-01 | 入门 | software development life cycle, SDLC, requirements, maintenance |
| se-02 | 瀑布和敏捷：一次规划到底 vs 小步快跑 | se-01 | 入门 | waterfall vs agile, scrum sprint, iterative development, kanban |
| se-03 | 版本控制：代码的「时光机」和多人协作工具 | se-01 | 入门 | version control, git commit, branching and merging, code history |
| se-04 | 测试：用自动检查确认改动没把旧功能弄坏 | prog-08 | 进阶 | unit testing, regression testing, test automation, test coverage |
| se-05 | 模块化：把大系统拆成可独立替换的部件 | prog-05 | 进阶 | modular design, separation of concerns, loose coupling, software architecture |
| se-06 | API：软件之间约定好的「点菜单」 | se-05 | 入门 | API explained, application programming interface, REST API, request response |
| se-07 | 技术债：图快留下的隐患以后要加倍还 | se-05 | 进阶 | technical debt, code refactoring, legacy code, code quality |
| se-08 | 代码评审：上线前让同事看一遍 | se-03 | 入门 | code review, pull request, peer review, coding standards |
| se-09 | 灰度发布：新版本先给一小部分人用 | se-01 | 进阶 | canary release, staged rollout, feature flag, A/B testing deployment |
| se-10 | 开源软件：源代码公开、任何人可查看和改进 | se-03 | 入门 | open source software, open source license, GPL MIT license, community contribution |

## 8. 编译原理（cmp）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| cmp-01 | 为什么需要编程语言：人写机器码太难 | ca-12 | 入门 | high-level programming language, machine code vs source code, abstraction |
| cmp-02 | 编译和解释：整本翻译 vs 同声传译 | cmp-01 | 入门 | compiler vs interpreter, compiled language, interpreted language, Python C |
| cmp-03 | 编译器的流水线：词法、语法、语义、生成代码 | cmp-02 | 进阶 | compiler phases, front end back end, compilation pipeline, code generation |
| cmp-04 | 词法分析：把代码切成一个个「单词」（token） | cmp-03 | 进阶 | lexical analysis, tokenizer, lexer, token stream |
| cmp-05 | 语法树：把代码按结构组织成一棵树 | cmp-04, alg-08 | 进阶 | abstract syntax tree, parsing, parse tree, grammar |
| cmp-06 | 语法错误 vs 运行时错误：编译器能抓住哪些错 | cmp-05 | 入门 | syntax error, runtime error, compile-time error, type error |
| cmp-07 | 类型检查：防止把文字当数字加 | cmp-06 | 进阶 | static typing, dynamic typing, type checking, type system |
| cmp-08 | 编译优化：编译器替你把代码改得更快 | cmp-03 | 进阶 | compiler optimization, dead code elimination, constant folding, loop unrolling |
| cmp-09 | 即时编译（JIT）：边运行边编译热门代码 | cmp-02 | 进阶 | just-in-time compilation, JIT compiler, bytecode, virtual machine |
| cmp-10 | 垃圾回收：自动收走不再用的内存 | os-06 | 进阶 | garbage collection, memory leak, automatic memory management, reference counting |

## 9. 信息安全（sec）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| sec-01 | 安全三要素：保密、完整、可用 | — | 入门 | CIA triad, confidentiality integrity availability, information security |
| sec-02 | 密码为什么要长：暴力破解的次数随长度爆炸式增长 | dr-02 | 入门 | password strength, brute force attack, password entropy, password length |
| sec-03 | 网站不存你的明文密码：存的是哈希值 | sec-02, alg-07 | 进阶 | password hashing, salted hash, bcrypt, data breach |
| sec-04 | 双因素认证：密码之外再加一道「你拥有的东西」 | sec-02 | 入门 | two-factor authentication, 2FA, one-time password, authenticator app |
| sec-05 | 对称加密：同一把钥匙上锁和开锁 | sec-01 | 入门 | symmetric encryption, AES, secret key, Caesar cipher |
| sec-06 | 公钥加密：公开的锁，私有的钥匙 | sec-05 | 进阶 | public key cryptography, asymmetric encryption, RSA, key exchange |
| sec-07 | 数字签名和证书：确认对方真是它自称的那个网站 | sec-06, net-09 | 进阶 | digital signature, certificate authority, TLS certificate, man-in-the-middle |
| sec-08 | 钓鱼：骗你自己交出密码 | sec-02 | 入门 | phishing email, social engineering, fake login page, spear phishing |
| sec-09 | 恶意软件的几种类型：病毒、蠕虫、勒索软件 | os-03 | 入门 | computer worm, ransomware, trojan horse, malware types |
| sec-10 | 缓冲区溢出：往装不下的地方硬塞数据 | ca-12 | 进阶 | buffer overflow, memory safety, exploit, stack smashing |
| sec-11 | DDoS：用海量请求把服务器挤瘫 | net-08 | 进阶 | DDoS attack, botnet, denial of service, traffic flood |

## 10. 人工智能（ai）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| ai-01 | 什么是人工智能：让机器完成通常需要人类智能的任务 | — | 入门 | artificial intelligence definition, narrow AI vs general AI, AI history |
| ai-02 | 图灵测试：能不能让人分不清对面是人还是机器 | ai-01 | 入门 | Turing test, imitation game, machine intelligence, chatbot |
| ai-03 | 规则系统：早期 AI 靠人手写「如果……就……」 | ai-01, prog-03 | 入门 | expert system, rule-based AI, symbolic AI, knowledge base |
| ai-04 | 搜索：AI 下棋时在一棵可能性树里找最好的一步 | alg-08 | 进阶 | game tree search, minimax algorithm, chess engine, alpha-beta pruning |
| ai-05 | 从写规则到学规律：机器学习换了思路 | ai-03 | 入门 | machine learning vs traditional programming, learning from data, rule-based vs ML |
| ai-06 | 计算机视觉：机器怎么「看」图片 | ai-05, dr-06 | 入门 | computer vision, image recognition, object detection, face detection |
| ai-07 | 自然语言处理：让机器处理人话 | ai-05 | 入门 | natural language processing, NLP, text classification, machine translation |
| ai-08 | 智能体（Agent）：能感知环境、做决定、采取行动的程序 | ai-01 | 进阶 | intelligent agent, perception action loop, autonomous agent, AI agent tool use |
| ai-09 | AI 的偏见从数据里来 | ai-05 | 入门 | algorithmic bias, biased training data, AI fairness, facial recognition bias |
| ai-10 | AI 的可解释性：为什么很难说清模型为何这样判断 | ai-05 | 进阶 | explainable AI, black box model, interpretability, XAI |

## 11. 机器学习（含深度学习、大模型）（ml）

| id | 看完能说出 | 前置 | 难度 | 关键词 |
|---|---|---|---|---|
| ml-01 | 训练和预测：先用旧数据学，再对新数据下判断 | ai-05 | 入门 | training vs inference, training data, model prediction, machine learning workflow |
| ml-02 | 监督、无监督、强化学习：有答案学、无答案找规律、试错拿奖励 | ml-01 | 入门 | supervised learning, unsupervised learning, reinforcement learning, types of machine learning |
| ml-03 | 线性回归：用一条直线拟合数据 | ml-01 | 入门 | linear regression, line of best fit, house price prediction, least squares |
| ml-04 | 损失函数：用一个数衡量模型错得有多离谱 | ml-03 | 进阶 | loss function, mean squared error, cost function, prediction error |
| ml-05 | 梯度下降：蒙着眼下山，每步往最陡的方向走 | ml-04 | 进阶 | gradient descent, learning rate, loss landscape, local minimum |
| ml-06 | 过拟合：只会背题不会举一反三 | ml-01 | 入门 | overfitting, underfitting, training vs test set, generalization |
| ml-07 | 神经网络：一层层加权求和再「激活」 | ml-03 | 进阶 | artificial neural network, neuron weights bias, activation function, hidden layer |
| ml-08 | 反向传播：把错误从输出层一层层往回分摊 | ml-05, ml-07 | 进阶 | backpropagation, chain rule, weight update, neural network training |
| ml-09 | 卷积神经网络：用小窗口扫图片找特征 | ml-07, ai-06 | 进阶 | convolutional neural network, CNN filter, feature map, image classification |
| ml-10 | 词向量：把词变成一串数字，意思近的词数字也近 | ml-07, ai-07 | 进阶 | word embedding, word2vec, vector space, semantic similarity |
| ml-11 | 大语言模型的本质：根据前文预测下一个词 | ml-10 | 入门 | large language model, next token prediction, autoregressive model, LLM |
| ml-12 | Token：大模型读写的最小单位不一定是一个字 | ml-11, cmp-04 | 入门 | tokenization LLM, subword token, byte pair encoding, context window |
| ml-13 | 注意力机制与 Transformer：每个词决定该关注哪些别的词 | ml-10 | 进阶 | attention mechanism, transformer architecture, self-attention, attention is all you need |
| ml-14 | 预训练与微调：先读遍书，再专门练某项活 | ml-11 | 进阶 | pretraining, fine-tuning, RLHF, instruction tuning |
| ml-15 | 幻觉：大模型为什么会一本正经地编造 | ml-11 | 入门 | AI hallucination, LLM hallucination, factual errors, retrieval augmented generation |

---

## 跨学科建议学习顺序

### 路线 A：从底层到上层（按层）

| 层 | 内容 | 主要 id |
|---|---|---|
| L0 信息怎么变成数字 | 0 和 1、字节、文字/图片/声音编码 | dr-01 → dr-04、dr-06、dr-07 |
| L1 硬件怎么算 | 晶体管、逻辑门、CPU 循环、内存与硬盘 | ca-01、ca-02、ca-04 → ca-07、ca-09 |
| L2 系统怎么管 | 操作系统、进程、文件 | os-01 → os-04、os-08、os-11 |
| L3 怎么指挥计算机 | 程序基本结构、算法入门、编译与解释 | prog-01 → prog-05、alg-01、alg-05、cmp-01、cmp-02 |
| L4 计算机怎么连起来 | 互联网、IP、DNS、HTTPS、带宽与延迟 | net-01 → net-04、net-09、net-12 |
| L5 数据怎么存和查 | 数据库、表、SQL | db-01 → db-04 |
| L6 软件怎么做出来 | 开发流程、版本控制、API | se-01 → se-03、se-06 |
| L7 怎么保护 | 密码、2FA、钓鱼、加密 | sec-01、sec-02、sec-04、sec-05、sec-08 |
| L8 机器怎么「学」 | AI 概念、机器学习、神经网络 | ai-01、ai-05、ml-01、ml-02、ml-06、ml-03 → ml-05、ml-07 |
| L9 大模型 | 下一个词预测、token、注意力、幻觉 | ml-10 → ml-15 |
| 进阶回补 | 各层标「进阶」的条目，按前置 id 回填 | 其余条目 |

### 路线 B：从生活现象切入（每个问题带出一串知识点）

| 生活问题 | 依次讲 |
|---|---|
| 手机存储写 128GB，为什么实际能用的更少？ | dr-02 → dr-03 → os-08 |
| 电脑开太多软件为什么会卡？ | ca-07 → os-03 → os-04 → os-06 → os-07 |
| 为什么收到的文件是乱码？ | dr-04 → dr-05 |
| 照片为什么能压缩、越压越糊？ | dr-06 → dr-08 |
| 输入网址后几秒发生了什么？ | net-03 → net-04 → net-06 → net-08 → net-09 |
| 视频通话卡顿是网速慢吗？ | net-12 → net-07 → net-13 |
| 导航怎么算出最快路线？ | alg-09 → alg-04 → alg-10 |
| 网上转账为什么不会「钱扣了没到账」？ | db-01 → db-07 → db-08 |
| 网站泄露了，我的密码危险吗？ | sec-02 → sec-03 → sec-04 → sec-08 |
| 为什么 App 老是要更新？ | se-01 → se-04 → se-09 → se-07 |
| 刷到的推荐为什么越来越准？ | ai-05 → ml-01 → ml-02 → ml-06 |
| 聊天机器人是怎么「想」出回答的？ | ml-11 → ml-12 → ml-10 → ml-13 → ml-14 → ml-15 |
| 为什么 AI 公司都抢显卡？ | ca-09 → ca-10 → ml-07 → ml-08 |

---

## 出处

- ACM/IEEE-CS/AAAI, *Computer Science Curricula 2023*（17 个知识领域）：https://dl.acm.org/doi/book/10.1145/3664191
- CS2023 发布说明：https://www.acm.org/media-center/2024/june/cs-2023
- CS2023 知识领域介绍幻灯片：https://csed.acm.org/wp-content/uploads/2024/04/CS2023Presentation1.pdf
- CS2023 用于课程设计：https://csed.acm.org/wp-content/uploads/2024/08/CCSCMW-Final.pdf
- Crash Course Computer Science 剧集列表：https://www.pbs.org/crash-course-computer-science-sitemap.xml
- Crash Course Computer Science 节目页：https://www.pbssocal.org/shows/crash-course-computer-science
- CS50 课程主页（周次大纲）：https://cs50.harvard.edu/x/
- CS50 AI：https://cs50.harvard.edu/ai/
- MIT 6.004 Computation Structures（OCW）：https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/
- Berkeley CS61A：https://cs61a.org/ ；CS61C：https://cs61c.org/

> 核实说明：CS2023 KA 数量（17）与 Crash Course CS 剧集（共 40 集）已经网页搜索核对。CS2023 的 17 个 KA 缩写、Crash Course 各集编号与主题对应关系、CS50/6.004/CS61 系列链接按已知课程信息填写，本轮未逐页打开核对，使用前建议抽查。
