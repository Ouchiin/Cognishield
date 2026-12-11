# PROJECT AUDIT — CogniShield

> 审计日期：2026-12-12
> 审计范围：当前工作树全部文件（index.html / css / js / archive / dev）
> 审计方法：静态源码通读 + 脚本辅助排查（网络调用、密钥、依赖、模块导出）
> 审计结论性质：**代码级事实陈述**。凡无法由代码直接证实的能力，均标注 UNVERIFIED。

---

## 1. 项目是什么（一句话）

CogniShield 是一个 **纯前端、零依赖、零后端的静态 Web 应用**，用于评估与治理「AI 中介的金融交互」如何影响人的理解、判断与决策控制。它既是研究测量仪器（正式研究），也是 Agent 护栏运行时（测试实验室），也是面向机构/投资人的演示环境（投资人演示）。

---

## 2. 完整文件清单

| 路径 | 行数 | 职责 | 状态 |
|---|---|---|---|
| `index.html` | 126 | 应用外壳：顶栏合规横幅、三工作区导航、侧栏、内容容器、弹窗/抽屉 | 在用 |
| `css/app.css` | 929 | 全站样式（深色机构风 + 浅色标本页 + Trace/热图/干预组件） | 在用 |
| `js/00-util.js` | 282 | 基础工具：文本安全转义、自实现 SHA-256、规范 JSON、**网络出站封锁（egress guard）** | 在用 |
| `js/10-data.js` | 644 | 数据层：机制库 LIB、合成产品 PRODUCTS、实验量表 Q、评分细则 RUBRIC、A/B/C 条件、干预触发点、Agent 运行时声明 | 在用 |
| `js/20-core.js` | 1577 | 核心逻辑：状态/存储/校验、审计链、响应封条、检测器 detector、治理 gov、Agent 运行时、纠错 corrections、D1–D4 评分 autonomy、研究聚合 research、诊断 diagnostics | 在用 |
| `js/30-views-a.js` | 1095 | 视图 A：概览、实验设置、前测、产品检视（含五段式证据简报 Trace）、ui 组件库 | 在用 |
| `js/31-views-b.js` | 1997 | 视图 B：决策任务、校准实验室、迁移测试、后测、治理控制、自主性评估、数据审计、研究协议、JSON/Markdown 导出 | 在用 |
| `js/40-app.js` | 504 | 应用壳：路由、三工作区 MODES、导航渲染、抽屉/弹窗/toast、启动 | 在用 |
| `js/50-b2b-data.js` | 462 | 投资人演示数据层：监管框架映射、严重度、证据样本、客户组合、API 契约（占位）、商业模型、机构合成指标、热图 | 在用 |
| `js/51-investor-a.js` | 646 | 投资人视图 A：投资概要、合规网关、机构仪表盘、审计凭证 | 在用 |
| `js/52-investor-b.js` | 493 | 投资人视图 B：条件对比、架构与 API、商业模式 + 方法论抽屉 | 在用 |
| `js/53-testlab.js` | 415 | 测试实验室：测试台、规则 vs 模型（Kimi 契约占位）、七段 Trace 调试、错误注入 | 在用 |
| `archive/v1.1-original/` | — | Phase 1 改造前的回滚快照（11 文件） | 本地保留，不入库 |
| `dev/*.md` | — | Phase 1/2 过程报告 | 本地保留，不入库 |

**总计约 9170 行**（不含 archive）。

---

## 3. 模块调用关系与数据流

```
index.html
  └─ 依序加载 js/00 → 10 → 20 → 30 → 31 → 50 → 51 → 52 → 53 → 40

数据流（单向，无后端）：
 用户操作 (DOM 事件)
   → CS.act[handler]（视图层 30/31/51/52/53）
   → 写 CS.state（核心层 20-core 的 state + save）
   → 关键动作写入 CS.audit（哈希链）+ CS.sealMap（响应封条）
   → CS.render() 重新渲染当前路由视图
   → 本地持久化 localStorage（按工作区命名空间隔离）

核心对象依赖：
  CS.util（00）      ← 被所有层调用（esc / sha256 / canon / egress）
  CS.LIB / Q / RUBRIC（10） ← 检测器与评分的事实来源
  CS.detector（20）  ← 读 DOM → 匹配机制库 → 产出 findings
  CS.agent（20）     ← canSpeak/fire/pending/act/trace；读 TRIGGERS + gov 状态
  CS.gov（20）       ← 权限/授权/暂停/撤回；写 controlEvents
  CS.corrections（20）← 用户纠错，独立于评分
  CS.autonomy（20）  ← D1–D4 独立计算，永不合并
  CS.research（20）  ← 聚合 overview / errorDetection / transfer / calibration
```

**关键数据流特征**：全部逻辑在浏览器本地完成。唯一可能的出站点是 `js/00-util.js` 的 `installEgressGuard()` 显式封锁了 `fetch / XMLHttpRequest / WebSocket / EventSource / sendBeacon`，任何出站调用会被 `deny()` 拒绝并记入 `blocked[]`。

---

## 4. 本地存储、外部请求与权限逻辑

### 4.1 本地存储（localStorage）

| 键模式 | 用途 |
|---|---|
| `cognishield.{testlab\|formal\|investor}.v1.<sessionId>` | 各工作区的会话数据（硬隔离） |
| `cognishield.{workspace}.current.v1` | 各工作区当前会话指针 |
| `cognishield.lastWorkspace.v1` | 上次所在工作区 |
| `cognishield.sessions.v1` | 会话索引（最多保留 40 条） |
| `cognishield.session.v1` | 旧版单键存储（仅作为 legacy 回退读取） |

**设计要点**：测试实验室与正式研究的存储键物理隔离，测试数据无法串写进正式研究。

### 4.2 外部请求

- **无真实外部请求**。运行时所有主要网络 API 被 `installEgressGuard()` 拦截。
- `js/31-views-b.js:1396` 的 `fetch('https://example.com/collect')` 是 `act['test-egress']` 的**刻意自检按钮**，用于验证封锁是否生效，指向 example.com（RFC 保留域名），不发送真实数据。该自检已从正式数据页移除，仅测试实验室保留。
- `js/50-b2b-data.js` 的 `https://api.cognishield.io/v1` 是**虚构的 API 域名**，仅用于投资人演示的「架构与 API」文档说明，无任何代码发起对它的调用。

### 4.3 权限逻辑

- 治理层 `CS.gov` 管理 L0–L3 干预级别、能力授予（observe/analyze/alert/block/execute/selfexpand）、暂停、同意模式、撤回。
- **能力边界是代码约束，不是 UI 隐藏**：`execute` / `block` / `selfexpand` 在授予函数中被直接拒绝并记审计。
- Agent 主动提示 `CS.agent.canSpeak()` 的唯一放行条件：`条件 C + 未暂停 + 级别≥2 + 已授予 alert`。

---

## 5. 特别审查项结论

| 审查项 | 结论 |
|---|---|
| CS.AGENT_RUNTIME | **已实现**。受控规则运行时：只读内置合成页面 DOM，匹配固定机制库，明确「不抓取任意网站」。 |
| Agent Trace | **已实现（两套）**：正式研究为五段式（观察/证据/推理/建议/行动）；测试实验室为七段式（观察/证据分级/机制识别/推理/自主性影响/治理干预/用户复核）。 |
| Explanation Layer（解释层） | **模拟实现**。`llmExplain()` 返回模板化文本，非真实 LLM 调用；默认关闭；明确标注「模拟解释层」。 |
| LLM Integration（Kimi 等） | **未实现**。测试实验室仅有「契约占位」与结构化输出 schema，无 API key、无端点、无调用。 |
| D1–D4 Measurement | **已实现**。四维独立计算、永不合并（`compositeSuppressed:true`）；有低投入检测与证据引用标记。 |
| Corrections（纠错） | **已实现**。`CS.corrections.add()` 链接式记录，不覆盖原始结果，不参与四维加分。 |
| Permission & Authorization | **已实现**（客户端约束）。详见 §4.3。 |
| Audit Logs | **已实现**。哈希链 `CS.audit` + 响应封条 `CS.sealMap` + 完整性校验 `CS.integrityCheck`。 |
| Research Experiment | **已实现**。A/B/C 三条件、知情同意、分组锁定、门禁、P2/P3 迁移测试。 |
| Investor Demo | **已实现**。7 个只读视图。 |
| Test Lab | **已实现**。4 个视图。 |
| Formal Research | **已实现**。12 个视图，会话冻结、规则集版本化。 |

---

## 6. 已识别的问题（汇总）

详见 `SECURITY_REVIEW.md` 与 `TECHNICAL_DEBT.md`。此处列摘要：

1. **静态文案残留**：`index.html:79` footer 仍写「Interface Compliance Infrastructure」（旧品牌），运行时被 JS 覆盖为「Agent Guardrail Lab」；`index.html:81` 硬编码 `schema 1.1.0`，运行时被 `SCHEMA_VERSION=1.2.0` 覆盖；`index.html:83`「本地执行 / 无外部传输」是**过度断言**，与顶部横幅「尚未完成独立网络隔离验证」的诚实口径不一致。
2. **版本命名不一致**：`CS.SCHEMA_VERSION=1.2.0`、`CS.BUILD=1.2.0-workspaces`，但 `CS.EXPERIMENT_VERSION=cs-demo-1.1.0`。
3. **客户端约束的固有极限**：门禁、评分、哈希链都在浏览器端，可被设备所有者绕过/篡改——当前只能「事后可检测」，不能「不可篡改」。
4. **置信度未校准**：所有 `confidence` 均为预设值，如实标注 NOT CALIBRATED，但无统计校准。
5. **机制库真值由研究者预标注**：无评分者间信度数据。
6. **archive/dev 目录**为本地过程产物，建议不入库（已 gitignore）。

---

## 7. 审计方法论说明

- 本审计为**静态代码审查 + 脚本化排查**，未执行动态运行时安全测试（见 `SECURITY_REVIEW.md` 边界）。
- 未发现需要撤销或轮换的凭据（详见安全审查）。
- 所有「已实现」结论均可由对应源码函数直接证实；「模拟实现」与「未实现」均已如实标注，未把未来规划写成当前能力。
