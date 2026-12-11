# Changelog

本项目变更记录遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/) 约定（尽量）。

版本语义说明：
- **公开版本号**（本文件）：`v0.x.y`，用于对外发布与里程碑。
- **内部版本串**（代码内）：`SCHEMA_VERSION` / `BUILD` / `RULESET_VERSION` / `EXPERIMENT_VERSION`，反映内部迭代历史，**未**随本次基线整理而改动。

---

## [0.1.0] — Current Prototype（当前原型）

> 发布日期：待定（基线整理，尚未正式发布）
> Codename：Current Prototype
> 内部对应：`BUILD=1.2.0-workspaces` / `SCHEMA_VERSION=1.2.0` / `RULESET_VERSION=mech-ruleset-1.2.0`

### 功能

- 三工作区：测试实验室 / 正式研究 / 投资人演示（存储命名空间硬隔离）。
- 受控 Agent 运行时（只读内置合成页面，匹配固定机制库）。
- 透明决策 Trace（五段式 + 七段式）。
- 错误注入（1 假阳性 + 2 假阴性）与链接式用户纠错。
- 授权主动干预（仅 C 组，非阻断、可撤回、按触发点去重）。
- D1–D4 四维自主性测量（独立计分，永不合并）。
- 哈希审计链 + 响应封条 + JSON/Markdown 导出。
- P2/P3 迁移测试（事实 / 机制两栏）。
- 机构仪表盘 + 投资人演示（合成数据）。

### 已知问题

- D1 天花板效应（高素养用户无区分度）。
- 置信度未校准（预设值，标注 NOT CALIBRATED）。
- P3 机制迁移为静态合成页。
- 客户端约束（门禁/评分/哈希链可被设备所有者篡改）。
- 无实证信效度。

### 说明

- 许可证：**LICENSE_PENDING**（未选定）。
- 本版本是**可演示、可审查的原型**，不是已验证的心理测量或合规工具。

---

## [Unreleased]

### 计划（v0.2.0 候选）

- 真实模型接入（服务端代理 + 密钥托管）。
- 服务端完整性锚点（WORM / 第三方时间戳）。
- Decision Receipt 聚合视图。
- P3 多步交互流程。
- D1 自适应题库。
- 人工双编码与信度报告。
