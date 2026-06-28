# 号小帮 · Agent 协作规则

## 沟通

- 使用中文。省 token：先结论，后依据和步骤。
- 避免语气词、寒暄、情绪化开场、重复确认。
- 技术问题理性分析，直接说明状态、风险、结果和下一步。
- 文档只生成 Word/DOCX，不主动生成 PDF。

## 核心原则

1. **修改前先分析** — 阅读相关代码，理解上下文后再动手。
2. **小范围修改** — 每次改动聚焦单一目标，不顺手重构无关代码。
3. **不修改无关代码** — 不格式化、不排序 import、不改命名风格，除非该改动是任务本身。
4. **保持已有风格** — 模仿项目中已有的命名、目录结构、类型定义方式。
5. **所有修改都说明原因** — 先解释为什么改，再执行修改。
6. **自动选择最佳方案** — 多方案时自动选择最符合项目已有架构、可维护性最好的方式，直接执行。仅在有重大风险时提示。
7. **优先可维护性** — 清晰 > 简洁，可读性 > 性能，除非性能瓶颈已被证实。

## 代码规范

| 约束 | 说明 |
|------|------|
| 技术栈 | 后端 NestJS + Prisma + MySQL，后台 Vue3 + Element Plus + Pinia，小程序 uni-app + Vue3 |
| 语言 | 全部使用 TypeScript，Enum / DTO 显式声明 |
| 后端架构 | Controller → Service → Prisma，模块放 `src/modules/<name>/`，公共放 `src/common/` |
| 前端架构 | 组件放 `src/components/`，页面逻辑留在页面文件中，不提前拆分 |
| 共享代码 | `packages/shared/` 只放前后端共用的类型、枚举、工具函数 |
| 数据库 | 任何表结构变更必须通过 Prisma migration，禁止手动改库 |
| API 设计 | RESTful，状态枚举用 snake_case 字符串在前后端保持一致 |
| 环境变量 | 只通过 `.env` 读取，模板在 `.env.example`，密码不上传 |

## Git 工作流

| 规则 | 说明 |
|------|------|
| 分支 | `main` 为稳定分支，新功能从 `main` 切 `feat/<name>`，修复切 `fix/<name>` |
| Commit | 中文或英文均可，格式：`类型: 说明`，如 `feat: 添加账号审核接口` |
| 提交前 | 先 `git status` + `git diff` 确认范围，不提交 `node_modules`、`.env`、构建产物 |
| PR | 合并前确保 `main` 分支构建通过，不跳过审查直接推 `main` |
| 禁止 | `--force` push、amend 已推送的 commit、提交密码/密钥 |

## 开发命令

```powershell
# 环境检查
npm run check:env

# 启动开发服务
npm run dev:api          # 后端 → http://localhost:3000
npm run dev:admin        # 后台 → http://localhost:5173
npm run dev:miniprogram  # 小程序 → 微信开发者工具打开 dist/dev/mp-weixin

# 构建验证（修改后必须通过）
npm run build --workspace apps/api
npm run build --workspace apps/admin
npm run build:mp-weixin --workspace apps/miniprogram

# 测试（后端）
npm test --workspace apps/api

# 数据库迁移
cd apps/api && npx prisma migrate dev
cd apps/api && npx prisma db seed
```

## 任务边界

| 能做 | 不能做（需先确认） |
|------|---------------------|
| 创建/修改业务模块、Controller、Service | 修改数据库表结构（需确认后通过 migration） |
| 添加前端页面、组件、路由 | 安装新依赖包（需确认必要性） |
| 修改 `.env.example` 模板 | 修改 `.env` 本地文件 |
| 添加 ESLint/Prettier 规则 | 升级框架大版本 |
| 编写单元测试 | 推送代码到远程 / 创建 PR（需明确要求） |
| 创建 Git 分支 / 提交 | force push / amend 已推送 commit |
