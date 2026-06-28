# 号小帮

号小帮是“账号租赁撮合 + 客服流程管理”小程序项目。第一版目标是把现有客服拉群、人工收款、订单跟踪流程系统化，不在小程序内做直接支付和自动交易。

## 当前状态

当前仓库先放置开发环境说明、基础目录和后续项目骨架。正式编码建议按以下顺序推进：

1. 后端 NestJS 服务
2. 管理后台 Vue3 + Element Plus
3. 小程序端 uni-app + Vue3
4. 订单流程闭环和数据看板

## 环境检查

```powershell
npm run check:env
```

也可以直接运行 Windows 检查脚本：

```powershell
scripts\check-env.cmd
```

生成环境报告：

```powershell
scripts\collect-env-report.cmd
```

配置国内镜像：

```powershell
scripts\use-cn-mirrors.cmd
```

创建本地 `.env`：

```powershell
scripts\setup-local-env.cmd
```

初始化本地数据库：

```powershell
scripts\init-db.cmd
```

安装软件后初始化项目：

```powershell
scripts\init-projects.cmd
```

安装 VS Code 后，可以用脚本打开项目：

```powershell
scripts\open-project.cmd
```

如果 PowerShell 中 npm 被拦截，可以先执行：

```powershell
cmd /c npm -v
```

详细步骤见：

```text
docs/开发环境搭建指南.md
docs/软件下载与安装清单.md
docs/本地数据库准备.md
docs/项目初始化命令清单.md
docs/安装完成后发给我的检查结果.md
docs/Windows常见环境问题处理.md
docs/安装后自动诊断.md
docs/软件安装完成后的项目初始化.md
docs/国内镜像源配置.md
docs/20点开发前准备状态.md
```
