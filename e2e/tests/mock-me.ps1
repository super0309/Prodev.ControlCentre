# Tiny mock of the three /me providers + health, to test the runner itself (tests/runner.test.ps1).
# Behaves as ADMIN_ACCESS.md describes. -Bug makes Sales return every role (a defect the runner must catch).
# Development only. Keep this file ASCII.
param([int]$Port = 18090, [switch]$Bug, [string]$Root)
$ErrorActionPreference = "Stop"
$catalog = Get-Content -Raw -Encoding UTF8 (Join-Path $Root "AIContract\contracts\v1\app-catalog.json") | ConvertFrom-Json
$fx = Get-Content -Raw -Encoding UTF8 (Join-Path $Root "local\dev-fixtures.json") | ConvertFrom-Json
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

function Send($ctx, [int]$status, $obj, [string]$type = "application/json") {
    $ctx.Response.StatusCode = $status
    $ctx.Response.ContentType = $type
    $ctx.Response.Headers["X-Correlation-Id"] = $ctx.Request.Headers["X-Correlation-Id"]
    $bytes = [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Compress -Depth 5))
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $ctx.Response.Close()
}
function Problem($ctx, [int]$status, [string]$code) {
    Send $ctx $status ([ordered]@{ type = "about:blank"; title = $code; status = $status; code = $code; correlationId = [string]$ctx.Request.Headers["X-Correlation-Id"] }) "application/problem+json"
}

while ($listener.IsListening) {
    $c = $listener.GetContext()
    $path = $c.Request.Url.AbsolutePath
    if ($path -eq "/__stop") { Send $c 200 @{ ok = $true }; break }
    if ($path -eq "/" -or $path -like "/svc/*/health/ready") { Send $c 200 @{ status = "Healthy" }; continue }
    $app = $catalog.apps | Where-Object { $_.meUrl -eq $path }
    if (-not $app) { Problem $c 404 "NOT_FOUND"; continue }
    $auth = [string]$c.Request.Headers["Authorization"]
    if (-not $auth.StartsWith("Dev ")) { Problem $c 401 "UNAUTHORIZED"; continue }
    try { $p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($auth.Substring(4))) | ConvertFrom-Json } catch { Problem $c 401 "UNAUTHORIZED"; continue }
    if ($p.tid -ne $fx.tenant.tid) { Problem $c 401 "UNAUTHORIZED"; continue }
    if ($p.PSObject.Properties["app"]) { Problem $c 403 "FORBIDDEN"; continue }
    $mine = @($p.roles | Where-Object { $app.roles -contains $_ })
    if ($Bug -and $app.code -eq "SALES" -and @($p.roles).Count) { $mine = @($p.roles) }
    if (-not $mine.Count) { Problem $c 403 "FORBIDDEN"; continue }
    Send $c 200 ([ordered]@{ oid = $p.oid; tid = $p.tid; displayName = $p.name; roles = $mine })
}
$listener.Stop()
