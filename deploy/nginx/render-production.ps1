<#
.SYNOPSIS
  Render deploy/nginx/production.conf for one environment, and optionally check it with "nginx -t".

.EXAMPLE
  # Render for the server (copy the output next to conf/nginx.conf, then "include prodev.conf;" in http {})
  .\render-production.ps1 -AdminHost admin.example.vn -WebhookHost pay.example.vn -CertDir C:/nginx/certs -Out .\out\prodev.conf

.EXAMPLE
  # Billing webhook on the PickleCup domain instead of its own host: drop the webhook server block
  .\render-production.ps1 -AdminHost admin.example.vn -NoWebhookHost -CertDir C:/nginx/certs -Out .\out\prodev.conf

.EXAMPLE
  # Self test on a dev machine: test hosts, self-signed certs, a throwaway nginx prefix. Touches nothing else.
  .\render-production.ps1 -SelfTest

.NOTES
  ASCII only (Windows PowerShell 5.1). Never writes into the live nginx conf folder.
#>
[CmdletBinding()]
param(
    [string]$AdminHost,
    [string]$WebhookHost,
    [switch]$NoWebhookHost,
    [string]$CertDir,
    [string]$Out,
    [switch]$SelfTest,
    [string]$NginxExe = "C:\nginx\nginx\nginx.exe",
    [string]$OpenSsl = "C:\Program Files\Git\usr\bin\openssl.exe"
)
$ErrorActionPreference = "Stop"
$template = Join-Path $PSScriptRoot "production.conf"

function Get-Rendered([string]$admin, [string]$webhook, [bool]$noWebhook, [string]$certs) {
    if ($admin -notmatch '^[a-z0-9.-]+$') { throw "AdminHost must be a plain host name: '$admin'" }
    if (-not $noWebhook -and $webhook -notmatch '^[a-z0-9.-]+$') { throw "WebhookHost must be a plain host name, or pass -NoWebhookHost" }
    $text = [IO.File]::ReadAllText($template)
    if ($noWebhook) {
        $text = [regex]::Replace($text, '(?s)# BEGIN WEBHOOK.*?# END WEBHOOK\r?\n?', '')
        $text = $text.Replace(' __WEBHOOK_HOST__;', ';')
    }
    $certs = $certs.Replace('\', '/').TrimEnd('/')
    $text = $text.Replace('__ADMIN_HOST__', $admin).Replace('__WEBHOOK_HOST__', $webhook).Replace('__CERT_DIR__', $certs)
    if ($text -match '__[A-Z_]+__') { throw "Unreplaced placeholder: $($Matches[0])" }
    return $text
}

if (-not $SelfTest) {
    if (-not $AdminHost -or -not $CertDir -or -not $Out) { throw "Need -AdminHost, -CertDir, -Out (and -WebhookHost or -NoWebhookHost), or -SelfTest" }
    $text = Get-Rendered $AdminHost $WebhookHost $NoWebhookHost.IsPresent $CertDir
    $dir = Split-Path -Parent ([IO.Path]::GetFullPath($Out))
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
    [IO.File]::WriteAllText([IO.Path]::GetFullPath($Out), $text, (New-Object Text.UTF8Encoding($false)))
    Write-Host "Rendered $Out. Copy it next to conf/nginx.conf, add 'include prodev.conf;' in http {}, then: nginx -t && nginx -s reload"
    exit 0
}

# ---------------------------------------------------------------- self test
if (-not (Test-Path $NginxExe)) { throw "nginx not found: $NginxExe" }
if (-not (Test-Path $OpenSsl)) { throw "openssl not found: $OpenSsl" }
$work = Join-Path ([IO.Path]::GetTempPath()) ("prodev-nginx-test-" + [guid]::NewGuid().ToString("N").Substring(0, 8))
$nginxHome = Split-Path -Parent $NginxExe
New-Item -ItemType Directory -Force (Join-Path $work "conf"), (Join-Path $work "logs"), (Join-Path $work "temp"), (Join-Path $work "certs") | Out-Null
Copy-Item (Join-Path $nginxHome "conf\mime.types") (Join-Path $work "conf\mime.types")
Copy-Item (Join-Path $PSScriptRoot "picklecup-public.hardening.conf") (Join-Path $work "conf\prodev-picklecup-public.conf")

$hosts = @("admin.test.invalid", "pay.test.invalid")
foreach ($h in $hosts) {
    $key = Join-Path $work "certs\$h-key.pem"
    $crt = Join-Path $work "certs\$h-chain.pem"
    $ErrorActionPreference = "Continue"
    & $OpenSsl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=$h" -keyout $key -out $crt 2>&1 | Out-Null
    $ErrorActionPreference = "Stop"
    if ($LASTEXITCODE -ne 0) { throw "openssl failed for $h" }
}

$certs = (Join-Path $work "certs")
$results = @()
foreach ($case in @(@{ Name = "two hosts"; NoWebhook = $false }, @{ Name = "no webhook host"; NoWebhook = $true })) {
    $text = Get-Rendered $hosts[0] $hosts[1] $case.NoWebhook $certs
    [IO.File]::WriteAllText((Join-Path $work "conf\prodev.conf"), $text, (New-Object Text.UTF8Encoding($false)))
    # Minimal stand-in for the server's nginx.conf: http {} that includes the rendered file.
    $main = @"
worker_processes 1;
events { worker_connections 64; }
http {
    include mime.types;
    default_type application/octet-stream;
    include prodev.conf;
    # stand-in for the existing picklecup.vn block, to check the optional hardening snippet parses
    server { listen 127.0.0.1:18080; server_name picklecup.test.invalid; include prodev-picklecup-public.conf; location / { return 200; } }
}
"@
    [IO.File]::WriteAllText((Join-Path $work "conf\nginx.conf"), $main, (New-Object Text.UTF8Encoding($false)))
    $prefix = $work.Replace('\', '/') + "/"
    $ErrorActionPreference = "Continue"
    $output = (& $NginxExe -t -p $prefix -c conf/nginx.conf 2>&1 | ForEach-Object { "$_" }) -join "`n"
    $code = $LASTEXITCODE
    $ErrorActionPreference = "Stop"
    $ok = ($code -eq 0) -and ($output -match 'test is successful')
    $results += [pscustomobject]@{ Case = $case.Name; Ok = $ok }
    Write-Host "--- nginx -t ($($case.Name)) ---"
    Write-Host $output.Trim()
}
Remove-Item -Recurse -Force $work
$results | Format-Table -AutoSize | Out-String | Write-Host
if ($results | Where-Object { -not $_.Ok }) { exit 1 }
Write-Host "SelfTest OK"
