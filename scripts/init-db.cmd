@echo off
chcp 65001 >nul
call "%~dp0dev-env.cmd"

set SCRIPT_DIR=%~dp0
set PROJECT_DIR=%SCRIPT_DIR%..
set DB_PASSWORD=

for /f "tokens=1,* delims==" %%A in ('findstr /B "DB_PASSWORD=" "%PROJECT_DIR%\.env"') do set "DB_PASSWORD=%%B"

if "%DB_PASSWORD%"=="" (
  echo Missing DB_PASSWORD in .env.
  echo Please update %PROJECT_DIR%\.env first.
  exit /b 1
)

echo This script will initialize local MySQL database: haoxiaobang
echo.

set "MYSQL_PWD=%DB_PASSWORD%"
mysql -u root --execute="source D:/.Project/CodexProject/haoxiaobang/scripts/init-db.sql"
set "MYSQL_PWD="

if errorlevel 1 (
  echo.
  echo Database initialization failed.
  echo Check MySQL80 service status and root password.
  exit /b 1
)

echo.
echo Database initialization completed.
