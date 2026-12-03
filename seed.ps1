$ErrorActionPreference = "Stop"

Set-Location "$PSScriptRoot\backend"

if (!(Test-Path ".env")) {
    throw "Run setup.ps1 first."
}

$python = ".\venv\Scripts\python.exe"

if (!(Test-Path $python)) {
    throw "Python environment not found."
}

$dbLine = Get-Content ".env" |
    Where-Object { $_ -match '^DB_NAME=' } |
    Select-Object -First 1

if (!$dbLine) {
    throw "DB_NAME not configured."
}

$db = ($dbLine -replace '^DB_NAME=', '').Trim()

if ($db -ne "quan_ly_tour_du_lich_portable") {
    throw "For safety, seed only the new portable database."
}

$confirm = Read-Host "Confirm this is a NEW empty catalog database (YES)"

if ($confirm -cne "YES") {
    throw "Seed cancelled."
}

$env:DB_NAME = $db

Write-Host "`n[1/3] CATALOG DRY RUN" -ForegroundColor Cyan

& $python -m scripts.seed_viettour_catalog --database $db --dry-run

if ($LASTEXITCODE -ne 0) {
    throw "Catalog dry-run failed."
}

$apply = Read-Host "Apply catalog to $db (YES)"

if ($apply -cne "YES") {
    throw "Seed cancelled."
}

Write-Host "`n[2/3] IMPORT CATALOG" -ForegroundColor Cyan

& $python -m scripts.seed_viettour_catalog --database $db --apply

if ($LASTEXITCODE -ne 0) {
    throw "Catalog import failed."
}

Write-Host "`n[3/3] DEMO ACCOUNTS" -ForegroundColor Cyan

$choice = Read-Host "Create demo accounts? (Y/N)"

if ($choice -eq "Y") {
    & $python -m scripts.seed_demo_accounts --database $db --apply

    if ($LASTEXITCODE -ne 0) {
        throw "Demo account setup failed."
    }
}

Write-Host "`nSEED COMPLETE" -ForegroundColor Green
