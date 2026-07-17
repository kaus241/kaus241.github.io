# 能源分析 Workflow — 记忆系统

> 跨会话持久记忆，每次workflow运行后自动更新
> 所有维度agent在启动时读取自己的记忆，运行后写入更新

## 文件结构

| 文件 | 用途 | 更新者 |
|------|------|--------|
| `dim-A-policy.md` | 维度A（国内政策）专家记忆 | Phase 1 Agent A |
| `dim-B-international.md` | 维度B（国际格局）专家记忆 | Phase 1 Agent B |
| `dim-C-renewable.md` | 维度C（新能源发电）专家记忆 | Phase 1 Agent C |
| `dim-D-storage.md` | 维度D（储能技术）专家记忆 | Phase 1 Agent D |
| `dim-E-hydrogen.md` | 维度E（氢能碳捕集）专家记忆 | Phase 1 Agent E |
| `dim-F-materials.md` | 维度F（材料前沿）专家记忆 | Phase 1 Agent F |
| `dim-G-social.md` | 维度G（民间声音）专家记忆 | Phase 1 Agent G |
| `session-YYYYMMDD.md` | 每次运行的会话摘要 | Phase 4 |
| `user-feedback.md` | 用户反馈积累 | 手动（用户修正/补充后） |
| `tracked-claims.md` | 跨周追踪的关键论断 | Phase 2 综合裁决 |

## 使用方式

### 运行前（加载）
Workflow 启动时读取所有 `dim-*.md` 文件，注入对应维度agent的prompt中。

### 运行后（保存）
Workflow 完成后，各维度agent更新自己的记忆文件，Phase 4生成会话摘要。
