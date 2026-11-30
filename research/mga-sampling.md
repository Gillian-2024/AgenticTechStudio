# MGA 全量分片抽样筛选（2026-11-30）

## 结论

- 从 1000 个分片里均匀抽 40 个行组，共 128 万行（约占全量 0.13%），筛出 **5,709 条** AI/CS 故事体，达到 ≥5,000 的目标。
- 命中率 0.445%，和之前 3 个分片的 0.43%（1021/239366）基本一致。说明命中率在分片之间稳定，前 3 个分片没有偏差。
- 按这个命中率推算，全量 9.61 亿行里约有 **430 万条**符合条件。

## 分片结构（HF tree API + parquet footer 实测）

| 项 | 值 |
|---|---|
| 原始文件 | `data/part-00000…00999-*.gz.parquet`，共 **1000 个** |
| 单分片大小 | 3.20–3.22 GB，合计约 3.21 TB |
| 总行数 | **961,298,419**（逐个读 1000 个 footer 累加）；每分片 961,166–961,408 行 |
| 行组 | 每分片 29–30 个，每个约 3.9 万行、约 130 MB |
| 列 | `content_split`（改写正文），`meta` 结构体：`chunk_id, docid, meta_extra, source, split, genre, audience, raw_text` |

`/api/.../parquet` 接口返回的是 HF 自动转换的 `refs/convert/parquet` 版本，分片划分不同；本次直接读原始 `data/` 文件。

单个行组内各列压缩后大小（分片 500、行组 0）：

| 列 | 大小 |
|---|---|
| `meta.raw_text` | 64.6 MB |
| `content_split` | 54.6 MB |
| `meta.meta_extra` | 3.9 MB |
| `meta.genre` | 3.8 MB |
| `meta.audience` | 2.3 MB |
| 其余 | < 2.5 MB |

## 能否只读 genre/audience

能。parquet 按列分块存储，HF 文件支持 HTTP Range，用 pyarrow 加一个按 Range 读取的文件对象，就能只拉 `meta.genre` 和 `meta.audience` 两列，约占文件的 4.6%（每分片约 180 MB，全量约 150 GB）。

但这次没用这种方式。原因：
- 筛选第 3 步要求正文里至少出现 2 个技术词，必须读 `content_split`；输出还要 `raw_text`。
- 每个行组都有命中（每组 100–200 条），所以「先读 meta 再挑行组」省不下流量。parquet 也不能在行组内只取个别行的正文。
- 只读 meta 列适合的场景：统计体裁/受众分布，或者以后只按 genre 粗筛时。

## 抽样方法

- 均匀取分片：0, 25, 50, …, 975，共 40 个。
- 每个分片只读 1 个行组，行组号取 `k mod 30`，覆盖不同位置。
- 通过 HTTP Range 只拉这个行组的 `content_split` 和 `meta`，不下载整个文件；8 线程并发。
- 筛选逻辑直接 import `scripts/filter_mga_stories.py` 里的 `STORY_GENRE`、`BEGINNER_AUDIENCE`、`topics_of`，规则不变。
- 规模估算：5000 / 0.43% ≈ 116 万行 ≈ 30 个行组，取 40 个留余量。

实际开销：下载 4.27 GB，耗时 19 分钟。

## 结果

| 步骤 | 本次（40 行组） | 之前（3 分片） |
|---|---|---|
| 行数 | 1,282,563 | 239,366 |
| 故事体 | 304,867（23.8%） | — |
| 故事体 + 初学者受众 | 244,144（19.0%） | — |
| 命中 AI/CS | **5,709（0.445%）** | 1,021（0.43%） |

主题分布（一条可命中多个主题）：编程 1460、网络安全 1140、AI 1012、机器人 871、网络 662、数据 401、硬件 305、算法 202。

## 全量方案（未执行）

- 全量跑约需读 3.21 TB（正文和原文占绝大部分），按本次约 3.7 MB/s 计约 10 天，需要更多带宽或在服务器上跑。
- 如果只需要更多条数，继续按行组抽样即可：每多 1 个行组约多 175 条。

## 文件

- 输出：`/tmp/mga-picks-all.jsonl`（字段：shard、row_group、docid、topics、genre、audience、url、text 前 1500 字符、raw_text 前 500 字符）
- 脚本：`scripts/mga_hfrange.py`（HTTP Range 读取单个行组）、`scripts/mga_sample.py`（抽样 + 筛选），用 `/tmp/mga-venv/bin/python scripts/mga_sample.py` 复现
