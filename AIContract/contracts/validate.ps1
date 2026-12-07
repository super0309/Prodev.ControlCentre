# Validates the whole v1 contract set: Portal admin access (PF-01A) + business contracts (PF-01B).
# Requires Node.js >= 20. On first run the script runs `npm ci` in this folder.
# Usage (from repo root): powershell -NoProfile -File AIContract/contracts/validate.ps1
# Keep this file ASCII-only: Windows PowerShell 5.1 reads BOM-less files as ANSI.
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    & powershell -NoProfile -File (Join-Path $PSScriptRoot 'v1/validate.ps1')
    if ($LASTEXITCODE -ne 0) { throw 'Admin access contract failed.' }

    if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js >= 20 is required for the business contract checks.' }
    if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules'))) {
        & npm ci --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }
    }

    & node tools/validate.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Business contract failed.' }

    & npx redocly lint --format=summary --config tools/redocly.yaml `
        v1/openapi/billing-service.yaml v1/openapi/picklecup-integration.yaml `
        v1/openapi/sales-service.yaml v1/openapi/admin-access.openapi.json
    if ($LASTEXITCODE -ne 0) { throw 'OpenAPI lint failed.' }

    Write-Output 'contracts/v1: ALL OK'
}
finally { Pop-Location }
