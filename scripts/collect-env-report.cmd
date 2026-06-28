@echo off
chcp 65001 >nul
setlocal
call "%~dp0dev-env.cmd"

set SCRIPT_DIR=%~dp0
set PROJECT_DIR=%SCRIPT_DIR%..
set REPORT_DIR=%PROJECT_DIR%\reports
set REPORT_FILE=%REPORT_DIR%\env-report.txt
set GENERATED_AT=unknown

for /f "usebackq tokens=*" %%i in (`powershell -NoProfile -Command "Get-Date -Format yyyy-MM-ddTHH:mm:ss"`) do set GENERATED_AT=%%i

if not exist "%REPORT_DIR%" mkdir "%REPORT_DIR%"

echo Haoxiaobang environment report> "%REPORT_FILE%"
echo Generated at: %GENERATED_AT%>> "%REPORT_FILE%"
echo Project: %PROJECT_DIR%>> "%REPORT_FILE%"
echo.>> "%REPORT_FILE%"

echo == Node.js ==>> "%REPORT_FILE%"
where node >nul 2>nul
if errorlevel 1 (
  echo Not found>> "%REPORT_FILE%"
) else (
  node -v>> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == npm ==>> "%REPORT_FILE%"
where npm >nul 2>nul
if errorlevel 1 (
  echo Not found>> "%REPORT_FILE%"
) else (
  cmd /c npm -v>> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == Git ==>> "%REPORT_FILE%"
where git >nul 2>nul
if errorlevel 1 (
  echo Not found>> "%REPORT_FILE%"
) else (
  git --version>> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == MySQL ==>> "%REPORT_FILE%"
where mysql >nul 2>nul
if errorlevel 1 (
  echo Not found>> "%REPORT_FILE%"
) else (
  mysql --version>> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == Redis ==>> "%REPORT_FILE%"
where redis-server >nul 2>nul
if errorlevel 1 (
  echo Not found, can be skipped in MVP phase>> "%REPORT_FILE%"
) else (
  redis-server --version>> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == VS Code ==>> "%REPORT_FILE%"
where code >nul 2>nul
if errorlevel 1 (
  echo Not found>> "%REPORT_FILE%"
) else (
  call code --version>> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == WeChat DevTools ==>> "%REPORT_FILE%"
if "%WECHAT_DEVTOOLS_HOME%"=="" (
  echo Not found>> "%REPORT_FILE%"
) else if not exist "%WECHAT_DEVTOOLS_HOME%\cli.bat" (
  echo Not found>> "%REPORT_FILE%"
) else (
  echo Found: cli.bat>> "%REPORT_FILE%"
)
echo.>> "%REPORT_FILE%"

echo == Docker ==>> "%REPORT_FILE%"
where docker >nul 2>nul
if errorlevel 1 (
  echo Not found>> "%REPORT_FILE%"
) else (
  docker --version>> "%REPORT_FILE%" 2>&1
  docker compose version>> "%REPORT_FILE%" 2>&1
  docker info --format "ServerVersion={{.ServerVersion}} OSType={{.OSType}} Architecture={{.Architecture}}">> "%REPORT_FILE%" 2>&1
)
echo.>> "%REPORT_FILE%"

echo == MySQL Port ==>> "%REPORT_FILE%"
powershell -NoProfile -Command "Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 | Select-Object ComputerName,RemotePort,TcpTestSucceeded | Format-Table -AutoSize">> "%REPORT_FILE%" 2>&1
echo.>> "%REPORT_FILE%"

echo Environment report created:
echo %REPORT_FILE%
echo.
echo You can send this file content to Codex.
