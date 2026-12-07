# Create the 3 DEV databases (PickleCup, BillingCentre, SalesManagement) if missing.
# Uses Windows authentication against the local default instance. Override with PRODEV_SQL_SERVER.
# Usage: powershell -NoProfile -File local/init-db.ps1
# Keep this file ASCII-only (Windows PowerShell 5.1).
$ErrorActionPreference = 'Stop'
$server = if ($env:PRODEV_SQL_SERVER) { $env:PRODEV_SQL_SERVER } else { 'localhost' }
if (-not (Get-Command sqlcmd -ErrorAction SilentlyContinue)) {
    throw 'sqlcmd not found. Install "Microsoft Command Line Utilities for SQL Server" (see docs/LOCAL_DEV.md).'
}
& sqlcmd -S $server -E -C -b -i (Join-Path $PSScriptRoot 'sql/create-databases.sql')
if ($LASTEXITCODE -ne 0) { throw "sqlcmd failed with exit code $LASTEXITCODE." }
