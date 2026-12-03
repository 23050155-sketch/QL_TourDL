$ErrorActionPreference = "Stop"

$root = $PSScriptRoot

if (!(Test-Path "$root\backend\venv\Scripts\python.exe")) {
    throw "Run setup.ps1 first."
}

if (!(Test-Path "$root\backend\.env")) {
    throw "Backend .env not found."
}

if (!(Test-Path "$root\frontend\node_modules")) {
    throw "Frontend dependencies not installed."
}

$backend = "Set-Location '$root\backend'; .\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8001"

$frontend = "Set-Location '$root\frontend'; npm.cmd run dev -- --port 5173 --strictPort"

Start-Process powershell.exe -ArgumentList @(
    "-NoExit", "-Command", $backend
)

Start-Process powershell.exe -ArgumentList @(
    "-NoExit", "-Command", $frontend
)

Write-Host "Backend and frontend processes launched."
Write-Host "Check both terminals for startup errors."
Write-Host "Frontend: http://localhost:5173"
Write-Host "Swagger: http://127.0.0.1:8001/docs"
