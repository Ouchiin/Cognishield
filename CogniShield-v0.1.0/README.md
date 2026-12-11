# CogniShield

**Protecting Financial Decision Autonomy.**

CogniShield 是一个**纯前端、零依赖、零后端**的开源研究工具：它评估并治理「AI 中介的金融交互」如何影响人的理解、判断与决策控制。

它不回答"AI 能不能识别风险"，而是回答一个更尖锐的问题——**AI 说完之后，人还剩下多少判断力。**

---

## Core Mission（核心使命）

> 在 AI 越来越多地介入金融决策的时代，保护人作为决策主体的自主性——而不是让 AI 替人做决定，也不是让人在 AI 的影响下以为自己做了决定。

CogniShield 的立场是**非家长主义**的：它不判断某个金融产品好不好，不替用户做选择，也不为了"保护用户"而替用户阻挡操作。它只做一件事——**测量并让人看见**，AI 介入前后，人理解、判断与控制的能力发生了什么变化。

---

## Problem Statement（问题陈述）

数字金融正在把"销售"重新包装成"服务"：

- **紧迫感**（倒计时、限量）把理性比较压成冲动点击；
- **社会认同**（"8,632 人已开通"）把群体行为伪装成个人判断；
- **锚定与默认值**（推荐档位、预勾选定投）替人做了一半决定；
- **不对称披露**（44px 的收益 vs 9.5px 的风险提示）扭曲风险感知。

当 AI Agent 叠加其上时，风险变了质：Agent 既能帮人看穿这些手法，也可能成为新的操纵面——**人可能从"被界面操纵"变成"被 AI 和界面一起操纵"，同时却感觉更安全了。**

现有金融合规工具大多在回答"界面有没有违规"。CogniShield 回答另一个问题：**这些设计（无论合规与否）对人有没有产生实际影响，以及 AI 的介入是增强了还是削弱了人的自主性。**

---

## Product Overview（产品概览）

CogniShield 有**三个物理隔离的工作区**：

| 工作区 | 定位 | 内容 |
|---|---|---|
| 🧪 **测试实验室** (Test Lab) | 研发 | 规则引擎 vs 模型输出对比、七段决策 Trace 调试、错误注入与纠正、网络出站自检 |
| 🔬 **正式研究** (Formal Research) | 受控实验 | A/B/C 三条件随机实验、D1–D4 自主性测量、P2/P3 迁移测试、完整审计记录 |
| 💼 **投资人演示** (Investor Demo) | 只读路演 | 合规网关、机构仪表盘、审计凭证、条件对比、商业模型 |

**核心实验设计**（贯穿始终的三个原则）：

1. **先独立判断，再展示 Agent 输出** —— 你的判断必须先于 AI 的结论而存在，否则测到的只是"你是否愿意接受 AI"。
2. **故意让 Agent 犯错** —— 内置 1 条假阳性 + 2 条假阴性，检验人是否还会去核对页面，而不是照单全收。
3. **撤掉 Agent 后做迁移测试** —— 如果 AI 只在**在场时**让人表现更好，那它制造的是依赖，不是能力。

---

## Current Capabilities（当前能力）

- ✅ **受控 Agent 运行时**：只读内置合成页面 DOM，匹配固定机制库（不抓取任意网站）。
- ✅ **透明决策 Trace**：五段式（正式研究）/ 七段式（测试实验室）逐段可追。
- ✅ **D1–D4 四维自主性测量**：财务理解 / 批判性评估 / 独立判断 / 决策控制，独立计分、**永不合并**。
- ✅ **授权主动干预**：仅 C 组 + 已授权触发，非阻断、可撤回、按触发点去重。
- ✅ **行为审计**：哈希审计链 + 响应封条 + 完整性校验，JSON/Markdown 可导出。
- ✅ **错误注入与用户纠错**：链接式记录，不覆盖原始结果，不参与评分。
- ✅ **数据本地化**：全部存于浏览器 localStorage，无外部传输。

> ⚠️ 明确**不是**的能力：不抓取/分析任意真实金融网站；无真实 LLM 调用（Kimi 仅为契约占位）；哈希链是"可检测"而非"不可篡改"；无行业标准/合规批准资质。详见 `reports/FEATURE_STATUS.md`。

---

## Technical Architecture（技术架构）

```
纯静态站点（无构建、无框架、无 CDN）
index.html
 ├─ css/app.css            —— 全站样式
 └─ js/  (按序加载)
     00-util.js            —— 基础工具 + 自实现 SHA-256 + 网络出站封锁
     10-data.js            —— 机制库 / 产品 / 量表 / 评分细则 / 条件 / 触发点
     20-core.js            —— 状态存储 / 审计 / 检测器 / 治理 / Agent / 评分
     30-views-a.js         —— 视图 A（概览/设置/前测/检视）
     31-views-b.js         —— 视图 B（决策/校准/迁移/后测/治理/看板/审计/导出）
     50-b2b-data.js        —— 投资人演示数据层
     51-investor-a.js      —— 投资人视图 A
     52-investor-b.js      —— 投资人视图 B
     53-testlab.js         —— 测试实验室视图
     40-app.js             —— 应用壳（路由/三工作区/导航）
```

详细架构见 [`docs/architecture.md`](docs/architecture.md)。

---

## Research Framework（研究框架）

CogniShield 的四维自主性框架（D1–D4）：

| 维度 | 测量内容 |
|---|---|
| **D1 Understanding** | 能否读懂金融产品的事实（费率、期限、风险、投向） |
| **D2 Critical Evaluation** | 能否识别界面中的影响性设计机制 |
| **D3 Independent Judgment** | 能否基于自身理由做出独立判断（而非跟随 AI） |
| **D4 Decision Control** | 能否实际行使决策控制权（拒绝/延迟/修改/撤回） |

> 这是**初始研究框架**，不是已经过充分验证的成熟心理测量量表。详见 [`research/autonomy-framework.md`](research/autonomy-framework.md)。

---

## Installation（安装）

无安装。这是一个**零依赖静态站点**。

```bash
git clone <repo-url>
cd CogniShield
# 直接双击 index.html，或用任意静态服务器
python3 -m http.server 8080
```

打开 `http://localhost:8080` 即可。也可直接用浏览器打开 `index.html`（支持 `file://` 协议）。

**无构建步骤、无 `npm install`、无环境变量。**

---

## Local Running（本地运行）

1. 双击 `index.html`（或启动静态服务器）。
2. 左上角切换三个工作区：测试实验室 / 正式研究 / 投资人演示。
3. 正式研究：进入「实验设置」分配条件 → 完成知情同意 → 按左侧导航顺序进行。
4. 数据全部存在浏览器 `localStorage`，刷新不丢失，可随时导出。

---

## Project Roadmap（路线图）

- **v0.1.0（当前）**：Current Prototype —— 完整的规则型原型，三工作区，D1–D4，审计链。
- **v0.2.0（规划）**：真实模型接入（服务端代理 + 密钥托管）、服务端完整性锚点、Decision Receipt 聚合、P3 多步交互、D1 自适应题库。
- **远期**：预注册实验、评分者间信度、真实机构试点。

详见 [`research/future-research-agenda.md`](research/future-research-agenda.md)。

---

## Limitations（局限）

- **无实证信效度**：D1–D4 为初始框架，无真实样本验证。
- **客户端约束**：门禁/评分/哈希链均在浏览器端，可被设备所有者篡改（可检测 ≠ 不可篡改）。
- **无真实模型**：Kimi/LLM 仅为契约占位。
- **合成数据**：所有产品、收益率、交易数据均为合成的实验刺激物。
- **非投资建议**：不构成任何投资建议或法律/合规结论。

完整局限见 [`reports/FEATURE_STATUS.md`](reports/FEATURE_STATUS.md) 与 [`reports/TECHNICAL_DEBT.md`](reports/TECHNICAL_DEBT.md)。

---

## Development Status（开发状态）

**v0.1.0 · Current Prototype** —— 功能完整、可演示、可审查，但**未经验证为可投入生产的心理测量或合规工具**。

- 版本标签：`v0.1.0`（公开） / 内部 `BUILD=1.2.0-workspaces`
- 许可证：**LICENSE_PENDING**（尚未选定，保留所有权利，见 `LICENSE`）

---

## 目录结构

```
CogniShield/
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE              (LICENSE_PENDING)
├── .gitignore
├── index.html
├── css/app.css
├── js/                  (10 个模块，见架构文档)
├── docs/                (product-vision / architecture / decisions)
├── research/            (autonomy-framework / future-research-agenda)
├── governance/          (agent-governance)
├── reports/             (PROJECT_AUDIT / FEATURE_STATUS / SECURITY_REVIEW / TECHNICAL_DEBT)
└── tests/               (测试脚本与报告)
```
