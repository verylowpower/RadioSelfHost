$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

if (-not (Test-Path (Join-Path $PSScriptRoot "node_modules"))) {
    Write-Host "[RadioHost] Dang cai dat thu vien lan dau (npm install)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[RadioHost] Loi cai dat npm install!" -ForegroundColor Red
        exit 1
    }
}

$port = if ($env:PORT) { $env:PORT } else { "3000" }
$studioUrl = "http://localhost:$port/studio"

Write-Host "[RadioHost] Dang khoi dong may chu Radio..." -ForegroundColor Cyan
Write-Host "[RadioHost] Host Studio: $studioUrl" -ForegroundColor Green
Write-Host "[RadioHost] Nhan Ctrl+C trong cua so nay de tat dai radio." -ForegroundColor Gray

# Mo trinh duyet sau 2 giay trong tien trinh nen
Start-Job -ScriptBlock {
    param($url)
    Start-Sleep -Seconds 2
    Start-Process $url
} -ArgumentList $studioUrl | Out-Null

node src/server.js
