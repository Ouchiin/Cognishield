# SECRET SCAN — CogniShield v0.1.0

> 扫描日期：2026-12-12
> 扫描范围：**整个工作区**（含 `archive/`、`dev/`、`.workbuddy/` 这些已 gitignore 的目录，做纵深检查）
> 扫描方法：正则匹配 + 人工复核

---

## 1. 结论（TL;DR）

**未发现任何真实密钥、凭据、令牌、密码、私钥或个人身份数据。** 所有命中均为**文档里"声明无密钥"的文字**，属误报。

---

## 2. 扫描规则（正则模式）

| 模式 | 目标 |
|---|---|
| `api[_-]?key` / `apikey` | API 密钥 |
| `secret` / `client_secret` | 客户端密钥 |
| `token` / `password` / `passwd` | 令牌 / 密码 |
| `-----BEGIN ... PRIVATE KEY-----` / `BEGIN RSA` | 私钥 |
| `AKIA[0-9A-Z]{16}` | AWS Access Key |
| `sk-[A-Za-z0-9]{20,}` | OpenAI 类密钥 |
| `ghp_...` / `github_pat_...` | GitHub 令牌 |
| `xox[bap]-` | Slack 令牌 |

---

## 3. 扫描结果

**零真实命中。** 命中的 6 处均为以下文档里的描述性文字（非密钥）：

- `reports/SECURITY_REVIEW.md` — "无匹配（唯一 Bearer 字样为...说明文案）"
- `docs/PRE_UPLOAD_CHECKLIST.md` — "已确认无 API Key / token / 密码 / 私钥"
- `.gitignore` — "密钥与凭据（绝对禁止提交）" 的注释

`js/50-b2b-data.js` 中的 `Bearer (scoped: scan:write)` 等，是投资人演示里 API **契约的说明文案**，描述"未来若接入需要什么权限"，**不是真实令牌**。

---

## 4. Git 历史检查

- 当前目录**不是** git 仓库（`git rev-parse` 报 "not a git repository"）。
- **不存在 Git 历史**，因此**无需**清理历史中的任何私密数据。
- 若未来在某处复用了一个**已有的** git 仓库来初始化本目录，需另行执行历史清理（见 §6）。

---

## 5. 扫描的局限性（诚实说明）

本次扫描是**正则模式匹配**，存在已知盲区：

1. **模式库不全**：无法识别所有云厂商/服务的密钥格式（只覆盖了常见几类）。
2. **高熵短串**：无法可靠识别"看起来像随机串"但非已知格式的密钥（如自定义 API 密钥）。
3. **编码/混淆**：无法识别被 base64/编码/拼接的密钥。
4. **静态扫描 ≠ 运行时审计**：本次只扫静态文件，未审计运行时是否有隐式外传（后者已由 egress guard 缓解，见 `SECURITY_REVIEW.md`）。
5. **非企业级**：未使用 gitleaks / truffleHog / GitHub Secret Scanning 等专业工具。

**建议**（若对外公开仓库，强烈推荐）：
- 上传前用 `gitleaks` 或 `truffleHog` 再做一次独立扫描；
- 在 GitHub 启用 **Secret Scanning**（免费）与 **Push Protection**。

---

## 6. 复用已有 Git 仓库时的历史清理提示

若本目录将被推送到一个**已存在提交历史**的仓库（而非全新 `git init`），需确认历史中无敏感数据。常用工具：

- `git filter-repo`（推荐，比 filter-branch 快且安全）
- BFG Repo-Cleaner

> ⚠️ 仅删除当前文件**不**等于历史已安全——Git 历史仍保留旧版本。必须重写历史才能移除，且重写历史会改变所有 commit hash，需与协作者协调。

**当前本目录无 Git 历史，此风险不存在。**
