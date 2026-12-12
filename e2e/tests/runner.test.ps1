# Runs run.ps1 -Milestone H1 against tests/mock-me.ps1: correct mock -> all PASS; -Bug mock -> Sales FAIL, others PASS.
# Run: powershell -NoProfile -File e2e\tests\runner.test.ps1     Keep this file ASCII.
$ErrorActionPreference = "Stop"
$e2e = Split-Path -Parent $PSScriptRoot
$root = Split-Path -Parent $e2e
$port = 18090
$failed = 0

function Invoke-Case([string]$name, [switch]$Bug, [scriptblock]$expect) {
    $mockArgs = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", (Join-Path $PSScriptRoot "mock-me.ps1"), "-Port", $port, "-Root", $root)
    if ($Bug) { $mockArgs += "-Bug" }
    $mock = Start-Process powershell.exe -ArgumentList $mockArgs -PassThru -WindowStyle Hidden
    try {
        $up = $false
        for ($i = 0; $i -lt 40 -and -not $up; $i++) { Start-Sleep -Milliseconds 250; try { $up = (Invoke-WebRequest -UseBasicParsing "http://localhost:$port/" -TimeoutSec 2).StatusCode -eq 200 } catch { } }
        if (-not $up) { throw "mock did not start" }
        $out = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $e2e "run.ps1") -Milestone H1 -BaseUrl "http://localhost:$port" 2>&1 | Out-String
        $code = $LASTEXITCODE
        $report = Get-ChildItem (Join-Path $e2e "reports") -Filter "*-H1.json" | Sort-Object LastWriteTime | Select-Object -Last 1
        $res = Get-Content -Raw $report.FullName | ConvertFrom-Json
        $ok = & $expect $res $code
        if ($ok) { Write-Host "  ok   $name" -ForegroundColor DarkGreen } else { Write-Host "  FAIL $name (exit $code)" -ForegroundColor Red; Write-Host $out; $script:failed++ }
    }
    finally {
        try { Invoke-WebRequest -UseBasicParsing "http://localhost:$port/__stop" -TimeoutSec 2 | Out-Null } catch { }
        Start-Sleep -Milliseconds 300
        if (-not $mock.HasExited) { Stop-Process -Id $mock.Id -Force }
    }
}

Invoke-Case "correct providers -> 10 PASS, exit 0" -expect {
    param($res, $code)
    $code -eq 0 -and @($res | Where-Object Status -eq "PASS").Count -eq 10
}
Invoke-Case "Sales leaks roles of other apps -> H1-ME-SALES FAIL, exit 1" -Bug -expect {
    param($res, $code)
    $code -eq 1 -and ($res | Where-Object Id -eq "H1-ME-SALES").Status -eq "FAIL" -and @($res | Where-Object Status -eq "PASS").Count -eq 9
}
if ($failed) { exit 1 }
Write-Host "runner test OK" -ForegroundColor Green
