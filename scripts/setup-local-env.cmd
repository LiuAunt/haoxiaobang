@echo off
chcp 65001 >nul
setlocal

set SCRIPT_DIR=%~dp0
set PROJECT_DIR=%SCRIPT_DIR%..
set ENV_EXAMPLE=%PROJECT_DIR%\.env.example
set ENV_FILE=%PROJECT_DIR%\.env

if not exist "%ENV_EXAMPLE%" (
  echo Missing file: %ENV_EXAMPLE%
  exit /b 1
)

if exist "%ENV_FILE%" (
  echo .env already exists:
  echo %ENV_FILE%
  echo No changes were made.
  exit /b 0
)

copy "%ENV_EXAMPLE%" "%ENV_FILE%" >nul

echo Created local env file:
echo %ENV_FILE%
echo.
echo Please open it and replace DB_PASSWORD with your MySQL password.
