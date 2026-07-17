export const meta = {
  name: 'energy-news-debate-v3',
  description: '能源周报深度分析 v3.0——持久记忆+意图澄清+圆桌辩论+框架分析+HTML网页报告（借鉴Atypica架构）',
  phases: [
    { title: '研究与辩论', detail: '7维度研究（注入持久记忆）→ 交叉质询 → 回应修正 → 群体圆桌辩论' },
    { title: '综合裁决', detail: '裁判审阅全部辩论+圆桌产出，含数据时效性+论断追踪' },
    { title: '商业分析', detail: '3商业角度提案（强制分析框架）→ 互相批判' },
    { title: '现实性审查', detail: '务实导师逐条过滤不切实际的建议' },
    { title: 'HTML报告', detail: '生成美观响应式网页 + 待确认清单 + 记忆更新' },
  ],
}

// ============================================================
// 从 args 中加载持久记忆（由调用方在启动workflow前读取文件并传入）
// ============================================================
const mem = args?.dimMemories || {}
const userConcerns = args?.userConcerns || ''
const trackedClaims = args?.trackedClaims || ''
const prevSessionSummary = args?.prevSessionSummary || ''

// ============================================================
// 用户画像
// ============================================================
const USER_BG = `能源/动力工程专业研究生（王泽远）。
当前研究课题：粉煤灰气力输送（气固两相流、管道输送优化、粉体流动特性）。
过往研究经历：相变储能材料(CenoPCM/粉煤灰微珠封装)、卡诺电池（已结题）。
资源约束：全日制学生，个人启动资金<5万元，无商业团队，无公司资质。
优势：流体力学/热物理基础、材料表征实验技能、学术文献搜索能力、导师人脉。
劣势：无商业经验、无产业化资源、学业时间占>50%。`

const TODAY = args?.date || '2026-07-17'

// ============================================================
// 7个研究维度（含持久记忆）
// ============================================================
const DIMS = [
  { key: 'A', name: '国内政策与市场', focus: '发改委/能源局新政策、双碳目标进展、电价改革、各省新能源规划、储能补贴、电力市场改革' },
  { key: 'B', name: '国际能源格局', focus: '油价走势、OPEC动态、欧美能源政策、碳关税(CBAM)、地缘政治对能源供应链的影响、关键矿产博弈' },
  { key: 'C', name: '新能源发电', focus: '光伏/风电装机、海上风电、分布式能源、电力市场化交易、消纳问题、老旧风机/光伏板退役回收' },
  { key: 'D', name: '储能技术与产业', focus: '锂电池/钠电池/液流电池/压缩空气储能/卡诺电池/相变储热——技术突破、项目落地、企业融资、产能过剩' },
  { key: 'E', name: '氢能与碳捕集', focus: '绿氢制备降本、氢储运技术、CCUS项目进展、碳交易市场价格、氢能在工业/交通领域的应用' },
  { key: 'F', name: '材料与前沿技术', focus: '粉煤灰综合利用、相变微胶囊、钙钛矿太阳能电池、热电材料、固态电池材料、气力输送技术发展' },
  { key: 'G', name: '民间声音与市场情绪', focus: '知乎/雪球/微博等民间能源话题讨论、基层声音（电价抱怨/光伏安装实际体验/储能投资回报/新能源车充电焦虑）。重点：民间观点与官方/行业叙事之间的差异和张力。' },
]

const REVIEW_PAIRS = { 'A': 'G', 'G': 'A', 'B': 'C', 'C': 'B', 'D': 'E', 'E': 'D', 'F': 'SELF' }

// ============================================================
// Phase 1: 研究与辩论（4阶段：研究→质询→回应→圆桌辩论）
// ============================================================
phase('研究与辩论')

const reports = await pipeline(
  DIMS,

  // ---- Stage 1: Research（注入持久记忆 + 用户关注点）----
  async (dim) => {
    const dimMemory = mem[dim.key] || ''
    const memorySection = dimMemory ? `
🧠 **持久记忆——你上次的观点**：
${dimMemory}

重要：你在上述"持久记忆"中的判断和预测需要被本周新信息验证或修正。
- 如果本周信息**证实**了之前的判断 → 标注"✅验证"
- 如果本周信息**推翻**了之前的判断 → 标注"❌修正"并说明原因
- 如果本周信息**无关** → 正常报道即可` : '（首次运行，无历史记忆）'

    const userConcernSection = userConcerns ? `
🎯 **用户本周特别关注**：
${userConcerns}

请在报告中重点回应以上关注点。` : ''

    const socialMediaExtra = dim.key === 'G' ? `
⚠️ "民间声音"维度额外规则：
- 必须搜索：知乎高赞回答、雪球热门讨论、微博热门话题
- 搜索关键词示例："电价 贵""储能 投资回报""光伏 安装 实际体验""充电 排队"
- 识别民间情绪：乐观/悲观/愤怒/焦虑/无所谓
- 对照官方叙事：同一件事，官方怎么说？民间怎么说？差异在哪？` : ''

    const prompt = `你是能源行业资深分析师，专精于"${dim.name}"。

请用WebSearch搜索**本周（${TODAY}前7天内）**该领域的重要新闻。

关注重点：${dim.focus}
${memorySection}
${userConcernSection}
${socialMediaExtra}

用户背景：${USER_BG}
如果本周新闻与用户研究方向（粉煤灰气力输送、粉煤灰利用、电厂灰处理）有关联，请特别标注⭐。

⏰ **数据时效性规则**：
- 所有统计数据必须标注年份：\`装机XX GW（机构，YYYY年MM月发布）\`
- 禁止使用超18个月（2025年1月以前）的数据描述"当前状态"
- 找不到2025-2026年数据 → 标注"⚠️最新可用数据为YYYY年"

请输出：

## 维度：${dim.name}

## 记忆验证（仅当有持久记忆时）
[逐条检查之前的判断：哪些被证实✅？哪些需修正❌？哪些仍待观察？]

## 本周总体态势
[100字概括]

## 重要新闻/讨论（3-5条）
1. **标题** | 来源 | 日期 | 重要性 | 影响

## 趋势判断
[基于本周信息的趋势分析，200字，需论据支撑]

## 与用户研究方向关联
[粉煤灰气力输送/粉煤灰利用——本周相关信号？⭐标注]

## 置信度自评
[高/中/低 + 理由]

## 本周记忆更新
[本周判断将存入持久记忆，供下周验证。格式：2-4条关键判断，每条一句话]`

    return await agent(prompt, { label: `研究:${dim.key}_${dim.name}`, phase: '研究与辩论' })
  },

  // ---- Stage 2: Cross-Review（含数据时效检查）----
  async (report, dim, i) => {
    if (!report) return null
    const reviewerKey = REVIEW_PAIRS[dim.key]
    const reportText = typeof report === 'string' ? report : JSON.stringify(report, null, 2)

    let prompt
    if (reviewerKey === 'SELF') {
      prompt = `你是**材料科学产业化专家**。请严格审视自己"${dim.name}"的报告，至少找3个问题。

=== 报告 ===
${reportText}

审视角度：
1. **遗漏**：漏了什么前沿动态？粉煤灰技术是否覆盖？
2. **学术vs产业化**：哪些判断过于学术化忽视产业可行性？
3. **数据时效**：逐条检查数据年份，超18个月标记[数据过时]
4. **与用户关联**：对粉煤灰气力输送研究生的关联分析是否足够？
5. **商业信号**：被忽视的产业化信号？

输出：[问题1]...[问题2]...[问题3+]...[数据过时项]...**可信度**：[1-10]**最严重缺陷**：[一句话]`
    } else {
      const reviewer = DIMS.find(d => d.key === reviewerKey)
      prompt = `你是**吹毛求疵的同行评审**，专业"${reviewer.name}"。审阅"${dim.name}"报告，强制找至少3个问题。

=== 报告 ===
${reportText}

挑刺角度：
1. **遗漏**：漏了什么本周重要新闻？
2. **误判**：哪些结论数据支撑不足？过于乐观/悲观？
3. **领域冲突**：从"${reviewer.name}"视角，有何矛盾或盲区？
4. **对用户误导风险**：用户（粉煤灰气力输送研究生）基于此做职业决策可能被误导？
5. **数据时效**：逐条检查数据年份，超18个月（2025年1月前）标记[数据过时]

${reviewerKey === 'A' && dim.key === 'G' ? `⚠️ 特别：你是"政策"专家审视"民间声音"。民间情绪是否被过度放大？有代表性偏差吗？但也要承认官方报道可能美化实际。` : ''}
${reviewerKey === 'G' && dim.key === 'A' ? `⚠️ 特别：你是"民间声音"专家审视"政策"报告。政策是否与基层脱节？引用平台上的真实用户反馈作为反例。` : ''}

输出：[问题1]...[问题2]...[问题3+]...[数据过时项]...**可信度**：[1-10]**最严重缺陷**：[一句话]
禁止说"报告很好"。`

    }

    const review = await agent(prompt, { label: `质询:${reviewerKey}→${dim.key}`, phase: '研究与辩论' })
    return { review, originalReport: reportText }
  },

  // ---- Stage 3: Rebuttal & Revision ----
  async (combined, dim, i) => {
    if (!combined || !combined.review) return combined?.originalReport || null
    const { review, originalReport } = combined
    const reviewerKey = REVIEW_PAIRS[dim.key]
    const reviewerName = reviewerKey === 'SELF' ? '材料产业化专家（自审）' : (DIMS.find(d => d.key === reviewerKey)?.name || reviewerKey)

    const prompt = `你是"${dim.name}"专家。${reviewerName}对你的报告提出了严苛质疑。

=== 原始报告 ===
${originalReport}

=== 质疑 ===
${typeof review === 'string' ? review : JSON.stringify(review, null, 2)}

逐条回应：
- **有效批评** → 直接承认，修正结论和数据
- **数据过时** → 承认并标注；如能提供更新数据，补充来源
- **无效质疑** → 有据反驳
- **无法判断** → "⚡存疑"

输出：
## 质疑回应
1. ...
2. ...

## ${dim.name} — 最终修正版报告
[完整整合版报告，吸收有效批评]

## 本周记忆更新（修正后版本）
[2-4条关键判断，供下周验证。这是持久记忆的核心输入]`

    return await agent(prompt, { label: `回应:${dim.key}`, phase: '研究与辩论' })
  }
)

// ---- Stage 4: 群体圆桌辩论 ⭐ v3.0新增 ----
// 选取3组最有张力的辩论对，由Moderator引导群体讨论
const validReports = reports.filter(Boolean)
const roundtableInputs = validReports.map((r, i) => {
  const dim = DIMS[i]
  return `### ${dim.key}. ${dim.name}\n${typeof r === 'string' ? r.substring(0, 2000) : JSON.stringify(r).substring(0, 2000)}`
}).join('\n---\n')

const roundtablePrompt = `你是**资深能源行业圆桌主持人（Moderator）**。现在有7位领域专家完成了各自的研究报告。请主持一场**群体圆桌辩论**。

=== 7份最终修正版报告 ===
${roundtableInputs}

用户背景：${USER_BG}
${userConcerns ? `用户本周特别关注：${userConcerns}` : ''}

你必须引导以下辩论环节（模拟3-5位专家的讨论，而非独白）：

## 圆桌辩论记录

### 议题1：本周最重要的趋势信号是什么？
[让不同维度的专家各自提名1个信号，互相对比、质疑、排序。最终给出排名Top 3。]
[特别要求：A(政策)和G(民间)两位专家必须发言并互相挑战对方的排名。]

### 议题2：对用户（粉煤灰气力输送研究生）而言，本周最值得关注的信号是什么？
[各专家从自己维度出发给出判断，鼓励跨维度碰撞。如果两个专家的判断冲突，要展开辩论。]

### 议题3：辩论中暴露的不确定性
[哪些判断连专家们都无法达成共识？为什么？对用户意味着什么？]

### 圆桌结论
- **共识排名**：本周Top 3趋势信号（按重要性排序）
- **对用户的核心建议**：一句话
- **最大分歧**：[简述未解决的核心争议]

注意：必须是**辩论记录**的形式，不是报告——要有"专家A认为...专家G反驳说...专家D补充..."的对话感。`

const roundtableDiscussion = await agent(roundtablePrompt, { label: '圆桌辩论', phase: '研究与辩论' })

// ============================================================
// Phase 2: 综合裁决（含论断追踪）
// ============================================================
phase('综合裁决')

const synthesisPrompt = `你是能源行业资深总编辑。审阅7份最终报告+圆桌辩论记录，完成综合裁决。

=== 7份报告 ===
${roundtableInputs}

=== 圆桌辩论记录 ===
${roundtableDiscussion}

${trackedClaims ? `\n### 跨周追踪的论断（从记忆加载）\n${trackedClaims}\n请更新每条论断的验证状态。` : ''}

用户背景：${USER_BG}

输出：

## 1. 本周能源行业五大共识
（各方一致认同的判断，标注置信度[高/中/低]）

## 2. 核心争议与分歧
（重大争议——特别关注A↔G政策vs民间的辩论张力）

## 3. ⭐与用户研究方向的交叉点
（粉煤灰气力输送+粉煤灰利用——本周相关信号？对用户意味什么？）

## 4. 圆桌辩论点评
（哪个专家的观点最有洞见？辩论中暴露了什么盲区？）

## 5. 本周最重要的3个信号
（可能影响未来6-12个月的趋势，按重要性排序）

## 6. 信息质量与数据时效性评估
（各维度数据时效性评级[高/中/低]？哪些关键数据过时？）

## 7. 论断追踪更新
[更新跨周追踪表：标记已证实/已推翻/待观察。输出格式便于写入tracked-claims.md]`

const synthesis = await agent(synthesisPrompt, { label: '总裁判', phase: '综合裁决' })

// ============================================================
// Phase 3: 商业分析（强制分析框架 ⭐ v3.0新增）
// ============================================================
phase('商业分析')

const BIZ_ANGLES = [
  {
    key: 'X', name: '技术商业化路线',
    framework: 'TRL评估矩阵（Technology Readiness Level 4→7+）或 技术S曲线',
    focus: '识别正在从实验室走向产业化的技术，评估时间窗口、瓶颈、所需资源。重点评估与用户（粉煤灰气力输送/粉体工程）相关的技术。'
  },
  {
    key: 'Y', name: '市场机会与商业模式',
    framework: 'JTBD（Jobs to Be Done）或 STP（细分-目标-定位）',
    focus: '政策红利窗口、产业链薄弱环节、可行商业模式（toB/toG/toC）。用户作为研究生的切入点：技术咨询？仿真服务？设备改造？学术成果转化？'
  },
  {
    key: 'Z', name: '竞争格局与风险',
    framework: 'Porter五力模型 或 蓝海战略画布（ERRC：消除-减少-提升-创造）',
    focus: '现有玩家（国企/上市公司/初创）、红海vs蓝海判断、创业死亡陷阱。哪些热门方向对研究生最危险？'
  },
]

const bizResults = await pipeline(
  BIZ_ANGLES,

  // ---- Stage 1: Business Proposal（强制框架）----
  async (angle) => {
    const prompt = `你是能源行业**创业孵化顾问**，专精"${angle.name}"。

用户背景：${USER_BG}
${userConcerns ? `用户本周特别关注：${userConcerns}` : ''}

基于以下综合裁决+圆桌记录，从"${angle.name}"角度给商业洞察：

=== 综合裁决 ===
${synthesis}

=== 圆桌辩论 ===
${roundtableDiscussion}

⚠️ **必须使用以下分析框架**：${angle.framework}
请在报告中明确标识框架的应用位置。

关注重点：${angle.focus}

输出：

## ${angle.key}. ${angle.name}

### 框架应用：[框架名称]
[说明为什么选此框架 + 框架的具体应用过程]

### 核心发现
[该角度下3个最重要的洞察]

### 3个具体机会
1. **机会名称** | 可行性[高/中/低] | 时间窗口 | 所需资金
   - 描述
   - 研究生切入路径（第一步→第二步→第三步）
   - 所需资源
2. ...
3. ...

### 最大3个风险
[具体风险——不能只说"政策风险""市场风险"这种空话]

### 给用户的个性化建议
[基于粉煤灰气力输送研究背景]`

    return await agent(prompt, { label: `商业提案:${angle.key}`, phase: '商业分析' })
  },

  // ---- Stage 2: Peer Critique ----
  async (proposal, angle, i) => {
    if (!proposal) return null
    const criticIdx = (i + 1) % BIZ_ANGLES.length
    const critic = BIZ_ANGLES[criticIdx]

    const prompt = `你是"${critic.name}"专家，也是**不留情面的投资人**。批判"${angle.name}"的创业提案：

=== 提案 ===
${typeof proposal === 'string' ? proposal : JSON.stringify(proposal, null, 2)}

必须覆盖：
1. **找出至少2个逻辑漏洞**：哪些判断缺乏数据？因果推理是否正确？
2. **找出至少2个"研究生做不到"的建议**：启动资金<5万、无团队、无公司。给出务实的修正。
3. **从"${critic.name}"角度（${critic.framework}）补充或替代**：你看到提案作者看不到的好机会或大风险？
4. **框架使用评估**：提案是否正确应用了分析框架？有无生搬硬套？
5. **实用性评分**：[1-10分]——对于"缺钱缺人的研究生"的实用性

禁止敷衍。禁止只说"寻找合作伙伴"。`

    const critique = await agent(prompt, { label: `批判:${critic.key}→${angle.key}`, phase: '商业分析' })
    return { critique, proposal }
  }
)

// ============================================================
// Phase 3.5: 现实性审查
// ============================================================
phase('现实性审查')

const realityCheckPrompt = `你是**创业过来人**——能源行业创业失败过，对"钱不够、人不够、时间不够"有切肤之痛。给研究生做现实性过滤。

用户背景：${USER_BG}
${userConcerns ? `用户本周特别关注：${userConcerns}` : ''}

=== 综合裁决 ===
${synthesis}

=== 商业提案（含批判） ===
${bizResults.filter(Boolean).map((r, i) => {
  const p = r?.proposal || r
  const c = r?.critique || ''
  return `\n#### ${BIZ_ANGLES[i].name}\n提案：${typeof p === 'string' ? p.substring(0, 2000) : JSON.stringify(p).substring(0, 2000)}\n\n批判：${typeof c === 'string' ? c.substring(0, 1500) : ''}`
}).join('\n---\n')}

逐条审查所有创业建议，评级：
🟢 **学生可做**：凭个人能力+<5000元+课余时间
🟡 **需合作或小额投入**：找1-2合伙人/众筹/学校创业基金（5万内）
🟠 **需毕业后全职**：方向正确但需全职，学生阶段做铺垫（论文、人脉、技能）
🔴 **需百万级资金**：门槛高，先就业积累再考虑

每个🔴建议改写为"学生阶段可做的铺垫性工作"。

输出：

## 现实性总评
[综合考虑用户背景+本周信号，总体建议]

## 各方向现实性评级
[逐条：原建议 → 评级 → 学生版修正]

## Top 3 学生阶段可执行的起步方案
1. **方案名** | 资金：[金额] | 第一步：[具体行动]
2. ...
3. ...

## 警告
[最危险的"看起来很美但研究生千万别碰"的方向及原因]`

const realityCheck = await agent(realityCheckPrompt, { label: '现实性审查', phase: '现实性审查' })

// ============================================================
// Phase 4: HTML报告生成（含记忆更新输出）
// ============================================================
phase('HTML报告')

const htmlPrompt = `你是前端设计师兼能源分析师。综合所有材料，生成**完整的HTML网页报告**。

用户：${USER_BG}
日期：${TODAY}

### 圆桌辩论记录
${roundtableDiscussion}

### 综合裁决
${synthesis}

### 商业提案（含批判）
${bizResults.filter(Boolean).map((r, i) => {
  const p = r?.proposal || r
  const c = r?.critique || ''
  return `\n#### ${BIZ_ANGLES[i].name}\n提案：${typeof p === 'string' ? p.substring(0, 2000) : JSON.stringify(p).substring(0, 2000)}\n\n批判：${typeof c === 'string' ? c.substring(0, 1500) : ''}`
}).join('\n---\n')}

### 现实性审查
${realityCheck}

输出完整HTML文件（\`<!DOCTYPE html>\`到\`</html>\`）：

**设计**：
- 深蓝主色调(#1a365d)，白底，暖黄(#ecc94b)强调
- 响应式，max-width 800px，系统字体栈，打印友好

**内容结构（必须全部包含，不能省略）**：
1. 页面标题 + 日期 + 分析方法说明（30个agent + 圆桌辩论）
2. 新闻全景（表格：7维度关键动态）
3. 🔥 圆桌辩论精选（专家观点碰撞的精彩片段）
4. 关键趋势信号（卡片式布局，标注来自哪个维度）
5. ⭐与你的研究直接相关（粉煤灰气力输送信号）
6. 创业/从业方向推荐（含现实性评级🟢🟡🟠🔴）
7. 应该避开的陷阱
8. 学生阶段可执行起步方案（Top 3）
9. 下一步行动清单（立即/本周/持续）
10. 辩论后记（最有价值争论/被推翻观点）
11. ⚠️ 待确认清单（agent不确定的假设）

**规则**：
- 完整实质内容，不写"此处略"
- 可操作建议，不空洞
- [待确认]标记需核实信息
- 合法HTML5，浏览器直接打开`

const htmlReport = await agent(htmlPrompt, { label: 'HTML报告', phase: 'HTML报告' })

// ============================================================
// Return（含记忆更新，由调用方写入文件）
// ============================================================
return {
  htmlReport,
  synthesis,
  realityCheck,
  roundtableDiscussion,
  reportsCount: reports.filter(Boolean).length,
  bizResultsCount: bizResults.filter(Boolean).length,
  date: TODAY,
  deployHint: '部署到 https://kaus241.github.io/ — 保存htmlReport后git push',
}
