# Run a private nginx instance for DEV (PF-02) using deploy/nginx/local.conf.
# Uses the nginx.exe already installed on the machine but its OWN prefix (local/.nginx-runtime),
# so the machine-wide config in C:\nginx\...\conf is never touched.
# Usage: powershell -NoProfile -File local/nginx.ps1 start|stop|reload|test|status
# Keep this file ASCII-only (Windows PowerShell 5.1).
param([ValidateSet('start', 'stop', 'reload', 'test', 'status')][string]$Action = 'start')
$ErrorActionPreference = 'Stop'

$repo = Split-Path -Parent $PSScriptRoot
$exe = if ($env:PRODEV_NGINX_EXE) { $env:PRODEV_NGINX_EXE } else { 'C:\nginx\nginx\nginx.exe' }
if (-not (Test-Path $exe)) { throw "nginx.exe not found at $exe. Set PRODEV_NGINX_EXE (see docs/LOCAL_DEV.md)." }

$runtime = Join-Path $PSScriptRoot '.nginx-runtime'
$prefix = ($runtime -replace '\\', '/') + '/'

function Sync-Runtime {
    foreach ($d in 'conf', 'logs', 'temp', 'html') { New-Item -ItemType Directory -Force (Join-Path $runtime $d) | Out-Null }
    Copy-Item (Join-Path $repo 'deploy/nginx/local.conf') (Join-Path $runtime 'conf/nginx.conf') -Force
    Copy-Item (Join-Path $PSScriptRoot 'nginx-static/*') (Join-Path $runtime 'html') -Recurse -Force
}
function Invoke-Nginx([string[]]$extra) {
    $p = Start-Process -FilePath $exe -ArgumentList (@('-p', "`"$prefix`"", '-c', 'conf/nginx.conf') + $extra) `
        -WorkingDirectory $runtime -NoNewWindow -Wait -PassThru
    return $p.ExitCode
}
function Get-Running {
    $pidFile = Join-Path $runtime 'logs/nginx.pid'
    if (-not (Test-Path $pidFile)) { return $null }
    $id = [int](Get-Content $pidFile -Raw).Trim()
    return Get-Process -Id $id -ErrorAction SilentlyContinue
}

switch ($Action) {
    'test' {
        Sync-Runtime
        if ((Invoke-Nginx @('-t')) -ne 0) { throw 'nginx config test failed.' }
    }
    'start' {
        Sync-Runtime
        if (Get-Running) { Write-Output 'nginx DEV already running; use reload.'; break }
        if ((Invoke-Nginx @('-t')) -ne 0) { throw 'nginx config test failed.' }
        Start-Process -FilePath $exe -ArgumentList @('-p', "`"$prefix`"", '-c', 'conf/nginx.conf') `
            -WorkingDirectory $runtime -WindowStyle Hidden
        Start-Sleep -Seconds 1
        if (-not (Get-Running)) { throw "nginx did not start; see $runtime\logs\error.log" }
        Write-Output 'nginx DEV running: http://localhost:8080 (admin + /svc), http://localhost:8081 (PickleCup public)'
    }
    'reload' {
        Sync-Runtime
        if ((Invoke-Nginx @('-t')) -ne 0) { throw 'nginx config test failed.' }
        if ((Invoke-Nginx @('-s', 'reload')) -ne 0) { throw 'reload failed (is it running?).' }
        Write-Output 'nginx DEV reloaded.'
    }
    'stop' {
        if (-not (Get-Running)) { Write-Output 'nginx DEV not running.'; break }
        Invoke-Nginx @('-s', 'quit') | Out-Null
        Write-Output 'nginx DEV stopped.'
    }
    'status' {
        $p = Get-Running
        if ($p) { Write-Output "nginx DEV running (pid $($p.Id))." } else { Write-Output 'nginx DEV not running.' }
    }
}
