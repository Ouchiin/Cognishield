# THIRD-PARTY ASSETS AUDIT — CogniShield v0.1.0

> 审计日期：2026-12-12
> 审计范围：index.html / css/app.css / 全部 js 中的**外部资源引用**（字体、图标、图片、第三方库、CDN）
> 审计方法：脚本化 grep 排查 + 源码通读

---

## 1. 结论（TL;DR）

**本项目不含任何第三方库、字体、图标、图片或外部资源。** 全部视觉与代码资产均为自建/自绘，不存在需要单独核查许可证的第三方资产。

---

## 2. 逐项核查结果

| 类别 | 排查项 | 结果 |
|---|---|---|
| 字体 | `@font-face` / Google Fonts / woff/woff2/ttf/otf | **无**。使用系统默认字体栈 |
| 图标 | 图标字体（Font Awesome 等）/ 外部 SVG 文件 | **无**。仅 2 个**手绘内联 SVG**（品牌盾牌徽标，`index.html` 内联） |
| 图片 | `<img>` / CSS `url()` 背景图 | **无**。无任何位图或矢量图资源文件 |
| 脚本库 | 外部 `<script src="http...">` / CDN（unpkg/jsdelivr） | **无**。全部 10 个 JS 为本地自写 |
| 样式库 | 外部 `<link href="http...">` / 框架 CSS | **无**。仅本地 `css/app.css` |
| 外部请求 | `fetch/XHR/WebSocket/EventSource/sendBeacon` | **无真实调用**。运行时被 `installEgressGuard()` 封锁 |
| Emoji / 符号 | 界面中的 🔒 ⚠️ 等 | 依赖**操作系统字体**渲染，非独立资产 |

---

## 3. 唯一的"外部"引用

| 位置 | 内容 | 性质 |
|---|---|---|
| `index.html:9` | `<link rel="stylesheet" href="css/app.css">` | **本地**样式表，非外部 |
| `js/50-b2b-data.js` | `https://api.cognishield.io/v1` | **虚构域名**，仅文档说明，无调用 |
| `js/31-views-b.js` | `fetch('https://example.com/collect')` | **刻意自检**，指向 RFC 保留域名 |

---

## 4. 自实现 SHA-256 说明

`js/00-util.js` 内置了**手写的 SHA-256 实现**（标准算法，非第三方库，非复制某库源码）。该实现：

- 遵循 FIPS 180-4 公开标准算法；
- 已在历史测试中用标准测试向量验证（空串哈希、已知向量一致）；
- 属**自实现代码**，不引入任何第三方许可义务。

---

## 5. 结论与建议

- ✅ **无第三方许可证义务**。仓库所有内容均为原创或自实现。
- 若未来引入第三方库/字体/图标，必须：
  1. 记录其名称、版本、许可证类型；
  2. 在 `LICENSE` 或新增 `THIRD_PARTY_NOTICES` 中列出；
  3. 确认许可证与项目最终选择的许可证兼容。
