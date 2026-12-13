# Start the whole DEV system (PF-02): nginx, then every API / worker / frontend that exists.
# Each app runs in its own PowerShell window. Missing repos or projects are skipped, not errors.
# Usage (from Prodev.ControlCentre root):
#   powershell -NoProfile -File local/run-all.ps1                  # everything found
#   powershell -NoProfile -File local/run-all.ps1 -Only Billing.Api,billing-admin
#   powershell -NoProfile -File local/run-all.ps1 -NoFrontends -List
# Keep this file ASCII-only (Windows PowerShell 5.1).
param(
    [string[]]$Only,
    [switch]$NoFrontends,
    [switch]$NoNginx,
    [switch]$List
)
$ErrorActionPreference = 'Stop'

$repo = Split-Path -Parent $PSScriptRoot
$root = Split-Path -Parent $repo          # E:\Project\PickleCup
$fixtures = Join-Path $PSScriptRoot 'dev-fixtures.json'
$contracts = Join-Path $repo 'AIContract\contracts\v1'

# Portal Shell: DEV sign-in with fake staff (fixture) unless PRODEV_SHELL_MODE=entra and public/config.json is filled.
$shellCmd = if ($env:PRODEV_SHELL_MODE -eq 'entra') { 'npm start' } else { 'npm run start:fixture' }
# Admin FEs that only have MSAL in their default build (PickleCup Admin, Billing, Sales) start in their "fixture"
# configuration, which signs in with the account picked in the Shell fixture login (PF-MSG-0066). Entra mode: default build.
$feCfg = if ($env:PRODEV_SHELL_MODE -eq 'entra') { '' } else { '--configuration fixture ' }

# Ports: 15 sec.9. Paths: 15 sec.3. A frontend is served under its Nginx path (ng serve --serve-path).
$apps = @(
    @{ Name = 'PickleCup.Api';       Kind = 'api';    Port = 5098; Dir = 'PickleCup.App\src\backend\PickleCup.Api' }
    @{ Name = 'PickleCup.Worker';    Kind = 'worker';              Dir = 'PickleCup.App\src\backend\PickleCup.Worker' }
    @{ Name = 'PickleCup.Admin.Api'; Kind = 'api';    Port = 5110; Dir = 'PickleCup.App\src\backend\PickleCup.Admin.Api' }
    @{ Name = 'Billing.Api';         Kind = 'api';    Port = 5210; Dir = 'BillingCentre\src\backend\Billing.Api' }
    @{ Name = 'Billing.Worker';      Kind = 'worker';              Dir = 'BillingCentre\src\backend\Billing.Worker' }
    @{ Name = 'Sales.Api';           Kind = 'api';    Port = 5310; Dir = 'SaleManagement\src\backend\Sales.Api' }
    @{ Name = 'Sales.Worker';        Kind = 'worker';              Dir = 'SaleManagement\src\backend\Sales.Worker' }
    # PBIS: DevAuth must accept the shared DEV tenant of dev-fixtures.json (PF-MSG-0058) until DBIS sets it itself.
    @{ Name = 'PBIS.Api';            Kind = 'api';    Port = 5410; Dir = 'DBIS\src\backend\PBIS.Api'; Env = @{ 'Auth__DevAuth__TenantId' = 'TENANT' } }
    # Discovery uses the shared DEV tenant itself (CD-MSG-0002). Discovery.Worker (scheduled crawler) is not started here.
    @{ Name = 'Discovery.Api';       Kind = 'api';    Port = 5510; Dir = 'CustomerDiscovery\src\backend\Discovery.Api' }
    @{ Name = 'picklecup-web';       Kind = 'web';    Port = 4200; Dir = 'PickleCup.App\src\frontend';                Path = '/' }
    @{ Name = 'portal-shell';        Kind = 'web';    Port = 4300; Dir = (Join-Path (Split-Path -Leaf $repo) 'src\portal-shell'); Path = '/'; Cmd = $shellCmd }
    @{ Name = 'picklecup-admin';     Kind = 'web';    Port = 4310; Dir = 'Portal.PickleCup.Admin';                    Path = '/picklecup/'; Cmd = "npx ng serve $feCfg--host 127.0.0.1 --port 4310 --serve-path /picklecup/" }
    @{ Name = 'billing-admin';       Kind = 'web';    Port = 4320; Dir = 'BillingCentre\src\frontend\billing-admin';  Path = '/billing/'; Cmd = "npx ng serve $feCfg--host 127.0.0.1 --port 4320 --serve-path /billing/" }
    @{ Name = 'sales-app';           Kind = 'web';    Port = 4330; Dir = 'SaleManagement\src\frontend\sales-app';     Path = '/sales/'; Cmd = "npx ng serve $feCfg--host 127.0.0.1 --port 4330 --serve-path /sales/" }
    @{ Name = 'pbis-app';            Kind = 'web';    Port = 4340; Dir = 'DBIS\src\frontend\pbis-app';               Path = '/pbis/' }
    @{ Name = 'discovery-app';       Kind = 'web';    Port = 4350; Dir = 'CustomerDiscovery\src\frontend\discovery-app'; Path = '/discovery/' }
)

function Test-App($a) {
    $dir = Join-Path $root $a.Dir
    if ($a.Kind -eq 'web') { return (Test-Path (Join-Path $dir 'angular.json')) }
    return [bool](Get-ChildItem -Path $dir -Filter '*.csproj' -ErrorAction SilentlyContinue | Select-Object -First 1)
}

$selected = $apps | Where-Object {
    (-not $Only -or $Only -contains $_.Name) -and -not ($NoFrontends -and $_.Kind -eq 'web')
}

if ($List) {
    foreach ($a in $selected) {
        $state = if (Test-App $a) { 'found  ' } else { 'missing' }
        $port = if ($a.Port) { $a.Port } else { '-' }
        Write-Output ("{0}  {1,-20} {2,-6} {3,-5} {4}" -f $state, $a.Name, $a.Kind, $port, (Join-Path $root $a.Dir))
    }
    return
}

$sql = Get-Service -Name 'MSSQLSERVER' -ErrorAction SilentlyContinue
if (-not $sql -or $sql.Status -ne 'Running') { Write-Warning 'SQL Server (MSSQLSERVER) is not running. Start it, then run local/init-db.ps1.' }

if (-not $NoNginx) { & powershell -NoProfile -File (Join-Path $PSScriptRoot 'nginx.ps1') start }

$envBlock = @(
    '$env:ASPNETCORE_ENVIRONMENT = ''Development'''
    '$env:DOTNET_ENVIRONMENT = ''Development'''
    "`$env:PICKLECUP_DEV_FIXTURES = '$fixtures'"
    "`$env:PICKLECUP_CONTRACTS_DIR = '$contracts'"
) -join '; '

foreach ($a in $selected) {
    $dir = Join-Path $root $a.Dir
    if (-not (Test-App $a)) { Write-Output "skip   $($a.Name) (not found: $dir)"; continue }
    switch ($a.Kind) {
        'api'    { $cmd = "dotnet run --project . --urls http://127.0.0.1:$($a.Port)" }
        'worker' { $cmd = 'dotnet run --project .' }
        'web' {
            if (-not (Test-Path (Join-Path $dir 'node_modules'))) { Write-Output "skip   $($a.Name) (run the package install in $dir first)"; continue }
            $cmd = if ($a.Cmd) { $a.Cmd } else { "npx ng serve --host 127.0.0.1 --port $($a.Port) --serve-path $($a.Path)" }
        }
    }
    $title = "`$Host.UI.RawUI.WindowTitle = 'DEV $($a.Name)'"
    $appEnv = ''
    if ($a.Env) {
        $tenant = (Get-Content -Raw -Encoding UTF8 -LiteralPath $fixtures | ConvertFrom-Json).tenant.tid
        $appEnv = ($a.Env.GetEnumerator() | ForEach-Object { "`$env:$($_.Key) = '$($_.Value.Replace('TENANT', $tenant))'" }) -join '; '
        $appEnv = "; $appEnv"
    }
    $script = "$title; $envBlock$appEnv; Set-Location -LiteralPath '$dir'; $cmd"
    Start-Process powershell -ArgumentList @('-NoExit', '-NoProfile', '-Command', $script) | Out-Null
    Write-Output "start  $($a.Name) $(if ($a.Port) { "-> 127.0.0.1:$($a.Port)" })"
}

Write-Output ''
Write-Output 'Admin host : http://localhost:8080/   (Shell, /picklecup/, /billing/, /sales/, /pbis/, /discovery/, /api/*, /svc/*)'
Write-Output 'Public host: http://localhost:8081/   (PickleCup web, /api, /hubs, /integration)'
Write-Output 'Stop nginx : powershell -NoProfile -File local/nginx.ps1 stop'
