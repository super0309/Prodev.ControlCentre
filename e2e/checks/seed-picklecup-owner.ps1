# PF-10: one-time DEV seed of the e2e tournament owner (BTC) used by adapter picklecup.ownerAuth.
# PickleCup only lets a verified account create tournaments (ACCOUNT_VERIFICATION_REQUIRED). On DEV there is no
# mailbox, so this script registers the account through the API (if missing) and marks its email as verified
# directly in DB PickleCup on localhost. It touches exactly one row (the e2e account, email @example.invalid).
# Development only. Never run against production. Keep this file ASCII (Windows PowerShell 5.1).
param(
    [string]$PublicHost = "http://localhost:8081",
    [string]$SqlServer = "localhost",
    [string]$Database = "PickleCup"
)
$ErrorActionPreference = "Stop"
if ($Database -ne "PickleCup" -or $SqlServer -notin @("localhost", ".", "127.0.0.1")) { throw "DEV only: DB PickleCup on localhost" }

$adapters = Get-Content -Raw -Encoding UTF8 (Join-Path (Split-Path -Parent $PSScriptRoot) "adapters.json") | ConvertFrom-Json
$login = $adapters."picklecup.ownerAuth".body
$user = $login.username; $password = $login.password
$email = "$user@example.invalid"

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
function Get-Csrf { (Invoke-RestMethod "$PublicHost/api/v1/security/csrf" -WebSession $session).token }

$exists = (sqlcmd -S $SqlServer -E -d $Database -h -1 -W -b -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM [identity].Users WHERE UserName = N'$user'").Trim()
if ($exists -eq "0") {
    $body = @{ username = $user; password = $password; email = $email; phone = $null; acceptTerms = $true } | ConvertTo-Json
    Invoke-RestMethod "$PublicHost/api/v1/auth/register" -Method Post -WebSession $session -ContentType "application/json" `
        -Headers @{ "X-XSRF-TOKEN" = (Get-Csrf) } -Body $body | Out-Null
    Write-Output "registered $user"
}
$n = (sqlcmd -S $SqlServer -E -d $Database -h -1 -W -b -I -Q "SET NOCOUNT ON; UPDATE [identity].Users SET EmailConfirmed = 1, EmailVerifiedAt = COALESCE(EmailVerifiedAt, SYSUTCDATETIME()) WHERE UserName = N'$user' AND Email = N'$email'; SELECT @@ROWCOUNT").Trim()
if ($n -ne "1") { throw "expected to verify exactly 1 row, got $n" }
Write-Output "verified $user ($email)"
