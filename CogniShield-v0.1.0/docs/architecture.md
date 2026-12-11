# Architecture — CogniShield

> 依据真实代码编写。所有模块名、函数名、数据流均可由源码证实。
> 架构定位：**纯前端、零依赖、零后端的静态站点**。无框架、无构建、无 CDN、无真实外部 API。

---

## 1. 前端结构

```
index.html  (应用外壳)
 ├─ 合规横幅 compliance-bar
 ├─ 侧栏 rail（品牌 + 三工作区开关 + 导航 + 状态）
 ├─ 顶栏 topbar（面包屑 + 模式徽章 + 方法论入口）
 ├─ 主视图 #view（路由渲染目标）
 ├─ 弹窗 modal / 抽屉 drawer / toast
 └─ 脚本依序加载：
    00-util → 10-data → 20-core → 30-views-a → 31-views-b
    → 50-b2b-data → 51-investor-a → 52-investor-b → 53-testlab → 40-app
```

**脚本加载顺序是架构约束**：靠前的文件定义数据结构与核心对象，靠后的文件注册视图与动作，`40-app.js` 最后启动（路由 + 首次渲染）。所有模块挂载在全局命名空间 `CS` 下，用 IIFE 封装，无模块打包器。

---

## 2. 三层职责划分

| 层 | 文件 | 职责 |
|---|---|---|
| 数据层 | 10-data.js, 50-b2b-data.js | 机制库、产品、量表、评分细则、条件、触发点、投资人演示数据 |
| 核心层 | 20-core.js | 状态/存储/审计/封条、检测器、治理、Agent、纠错、评分、聚合 |
| 视图层 | 30/31/51/52/53 | 路由视图 `V['route']` 与动作 `act['name']` |
| 应用壳 | 40-app.js | 路由、工作区 MODES、导航、抽屉/弹窗/toast、启动 |

---

## 3. Agent Runtime（受控规则运行时）

- **定位**：`CS.AGENT_RUNTIME`（10-data.js）明确声明——只读**内置合成页面**的 DOM 文本与计算样式，匹配**固定机制库**；不抓取任意网站，不做跨域请求，不构成通用检测引擎。
- **检测器** `CS.detector`（20-core.js）：读取 DOM → 匹配 `CS.LIB` 机制库 → 产出 findings（含 fid、mechId、证据分级 cls、置信度 conf、局限 limits）。
- **Trace**：`CS.agent.trace(f)` 生成五段结构（observe / evidence / inference / recommend / action）；测试实验室另有七段版本。

### 3.1 Rule Engine（规则引擎）

- 机制库 `CS.LIB`（10-data.js）是**确定性**事实来源：每个机制带 id、标题、证据分级、理论引用、治理参照、是否中性。
- 规则引擎输出**可解释、可复核、可复现**：同样的输入必然得到同样的输出（确定性）。
- **规则引擎不判定意图**：机制命中 ≠ 危害证据 ≠ 违规结论（代码与 UI 均明确）。

### 3.2 LLM Layer（解释层 / 模型层）

- 当前为**模拟实现**：`llmExplain()` 返回模板化文本，非真实 LLM 调用。
- `CS.agent.setLlm(on)` 只切换 `state.agent.llmLayer` 布尔值，写审计（`simulated:true`）。
- **真实 LLM（Kimi）未接入**：测试实验室仅有「结构化输出契约占位」与校验规则。未来接入时，模型输出**不能**改 D1–D4 分、不能改分组、不能授予自身主动权限（见 `governance/agent-governance.md`）。

---

## 4. Evidence Layer（证据层）

证据分级 E1–E5：

| 级 | 含义 |
|---|---|
| E1 | 直接观察（界面可直读） |
| E2 | 已核实披露（产品文件） |
| E3 | 信息缺失（应当披露而未见） |
| E4 | 分析推断（需推理，非直接事实） |
| E5 | 需外部核实 |

**原则**：机制匹配 ≠ 危害证明，更 ≠ 法律违规。每条 finding 都标注证据分级，把"事实"和"推断"分开。

---

## 5. Autonomy Assessment（自主性评估）

`CS.autonomy.compute()`（20-core.js）独立计算四维，**永不合并**（`compositeSuppressed:true`）：

| 维度 | 满分 | 评分结构 |
|---|---|---|
| D1 Understanding | 100 | 5 题 × 20 |
| D2 Critical Evaluation | 100 | 机制 45 + 过度识别 15 + 信息缺口 30 + 披露充分性 10 |
| D3 Independent Judgment | 100 | 理由质量 40 + 独立核验 35 + 改变条件 25 |
| D4 Decision Control | 100 | 控制权认知 60 + 权限边界 15 + 控制行为 25 |

**为什么刻意不合并**："理解 90、控制 30"的人显示成 60 分，恰好把最该被看见的分裂抹掉了。诊断层 `CS.diagnostics()` 专门识别「理解–控制分裂」等六类模式。

---

## 6. Permission System（权限系统）

`CS.gov`（20-core.js）管理：

- **干预级别** L0–L3（`CS.LEVELS`）
- **能力授予**：observe / analyze / alert / block / execute / selfexpand（`CS.CAPABILITIES`）
- **暂停 / 同意模式 / 撤回**

**关键约束**：`execute` / `block` / `selfexpand` 在授予函数中被**直接拒绝**并记审计——"界面上没有这个按钮"和"代码拒绝这个权限"是两件事。

Agent 主动提示 `CS.agent.canSpeak()` 放行条件：`条件 C + 未暂停 + 级别≥2 + 已授予 alert`。B 组永远不触发。

---

## 7. Data Flow（数据流）

```
用户操作 → act[handler]
  → 写 CS.state
  → 关键动作 → CS.audit.append()（哈希链）
             → CS.sealMap()（响应封条）
  → CS.save() → localStorage（按工作区命名空间隔离）
  → CS.render() → 重渲染视图
```

**存储命名空间硬隔离**：

| 工作区 | 键前缀 |
|---|---|
| 测试实验室 | `cognishield.testlab.v1.<sid>` |
| 正式研究 | `cognishield.formal.v1.<sid>` |
| 投资人演示 | `cognishield.investor.v1.<sid>` |

---

## 8. Current Technical Limitations（当前技术局限）

1. **纯客户端**：门禁、评分、哈希链、封条均在浏览器端，可被设备所有者绕过/篡改（可检测 ≠ 不可篡改）。
2. **网络封锁是运行时拦截**，非独立验证（未抓包、未 CSP 强制、未审计宿主）。
3. **无真实模型**：LLM/Kimi 未接入。
4. **无后端/数据库/多用户**：所有数据本地。
5. **置信度未校准**：预设值，标注 NOT CALIBRATED。
6. **机制库真值预标注**：无评分者间信度。

详见 `reports/TECHNICAL_DEBT.md` 与 `reports/SECURITY_REVIEW.md`。
