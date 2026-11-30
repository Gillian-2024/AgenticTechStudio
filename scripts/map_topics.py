"""知识点 × MGA 故事召回。用法: /tmp/mga-venv/bin/python scripts/map_topics.py
输入 research/curriculum-topics.md、/tmp/mga-picks-all.jsonl；输出 /tmp/mga-topic-candidates.json。
得分 = 3 × genre 中文核心词命中数 + 1 × 英文关键词命中数(正文+raw_text, 每词至多计 1 次)。"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
ZH = {
 "dr-01":["二进制","0和1","比特","开关"],"dr-02":["二进制","进制","计数"],"dr-03":["字节","存储单位","KB"],
 "dr-04":["字符编码","ASCII","Unicode","编码"],"dr-05":["乱码","编码"],"dr-06":["像素","RGB","图像"],
 "dr-07":["采样","音频","声音"],"dr-08":["压缩"],"dr-09":["浮点","小数","精度"],"dr-10":["补码","负数","溢出"],
 "ca-01":["晶体管","半导体","芯片"],"ca-02":["逻辑门","布尔","与门"],"ca-03":["加法器"],"ca-04":["冯·诺依曼","冯诺依曼","计算机组成","硬件组成"],
 "ca-05":["指令周期","取指","CPU"],"ca-06":["时钟","主频"],"ca-07":["内存","硬盘","存储"],"ca-08":["缓存","内存层次"],
 "ca-09":["多核","并行"],"ca-10":["GPU","显卡"],"ca-11":["流水线"],"ca-12":["汇编","机器语言","指令集"],
 "os-01":["操作系统"],"os-02":["启动","开机","BIOS"],"os-03":["进程"],"os-04":["调度","多任务","时间片"],
 "os-05":["线程","多线程"],"os-06":["虚拟内存","分页"],"os-07":["交换","页面置换"],"os-08":["文件系统","目录"],
 "os-09":["删除","数据恢复"],"os-10":["死锁","哲学家"],"os-11":["驱动"],"os-12":["权限","内核态"],
 "net-01":["互联网","网络"],"net-02":["数据包","分组"],"net-03":["IP地址","IP 地址","门牌"],"net-04":["DNS","域名"],
 "net-05":["分层","协议栈","OSI"],"net-06":["握手","TCP"],"net-07":["UDP","TCP"],"net-08":["网页","浏览器","HTTP"],
 "net-09":["HTTPS","加密","证书"],"net-10":["路由"],"net-11":["Wi-Fi","无线","WiFi"],"net-12":["带宽","延迟"],"net-13":["CDN","内容分发"],
 "db-01":["数据库"],"db-02":["关系型","数据表","表格"],"db-03":["主键","外键"],"db-04":["SQL","查询"],
 "db-05":["连接","JOIN"],"db-06":["索引","B树"],"db-07":["事务","ACID","回滚"],"db-08":["并发","锁"],
 "db-09":["NoSQL","非关系"],"db-10":["SQL注入","注入"],
 "prog-01":["编程","程序"],"prog-02":["变量","数据类型"],"prog-03":["条件","if"],"prog-04":["循环"],
 "prog-05":["函数"],"prog-06":["递归"],"prog-07":["面向对象","类和对象","继承"],"prog-08":["调试","bug","Bug","漏洞"],
 "alg-01":["算法"],"alg-02":["数组","链表"],"alg-03":["栈","队列"],"alg-04":["时间复杂度","复杂度","大O"],
 "alg-05":["二分查找","二分"],"alg-06":["排序"],"alg-07":["哈希","散列"],"alg-08":["树","二叉树"],
 "alg-09":["图论","图结构","节点"],"alg-10":["最短路径","Dijkstra","迪杰斯特拉"],"alg-11":["旅行商","NP"],
 "se-01":["软件开发","生命周期","软件工程"],"se-02":["敏捷","瀑布","Scrum"],"se-03":["版本控制","Git","git"],
 "se-04":["测试","单元测试"],"se-05":["模块化","架构"],"se-06":["API","接口"],"se-07":["技术债","重构"],
 "se-08":["代码审查","代码评审"],"se-09":["灰度","发布"],"se-10":["开源"],
 "cmp-01":["编程语言","高级语言"],"cmp-02":["编译","解释器"],"cmp-03":["编译器"],"cmp-04":["词法"],
 "cmp-05":["语法树","语法分析"],"cmp-06":["语法错误","错误"],"cmp-07":["类型检查","类型系统"],"cmp-08":["编译优化","优化"],
 "cmp-09":["即时编译","JIT","虚拟机"],"cmp-10":["垃圾回收","内存泄漏"],
 "sec-01":["信息安全","网络安全"],"sec-02":["密码","暴力破解"],"sec-03":["哈希","密码存储"],"sec-04":["双因素","验证码","认证"],
 "sec-05":["对称加密","凯撒","加密"],"sec-06":["公钥","非对称","RSA"],"sec-07":["数字签名","证书"],"sec-08":["钓鱼","诈骗","社会工程"],
 "sec-09":["病毒","恶意软件","勒索"],"sec-10":["缓冲区溢出","溢出"],"sec-11":["DDoS","拒绝服务"],
 "ai-01":["人工智能","AI"],"ai-02":["图灵测试","图灵"],"ai-03":["专家系统","规则"],"ai-04":["博弈","下棋","搜索树"],
 "ai-05":["机器学习"],"ai-06":["计算机视觉","图像识别","人脸识别"],"ai-07":["自然语言处理","NLP","翻译"],"ai-08":["智能体","Agent","代理"],
 "ai-09":["偏见","公平"],"ai-10":["可解释","黑箱"],
 "ml-01":["训练","预测"],"ml-02":["监督学习","无监督","强化学习"],"ml-03":["线性回归","回归"],"ml-04":["损失函数","误差"],
 "ml-05":["梯度下降","梯度"],"ml-06":["过拟合","泛化"],"ml-07":["神经网络","神经元"],"ml-08":["反向传播"],
 "ml-09":["卷积"],"ml-10":["词向量","嵌入","向量"],"ml-11":["大语言模型","语言模型","GPT"],"ml-12":["token","分词"],
 "ml-13":["注意力","Transformer"],"ml-14":["微调","预训练"],"ml-15":["幻觉"],
}
def topics():
    out = []
    for line in (ROOT/"research/curriculum-topics.md").read_text().splitlines():
        m = re.match(r"^\| ([a-z]+-\d+) \| (.+?) \| .+? \| .+? \| (.+?) \|$", line)
        if m: out.append(dict(id=m[1], say=m[2], en=[k.strip() for k in m[3].split(",") if k.strip()]))
    return out
def main():
    T = topics(); missing = [t["id"] for t in T if t["id"] not in ZH]
    if missing: sys.exit(f"缺中文核心词: {missing}")
    pats = {t["id"]: [re.compile(r"(?<![A-Za-z0-9])"+re.escape(k)+r"(?![A-Za-z0-9])", re.I) for k in t["en"]] for t in T}
    rows = [json.loads(l) for l in open("/tmp/mga-picks-all.jsonl")]
    res = {}
    for t in T:
        sc = []
        for r in rows:
            g = r.get("genre") or ""; body = (r.get("text") or "") + "\n" + (r.get("raw_text") or "")
            zh = sum(1 for w in ZH[t["id"]] if w.lower() in g.lower())
            en = sum(1 for p in pats[t["id"]] if p.search(body))
            s = 3*zh + en
            if s: sc.append((s, zh, en, r["docid"]))
        sc.sort(key=lambda x: (-x[0], -x[1]))
        res[t["id"]] = dict(say=t["say"], n_candidates=len(sc), n_genre_hit=sum(1 for x in sc if x[1]),
                            n_strong=sum(1 for x in sc if x[1] and x[2]),
                            top20=[dict(docid=d, score=s, zh=z, en=e) for s, z, e, d in sc[:20]])
    json.dump(res, open("/tmp/mga-topic-candidates.json", "w"), ensure_ascii=False, indent=1)
    print(len(T), "topics")
if __name__ == "__main__": main()
