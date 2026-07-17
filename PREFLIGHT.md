# Pre-Workflow 意图澄清流程

> 在启动 energy-debate-v3 workflow 之前执行，收集用户本周关注的焦点

## 步骤

### 1. 加载持久记忆
读取 `memory/` 目录下所有文件：
- `dim-A-policy.md` ~ `dim-G-social.md`（7个维度专家记忆）
- `tracked-claims.md`（跨周追踪的论断）
- `user-feedback.md`（用户反馈）
- 最近一次 `session-*.md`（上次会话摘要）

### 2. 与用户简短对话（意图澄清）
询问以下内容（参考Atypica的Plan Mode）：

**核心问题**：
1. "本周有什么特别关注的细分方向吗？"（例：储能政策变化、某个新技术、某个企业动态）
2. "上次报告（YYYY-MM-DD）中有没有让你困惑或想深入了解的点？"
3. "最近在思考什么职业/创业问题？"（例：找实习方向、论文选题、副业机会）
4. "个人情况有变化吗？"（资金、时间、课题方向）

**可选问题**（如时间允许）：
5. "有没有看到什么你觉得重要但可能被忽略的新闻？"

### 3. 组装 args
将收集到的信息组装为 workflow 的 `args`：

```json
{
  "userConcerns": "用户本周关注的焦点...",
  "dimMemories": {
    "A": "从 dim-A-policy.md 读取的内容",
    "B": "...",
    ...
  },
  "trackedClaims": "从 tracked-claims.md 读取的内容",
  "prevSessionSummary": "从最近 session-*.md 读取的内容"
}
```

### 4. 启动 Workflow
```
Workflow(scriptPath: "C:/Users/Lenovo/Desktop/王泽远/energy-workflow/energy-debate-v3.js", args: {...})
```

## 运行后

### 5. 保存报告
- HTML → `reports/能源周报_YYYYMMDD.html` + git push → GitHub Pages
- .md 备份 → `reports/能源周报_YYYYMMDD.md`
- 更新 `index.html`（GitHub Pages 首页添加最新报告链接）

### 6. 更新持久记忆
从 workflow 返回值中提取各维度"本周记忆更新"，写入对应 `dim-*.md` 文件。
生成新的 `session-YYYYMMDD.md` 会话摘要。
更新 `tracked-claims.md`。
如有用户反馈 → 追加到 `user-feedback.md`。
