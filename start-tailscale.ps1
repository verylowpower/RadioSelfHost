param(
    [switch]$Serve,
    [switch]$Funnel,
    [switch]$Stop
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

$port = if ($env:PORT) { $env:PORT } else { "3000" }

function Find-Tailscale {
    $cmd = Get-Command tailscale -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }

    $candidates = @(
        "$env:ProgramFiles\Tailscale\tailscale.exe",
        "${env:ProgramFiles(x86)}\Tailscale\tailscale.exe",
        "$env:LOCALAPPDATA\Tailscale\tailscale.exe"
    )

    foreach ($p in $candidates) {
        if ($p -and (Test-Path $p)) {
            return $p
        }
    }
    return $null
}

$tsPath = Find-Tailscale

if (-not $tsPath) {
    Write-Host ""
    Write-Host "[RadioHost] Chua tim thay Tailscale tren may." -ForegroundColor Yellow
    Write-Host "Cac buoc cai dat Tailscale nhanh tren Windows:" -ForegroundColor White
    Write-Host ""
    Write-Host "  1. Cai dat bang PowerShell:" -ForegroundColor Cyan
    Write-Host "     winget install --id Tailscale.Tailscale" -ForegroundColor Green
    Write-Host "     (hoac tai truc tiep tai: https://tailscale.com/download/windows)" -ForegroundColor Gray
    Write-Host "  2. Mo app Tailscale o khay he thong va dang nhap." -ForegroundColor Cyan
    Write-Host "  3. Chay lai script nay: .\start-tailscale.ps1" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

if ($Stop) {
    Write-Host "[RadioHost] Dang tat Tailscale Serve / Funnel..." -ForegroundColor Yellow
    & $tsPath funnel reset
    & $tsPath serve reset
    Write-Host "[RadioHost] Da reset cau hinh Tailscale Serve/Funnel." -ForegroundColor Green
    exit 0
}

$statusRaw = & $tsPath status --json 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[RadioHost] Khong doc duoc trang thai Tailscale. Hay mo app Tailscale va dang nhap truoc." -ForegroundColor Red
    Write-Host $statusRaw
    exit 1
}

$status = $statusRaw | ConvertFrom-Json
if ($status.BackendState -ne "Running") {
    Write-Host "[RadioHost] Tailscale chua ket noi (BackendState=$($status.BackendState))." -ForegroundColor Yellow
    Write-Host "Hay bam Connect trong ung dung Tailscale hoac chay: tailscale up" -ForegroundColor Cyan
    exit 1
}

$tsIp = $null
if ($status.TailscaleIPs) {
    $tsIp = ($status.TailscaleIPs | Where-Object { $_ -match '^\d+\.\d+\.\d+\.\d+$' } | Select-Object -First 1)
}

$dnsName = $null
if ($status.Self -and $status.Self.DNSName) {
    $dnsName = $status.Self.DNSName.TrimEnd('.')
}

if ($Serve) {
    Write-Host "[RadioHost] Dang bat Tailscale Serve (HTTPS rieng tu trong Tailnet)..." -ForegroundColor Cyan
    & $tsPath serve --bg $port
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host ""
    if ($dnsName) {
        Write-Host "  Link HTTPS rieng tu cho nguoi nghe (da cai Tailscale):" -ForegroundColor Green
        Write-Host "  https://$dnsName/" -ForegroundColor Yellow
    }
    Write-Host "  De tat Serve: .\start-tailscale.ps1 -Stop" -ForegroundColor Gray
    Write-Host ""
    exit 0
}

if ($Funnel) {
    Write-Host "[RadioHost] Dang bat Tailscale Funnel (HTTPS cong khai qua Internet)..." -ForegroundColor Cyan
    Write-Host "  Luu y: Nen dat LISTENER_PIN truoc khi bat Funnel (`$env:LISTENER_PIN='1234')." -ForegroundColor Yellow
    & $tsPath funnel --bg $port
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host ""
    if ($dnsName) {
        Write-Host "  Link HTTPS cong khai cho nguoi nghe (khong can cai Tailscale):" -ForegroundColor Green
        Write-Host "  https://$dnsName/" -ForegroundColor Yellow
    }
    Write-Host "  De tat Funnel: .\start-tailscale.ps1 -Stop" -ForegroundColor Gray
    Write-Host ""
    exit 0
}

Write-Host ""
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "  Tailscale da san sang cho RadioHost (cong $port)" -ForegroundColor Green
Write-Host "-------------------------------------------------------" -ForegroundColor DarkGray
if ($tsIp) {
    Write-Host "  Link cho nguoi nghe (IP Tailscale) : http://$tsIp`:$port/" -ForegroundColor Yellow
}
if ($dnsName) {
    Write-Host "  Link MagicDNS                      : http://$dnsName`:$port/" -ForegroundColor Yellow
}
Write-Host ""
Write-Host "  Cach su dung:" -ForegroundColor White
Write-Host "   - Cach 1 (Khuyen dung - Rieng tu 1-1): Chia se may nay cho" -ForegroundColor Gray
Write-Host "     tai khoan Tailscale cua nguoi nghe trong trang quan tri Tailscale," -ForegroundColor Gray
Write-Host "     sau do nguoi nghe mo link IP/MagicDNS o tren." -ForegroundColor Gray
Write-Host "   - Cach 2 (HTTPS rieng tu): .\start-tailscale.ps1 -Serve" -ForegroundColor Gray
Write-Host "   - Cach 3 (Public khong can app Tailscale): .\start-tailscale.ps1 -Funnel" -ForegroundColor Gray
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""
