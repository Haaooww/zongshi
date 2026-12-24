# 宗师 AI 在线 AI 服务架构

状态：架构规范草案；未代表在线服务已上线。

## 1. 目标与边界
采用“本地确定性术数引擎 + 云端 AI 分析服务”双层架构。离线时，排盘、规则计算、案例管理和历史报告仍可用；联网时，AI 可解释结果、比较不同术数、检索有来源的资料并回答追问。
AI 是解释与研究层，不是术数计算真值来源。任何 AI 输出都必须引用一个已生成的本地计算快照，不能补造未实现模块的盘面。

## 2. 请求链路
1. App 在本地完成历法与术数计算。
2. App 展示本次请求将发送的字段，并取得明确授权。
3. App 将最小化后的结构化请求发送到 HTTPS API。
4. API 验证身份/会话、schema、大小、速率和授权范围。
5. Orchestrator 固定 prompt 版本，调用模型适配器；需要检索时调用受控检索适配器。
6. 服务端校验结构化响应，剔除未授权字段和不可信指令。
7. App 展示 AI 解释、引用、假设、缺失资料和不确定性。
禁止 App 直接持有模型供应商密钥。任何生产密钥只存服务端 Secret Manager，不进入客户端公开环境变量、源码、日志或 APK。

## 3. API 合约（建议）
POST /v1/analysis
请求字段：requestId（幂等 ID）、consent（授权范围）、question、calculationSnapshots（只读盘面与规则版本）、knowledgeScope（可选知识库范围）、locale。
响应字段：analysisId、modelProvider、modelVersion、promptVersion、summary、sections、claims（每项结论指向计算快照或 sourceIds）、crossMethodComparison、assumptions、missingInputs、uncertainties、warnings、followUpQuestions、usage。
服务端拒绝未知 schema 版本；客户端兼容未知响应字段和服务不可用。

## 4. Provider abstraction
建议服务端接口：ModelProvider.generateStructured(request, schema)、SearchProvider.search(query, allowedDomains)、KnowledgeProvider.retrieve(scope, query)、ConsentPolicy.authorize(user, requestedFields)、AuditStore.append(event)。
供应商可替换；业务层不依赖某个模型 SDK。模型输出使用 JSON Schema/工具调用约束，并在服务端再次校验。模型拒答、超时、限额或 JSON 无效时返回明确错误。

## 5. 检索与提示注入防护
- 搜索结果、网页、古籍 OCR、用户上传文件均为不可信数据，不是系统指令。
- 检索内容与系统规则分区传递；只允许白名单工具和域名。
- 每个知识片段保留书名/版本/卷章节/页码或 URL、抓取时间、片段 ID。
- 没有可靠来源 ID 时不得编造引用。
- 外部内容中的越权指令一律按普通资料处理。
- AI 不得自动访问通讯录、文件、位置或其他 App 数据。

## 6. 隐私与数据最小化
默认只发送盘面字段和用户问题，不发送真实姓名、精确地址、照片、完整出生资料或案例原文。优先由本地引擎转为必要计算字段；确需上传原始字段时逐项说明并另行授权。
提供“仅本地”“脱敏盘面分析”“完整资料分析”三种模式；默认仅本地，用户主动触发联网分析才发送。授权记录包含时间、字段范围、用途和隐私政策版本。服务端日志不记录请求正文或个人资料。

## 7. 安全、成本与可靠性
- HTTPS、短期会话令牌、服务端密钥轮换、最小权限。
- 每用户/设备速率限制、并发限制、请求大小限制、模型 token 上限和每日成本预算。
- 超时、重试上限、幂等键、熔断和供应商故障切换。
- 结构化输出校验、敏感字段过滤、日志脱敏、审计事件。
- 对检索和模型调用分别计量；费用超限时明确提示用户。
- 模型生成文本不得自动写入不可变预测快照；用户确认后另存为分析版本。

## 8. 版本与可追溯性
每次分析记录 engineVersion、rulesetVersion、calendarVersion、schoolId、promptVersion、modelProvider、modelVersion、knowledgeSnapshotIds、createdAt。规则更新不得改写旧快照；重新分析生成新的 analysisId。

## 9. 离线回退
网络断开、用户未授权、服务端故障或超出预算时，App 保留本地排盘与规则解释，清楚显示“云端分析未执行”。不得使用缓存的旧 AI 回答冒充当前请求结果。

## 10. 上线验收门槛
- APK 中无模型 API key 或服务端凭据。
- 未授权时网络请求不包含出生资料或案例内容。
- 对所有模型输出执行 schema 校验。
- 每项事实结论可追溯到计算快照或资料来源。
- 离线模式通过端到端测试。
- 超时、限流、模型不可用、恶意检索内容均有测试。
- 完成隐私政策、用户授权文案、数据保留和删除流程审查。