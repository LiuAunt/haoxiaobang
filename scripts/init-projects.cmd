@echo off
chcp 65001 >nul
setlocal
call "%~dp0dev-env.cmd"

set "npm_config_registry=https://registry.npmmirror.com"
set "ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/"
set "SASS_BINARY_SITE=https://npmmirror.com/mirrors/node-sass/"
set "SHARP_BINARY_HOST=https://npmmirror.com/mirrors/sharp"
set "SHARP_LIBVIPS_BINARY_HOST=https://npmmirror.com/mirrors/sharp-libvips"
set "PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright"
set "PUPPETEER_DOWNLOAD_BASE_URL=https://npmmirror.com/mirrors/chrome-for-testing"
set "CYPRESS_DOWNLOAD_MIRROR=https://npmmirror.com/mirrors/cypress"

set SCRIPT_DIR=%~dp0
set PROJECT_DIR=%SCRIPT_DIR%..

cd /d "%PROJECT_DIR%"

echo Haoxiaobang project initializer
echo ===============================
echo.
echo This script will create project scaffolds for:
echo - apps\admin        Vue3 admin app
echo - apps\api          NestJS API service
echo - apps\miniprogram  uni-app mini program
echo.
echo It needs internet access because npm will download templates and packages.
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Please install Node.js first.
  exit /b 1
)

cmd /c npm config set registry "https://registry.npmmirror.com"

where git >nul 2>nul
if errorlevel 1 (
  echo Git was not found. Please install Git for Windows first.
  exit /b 1
)

echo Current directory:
cd
echo.

if exist "apps\admin\package.json" (
  echo apps\admin package exists.
) else (
  echo Creating apps\admin...
  if exist "apps\admin\.gitkeep" del "apps\admin\.gitkeep"
  cmd /c npm create vite@latest apps/admin -- --template vue-ts
  if errorlevel 1 exit /b 1
)

if exist "apps\admin\package.json" (
  cd /d "%PROJECT_DIR%\apps\admin"
  if not exist "node_modules" (
    echo Installing apps\admin dependencies...
    cmd /c npm install
    if errorlevel 1 exit /b 1
  )
  echo Ensuring apps\admin business dependencies...
  cmd /c npm install element-plus @element-plus/icons-vue axios pinia vue-router
  if errorlevel 1 exit /b 1
  cd /d "%PROJECT_DIR%"
)

if exist "apps\api\package.json" (
  echo apps\api package exists.
) else (
  echo Creating apps\api...
  if exist "apps\api\.gitkeep" del "apps\api\.gitkeep"
  cmd /c npx @nestjs/cli new apps/api --package-manager npm --skip-git
  if errorlevel 1 exit /b 1
)

if exist "apps\api\package.json" (
  cd /d "%PROJECT_DIR%\apps\api"
  if not exist "node_modules" (
    echo Installing apps\api dependencies...
    cmd /c npm install
    if errorlevel 1 exit /b 1
  )
  cd /d "%PROJECT_DIR%"
)

if exist "apps\miniprogram\package.json" (
  echo apps\miniprogram already exists, skipped.
) else (
  echo Creating apps\miniprogram...
  if exist "apps\miniprogram\.gitkeep" del "apps\miniprogram\.gitkeep"
  cmd /c npx --yes degit dcloudio/uni-preset-vue#vite apps/miniprogram
  if errorlevel 1 exit /b 1
  cd /d "%PROJECT_DIR%\apps\miniprogram"
  cmd /c npm install
  if errorlevel 1 exit /b 1
  cd /d "%PROJECT_DIR%"
)

echo.
echo Project scaffolds are ready.
echo Next commands:
echo - npm run dev:admin
echo - npm run dev:api
echo - npm run dev:miniprogram
