@echo off
chcp 65001 >nul
call "%~dp0dev-env.cmd"

echo.
echo Haoxiaobang development environment check
echo ========================================

echo.
echo == Node.js ==
where node >nul 2>nul
if errorlevel 1 (
  echo Not found: Node.js
) else (
  node -v
)

echo.
echo == npm ==
where npm >nul 2>nul
if errorlevel 1 (
  echo Not found: npm
) else (
  cmd /c npm -v
)

echo.
echo == Git ==
where git >nul 2>nul
if errorlevel 1 (
  echo Not found: Git
) else (
  git --version
)

echo.
echo == MySQL ==
where mysql >nul 2>nul
if errorlevel 1 (
  echo Not found: MySQL command line
) else (
  mysql --version
)

echo.
echo == Redis ==
where redis-server >nul 2>nul
if errorlevel 1 (
  echo Not found: Redis, can be skipped in MVP phase
) else (
  redis-server --version
)

echo.
echo == VS Code ==
where code >nul 2>nul
if errorlevel 1 (
  echo Not found: VS Code command line
) else (
  call code --version
)

echo.
echo == WeChat DevTools ==
if "%WECHAT_DEVTOOLS_HOME%"=="" (
  echo Not found: WeChat DevTools CLI
) else if not exist "%WECHAT_DEVTOOLS_HOME%\cli.bat" (
  echo Not found: WeChat DevTools CLI
) else (
  echo Found: WeChat DevTools CLI
)

echo.
echo Tips:
echo 1. Redis can be skipped in MVP phase.
echo 2. This project loads tools from D:\.Project\development_environment.
echo 3. If a tool is still missing, check docs for Windows environment troubleshooting.
echo.
