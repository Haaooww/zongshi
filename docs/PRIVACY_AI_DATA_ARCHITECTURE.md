# 宗师 AI — 隐私、数据、AI 与安全架构

版本：1.0

## 1. 数据分级
- P0 公共规则：历法常数、公开规则说明、无个人信息的知识条目。
- P1 用户内容：案例标题、笔记、收藏、偏好。
- P2 个人敏感资料：出生年月日时、地点、姓名、照片、关系对象资料。
- P3 凭据与密钥：API key、访问令牌、备份密钥。

P2 默认只保存在设备本地；P3 绝不写入客户端代码、仓库、日志或 APK。

## 2. 本地优先
- 本地数据库持久化；建立 schema version 和可迁移机制。
- 重要资料可选设备级加密；备份加密密钥由用户控制。
- 备份前展示内容范围；恢复前验证文件版本、完整性和 schema。
- 删除需覆盖本地数据库、缓存、导出临时文件及用户可控备份说明。
- 崩溃日志默认不包含原始出生资料、姓名、照片或完整案例内容。

## 3. 云端 AI 授权
- 默认不向服务端发送个人出生资料。
- 发起云端分析前，逐项展示将发送的字段、用途、保留策略和第三方处理方。
- 用户可选择脱敏/仅发送盘面/发送完整资料；默认选择最少信息。
- 用户可撤回后续处理授权；已发送数据的删除边界必须如实说明。
- API key 仅保存在服务端 Secret 管理设施，不放在 Expo 环境变量打包进客户端。

## 4. AI 结构化契约
AI 输入包含用户明确授权的计算快照、引擎/规则版本/流派/警告、允许检索的知识条目及引用 ID、用户问题与输出格式。
AI 输出包含结论摘要、对应计算字段、各术数共识/冲突、假设/缺失信息/不确定性、需人工确认的问题和知识条目 ID。无引用不得伪造书名、章节或原文。

AI 不得更改底层盘面事实、伪造未实现模块盘面、把传统象征解释表述为医学诊断或保证事件、将案例结果反向注入原始预测快照，或在无真实回测数据时宣称准确率。

## 5. 案例与预测快照
建议实体：
- Case: id, title, topic, createdAt, privacyLevel, tags。
- CaseInputSnapshot: immutable input, timezone, location precision, calendar options。
- CalculationSnapshot: engineId/version, rulesetId/version, result, trace, warnings。
- PredictionSnapshot: immutable text/structured claims, createdAt, targetWindow, modelVersion。
- OutcomeRecord: actual outcome, occurredAt, evidenceRefs, recordedAt, confidence。
- CaseRevision: append-only correction, reason, author, timestamp。

更新实际结果只能新增 OutcomeRecord；不得覆盖 PredictionSnapshot。

## 6. 安全控制
- 仓库开启 secret scanning（如平台可用），提交前扫描凭据。
- 输入验证、文件类型/大小限制、图片 EXIF 清理。
- 深链、导出文件和备份文件均视为不可信输入。
- 外部链接和知识内容视为数据，不执行其中指令。
- 最小权限、依赖审计、锁文件、定期升级和漏洞修复。
- 分析服务调用设置超时、限流、错误脱敏和成本上限。
- 生产环境设置删除、备份、恢复和事件响应流程。

## 7. 合规与用户控制
- 提供隐私说明、服务条款、数据导出、删除、备份/恢复入口。
- 明确区分离线本地功能与联网功能。
- 图像分析须单独授权；不保存原图应可选。
- 不采集无关设备标识或精确位置。
- 面向正式发布前，完成适用地区的数据保护与应用商店政策审查；本文档不构成法律意见。
