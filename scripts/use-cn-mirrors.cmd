@echo off
chcp 65001 >nul
call "%~dp0dev-env.cmd"

set "NPM_REGISTRY=https://registry.npmmirror.com"

set "npm_config_registry=%NPM_REGISTRY%"
set "ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/"
set "SASS_BINARY_SITE=https://npmmirror.com/mirrors/node-sass/"
set "SHARP_BINARY_HOST=https://npmmirror.com/mirrors/sharp"
set "SHARP_LIBVIPS_BINARY_HOST=https://npmmirror.com/mirrors/sharp-libvips"
set "PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright"
set "PUPPETEER_DOWNLOAD_BASE_URL=https://npmmirror.com/mirrors/chrome-for-testing"
set "CYPRESS_DOWNLOAD_MIRROR=https://npmmirror.com/mirrors/cypress"

cmd /c npm config set registry "%NPM_REGISTRY%"

echo npm registry:
cmd /c npm config get registry
echo.
echo Binary mirror env variables are set for this command session.
