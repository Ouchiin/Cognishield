# 上传前检查清单 — CogniShield GitHub 发布

> 在上传到 GitHub 之前，请逐项确认。此清单由工程执行方生成，最终上传由项目所有者本人完成。
> 配套文档：`LICENSE_STATUS.md` · `reports/SECRET_SCAN.md` · `reports/THIRD_PARTY_ASSETS.md` · `reports/SECURITY_REVIEW.md`

---

## ✅ 必查项（阻断发布）

- [ ] **无真实密钥**：密钥扫描零命中（`reports/SECRET_SCAN.md`）；建议再用 gitleaks/truffleHog 独立复核。
- [ ] **无用户实验数据**：仓库只含合成演示数据，无真实受试者作答。
- [ ] **无个人身份信息**：无真实姓名、邮箱、账户。
- [ ] **`.gitignore` 已就位**：排除 `.workbuddy/`、`archive/`、`dev/`、`node_modules/`、`.env*`、`*.zip`、`.DS_Store`、`CogniShield-v0.1.0/`（预览解压产物）。
- [ ] **许可证已确认**：见 `LICENSE_STATUS.md`（当前 All Rights Reserved）。**未选定前勿标注"开源"**。
- [ ] **仓库可见性已决定**：公开 / 私有由所有者决定；**私有仓库 ≠ 完整数据/IP 保护**。
- [ ] **第三方资产已核查**：无第三方库/字体/图标/图片（`reports/THIRD_PARTY_ASSETS.md`）。
- [ ] **诚实口径**：无「通用检测」「行业标准」「网络隔离已完成」「不可篡改」等过度断言。

## ✅ 建议检查项

- [ ] `README.md` 里的 clone 地址与实际仓库一致。
- [ ] `CHANGELOG.md` 版本号与发布标签一致。
- [ ] 本地运行通过（双击 `index.html` 或 `python3 -m http.server`）。
- [ ] `npm test` 通过（35/35；需 `npm i` 安装 jsdom 开发依赖）。

## ⚠️ 上传后需注意

- **不要**提交 `archive/`、`dev/`、`.workbuddy/`、`CogniShield-v0.1.0/`（均已 gitignore）。
- **不要**提交任何 `*.zip` 构建产物。
- 若未来接入 Kimi API，**密钥绝不进入仓库**，走服务端代理 + 环境变量。
- 若复用**已有** Git 仓库，先确认历史无敏感数据（`git filter-repo` / BFG），详见 `reports/SECRET_SCAN.md` §6。**本目录当前无 Git 历史，此风险不存在。**

## 📦 建议的仓库初始化命令

```bash
git init
git add -A
git commit -m "chore: CogniShield v0.1.0 Current Prototype baseline"
git tag v0.1.0
```

## 📄 许可证与可见性（所有者决定）

> 项目所有者需在发布前**明确选定开源许可证**（或维持闭源），并决定仓库公开/私有。
> 提醒：**私有仓库能限制访问，不能替代许可证对使用权的法律约束，也不等同于数据安全。**
> 详见 `LICENSE_STATUS.md`。
