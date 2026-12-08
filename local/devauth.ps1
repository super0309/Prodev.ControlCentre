# Print a DevAuth header value for a fake staff member or service from local/dev-fixtures.json (15 sec.4.3).
# Development only. Examples:
#   powershell -NoProfile -File local/devauth.ps1 -Staff billing-accountant
#   powershell -NoProfile -File local/devauth.ps1 -Service picklecup-service -Audience billing-api
#   powershell -NoProfile -File local/devauth.ps1 -Staff pc-superadmin -Fresh          # signed in just now (auth_time)
#   powershell -NoProfile -File local/devauth.ps1 -Staff pc-superadmin -AuthTime 1765200000
#   curl -H "Authorization: $(powershell -NoProfile -File local/devauth.ps1 -Staff pc-admin)" http://localhost:8080/api/picklecup-admin/v1/me
# Keep this file ASCII-only (Windows PowerShell 5.1).
param(
    [string]$Staff,
    [string]$Service,
    [string]$Audience,
    # auth_time (unix seconds, JSON number as in an Entra token). Staff only. Actions that need a recent sign-in
    # (activating money config, approving a commission policy) answer 401 REAUTH_REQUIRED without it.
    [long]$AuthTime = 0,
    [switch]$Fresh,
    [string]$Fixtures = $(if ($env:PICKLECUP_DEV_FIXTURES) { $env:PICKLECUP_DEV_FIXTURES } else { Join-Path $PSScriptRoot 'dev-fixtures.json' })
)
$ErrorActionPreference = 'Stop'
$fx = Get-Content -Raw -Encoding UTF8 -LiteralPath $Fixtures | ConvertFrom-Json

if ($Staff) {
    $s = $fx.staff | Where-Object { $_.key -eq $Staff }
    if (-not $s) { throw "Unknown staff '$Staff'. Keys: $(($fx.staff.key) -join ', ')" }
    $payload = [ordered]@{ oid = $s.oid; tid = $s.tid; name = $s.name; roles = @($s.roles) }
    if ($Fresh) { $AuthTime = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() }
    if ($AuthTime -gt 0) { $payload['auth_time'] = $AuthTime }
}
elseif ($Service) {
    $svc = $fx.services | Where-Object { $_.key -eq $Service }
    if (-not $svc) { throw "Unknown service '$Service'. Keys: $(($fx.services.key) -join ', ')" }
    if (-not $Audience) { throw "-Audience is required. Allowed for ${Service}: $(($svc.calls.PSObject.Properties.Name) -join ', ')" }
    $roles = $svc.calls.$Audience
    if (-not $roles) { throw "$Service has no app roles on $Audience." }
    $payload = [ordered]@{ app = $svc.appId; tid = $fx.tenant.tid; name = $svc.key; roles = @($roles) }
}
else { throw 'Use -Staff <key> or -Service <key> -Audience <api>.' }

$json = $payload | ConvertTo-Json -Compress
Write-Output ('Dev ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json)))
