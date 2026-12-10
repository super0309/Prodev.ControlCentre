# PF-06 e2e helpers: DevAuth, HTTP through Nginx DEV, Billing HMAC, adapters, scenario results.
# Development only. Keep this file ASCII (Windows PowerShell 5.1).

Set-StrictMode -Version 2
Add-Type -AssemblyName System.Net.Http

$script:Ctx = $null

# A scenario that cannot run yet (missing adapter, API not up) throws "BLOCKED|<owner>|<reason>".
function Stop-Blocked([string]$Owner, [string]$Reason) { throw "BLOCKED|$Owner|$Reason" }

# ------------------------------------------------------------------ config
function Initialize-E2E {
    param(
        [string]$BaseUrl = "http://localhost:8080",
        [string]$Fixtures,
        [string]$Adapters
    )
    $root = Split-Path -Parent $PSScriptRoot
    if (-not $Fixtures) { $Fixtures = if ($env:PICKLECUP_DEV_FIXTURES) { $env:PICKLECUP_DEV_FIXTURES } else { Join-Path $root "local\dev-fixtures.json" } }
    if (-not $Adapters) { $Adapters = Join-Path $PSScriptRoot "adapters.json" }
    $fx = Get-Content -Raw -Encoding UTF8 -LiteralPath $Fixtures | ConvertFrom-Json
    $ad = Get-Content -Raw -Encoding UTF8 -LiteralPath $Adapters | ConvertFrom-Json
    # adapters.local.json (gitignored) overrides single entries while an owner has not published theirs yet
    $local = Join-Path $PSScriptRoot "adapters.local.json"
    if (Test-Path $local) {
        $lo = Get-Content -Raw -Encoding UTF8 -LiteralPath $local | ConvertFrom-Json
        foreach ($p in $lo.PSObject.Properties) {
            if ($ad.PSObject.Properties[$p.Name]) { $ad.PSObject.Properties.Remove($p.Name) }
            $ad | Add-Member -NotePropertyName $p.Name -NotePropertyValue $p.Value
        }
    }
    $handler = New-Object System.Net.Http.HttpClientHandler
    $handler.AllowAutoRedirect = $false
    $handler.UseCookies = $false   # staff/service calls never carry cookies
    $client = New-Object System.Net.Http.HttpClient($handler)
    $client.Timeout = [TimeSpan]::FromSeconds(30)
    # Customer app (PickleCup.Api) signs in with a cookie + antiforgery header: separate client and cookie jar (PF-10).
    $jar = New-Object System.Net.CookieContainer
    $sh = New-Object System.Net.Http.HttpClientHandler
    $sh.AllowAutoRedirect = $false
    $sh.UseCookies = $true
    $sh.CookieContainer = $jar
    $sessionClient = New-Object System.Net.Http.HttpClient($sh)
    $sessionClient.Timeout = [TimeSpan]::FromSeconds(30)
    $script:Ctx = [pscustomobject]@{
        BaseUrl  = $BaseUrl.TrimEnd("/")
        Fixtures = $fx
        Adapters = $ad
        Client   = $client
        SessionClient = $sessionClient
        CookieJar = $jar
        RunId    = (Get-Date).ToString("yyyyMMdd-HHmmss")
        Vars     = @{}
        Steps    = New-Object System.Collections.ArrayList
    }
    $script:Ctx.Vars["runId"] = $script:Ctx.RunId   # adapters (e.g. picklecup.ownerAuth) use {{runId}}
    return $script:Ctx
}

function Get-E2EContext { if (-not $script:Ctx) { throw "Initialize-E2E first" }; return $script:Ctx }

# ------------------------------------------------------------------ DevAuth (same payload as local/devauth.ps1)
function ConvertTo-DevAuth([hashtable]$payload) {
    $json = $payload | ConvertTo-Json -Compress
    return "Dev " + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
}

function Get-DevAuth {
    param([string]$Staff, [string]$Service, [string]$Audience, [string]$TenantOverride, [long]$AuthTime = 0, [switch]$Fresh)
    $fx = (Get-E2EContext).Fixtures
    if ($Staff) {
        $s = $fx.staff | Where-Object { $_.key -eq $Staff }
        if (-not $s) { throw "Unknown staff '$Staff'" }
        $tid = if ($TenantOverride) { $TenantOverride } else { $s.tid }
        $payload = [ordered]@{ oid = $s.oid; tid = $tid; name = $s.name; roles = @($s.roles) }
        if ($Fresh) { $AuthTime = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() }
        if ($AuthTime -gt 0) { $payload['auth_time'] = $AuthTime }   # JSON number, as in an Entra token
        return ConvertTo-DevAuth $payload
    }
    if ($Service) {
        $svc = $fx.services | Where-Object { $_.key -eq $Service }
        if (-not $svc) { throw "Unknown service '$Service'" }
        $roles = @()
        if ($Audience -and $svc.calls.PSObject.Properties[$Audience]) { $roles = @($svc.calls.$Audience) }
        $tid = if ($TenantOverride) { $TenantOverride } else { $fx.tenant.tid }
        return ConvertTo-DevAuth ([ordered]@{ app = $svc.appId; tid = $tid; name = $svc.key; roles = $roles })
    }
    throw "Get-DevAuth: -Staff or -Service"
}

# ------------------------------------------------------------------ HTTP
function New-CorrelationId { return "e2e-" + (Get-E2EContext).RunId + "-" + [guid]::NewGuid().ToString("N").Substring(0, 8) }

function Invoke-E2E {
    <# Never throws on HTTP status. Body: object (sent as JSON) or string (sent byte-exact). #>
    param(
        [Parameter(Mandatory = $true)][string]$Method,
        [Parameter(Mandatory = $true)][string]$Path,
        [string]$Auth,
        $Body,
        [hashtable]$Headers = @{},
        [string]$IdempotencyKey,
        [switch]$Session
    )
    $ctx = Get-E2EContext
    $url = if ($Path -match '^https?://') { $Path } else { $ctx.BaseUrl + $Path }
    $httpClient = if ($Session) { $ctx.SessionClient } else { $ctx.Client }
    $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::new($Method.ToUpper()), $url)
    $corr = New-CorrelationId
    [void]$req.Headers.TryAddWithoutValidation("X-Correlation-Id", $corr)
    if ($Auth) { [void]$req.Headers.TryAddWithoutValidation("Authorization", $Auth) }
    if ($IdempotencyKey) { [void]$req.Headers.TryAddWithoutValidation("Idempotency-Key", $IdempotencyKey) }
    foreach ($k in $Headers.Keys) { [void]$req.Headers.TryAddWithoutValidation($k, [string]$Headers[$k]) }
    if ($null -ne $Body) {
        $text = if ($Body -is [string]) { $Body } else { $Body | ConvertTo-Json -Depth 20 -Compress }
        $req.Content = New-Object System.Net.Http.ByteArrayContent(, ([Text.UTF8Encoding]::new($false).GetBytes($text)))
        $req.Content.Headers.ContentType = [System.Net.Http.Headers.MediaTypeHeaderValue]::Parse("application/json; charset=utf-8")
    }
    $status = 0; $raw = ""; $hdr = @{}
    try {
        $resp = $httpClient.SendAsync($req).GetAwaiter().GetResult()
        $status = [int]$resp.StatusCode
        $raw = $resp.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        foreach ($h in $resp.Headers) { $hdr[$h.Key.ToLower()] = ($h.Value -join ", ") }
        foreach ($h in $resp.Content.Headers) { $hdr[$h.Key.ToLower()] = ($h.Value -join ", ") }
    }
    catch { $raw = $_.Exception.GetBaseException().Message }
    $json = $null
    if ($raw -and ($raw.TrimStart().StartsWith("{") -or $raw.TrimStart().StartsWith("["))) { try { $json = $raw | ConvertFrom-Json } catch { } }
    $respCorr = if ($hdr["x-correlation-id"]) { $hdr["x-correlation-id"] } elseif ($json -and $json.PSObject.Properties["correlationId"]) { $json.correlationId } else { $corr }
    return [pscustomobject]@{ Method = $Method.ToUpper(); Url = $url; Status = $status; Raw = $raw; Json = $json; Headers = $hdr; CorrelationId = $respCorr }
}

# ------------------------------------------------------------------ Billing HMAC (contracts/v1/hmac.md)
function Get-BillingSignature {
    param([Parameter(Mandatory = $true)][string[]]$Secrets, [Parameter(Mandatory = $true)][long]$T, [Parameter(Mandatory = $true)][string]$Body)
    $utf8 = [Text.UTF8Encoding]::new($false)
    $payload = $utf8.GetBytes("$T." + $Body)
    $parts = @("t=$T")
    foreach ($s in $Secrets) {
        $h = New-Object System.Security.Cryptography.HMACSHA256(, $utf8.GetBytes($s))
        $parts += "v1=" + (($h.ComputeHash($payload) | ForEach-Object { $_.ToString("x2") }) -join "")
        $h.Dispose()
    }
    return ($parts -join ",")
}

function Get-UnixNow { return [long][Math]::Floor(([DateTimeOffset]::UtcNow).ToUnixTimeSeconds()) }

# ------------------------------------------------------------------ adapters (endpoints not in contracts/v1)
function Expand-Template($value, [hashtable]$vars) {
    if ($null -eq $value) { return $null }
    if ($value -is [string]) {
        return [regex]::Replace($value, '\{\{(\w+)\}\}', { param($m) $k = $m.Groups[1].Value; if ($vars.ContainsKey($k)) { [string]$vars[$k] } else { throw "Template variable '$k' missing" } })
    }
    if ($value -is [System.Management.Automation.PSCustomObject]) {
        $o = [ordered]@{}
        foreach ($p in $value.PSObject.Properties) { $o[$p.Name] = Expand-Template $p.Value $vars }
        return $o
    }
    if ($value -is [array]) { return @($value | ForEach-Object { Expand-Template $_ $vars }) }
    return $value
}

function Get-JsonPath($obj, [string]$path) {
    $cur = $obj
    foreach ($seg in ($path -replace '^\$\.?', '').Split(".")) {
        if (-not $seg) { continue }
        if ($null -eq $cur) { return $null }
        if ($seg -match '^(\w+)\[(\d+)\]$') { $cur = @($cur.($Matches[1]))[[int]$Matches[2]] }
        else { $p = $cur.PSObject.Properties[$seg]; $cur = if ($p) { $p.Value } else { $null } }
    }
    return $cur
}

function Invoke-Adapter {
    <# Calls an adapter from adapters.json. Not filled in yet -> E2EBlocked naming its owner. Returns @{ Response; Values }. #>
    # -Probe: used inside Wait-Until polls. A missing extract value then clears the variable and throws
    # without recording a failed step (the value may simply not exist yet); HTTP errors still count.
    param([Parameter(Mandatory = $true)][string]$Name, [hashtable]$Vars = @{}, [switch]$Probe)
    $ctx = Get-E2EContext
    $a = $ctx.Adapters.PSObject.Properties[$Name]
    if (-not $a) { throw "Adapter '$Name' is not declared in adapters.json" }
    $a = $a.Value
    # 'steps': several calls in order (same fields as an adapter); values extracted by a step feed the next ones.
    if ($a.PSObject.Properties["steps"] -and $a.steps) {
        $last = $null; $values = @{}
        $i = 0
        foreach ($st in @($a.steps)) {
            $i++
            if (-not $st.PSObject.Properties["owner"]) { $st | Add-Member -NotePropertyName owner -NotePropertyValue $a.owner }
            $last = Invoke-AdapterCall "$Name#$i" $st $Vars -Probe:$Probe
            foreach ($k in $last.Values.Keys) { $values[$k] = $last.Values[$k] }
        }
        return [pscustomobject]@{ Response = $last.Response; Values = $values }
    }
    if (-not $a.path) { Stop-Blocked $a.owner "adapter '$Name' not published yet ($($a.task))" }
    return Invoke-AdapterCall $Name $a $Vars -Probe:$Probe
}

function Invoke-AdapterCall([string]$Name, $a, [hashtable]$Vars, [switch]$Probe) {
    $ctx = Get-E2EContext
    $all = @{}; foreach ($k in $ctx.Vars.Keys) { $all[$k] = $ctx.Vars[$k] }; foreach ($k in $Vars.Keys) { $all[$k] = $Vars[$k] }
    $auth = $null; $session = $false; $headers = @{}
    if ($a.PSObject.Properties["auth"] -and $a.auth) {
        # 'staff:<key>@fresh': token with auth_time = now (endpoints that require a recent sign-in, REAUTH).
        if ($a.auth -match '^staff:([^@]+)@fresh$') { $auth = Get-DevAuth -Staff $Matches[1] -Fresh }
        elseif ($a.auth -match '^staff:(.+)$') { $auth = Get-DevAuth -Staff $Matches[1] }
        elseif ($a.auth -match '^service:([^@]+)@(.+)$') { $auth = Get-DevAuth -Service $Matches[1] -Audience $Matches[2] }
        elseif ($a.auth -eq 'session') { $session = $true }
        else { $auth = Expand-Template $a.auth $all }
    }
    # auth 'session': cookie jar of the customer app; unsafe methods first fetch the antiforgery token from 'csrf'.
    if ($session -and $a.PSObject.Properties["csrf"] -and $a.csrf -and @('GET', 'HEAD', 'OPTIONS') -notcontains $a.method.ToUpper()) {
        $t = Invoke-E2E GET $a.csrf -Session
        $token = Get-JsonPath $t.Json '$.token'
        if ($t.Status -ne 200 -or -not $token) {
            Add-Step -Ok $false -Text "adapter ${Name}: antiforgery token from $($a.csrf) -> HTTP $($t.Status)" -Owner $a.owner -Response $t
            throw "adapter $Name csrf failed"
        }
        $headers["X-XSRF-TOKEN"] = $token
    }
    if ($a.PSObject.Properties["idempotent"] -and $a.idempotent) { $headers["Idempotency-Key"] = [guid]::NewGuid().ToString() }
    $body = if ($a.PSObject.Properties["body"]) { Expand-Template $a.body $all } else { $null }
    $r = Invoke-E2E -Method $a.method -Path (Expand-Template $a.path $all) -Auth $auth -Body $body -Headers $headers -Session:$session
    $expect = if ($a.PSObject.Properties["expectStatus"]) { @($a.expectStatus) } else { @(200, 201, 202, 204) }
    if ($expect -notcontains $r.Status) {
        Add-Step -Ok $false -Text "adapter $Name -> HTTP $($r.Status), expected $($expect -join '/')" -Owner $a.owner -Response $r
        throw "adapter $Name failed"
    }
    $values = @{}
    if ($a.PSObject.Properties["extract"]) {
        foreach ($p in $a.extract.PSObject.Properties) {
            $v = Get-JsonPath $r.Json $p.Value
            if ($null -eq $v -and $Probe) { $ctx.Vars[$p.Name] = $null; throw "adapter $Name extract pending: $($p.Value)" }
            if ($null -eq $v) { Add-Step -Ok $false -Text "adapter ${Name}: response has no $($p.Value)" -Owner $a.owner -Response $r; throw "adapter $Name extract failed" }
            $values[$p.Name] = $v; $ctx.Vars[$p.Name] = $v
        }
    }
    return [pscustomobject]@{ Response = $r; Values = $values }
}

# ------------------------------------------------------------------ results
function Add-Step {
    param([bool]$Ok, [string]$Text, [string]$Owner, $Response, [switch]$Info)
    $ctx = Get-E2EContext
    $row = [pscustomobject]@{
        Scenario = $ctx.Vars["__scenario"]; Ok = $Ok; Info = [bool]$Info; Text = $Text; Owner = $Owner
        Request = if ($Response) { "$($Response.Method) $($Response.Url)" } else { "" }
        Status = if ($Response) { $Response.Status } else { $null }
        CorrelationId = if ($Response) { $Response.CorrelationId } else { "" }
        Detail = if ($Response -and -not $Ok) { ($Response.Raw -replace '\s+', ' ').Substring(0, [Math]::Min(300, ($Response.Raw -replace '\s+', ' ').Length)) } else { "" }
    }
    [void]$ctx.Steps.Add($row)
    $tag = if ($Info) { "INFO" } elseif ($Ok) { "ok  " } else { "FAIL" }
    $color = if ($Info) { "Yellow" } elseif ($Ok) { "DarkGreen" } else { "Red" }
    $suffix = if ($Response) { "  [$($Response.Status) corr=$($Response.CorrelationId)]" } else { "" }
    Write-Host "    $tag $Text$suffix" -ForegroundColor $color
}

function Assert-Status {
    param([Parameter(Mandatory = $true)]$Response, [Parameter(Mandatory = $true)][int[]]$Expected, [string]$Text, [string]$Owner)
    $ok = $Expected -contains $Response.Status
    Add-Step -Ok $ok -Text ("$Text -> expect $($Expected -join '/')" + $(if ($ok) { "" } else { ", got $($Response.Status)" })) -Owner $Owner -Response $Response
    return $ok
}

function Assert-True {
    param([bool]$Condition, [string]$Text, [string]$Owner, $Response)
    Add-Step -Ok $Condition -Text $Text -Owner $Owner -Response $Response
    return $Condition
}

function Assert-ProblemCode {
    param($Response, [string]$Code, [string]$Owner)
    $got = if ($Response.Json -and $Response.Json.PSObject.Properties["code"]) { $Response.Json.code } else { "<none>" }
    $ctype = [string]$Response.Headers["content-type"]
    $ok = ($got -eq $Code) -and ($ctype -like "application/problem+json*")
    Add-Step -Ok $ok -Text "Problem Details code=$Code (got $got, $ctype)" -Owner $Owner -Response $Response
    return $ok
}

function Assert-Problem {
    <# Problem Details shape only (15 sec.4.2): problem+json with code and correlationId. #>
    param($Response, [string]$Owner)
    $j = $Response.Json; $ctype = [string]$Response.Headers["content-type"]
    $ok = ($ctype -like "application/problem+json*") -and $j -and $j.PSObject.Properties["code"] -and $j.PSObject.Properties["correlationId"]
    Add-Step -Ok ([bool]$ok) -Text "Problem Details with code + correlationId ($ctype)" -Owner $Owner -Response $Response
    return [bool]$ok
}

function Wait-Until {
    <# Polls $Probe (returns $true when done) up to $Seconds. #>
    param([scriptblock]$Probe, [int]$Seconds = 30, [int]$IntervalMs = 1000)
    $deadline = (Get-Date).AddSeconds($Seconds)
    do { if (& $Probe) { return $true }; Start-Sleep -Milliseconds $IntervalMs } while ((Get-Date) -lt $deadline)
    return $false
}

Export-ModuleMember -Function * -Variable @()
