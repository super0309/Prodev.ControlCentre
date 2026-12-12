<#
.SYNOPSIS
  Create or update the IIS site of one Prodev staff app (PF-04, 15 sec.11): app pool (No Managed Code), site on an
  internal port, web.config with the API proxy, ARR settings, firewall. Same approach as
  PickleCup.App/scripts/deploy/iis/install-frontend-iis.ps1, but non-interactive and with -Plan.

.PARAMETER App
  portal | picklecup-admin | billing | sales | pbis | discovery

.PARAMETER SourceDir
  Angular build output (folder with index.html), e.g. dist\billing-admin\browser. Copied to the site root
  (portal) or to <root>\<prefix>\ (picklecup, billing, sales, pbis, discovery). Omit to only (re)configure IIS.

.PARAMETER PhysicalPath
  Site root. Default C:\inetpub\prodev\<App>.

.PARAMETER Port / ApiPort
  Default: portal 5100; picklecup-admin 5101 -> 5110; billing 5201 -> 5210; sales 5301 -> 5310; pbis 5401 -> 5410; discovery 5501 -> 5510.

.PARAMETER NginxIp
  Leave empty when Nginx runs on this machine: the site binds 127.0.0.1 only and no firewall rule is made.
  When Nginx is on another machine: give its IP and -BindIp (this machine's LAN IP). The site binds that IP and
  Windows Firewall allows the port from NginxIp only. Service-to-service callers on other machines must then be
  added with -AllowIp.

.PARAMETER Plan
  Dry run: print every change and write the rendered web.config to the temp folder. Changes nothing.

.EXAMPLE
  .\install-site.ps1 -App billing -SourceDir C:\deploy\billing\browser -Plan
  .\install-site.ps1 -App billing -SourceDir C:\deploy\billing\browser

.NOTES
  ASCII only (Windows PowerShell 5.1). Requires IIS 10, URL Rewrite 2.1, ARR 3.0. Run as Administrator.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][ValidateSet("portal", "picklecup-admin", "billing", "sales", "pbis", "discovery")][string]$App,
    [string]$SourceDir,
    [string]$PhysicalPath,
    [int]$Port,
    [int]$ApiPort,
    [string]$BindIp = "127.0.0.1",
    [string]$NginxIp,
    [string[]]$AllowIp = @(),
    [switch]$Plan
)
$ErrorActionPreference = "Stop"

$apps = @{
    "portal"          = @{ Site = "ProdevPortal";      Port = 5100; ApiPort = 0;    Prefix = "" }
    "picklecup-admin" = @{ Site = "PickleCupAdminWeb"; Port = 5101; ApiPort = 5110; Prefix = "picklecup" }
    "billing"         = @{ Site = "BillingWeb";        Port = 5201; ApiPort = 5210; Prefix = "billing" }
    "sales"           = @{ Site = "SalesWeb";          Port = 5301; ApiPort = 5310; Prefix = "sales" }
    "pbis"            = @{ Site = "PbisWeb";           Port = 5401; ApiPort = 5410; Prefix = "pbis" }
    "discovery"       = @{ Site = "DiscoveryWeb";      Port = 5501; ApiPort = 5510; Prefix = "discovery" }
}
$cfg = $apps[$App]
$site = $cfg.Site
if (-not $Port) { $Port = $cfg.Port }
if (-not $ApiPort) { $ApiPort = $cfg.ApiPort }
if (-not $PhysicalPath) { $PhysicalPath = "C:\inetpub\prodev\$App" }
$PhysicalPath = $PhysicalPath.TrimEnd("\")
$contentDir = if ($cfg.Prefix) { Join-Path $PhysicalPath $cfg.Prefix } else { $PhysicalPath }

if ($NginxIp -and $BindIp -eq "127.0.0.1") { throw "Nginx on another machine: pass -BindIp <this machine's LAN IP>." }
if (-not $NginxIp -and $BindIp -ne "127.0.0.1") { throw "Binding a LAN IP needs -NginxIp, so the firewall can allow that IP only." }
if ($SourceDir -and -not (Test-Path (Join-Path $SourceDir "index.html"))) { throw "No index.html in $SourceDir" }

function Write-Step([string]$text) { Write-Host ("==> " + $text) -ForegroundColor Cyan }
function Write-Plan([string]$text) { Write-Host ("    " + $(if ($Plan) { "[plan] " } else { "" }) + $text) }

# ---------------------------------------------------------------- render web.config
$template = Join-Path $PSScriptRoot "$App.web.config"
if (-not (Test-Path $template)) { throw "Template not found: $template" }
$webConfig = [IO.File]::ReadAllText($template)
if ($cfg.ApiPort) { $webConfig = $webConfig.Replace("127.0.0.1:$($cfg.ApiPort)/", "127.0.0.1:$ApiPort/") }
[xml]$webConfig | Out-Null   # fails loudly if the template is broken

Write-Host "Site $site ($App): http://${BindIp}:$Port -> $PhysicalPath" -ForegroundColor White
if ($cfg.ApiPort) { Write-Host "API proxy target: http://127.0.0.1:$ApiPort" }

if ($Plan) {
    $out = Join-Path ([IO.Path]::GetTempPath()) "prodev-$App.web.config"
    [IO.File]::WriteAllText($out, $webConfig, (New-Object Text.UTF8Encoding($false)))
    Write-Step "Dry run (-Plan): nothing will be changed"
    Write-Plan "rendered web.config -> $out"
}
else {
    $principal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw "Run as Administrator (or use -Plan for a dry run)."
    }
}

# ---------------------------------------------------------------- prerequisites
Write-Step "Check IIS, URL Rewrite, ARR"
$missing = @()
$iisMajor = (Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\InetStp" -ErrorAction SilentlyContinue).MajorVersion
if (-not $iisMajor) { $missing += "IIS 10" }
elseif ($iisMajor -lt 10) { $missing += "IIS 10 (found $iisMajor; removeServerHeader needs 10)" }
if (-not (Test-Path "$env:windir\System32\inetsrv\rewrite.dll")) { $missing += "URL Rewrite 2.1" }
if (-not (Test-Path "HKLM:\SOFTWARE\Microsoft\IIS Extensions\Application Request Routing")) { $missing += "Application Request Routing 3.0" }
if ($missing.Count -gt 0) {
    if (-not $Plan) { throw ("Install first: " + ($missing -join ", ")) }
    Write-Warning ("This machine lacks: " + ($missing -join ", ") + ". Install before the real run.")
}
else { Write-Plan "IIS $iisMajor, URL Rewrite, ARR: OK" }

if (-not $Plan) { Import-Module WebAdministration }

# ---------------------------------------------------------------- files
Write-Step "Files"
Write-Plan "create $contentDir"
if ($SourceDir) { Write-Plan "copy $SourceDir\* -> $contentDir (old files under it are removed first; web.config kept)" }
Write-Plan "write $PhysicalPath\web.config"
if (-not $Plan) {
    New-Item -ItemType Directory -Force -Path $contentDir | Out-Null
    if ($SourceDir) {
        # Remove the previous build so stale hashed bundles do not pile up; keep web.config at the root.
        Get-ChildItem -Force $contentDir | Where-Object { -not ($contentDir -eq $PhysicalPath -and $_.Name -eq "web.config") } |
            Remove-Item -Recurse -Force
        Copy-Item -Path (Join-Path $SourceDir "*") -Destination $contentDir -Recurse -Force
    }
    [IO.File]::WriteAllText((Join-Path $PhysicalPath "web.config"), $webConfig, (New-Object Text.UTF8Encoding($false)))
}

# ---------------------------------------------------------------- server-wide ARR settings
Write-Step "ARR (server-wide, same values as the PickleCup site)"
$apphost = "MACHINE/WEBROOT/APPHOST"
Write-Plan "system.webServer/proxy enabled=True, preserveHostHeader=True, reverseRewriteHostInResponseHeaders=False"
Write-Plan "allowedServerVariables += HTTP_X_FORWARDED_PROTO (if missing)"
Write-Plan "proxy timeout >= 00:02:00 (Excel export)"
if (-not $Plan) {
    Set-WebConfigurationProperty -pspath $apphost -filter "system.webServer/proxy" -name "enabled" -value "True"
    Set-WebConfigurationProperty -pspath $apphost -filter "system.webServer/proxy" -name "preserveHostHeader" -value "True"
    Set-WebConfigurationProperty -pspath $apphost -filter "system.webServer/proxy" -name "reverseRewriteHostInResponseHeaders" -value "False"
    $timeout = (Get-WebConfigurationProperty -pspath $apphost -filter "system.webServer/proxy" -name "timeout").Value
    if ($timeout -lt [TimeSpan]::FromMinutes(2)) {
        Set-WebConfigurationProperty -pspath $apphost -filter "system.webServer/proxy" -name "timeout" -value "00:02:00"
    }
    $var = Get-WebConfiguration -pspath $apphost -filter "system.webServer/rewrite/allowedServerVariables/add[@name='HTTP_X_FORWARDED_PROTO']" -ErrorAction SilentlyContinue
    if (-not $var) {
        Add-WebConfigurationProperty -pspath $apphost -filter "system.webServer/rewrite/allowedServerVariables" -name "." -value @{ name = "HTTP_X_FORWARDED_PROTO" }
    }
}

# ---------------------------------------------------------------- app pool + site
Write-Step "App pool + site"
$appcmd = "$env:windir\System32\inetsrv\appcmd.exe"
$binding = "http/${BindIp}:${Port}:"
Write-Plan "app pool $site (No Managed Code, ApplicationPoolIdentity)"
Write-Plan "site $site, binding $binding, path $PhysicalPath"
if (-not $Plan) {
    if (-not (Test-Path "IIS:\AppPools\$site")) {
        New-WebAppPool -Name $site | Out-Null
    }
    & $appcmd set apppool "$site" /managedRuntimeVersion:"" | Out-Null
    $existing = Get-Website -Name $site -ErrorAction SilentlyContinue
    if (-not $existing) {
        & $appcmd add site /name:"$site" /bindings:"$binding" /physicalPath:"$PhysicalPath" | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "appcmd add site failed" }
    }
    else {
        & $appcmd set vdir "$site/" /physicalPath:"$PhysicalPath" | Out-Null
        & $appcmd set site "$site" /bindings:"$binding" | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "appcmd set site failed" }
    }
    & $appcmd set app "$site/" /applicationPool:"$site" | Out-Null
    # The app pool identity only needs to read the files.
    & icacls $PhysicalPath /grant "IIS AppPool\${site}:(OI)(CI)RX" /T /Q | Out-Null
    & $appcmd start site "$site" | Out-Null
}

# ---------------------------------------------------------------- firewall
Write-Step "Firewall"
$rule = "Prodev $site $Port"
if ($NginxIp) {
    $remote = @($NginxIp) + $AllowIp
    Write-Plan "allow TCP $Port from $($remote -join ', ') only (rule '$rule')"
    if (-not $Plan) {
        Get-NetFirewallRule -DisplayName $rule -ErrorAction SilentlyContinue | Remove-NetFirewallRule
        New-NetFirewallRule -DisplayName $rule -Direction Inbound -Protocol TCP -LocalPort $Port -RemoteAddress $remote -Action Allow | Out-Null
    }
}
else {
    Write-Plan "no rule: site binds 127.0.0.1, port $Port stays closed to the LAN"
}

# ---------------------------------------------------------------- smoke check
Write-Step "Check"
$probe = if ($cfg.Prefix) { "/$($cfg.Prefix)/" } else { "/" }
Write-Plan "GET http://${BindIp}:$Port$probe -> 200, no Server / X-Powered-By header"
if (-not $Plan) {
    $r = Invoke-WebRequest -UseBasicParsing -Uri "http://${BindIp}:$Port$probe" -TimeoutSec 10
    if ($r.StatusCode -ne 200) { throw "Expected 200 from $probe, got $($r.StatusCode)" }
    foreach ($h in @("Server", "X-Powered-By", "X-AspNet-Version")) {
        if ($r.Headers[$h]) { Write-Warning "$h header still present: $($r.Headers[$h])" }
    }
    Write-Host "OK: $site answers on ${BindIp}:$Port" -ForegroundColor Green
}
