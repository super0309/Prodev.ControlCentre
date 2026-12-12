<#
.SYNOPSIS
  Post-deploy checks for the Prodev staff apps (PF-04 acceptance, docs/DEPLOY.md sec.8).

  Run on the APP MACHINE (mode App): IIS sites, /health/ready of each API, API ports bound to loopback only.
  Run from ANOTHER MACHINE (mode Edge): public HTTPS chain, routing, hidden headers, closed internal ports.

.EXAMPLE
  # on the app machine
  .\check-production.ps1 -Mode App
  # from a laptop on the LAN / Internet
  .\check-production.ps1 -Mode Edge -AdminHost admin.example.vn -WebhookHost pay.example.vn -AppMachine 10.0.0.5

.NOTES
  ASCII only. Read-only: only GET/HEAD/TCP connect, no data is changed. Exit code 1 if any check fails.
#>
[CmdletBinding()]
param(
    [ValidateSet("App", "Edge")][string]$Mode = "App",
    [string]$AdminHost,
    [string]$WebhookHost,
    [string]$AppMachine,
    [switch]$Insecure   # accept a self-signed cert (staging only)
)
$ErrorActionPreference = "Stop"
$script:failed = 0

function Pass([string]$m) { Write-Host "  [PASS] $m" -ForegroundColor Green }
function Fail([string]$m) { Write-Host "  [FAIL] $m" -ForegroundColor Red; $script:failed++ }
function Info([string]$m) { Write-Host "  [INFO] $m" -ForegroundColor Yellow }

# curl.exe ships with Windows 10 1803+. Returns @{ Status; Headers (hashtable, lower-case); Body }.
function Get-Http([string]$url) {
    $curlArgs = @("-s", "-S", "-o", "-", "-D", "-", "--max-time", "15", "-H", "X-Correlation-Id: deploy-check-$([guid]::NewGuid().ToString('N').Substring(0,8))")
    if ($Insecure) { $curlArgs += "-k" }
    $ErrorActionPreference = "Continue"
    $raw = ((& curl.exe @curlArgs $url 2>&1) | ForEach-Object { "$_" }) -join "`n"
    $status = 0; $headers = @{}; $body = $raw
    $blocks = [regex]::Split($raw, "\r?\n\r?\n", 2)
    if ($blocks[0] -match '^HTTP/[\d.]+ (\d{3})') {
        $status = [int]$Matches[1]
        foreach ($line in ($blocks[0] -split "\r?\n" | Select-Object -Skip 1)) {
            $i = $line.IndexOf(":")
            if ($i -gt 0) { $headers[$line.Substring(0, $i).Trim().ToLower()] = $line.Substring($i + 1).Trim() }
        }
        $body = if ($blocks.Count -gt 1) { $blocks[1] } else { "" }
    }
    return @{ Status = $status; Headers = $headers; Body = $body }
}

function Test-NoLeak([string]$what, $r) {
    $bad = @()
    if ($r.Headers["server"] -and $r.Headers["server"] -match 'Kestrel|IIS|ASP') { $bad += "Server: $($r.Headers['server'])" }
    foreach ($h in "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version") { if ($r.Headers[$h]) { $bad += "${h}: $($r.Headers[$h])" } }
    if ($bad.Count) { Fail "$what leaks $($bad -join '; ')" } else { Pass "$what hides Server/X-Powered-By/X-AspNet-Version" }
}

function Expect([string]$what, [string]$url, [int[]]$codes) {
    $r = Get-Http $url
    if ($codes -contains $r.Status) { Pass "$what -> $($r.Status)" } else { Fail "$what -> $($r.Status), expected $($codes -join '/')  ($url)" }
    return $r
}

function Test-Tcp([string]$hostName, [int]$port) {
    $c = New-Object Net.Sockets.TcpClient
    try { $ok = $c.ConnectAsync($hostName, $port).Wait(2000) -and $c.Connected } catch { $ok = $false } finally { $c.Dispose() }
    return $ok
}

$sites = @(
    @{ Name = "ProdevPortal";      Port = 5100; Probe = "/";           Api = $null }
    @{ Name = "PickleCupAdminWeb"; Port = 5101; Probe = "/picklecup/"; Api = 5110 }
    @{ Name = "BillingWeb";        Port = 5201; Probe = "/billing/";   Api = 5210 }
    @{ Name = "SalesWeb";          Port = 5301; Probe = "/sales/";     Api = 5310 }
    @{ Name = "PbisWeb";           Port = 5401; Probe = "/pbis/";      Api = 5410 }
    @{ Name = "DiscoveryWeb";      Port = 5501; Probe = "/discovery/"; Api = 5510 }
)

if ($Mode -eq "App") {
    Write-Host "== App machine: IIS sites" -ForegroundColor Cyan
    foreach ($s in $sites) {
        $r = Expect "$($s.Name) $($s.Probe)" "http://127.0.0.1:$($s.Port)$($s.Probe)" @(200)
        if ($r.Status -eq 200) {
            if ($r.Body -match '<base href="([^"]+)"') {
                if ($Matches[1] -eq $s.Probe) { Pass "$($s.Name) base href $($Matches[1])" } else { Fail "$($s.Name) base href is $($Matches[1]), expected $($s.Probe)" }
            }
            Test-NoLeak $s.Name $r
            $cc = $r.Headers["cache-control"]
            if ($cc -match 'no-cache') { Pass "$($s.Name) index.html not cached" } else { Info "$($s.Name) index.html Cache-Control: $cc" }
        }
    }

    Write-Host "== App machine: /health/ready through IIS (15 sec.4.5)" -ForegroundColor Cyan
    foreach ($s in $sites | Where-Object { $_.Api }) {
        $r = Expect "$($s.Name) /health/ready" "http://127.0.0.1:$($s.Port)/health/ready" @(200)
        Test-NoLeak "$($s.Name) /health/ready" $r
    }

    Write-Host "== App machine: APIs listen on loopback only" -ForegroundColor Cyan
    $listen = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue
    foreach ($s in $sites | Where-Object { $_.Api }) {
        $l = @($listen | Where-Object { $_.LocalPort -eq $s.Api })
        if (-not $l.Count) { Fail "nothing listens on API port $($s.Api)" ; continue }
        $wide = @($l | Where-Object { $_.LocalAddress -notin @("127.0.0.1", "::1") })
        if ($wide.Count) { Fail "API port $($s.Api) listens on $($wide.LocalAddress -join ', ') (must be 127.0.0.1)" } else { Pass "API port $($s.Api) bound to loopback" }
        $proc = Get-Process -Id $l[0].OwningProcess -ErrorAction SilentlyContinue
        if ($proc) { Info "port $($s.Api) owned by $($proc.ProcessName)" }
    }
    foreach ($s in $sites) {
        $l = @($listen | Where-Object { $_.LocalPort -eq $s.Port -and $_.LocalAddress -notin @("127.0.0.1", "::1") })
        if ($l.Count) { Info "IIS port $($s.Port) listens on $($l.LocalAddress -join ', '): firewall must allow the Nginx IP only (docs/DEPLOY.md sec.3)" }
    }
}
else {
    if (-not $AdminHost) { throw "-AdminHost is required in Edge mode" }
    $base = "https://$AdminHost"
    Write-Host "== Edge: admin host $AdminHost" -ForegroundColor Cyan
    $r = Get-Http "http://$AdminHost/"
    if ($r.Status -eq 301 -and $r.Headers["location"] -like "https://*") { Pass "http -> 301 https" } else { Fail "http -> $($r.Status) $($r.Headers['location'])" }

    $r = Expect "Shell /" "$base/" @(200)
    Test-NoLeak "Shell /" $r
    if ($r.Headers["strict-transport-security"]) { Pass "HSTS present" } else { Fail "HSTS missing" }
    foreach ($p in "/picklecup/", "/billing/", "/sales/", "/pbis/", "/discovery/") { $r = Expect "FE $p" "$base$p" @(200); Test-NoLeak "FE $p" $r }

    # No token: the API itself must answer 401 (proves Nginx -> IIS -> API works and the API checks tokens).
    foreach ($p in "/api/picklecup-admin/me", "/api/billing-admin/me", "/api/sales/me", "/api/pbis/v1/me", "/api/discovery/v1/me") {
        $r = Expect "API $p without token" "$base$p" @(401)
        Test-NoLeak "API $p" $r
        if ($r.Headers["www-authenticate"] -match 'Bearer') { Pass "API $p asks for Bearer" }
        # https scheme check: an absolute URL produced by the API (WWW-Authenticate resource_metadata / Location) must be https.
        $abs = [regex]::Matches(($r.Headers.Values -join " ") + " " + $r.Body, 'https?://[^\s"'',]+') | ForEach-Object { $_.Value } |
            Where-Object { $_ -like "*$AdminHost*" }
        if ($abs | Where-Object { $_ -like "http://*" }) { Fail "API $p produced an http:// URL for its own host: API does not see https (check X-Forwarded-Proto rules)" }
    }

    foreach ($p in "/api/other/x", "/v1/providers/payos/webhook", "/integration/billing/x", "/health/ready") {
        [void](Expect "blocked on admin host: $p" "$base$p" @(404))
    }

    if ($WebhookHost) {
        Write-Host "== Edge: webhook host $WebhookHost" -ForegroundColor Cyan
        [void](Expect "webhook GET (POST only)" "https://$WebhookHost/v1/providers/payos/webhook" @(403, 405))
        [void](Expect "anything else" "https://$WebhookHost/billing/" @(404))
        [void](Expect "health hidden" "https://$WebhookHost/health/ready" @(404))
    }

    if ($AppMachine) {
        Write-Host "== Edge: internal ports on $AppMachine must be closed from here" -ForegroundColor Cyan
        foreach ($port in @(5100, 5101, 5201, 5301, 5110, 5210, 5310, 5000, 5098, 1433)) {
            if (Test-Tcp $AppMachine $port) { Fail "port $port is reachable from this machine" } else { Pass "port $port closed" }
        }
    }
    Info "Manual: open $base in a browser, sign in with Entra, open each tile; the API log for that request must show Scheme=https."
}

Write-Host ""
if ($script:failed) { Write-Host "$($script:failed) check(s) failed" -ForegroundColor Red; exit 1 }
Write-Host "All checks passed" -ForegroundColor Green
