@echo off
set "DEV_ENV_ROOT=D:\.Project\development_environment"

set "GIT_HOME=%DEV_ENV_ROOT%\Git"
set "MYSQL_HOME=%DEV_ENV_ROOT%\MySQL80"
set "VSCODE_HOME=%DEV_ENV_ROOT%\Microsoft VS Code"
set "WECHAT_DEVTOOLS_HOME="

for /d %%D in ("%DEV_ENV_ROOT%\*web*") do set "WECHAT_DEVTOOLS_HOME=%%~fD"

if exist "%GIT_HOME%\cmd" set "PATH=%GIT_HOME%\cmd;%PATH%"
if exist "%MYSQL_HOME%\bin" set "PATH=%MYSQL_HOME%\bin;%PATH%"
if exist "%VSCODE_HOME%\bin" set "PATH=%VSCODE_HOME%\bin;%PATH%"
