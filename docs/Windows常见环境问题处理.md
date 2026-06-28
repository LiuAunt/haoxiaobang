# Windows 常见环境问题处理

本文档用于处理安装完成后，检查脚本仍然显示“未检测到”的情况。

本项目优先从下面目录加载开发软件：

```text
D:\.Project\development_environment
```

如果你的软件安装在此目录下，优先运行项目脚本，例如：

```powershell
scripts\check-env.cmd
```

项目脚本会自动加载：

```text
D:\.Project\development_environment\Git\cmd
D:\.Project\development_environment\MySQL80\bin
D:\.Project\development_environment\Microsoft VS Code\bin
D:\.Project\development_environment\微信web开发者工具
```

## 1. 装完软件后仍然检测不到

先做最简单的处理：

1. 关闭当前 PowerShell。
2. 重新打开 PowerShell。
3. 再运行：

```powershell
cd D:\.Project\CodexProject\haoxiaobang
scripts\check-env.cmd
```

很多软件安装后，旧终端不会自动刷新环境变量，重新打开终端即可。

## 2. VS Code 能打开，但 code 命令检测不到

如果 VS Code 能正常打开，但检查脚本里显示：

```text
VS Code: Not found
```

处理方式：

1. 打开 VS Code。
2. 按 `Ctrl + Shift + P`。
3. 输入：

```text
Shell Command
```

4. 选择：

```text
Shell Command: Install 'code' command in PATH
```

如果 Windows 版 VS Code 没有这个选项，可以重新安装 VS Code，并在安装界面勾选“添加到 PATH”。

## 3. Git 安装了，但 git 命令检测不到

先确认 Git 是否安装在常见目录：

```text
C:\Program Files\Git\bin
C:\Program Files\Git\cmd
```

如果存在，但命令行识别不到，通常是没有加入 PATH。

简单处理方式：

1. 重新运行 Git 安装包。
2. 安装过程中保留默认选项。
3. 确认选择了“Git from the command line and also from 3rd-party software”。
4. 安装完成后重新打开 PowerShell。

验证：

```powershell
git --version
```

## 4. MySQL Workbench 能打开，但 mysql 命令检测不到

这说明 MySQL 服务可能安装好了，但命令行工具没有加入 PATH。

先检查常见目录：

```text
C:\Program Files\MySQL\MySQL Server 8.0\bin
```

如果目录存在，可以临时这样运行：

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" --version
```

如果能看到版本号，说明 MySQL 正常，只是 PATH 没配。

后续我可以帮你把这个路径加入环境变量。你也可以先用 MySQL Workbench 创建数据库。

## 5. PowerShell 里 npm 报执行策略错误

如果你看到类似：

```text
无法加载文件 npm.ps1，因为在此系统上禁止运行脚本
```

先用：

```powershell
cmd /c npm -v
```

长期处理：

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

然后关闭 PowerShell，重新打开。

## 6. Node.js 版本过新导致依赖安装失败

当前检测到你的 Node.js 是 `v24.16.0`。这能用，但有些前端/后端依赖可能更偏向 LTS 版本。

如果后续创建项目时报兼容性错误，建议换成：

```text
Node.js 22 LTS
```

先不用主动换，等真的报错再处理。

## 7. 微信开发者工具安装后检查不到

微信开发者工具一般不一定有命令行命令，所以检查脚本没有检测它。

验收方式很简单：

1. 能打开微信开发者工具。
2. 能扫码登录。
3. 能新建或导入小程序项目。
4. 第一阶段能选择测试号或测试 AppID。
