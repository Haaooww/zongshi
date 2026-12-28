# 宗师 AI — 全量产品路线图与交付清单

版本：1.0  
基线：2026-12-24  
产品定位：面向术数研究者与实战使用者的多流派、可复核、可回测的 Android 工作台。目标是工具完整、推演透明、案例可追踪，不承诺超自然或科学预测准确率。

> 本文件是全项目唯一总路线图。功能状态必须以代码、测试和验收证据为准；进入 UI 不代表引擎完成。

## 0. 总体交付原则
- 先历法，后排盘；先排盘，后断法；先可复核，后 AI 综合。
- 每种术数独立引擎、规则版本、流派配置、测试夹具与状态。
- 计算层只输出结构化事实和可追踪推导；AI 解释层不得修改计算结果。
- 每个结果记录输入、时区、地点、历法口径、流派、规则版本、算法版本与生成时间。
- 不用未经盲测支持的准确率宣传。
- 离线基础计算优先；联网 AI、云备份和图像处理均需明确授权。
- 未实现功能显示“尚未实现”，禁止假盘、假数据、空按钮和伪造 AI 结论。

## 1. 全量功能地图

### 1.1 历法与基础数据平台（所有术数的前置依赖）
- 公历、农历、干支、节气精确时刻、闰月、月大小、时区、夏令时。
- 地点经纬度、时区数据库、真太阳时、均时差；原始民用时间与校正时间并列保存。
- 年界/年柱、月界/月柱、日界/子时换日、早晚子时等规则配置。
- 天干地支、五行、阴阳、藏干、十神、纳音、十二长生、旬空、合冲刑害破害。
- 历法边界测试：节气前后、午夜、子初/子正、时区切换、闰月、跨年、极端经度。
- 每个历法计算展示数据源、版本、时区和规则说明。

### 1.2 八字 / 子平命理
- 四柱排盘、藏干、十神、纳音、十二长生、空亡、神煞（可开关）。
- 月令司令、通根透干、强弱多维评分、寒暖燥湿调候、格局判断。
- 扶抑、调候、通关、病药等不同取用体系分别输出，不强行合成唯一用神。
- 天干五合、地支六合/三合/三会/六冲/刑/害/破及合化条件审查。
- 大运顺逆、起运岁数、交运时刻；流年、流月、流日、流时联动。
- 命局、大运、流年叠盘；事业、财务、关系、学业等主题报告列出命理依据与限制。
- 支持不同子平流派配置、规则差异对照与盘例复核。

### 1.3 紫微斗数
- 命身宫、十二宫、宫干、五行局、命主身主。
- 紫微星系、天府星系十四主星；辅星、煞星、杂曜。
- 生年四化、自化、飞化、宫干四化（按流派配置）。
- 大限、小限、流年、流月、流日；本命/大限/流年多层叠盘。
- 三方四正、宫位借星、星曜庙旺利陷、格局与四化飞宫链。
- 支持常见流派规则表独立配置；不得混用不同流派的安星法。

### 1.4 易经与六爻
- 三钱、蓍草（如实现）、手动爻值、时间起卦、数字起卦；不同方法清晰区分。
- 六十四卦、卦辞爻辞、上下卦、本卦/变卦/互卦/错卦/综卦。
- 京房八宫、纳甲、六亲、世应、六神、旬空、伏神。
- 月建、日辰、旺相休囚、十二长生、合冲刑害、动静、暗动、日月破。
- 用神辅助选择、原神/忌神/仇神、进神退神、回头生克、合绊、冲散、伏吟反吟。
- 六亲多现/不现、伏神飞神、飞伏生克、墓绝、旬空填实、应期候选。
- 事项模板（求财、工作、感情、寻物、出行、考试；健康相关仅作文化解释，不作医疗判断）。
- 分层输出：排盘事实 → 旺衰关系 → 用神链 → 动变逻辑 → 应期依据 → 多种可能与不确定性。

### 1.5 梅花易数
- 时间、数字、字数、声音/外应等起卦法（按方法独立记录输入）。
- 先天/后天数配置、上下卦、动爻、本卦、互卦、变卦。
- 体用、五行生克、旺衰、外应、应期。
- 显示每一步取数与余数，不允许隐藏算法。

### 1.6 小六壬
- 大安、留连、速喜、赤口、小吉、空亡。
- 月日时起课、数字起课、不同月份起点和计数口径配置。
- 宫位五行、象意、事项映射、过程可视化。
- 农历输入需来源明确；没有可靠农历转换时要求手动输入，不得把公历月份冒充农历月份。

### 1.7 大六壬（重点高级模块）
- 历法、日干支、月将、占时、昼夜贵神、贵人顺逆规则。
- 天地盘、十二天将、四课、三传、旬空、驿马、丁马、神煞。
- 取传算法：贼克、比用、涉害、遥克、昴星、别责、八专及优先级/特殊课式。
- 课体、课格、三传旺衰、天将乘临、神煞与类神体系。
- 昼夜贵人、月将加时、换将时刻、节气月将边界需可复核。
- 提供逐步推导审计轨迹；任何未覆盖课式明确提示，禁止输出伪完整课盘。
- 以多套已知课例交叉验证后才可开放正式断课。

### 1.8 奇门遁甲
- 时家奇门为首期；后续可扩展日家/年家/阴盘等。
- 阴阳遁、节气、局数、拆补/置闰/茅山等定局流派配置。
- 九宫、地盘/天盘/人盘干、八门、九星、八神、值符值使。
- 空亡、马星、击刑、入墓、门迫、伏吟反吟、三奇六仪格局。
- 用神选择、宫位旺衰、生克制化、格局组合与应期候选。
- 输出局数来源、排局步骤、流派与时刻边界提示。

### 1.9 风水与环境盘
- 八宅命卦、宅卦、八方关系。
- 玄空飞星：元运、坐向、运盘、山盘、向盘、流年/流月飞星。
- 三元、三合等扩展流派；罗盘角度、磁偏角、测量误差和分金边界。
- 户型图标注、门床灶/主要活动区记录；图片不可直接推断精确坐向。
- 结果显示测量输入、坐向误差、流派与盘式依据。

### 1.10 面相与手相（图像模块）
- 用户主动上传、授权、可撤回；上传前说明处理方式。
- 只描述图像可见的外观特征与传统相术象征。
- 不推断身份、族裔、健康/疾病、犯罪倾向、人格定论或其他不可见事实。
- 不合格图片提示重拍；支持不保存原图、删除图像与分析记录。

### 1.11 姓名学
- 姓名、繁简体、异体字、字形笔画字典来源及版本。
- 五格、三才、五行、音形义；不同笔画流派分开计算。
- 字典缺字/异体字冲突时要求确认，禁止静默猜笔画。

### 1.12 择日与择时
- 事项类型、地点、时区、候选范围、避忌条件。
- 黄历、建除、干支、神煞、冲煞、节气、个人命盘适配。
- 多规则冲突展示，不将单一黄历宜忌作为绝对结论。
- 结果可按偏好排序并显示过滤理由。

### 1.13 AI 综合宗师
- 单模块深度报告、多术数交叉报告、追问、时间轴和方案对比。
- 明确区分“引擎计算事实”“传统解释”“AI 综合推论”“用户提供事实”。
- 对各术数共识、矛盾、证据强弱和缺失资料分别呈现。
- 只允许读取有版本、有来源、有审核状态的知识库。
- AI 不得编造经典引文、排盘数据、成功案例或准确率。
- 用户可选择哪些个人资料允许发送到服务端；默认最少化传输。
- 断言必须可回溯至规则输出或知识条目；无法溯源时标注推测。

### 1.14 实战案例工作台
- 案例类型、匿名化对象、起课时刻、地点、问题、目标事件、预测时间窗。
- 原始输入/排盘/预测不可变快照；修订以新版本追加。
- 实际结果、发生日期、证据附件、来源可靠度、用户备注。
- 标签、全文搜索、过滤、比较、导入导出、加密备份、删除。
- 预测必须先于结果记录；支持盲测锁定与时间戳。
- 案例可复制为新案例，但不得把旧结果带入新预测。

### 1.15 回测与进化中心
- 预注册目标、预测时间窗、样本纳入/排除条件、评分标准。
- 训练/验证/测试分割；防止数据泄漏、幸存者偏差和事后挑样。
- 按预测领域、流派、规则版本分层；报告样本量、缺失率、基线、置信区间。
- 规则候选由证据触发，附差异、样本、负面案例和影响分析。
- 自动化单元/回归/已知盘例/历史回测；人工审批后才可发布。
- 保留规则签名、审计日志、回滚点；禁止模型自行更改确定性规则。

### 1.16 用户体验与平台能力（补充必做）
- 首次引导、术数术语词典、盘面教学、输入校验和示例案例。
- 全局搜索、收藏、最近使用、历史对比、报告导出（PDF/图片/文本）。
- 多语言架构（简体中文优先，繁体中文预留）。
- 本地数据库迁移、自动备份策略、恢复演练、导入格式校验。
- 无障碍字号、深色/浅色主题、平板布局、低性能设备优化。
- 离线状态、网络失败、权限拒绝、数据损坏的明确处理。
- 反馈/错误报告须先脱敏；不自动上传出生资料和图像。
- 设置中可查看引擎版本、规则版本、数据源版本、隐私权限与导出/删除入口。

## 2. 工程架构目标
建议目录边界（渐进迁移，不一次性推翻现有代码）：

    src/
      app/                 # 导航、页面、UI 状态
      core/
        calendar/          # 公农历、节气、时区、真太阳时
        ganzhi/            # 干支、五行、关系、十神
        rules/             # 流派配置、规则注册、版本
        provenance/        # 计算来源、推导轨迹、限制元数据
      engines/
        bazi/ ziwei/ liuyao/ meihua/ xiaoliuren/ daliuren/
        qimen/ fengshui/ physiognomy/ naming/ date-selection/
      data/
        repositories/ migrations/ schemas/
      ai/
        contracts/ prompts/ privacy/
      cases/ knowledge/ backtest/ export/
      tests/
        fixtures/ golden/ property/

核心契约：
- 引擎输入是显式类型，不读 UI 全局状态。
- 引擎输出包含 engineId、engineVersion、ruleSetId、ruleSetVersion、inputSnapshot、calculationTrace、warnings。
- 日期时间同时保存原始输入、IANA 时区、UTC instant（可计算时）、地点与校正选项。
- 规则配置不可隐式变更；每次规则更新必须 bump 版本。
- UI 只消费结构化结果，不自己重算术数规则。
- AI 只消费只读的计算结果与授权知识，不得回写引擎结果。

## 3. 分阶段交付与门槛（按依赖顺序）
| 阶段 | 工作包 | 完成门槛 |
|---|---|---|
| P0 | 工程稳定、CI、APK、依赖锁定 | tests + typecheck + Android build 全绿，产物存在且可安装 |
| P1 | 历法、时区、干支、规则注册 | 边界时间和黄金样例通过；来源/版本可追踪 |
| P2 | 六爻完整断卦、小六壬、梅花 | 已知盘例、逐步推导、输入口径测试通过 |
| P3 | 八字 | 节气边界、四柱、大运、旺衰/取用多流派样例通过 |
| P4 | 大六壬 | 天地盘/四课/三传/取传/贵人课例交叉验证 |
| P5 | 紫微斗数、奇门遁甲 | 各流派安星/定局黄金样例和边界测试通过 |
| P6 | 风水、择日、姓名、图像 | 输入限制、流派规则、隐私和安全验收 |
| P7 | 案例库、知识库、报告导出 | 不可变快照、迁移、备份恢复、来源引用通过 |
| P8 | AI 综合宗师 | 结构化引用、冲突展示、隐私授权、拒绝编造测试通过 |
| P9 | 回测与规则进化 | 盲测协议、数据隔离、人工审批、回滚演练通过 |
| P10 | 发布加固 | 正式签名、隐私政策、权限审查、性能/安全/恢复测试 |

执行顺序不是 UI 排序。历法、规则数据和验证基础必须优先；大六壬/八字等复杂模块不得为赶页面而跳过校验。

## 4. Definition of Done（每个模块统一验收）
1. 规格和流派边界明确。
2. 输入字段、默认值、无效输入和边界时间明确。
3. 确定性算法实现，UI 不承载核心计算。
4. 单元测试、黄金盘例、边界测试、属性测试（适用时）齐全。
5. 至少一轮独立样例交叉核对；争议规则记录来源与差异。
6. 计算轨迹可读；未知/不支持状态不会输出假结果。
7. 离线行为、数据持久化和隐私说明完成。
8. README/规格/版本状态更新。
9. CI 全绿；Android 安装启动与关键流程回归通过。

## 5. 里程碑状态管理
每个功能只允许以下状态：
- NOT_STARTED：未开始。
- SPECIFIED：规格和规则来源已定义。
- IMPLEMENTING：正在编码。
- TESTING：代码存在，测试/盘例验证中。
- VERIFIED：测试、黄金样例和审查全部通过。
- BLOCKED：存在明确依赖或资料缺口，写明阻塞原因。

不要用百分比伪装算法完成度。UI 可先做，但其状态不得高于引擎真实状态。

## 6. 当前基线（2026-12-24）
当前 0.8.0：已有三钱起卦、六十四卦映射、互错综卦、部分京房八宫/纳甲/六亲/世应、动爻变卦、公历民用日干支、六神、旬空、伏神初步实现、小六壬基础计数。相关实现仍需更多权威盘例独立校验。大六壬当前为未实现状态提示；八字、紫微、奇门等尚未形成可验证引擎。

## 7. 参考资料与规则来源治理
- 每条规则记录书名/作者/版本/章节或页码（可获得时）、流派、整理者、核对状态。
- 网络资料仅作线索；关键算法至少由经典规则和独立排盘样例双向核对。
- 不复制来源不明的整套商业软件数据或受版权保护内容。
- 争议规则建立对照表，不擅自裁决为唯一正统。
- 黄金测试夹具注明来源、预期结果、允许差异和复核人。

## 8. 不属于产品承诺的内容
传统术数的象征解释不构成科学预测、医疗、法律、投资或其他专业意见。涉及健康、财务、法律、安全等高风险问题时，应用应明确边界并引导用户使用合适的专业服务。


## 9. Batch development update (2026-12-24; not yet regression-verified)

The following implementation work is staged on the `core-engine-batch` branch and must not be marked VERIFIED until the consolidated CI and device acceptance pass:

- Liuyao branch interaction network: preserves original line, transformed line, month and day source identities; reports pair relations and complete three-branch groups.
- Liuyao integrated analysis orchestrator: combines the existing strength, moving-line, advance/retreat, hidden/flying-line and branch-network layers into a versioned report without manufacturing a single 吉凶 score.
- Useful-god candidate resolution: multiple same-kin lines require explicit source and position; manual visible-line and hidden-line selection are supported; invalid selections fail closed.
- Liuyao casting UI: displays branch interaction audit and exposes manual useful-god candidate selection.
- BaZi integrated foundation analysis: combines explicit-Jie four-pillar calculation with ten-god/hidden-stem analysis and four-pillar branch interactions.
- Regression fixtures have been added for the new modules, including all 144 month/day branch combinations. They are pending the next consolidated test run by design.

Current batch state: IMPLEMENTING / TESTING PENDING. The current app release remains the last successful main-branch APK until this batch is merged and a new standalone APK passes the full release gate.


## 10. Core engine expansion batch (2026-12-24; verification pending)

Additional code staged after the previous batch note:

- Liuyao environment audit: month/day branch pair relations, explicit void flags and five-element tomb-branch candidates are reported separately. It does not infer 暗动、日破、入墓成立、合绊 or final 吉凶.
- The integrated Liuyao report now includes the environment audit, and the casting UI displays each line's flags and tomb-candidate note.
- Xiao Liu Ren now has an explicit profile-driven calculator. Start palace, direction and month counting origin are supplied as versioned inputs; the legacy common method remains unchanged.
- Da Liu Ren now has a first auditable plate layer: fixed earth plate, 月将加时 heaven-plate rotation and explicitly supplied 贵人 branch / general direction. Month-general derivation, day/night 贵人 selection, 四课 and 三传 remain unsupported; this is not a complete Da Liu Ren chart.
- BaZi foundation analysis now includes the common yang-forward / yin-reverse 十二长生 mapping and the five 天干五合 pair labels. Combination labels do not imply successful 合化.
- New regression fixtures cover these additions and are pending the consolidated test/typecheck run.

Status remains IMPLEMENTING / TESTING PENDING. No APK has been generated from this branch. The last successful main-branch standalone APK remains the only release candidate until the consolidated release gate is green.

- Da Liu Ren was extended with the twelve 中气 → 月将 lookup, common day/night 贵人 mapping, and a four-lessons calculator using an explicit ten-stem 寄宫 table. The four-lessons layer only labels 上克下 / 下贼上 candidates; it does not select 三传.
- The Da Liu Ren screen now exposes the plate and four-lessons foundation for manual, auditable input. The current UI deliberately requires the user to supply the month general, nobleman branch, direction, day stem and day branch.


## 11. Continued core expansion (2026-12-24; verification pending)

- Mei Hua Yi Shu numeric engine: upper/lower trigram by modulo-eight, moving line modulo-six, original/mutual/changed hexagrams, body/use assignment and five-element relation. UI tab added. Time-based input conversion, external response, seasonal strength and timing judgement remain separate work.
- BaZi luck-cycle sequence: ten-year stem/branch progression and yang/yin year-stem + sex direction rule. Integrated as an optional analysis layer only when the caller supplies externally verified start age/time. The engine does not derive 起运 age from unverified solar-term timestamps.
- Da Liu Ren: explicit initial-transmission input now produces the middle and final transmission through the current heaven plate. This is a transparent transmission chain, not an automatic 初传 selection engine.
- Xiao Liu Ren configurable start palace and forward/reverse counting are now wired into the app screen.
- Regression fixtures added for Mei Hua's 8×8×6 input combinations, BaZi luck-cycle direction/sequence, and Da Liu Ren explicit three-transmission propagation.
- All additions remain IMPLEMENTING / TESTING PENDING until the consolidated CI run and device acceptance pass.

- Zi Wei Dou Shu foundation: added lunar-month/hour-derived 命宫 and 身宫, twelve palace branch layout, and 五虎遁 palace stems; exposed as a dedicated app screen. Star placement, bureau, four transformations and luck limits are not yet implemented.

- Backtest metrics foundation: preregistered binary forecasts now have accuracy, Brier score, log loss, climatology baseline skill and calibration bins; invalid timestamps, duplicate IDs and hindsight-ordered outcomes are rejected. This is an evaluation utility, not evidence that any metaphysical method is accurate.

- Qi Men Dun Jia foundation: explicit 阳遁/阴遁 and 1–9 局 input now builds the nine-palace 地盘三奇六仪 rotation, with a dedicated app screen. It intentionally does not infer 局数 or fabricate 天盘九星、八门、八神、值符值使.

- Case review lifecycle: actual outcomes append timestamped review history without rewriting the original prediction or calculation snapshot; empty and pre-registration review timestamps are rejected. The case UI now records append-only review entries.
- Liuyao casting now accepts local cast time and an explicit midnight / Zi-hour day rollover convention; both are persisted into case snapshots for later reproducibility. Timezone conversion and true solar time remain separate calendar work.

## 12. Consolidated verification gate

Current expanded batch contains deterministic foundations for Liuyao, BaZi, Xiao Liu Ren, Da Liu Ren, Mei Hua Yi Shu, Zi Wei palace layout, Qi Men earth plate, case lifecycle and backtest metrics. The complete batch remains unverified. Do not merge or publish an APK until unit tests, typecheck, standalone release bundle check and real-device acceptance are all green.

- AI gateway foundation: added a consent-gated HTTPS client contract, bearer-token support, structured answer/provenance parsing, explicit guardrails that AI cannot alter engine calculations, and request timeout/cancellation. It is not live-connected until a trusted gateway endpoint and credential are configured; no API key is embedded in the APK.

## Latest core-engine continuation (2026-12-24; verification pending)
- Added an integrated Liuyao extended-dynamics audit: quiet line + day clash is classified conservatively as 暗动候选 / 日破候选 / 旬空受冲待辨 according to the configured seasonal strength evidence; single-line and whole-chart 伏吟/反吟 are surfaced as structural candidates only.
- Added BaZi day-master support evidence inventory: visible stems and hidden stems are kept separate; same-element and resource evidence and roots are listed without arbitrary strength scores or forced 身强/身弱 labels.
- Added conservative Da Liu Ren 初传 handling for unambiguous single 下贼上 (重审) and single 上克下 (元首) cases. Multiple candidates, mixed conflict and no-ke-zei cases remain explicitly deferred to special methods; the UI exposes this decision and only offers the unique candidate as a reviewable choice.
- Added `docs/CORE_COMPLETENESS_MATRIX.md` to list completed foundations and outstanding core work honestly.
- CI/APK workflow changed to manual-only triggering. No intermediate APK should be generated for each source commit; the complete batch will be verified and packaged once at the end.

- Additional rule audit corrections: Liuyao tomb candidates now check whether month/day arrives at the line element's tomb branch (rather than incorrectly comparing the line's own branch to its tomb branch); BaZi support/resource and control directions use the canonical generating/controlling relations; Da Liu Ren 重审 uses the lower offending branch, while 元首 uses the upper controlling branch. Regression cases were added for these boundaries. These changes are not yet run through the final batch CI.


## 13. Additional rule-library expansion (2026-12-24; verification pending)
- Zi Wei Dou Shu: added the commonly used ten-stem birth-year 四化 lookup table (化禄、化权、化科、化忌). It returns the four star names and an explicit school/version label; it does not claim star placement or reuse birth-year transformations for decade/year layers.
- Xiao Liu Ren: added a six-palace interpretation lexicon with general, people, travel and dispute domains, plus explicit method boundaries. This is a traditional symbolic lexicon, not a probability model.
- These are incremental engine libraries, not completion of either discipline. They remain IMPLEMENTING until the consolidated regression and rule-source review.


## 14. Continued development batch (2026-12-24; verification deferred)
- Liuyao: added an interaction candidate audit for 六合/六冲 among lines, against month/day branches, and between original and changed branches. It is integrated into the unified Liuyao report and records moving/void evidence while deferring conditional 合绊/冲散 judgement.
- Da Liu Ren: added 比用 polarity filtering for homogeneous 克/贼 candidate sets, plus an adapter from the four-lessons report. Mixed candidate types and non-unique matches remain explicitly unresolved.
- BaZi: added explicit 月令司令-stem audit, including hidden-stem role, ten-god mapping and 透干 evidence. The caller must supply the commander stem and source; no unverified 分日司令 table is assumed.
- Qi Men: added an eight-spirit arrangement layer from an explicitly supplied 值符 palace and dun direction. Center-palace寄宫 must be explicit.
- Source and test fixtures are committed to the batch branch. Per the current development instruction, test execution, bug-fixing passes and APK builds are deferred to the consolidated milestone.


## 15. Further core expansion (2026-12-24; verification intentionally deferred)
- Zi Wei: added a structured fourteen-main-star reference catalog (five-element attribution, star-system grouping, neutral keywords and analysis prompts) and twelve-palace opposite/trine relationship index. Actual star placement remains a separate astronomical/calendar-sensitive calculation.
- Qi Men: added eight-door arrangement from explicit 值使门 and palace; added palace/star/door five-element relation audit for an already assembled plate.
- Da Liu Ren: added 旬空 and 驿马 auxiliary calculation based on a supplied sexagenary day-cycle index and day branch.
- BaZi: existing bazi-luck-cycles.ts already calculates directional decade pillars and derives direction from year-stem polarity and sex; no duplicate module was added. Starting age remains caller-supplied.
- No tests, type checks, bug-fix pass or APK build were run in this batch, as requested.


## 16. Da Liu Ren calendar handoff and Bazi candidate-language hardening (2026-12-26; verification pending)

- Da Liu Ren now has a timestamp-driven 月将 resolver that accepts an explicit table of verified 中气 instants and source identifiers. It selects the latest 中气 at or before the occupation instant, records the next boundary when available, and refuses incomplete coverage, invalid timestamps, duplicate instants or missing source labels.
- This is an integration contract, not a solar-term ephemeris. The app still needs a trusted, timezone-explicit Zhongqi dataset before the date form can automatically populate 月将. No approximate term times are silently substituted.
- Bazi 病药 output now states more clearly that a missing 通关中介 is only a theoretical route to investigate, not an already-present medicine or a recommendation to mechanically add that element.
- These changes remain IMPLEMENTING / TESTING PENDING. No test, typecheck, build or APK was run in this batch.

- Da Liu Ren now includes a conservative 遥克 screen after the no-direct-克贼 condition: it distinguishes 蒿矢 / 弹射 candidates, applies same-polarity 比用 only within a homogeneous candidate set, and refuses mixed or unresolved ties. The app displays the trace and only offers a unique result as a reviewable initial-transmission candidate. Still IMPLEMENTING / TESTING PENDING.


## 17. BaZi core-first expansion (2026-12-27; verification intentionally deferred)

- Added a school-profile-driven 分日司令 resolver. It matches elapsed hours after the relevant Jie against explicitly supplied continuous intervals, validates that the commander stem/role belongs to the month branch's hidden stems, and requires a named source. No disputed universal day-count table is hardcoded.
- The master engine can consume either an explicitly audited commander stem or the timed profile result. The strength adjudicator uses the selected commander as month-support evidence; pattern adjudication prioritizes that commander's regular-pattern candidate while retaining all other hidden stems.
- 起运 now returns a local civil transition-time approximation using the common three-days-to-one-year convention. Each decade cycle receives start/end local dates; annual-flow lookup prefers exact local transition intervals and avoids falling back to rough birth-year age when exact intervals exist.
- Added a date-driven annual-flow entry point that calculates the target year's Lichun boundary using the selected timezone offset, then chooses the correct year pillar before or after Lichun.
- Added a six-domain evidence audit for career, wealth, relationships, learning, family and collaboration; it distinguishes supportive, pressure and interaction evidence and gives practical reality-check questions.
- Added a complete 60-cycle NaYin lookup and an auxiliary eight-category ShenSha audit (天乙、文昌、禄神、羊刃、驿马、桃花、华盖、将星) that preserves whether the lookup basis is day stem, year branch or day branch.
- App now displays decade transition boundaries, uses the selected target date/time for Lichun-aware annual flow, and shows domain evidence, NaYin and ShenSha auxiliary layers.
- All changes are IMPLEMENTING / TESTING PENDING by explicit instruction. No test, typecheck, build or APK was run. The next consolidated pass must validate formulas, edge dates, source profiles, type integration and the Android screen before any release claim.


- Further BaZi refinement: day-master roots are now separated into 本气根、中气根、余气根 instead of treating all hidden-stem appearances as equivalent; the conservative strength verdict uses stronger root combinations and retains weak-root evidence as a caution. Engine/rule versions were bumped so snapshots can distinguish the revised judgement logic.
- Added a local birth-time/Jie adapter for school-specific 分日司令 profiles, so a future verified profile can be called with the user's date/time directly rather than requiring callers to calculate elapsed milliseconds themselves.
- Case snapshots now retain the approximate local transition instant and optional commander source/profile provenance in the canonical input record.

- 大运专题进一步增加每步运程的原局干支触发审计，显示伏吟、冲合刑害等已编码接触线索，并保留交运区间边界与不确定性说明。
