# 四平台定时发布与改期

一集在四个平台对应四个独立档期。先确定作品，再比较时间。改期不会改变作品身份。后台里的旧预约要保留到新时间核验通过，避免把手动提交过的稿件重新上传。

## 下一季怎么跑

在仓库外建私有目录，把[计划模板](season.example.json)复制为 `season.private.json`。使用 Node.js 22 和 puppeteer-core。下面的示例时间和窗口仅用于演练，按各平台实际规则填写分钟数。在线操作只连接本机指定端口的专用 Chrome，先登录并确认账号、合集及发布权限。不要与其他发布程序共用浏览器。

1. `season` 每季唯一。按播出顺序填 `episodes`，至少两条。首日先发导览，再发第二集，之后每天一集，最后一条用 final。北京时间。单集可加 `"slots":{"wx":"2031-01-01 19:00"}`，不得倒序。leadMinutes 为最短提前量，windowMinutes 为最远预约范围。
2. 每集一个目录，默认使用 key，也可指定 dir。以 01 为例，放入 01.mp4、01.srt、01-cover-34.png、01-cover-43.png、01-cover-169.png 和 publish.md。文案用 UTF-8、LF 换行，section 唯一匹配二级标题开头。[示例文案](publish.example.md)按集修改，视频号描述和其余平台标题要能唯一识别作品。
3. 先预览，再只读查重。核对平台、账号、文案、文件、时间及审核状态。对人工提交的旧稿，核实原视频后，在该集填写 `"originals":{"wx":{"id":"管理页识别值","hash":"该集该平台素材指纹"}}`。id 来自 audit 报告 observed，hash 来自 plan 该行，不能用全季指纹替代。页面没有作品链接时使用标题摘要，仅供定位，不能证明视频相同。改动后重新预览。

```sh
PLAN="$HOME/season/season.private.json"
node scripts/publish_season.js "$PLAN" --plan
node scripts/publish_season.js "$PLAN" --audit
# 授权后从下面两种方式中选一种。SHA 填预览末尾的 Plan SHA256
node scripts/publish_season.js "$PLAN" --apply "$SHA"
node scripts/publish_season.js "$PLAN" --watch "$SHA"
```

apply 只跑一轮。watch 等下个已配置窗口，重读计划和素材，指纹变化即停。它是前台进程，需电脑唤醒、浏览器可用。不会安装系统任务，也不会自动登录。没有可继续的窗口时退出。页面结构变化时先只读检查，可配置 nameSelector、avatar、rowSelector、emptySelector。空列表必须有独立空状态证据。

### 异常和恢复

- 保持同一私有状态目录（默认计划旁的 .ats-local），保留 ledger.json、报告及锁。只在提交前的超时重试一次。提交后未确认只回读，不重发。verify 需要复核，审核中即使带定时时间也保留原稿。hold 暂停该账号，后续标为 deferred。其他平台独立继续。
- 发生验证或报错先处理平台提示，运行 audit 检查原稿。确认风险解除后，仅移走该账号对应的 .pause 文件再执行同一计划。进程异常退出留下 runner.lock 或 ledger.json.lock 时，先核对锁内 PID 和进程，确认已退出后备份再移走残留锁。不要清空台账或手工删除 pending。无法证明原稿状态时停止操作。
- 运行 `node --test tests/test_schedule.js tests/test_publishing.js`。将 ATS_TEST_CHROME 指向 Chrome 可执行文件再运行 `node --test tests/test_publish_calendar.js` 检查四种本地模拟日历。模拟测试不验证当前线上页面，首次接入新账号先做只读检查。

## 离线演练

在仓库根目录运行下面的合成示例。它模拟同一平台的一条手动预约、一条要提前一天的原稿和一条尚未进入预约窗口的作品。预期依次输出 `confirmed`、`edit`、`wait`。不会打开浏览器或写入平台。

```sh
node scripts/schedule.js <<'JSON'
{
  "jobs": [
    {"account":"demo","platform":"example","key":"A","hash":"h1","slot":"2030-12-31 10:00"},
    {"account":"demo","platform":"example","key":"B","hash":"h2","slot":"2031-01-01 12:00","previousId":"b"},
    {"account":"demo","platform":"example","key":"C","hash":"h3","slot":"2031-01-03 12:00"}
  ],
  "view": {
    "account":"demo","platform":"example","complete":true,"blocked":false,"pending":false,
    "now":"2030-12-30 09:00","earliest":"2030-12-30 10:00","latest":"2031-01-02 20:00",
    "rows":[
      {"id":"a","key":"A","hash":"h1","slot":"2030-12-31 10:00","status":"scheduled"},
      {"id":"b","key":"B","hash":"h2","slot":"2031-01-02 12:00","status":"scheduled"}
    ]
  }
}
JSON
node --test tests/test_schedule.js
```

## 接入发布包

1. 审片通过后，按平台生成计划。时间使用北京时间，精确到分钟。用 `daily(first, times)` 生成首日两条、此后每日一条的日历。前两个时间必须递增。按季、集、平台和创作者区分作品，保留原稿 ID、成片与文案清单的 SHA-256。备份计划、回执、暂停记录，再修改目标日期。
2. 根据平台当前规则配置预约范围，读取管理列表并用页面控件验证目标时间。平台可能只显示作品标题或正文前缀。用标题、内容、账号及原稿 ID 关联本地素材清单，不能从目标计划倒填后台证据。匹配有歧义、缺页、登录失效或触发验证时暂停该平台。历史回执只用于查重，手动提交也要回读。
3. 同一平台按目标时间串行处理。目标时段被占用时先核对占用者，每次写入后刷新列表并重算。窗口未开放保留原时间，留待下一轮。已过期、已发布或原稿失踪都禁止自动补发。撤回需另行授权并核对原稿消失后才可解除对应锁。
4. 编辑原稿后重新检查短标题、完整正文、标签、封面、字幕、合集、版权与 AI 标注。视频号编辑时可能重置标注。小红书编辑页和新建页的按钮布局不同，按当前按钮文字和定时状态定位，禁止复用固定点击坐标。
5. 只有管理页同一作品显示定时状态与目标年月日、时分完全一致，才记录预约成功。提交提示、审核中、转码中都需继续查证。实际上线另查已发布列表，同时复查封面。

## 四个平台的日期控件

| 平台 | 容易选错的地方 | 脚本处理 |
|---|---|---|
| 小红书 | 年份、月份文字也能点击 | 只取四个可见箭头中的内侧按钮，校验完整年月后再选唯一可用日期 |
| B 站 | 相邻的两个箭头切换单位不同 | 按月份控件选择，排除禁用项，回读日期与时分 |
| 抖音 | 日历会混入相邻月的同号日期 | 排除偏移日期，核对完整输入值 |
| 视频号 | 年和月分成两个标签 | 合并标签，按目标月份前进或后退，回读发表时间 |

四个 `publish_*.js` 共用 [月份校验](../scripts/schedule.js)。日期不合法、翻月未生效或跳错月份会停止。指定定时时间后，`READY` 仅表示表单检查通过。小红书、抖音和视频号单集预填必须用环境变量 `ATS_COLLECTION` 指定已有合集，缺失即停止。B 站不传时间仍走原有草稿流程。

## 授权自动化的接口

[四平台适配器](../scripts/publishing/browser.js)与[持久化回执](../scripts/publishing/season.js)共用 `runOne(job, adapter)`。管理列表的识别逻辑见[列表读取](../scripts/publishing/list.js)。

| 接口 | 调用方必须保证 |
|---|---|
| snapshot | 返回示例中的完整视图及非空 revision。pending 对应当前任务的持久化提交锁。缺少证据时设置 complete 为 false |
| prepare | 只填表，edit 必须使用原稿 ID。返回 key、account、platform、hash、slot、原稿 id、新建时省略 id。定时模式为 scheduled，全字段一致才返回 checked 为 true |
| reserve | 提交前按版本原子复核账号、原稿、档期和表单，持久化作品锁及档期锁。已有锁或版本变化时返回 false |
| submit | 在授权范围内仅提交一次。超时保留锁，先查后台。禁止降级为立即发布 |
| record | 保存原始证据、实际时间和核验时间后再释放锁。若上次提交后中断，后续只读核对成功后由调用方补记回执并清锁 |

每轮分别统计已确认、待复核、待窗口、暂停与已上线。重试只针对已证实未提交的临时错误。浏览器资料、真实计划、截图和回执只保存在私有工作目录。

## 只读核对历史预约

已有旧版 jobs.json 和 receipts/ 时，在仓库根目录运行下列命令。四个平台分别在同一个本机 Chrome 配置中登录，示例使用相同账号显示名。将变量替换为私有路径、账号显示名、本机端口、尚不存在的报告路径和预期回执总数。

```sh
node scripts/publish_season.js "$PRIVATE_DIR" --audit-receipts "$DISPLAY_NAME" "$PORT" "$NEW_REPORT" "$EXPECTED_COUNT"
```

- 本地先比对计划、原回执、平台来源、素材摘要、文案及预约时间。数量不符或证据不一致就停止。历史摘要只证明本地两份记录一致，无法证明平台视频的每个字节与本地一致。
- 在线每个平台读取一次完整管理列表，包括分页或滚动。账号来自管理页或同一浏览器会话中的账号主页。只打开本次所需的标签页，结束后关闭新开的页面。不会进入编辑页、写入发布台账、重试投稿或安装任务。
- matched 要求唯一作品、定时状态、完整年月日及分钟一致，且没有其他作品占用同一档期。视频号按完整描述匹配，其他平台按标题匹配。审核中、同名歧义、时间冲突、账号不符或列表不全均不能通过。退出码 0 表示全部匹配，2 表示在线核验未通过，1 表示执行出错。
- 报告仅用于比对已有预约，保存在仓库外。它不会把旧回执转成可改期的授权，也不证明未来一定上线。没有回执的档期不在该命令核验范围内。
