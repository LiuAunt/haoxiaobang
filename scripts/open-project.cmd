@echo off
chcp 65001 >nul
call "%~dp0dev-env.cmd"

set PROJECT_DIR=D:\.Project\CodexProject\haoxiaobang

if not exist "%PROJECT_DIR%" (
  echo Project directory not found:
  echo %PROJECT_DIR%
  pause
  exit /b 1
)

where code >nul 2>nul
if errorlevel 1 (
  echo VS Code command line was not found.
  echo Please open VS Code manually, then choose:
  echo File - Open Folder - %PROJECT_DIR%
  pause
  exit /b 1
)

code "%PROJECT_DIR%"
