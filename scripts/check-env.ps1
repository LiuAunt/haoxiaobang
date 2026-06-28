$ErrorActionPreference = "Continue"

function Test-Command {
    param(
        [string]$Name,
        [string]$Command
    )

    Write-Host ""
    Write-Host "== $Name ==" -ForegroundColor Cyan
    try {
        Invoke-Expression $Command
    }
    catch {
        Write-Host "Not found or failed: $Command" -ForegroundColor Yellow
        Write-Host $_.Exception.Message -ForegroundColor DarkYellow
    }
}

Write-Host "Haoxiaobang development environment check" -ForegroundColor Green

Test-Command "Node.js" "node -v"
Test-Command "npm" "cmd /c npm -v"
Test-Command "Git" "git --version"
Test-Command "MySQL" "mysql --version"
Test-Command "Redis" "redis-server --version"
Test-Command "VS Code" "code --version"

Write-Host ""
Write-Host "Tips:" -ForegroundColor Green
Write-Host "1. Redis can be skipped in MVP phase."
Write-Host "2. If npm fails in PowerShell, use cmd /c npm first."
Write-Host "3. Reopen terminal after installing Git, MySQL, or WeChat DevTools."
