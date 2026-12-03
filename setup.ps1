$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

function Check-Step($name) {
    if ($LASTEXITCODE -ne 0) {
        throw "$name failed."
    }
}

Write-Host "`n[1/4] CHECK REQUIREMENTS" -ForegroundColor Cyan

python --version
Check-Step "Python"

node --version
Check-Step "Node"

npm.cmd --version
Check-Step "NPM"

Write-Host "`n[2/4] SETUP BACKEND" -ForegroundColor Cyan

Set-Location "$root\backend"

if (!(Test-Path "venv\Scripts\python.exe")) {
    python -m venv venv
    Check-Step "Virtual environment"
}

$python = "$root\backend\venv\Scripts\python.exe"

& $python -m pip install -r requirements.txt
Check-Step "Backend dependencies"

if (!(Test-Path ".env")) {

    $secret = & $python -c "import secrets; print(secrets.token_hex(32))"
    Check-Step "JWT secret"

    $config = Get-Content ".env.example" -Raw

    $config = $config -replace '(?m)^JWT_SECRET_KEY=.*$', "JWT_SECRET_KEY=$secret"
    $config = $config -replace '(?m)^DB_NAME=.*$', 'DB_NAME=quan_ly_tour_du_lich_portable'

    Set-Content ".env" $config -Encoding ASCII

    Write-Host "Backend .env created."
} else {
    Write-Host "Existing backend .env preserved."
}

Write-Host "`n[3/4] SETUP FRONTEND" -ForegroundColor Cyan

Set-Location "$root\frontend"

if (!(Test-Path ".env")) {
    Set-Content ".env" `
        "VITE_API_BASE_URL=http://127.0.0.1:8001/api" `
        -Encoding ASCII
}

npm.cmd ci
Check-Step "Frontend dependencies"

Write-Host "`n[4/4] BUILD FRONTEND" -ForegroundColor Cyan

npm.cmd run build
Check-Step "Frontend build"

Set-Location $root

Write-Host "`nSETUP COMPLETE" -ForegroundColor Green
Write-Host "Start MySQL and create a new database."
Write-Host "Import database/schema.sql into the new database."
Write-Host "Check backend/.env before running seed.ps1."
