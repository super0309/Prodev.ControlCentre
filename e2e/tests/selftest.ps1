# Offline self test of the e2e helpers (no API needed). Run: powershell -NoProfile -File e2e\tests\selftest.ps1
# Keep this file ASCII.
$ErrorActionPreference = "Stop"
$e2e = Split-Path -Parent $PSScriptRoot
Import-Module (Join-Path $e2e "E2E.psm1") -Force -DisableNameChecking
$ctx = Initialize-E2E -BaseUrl "http://127.0.0.1:9"
$failed = 0
function Check([bool]$ok, [string]$what) { if ($ok) { Write-Host "  ok   $what" -ForegroundColor DarkGreen } else { Write-Host "  FAIL $what" -ForegroundColor Red; $script:failed++ } }

Write-Host "HMAC (contracts/v1/hmac.md)"
# ASCII vector embedded; the full vector file (incl. UTF-8 body, two secrets) is used when contracts 1.1.0 are present.
Check ((Get-BillingSignature -Secrets @("dev-hmac-secret-1-SO-GIA-DEV") -T 1764645300 -Body '{"eventId":"0193a200-0000-7002-9000-000000000002","eventType":"OrderPaid","version":1}') -eq "t=1764645300,v1=4d06fd2102a3b4e3d409d80265806a7785e834c534cc3026d98335f8c2fad182") "embedded ascii vector"
$vf = Join-Path (Split-Path -Parent $e2e) "AIContract\contracts\v1\examples\hmac-vectors.json"
if (Test-Path $vf) {
    foreach ($v in (Get-Content -Raw -Encoding UTF8 $vf | ConvertFrom-Json).vectors) {
        $secrets = @($v.secret); if ($v.PSObject.Properties["secondarySecret"]) { $secrets += $v.secondarySecret }
        Check ((Get-BillingSignature -Secrets $secrets -T $v.t -Body $v.bodyUtf8) -eq $v.expectedHeader) "vector $($v.name)"
    }
}
else { Write-Host "  skip hmac-vectors.json (contracts 1.1.0 not on this branch)" -ForegroundColor Yellow }

Write-Host "DevAuth"
$h = Get-DevAuth -Staff "multi-role"
$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($h.Substring(4))) | ConvertFrom-Json
Check ($h.StartsWith("Dev ") -and @($p.roles).Count -eq 3 -and $p.oid -and $p.tid) "staff payload {oid,tid,name,roles}"
Check (-not $p.PSObject.Properties["auth_time"]) "staff payload has no auth_time unless asked"
$raw = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String((Get-DevAuth -Staff "pc-superadmin" -AuthTime 1765200000).Substring(4)))
Check ($raw -match '"auth_time":1765200000[,}]') "auth_time is a JSON number (unix seconds)"
$p = (Get-DevAuth -Staff "pc-superadmin" -Fresh).Substring(4) | ForEach-Object { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($_)) } | ConvertFrom-Json
Check ([Math]::Abs([DateTimeOffset]::UtcNow.ToUnixTimeSeconds() - [long]$p.auth_time) -lt 60) "-Fresh sets auth_time to now"
$h = Get-DevAuth -Service "sales-service" -Audience "billing-api"
$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($h.Substring(4))) | ConvertFrom-Json
Check ((@($p.roles) -join ",") -eq "orders.read,events.read" -and $p.app) "service payload roles for audience"
$h = Get-DevAuth -Service "picklecup-admin-service" -Audience "sales-api"
$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($h.Substring(4))) | ConvertFrom-Json
Check (@($p.roles).Count -eq 0) "service without roles on that audience -> empty roles"
$h = Get-DevAuth -Staff "director" -TenantOverride "00000000-0000-4000-8000-00000000beef"
$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($h.Substring(4))) | ConvertFrom-Json
Check ($p.tid -eq "00000000-0000-4000-8000-00000000beef") "tenant override"

Write-Host "Templates and JSON paths"
$o = Expand-Template ('{"a":"x{{v}}y","b":["{{v}}"],"c":{"d":"{{w}}"}}' | ConvertFrom-Json) @{ v = "1"; w = "z" }
Check ($o.a -eq "x1y" -and $o.b[0] -eq "1" -and $o.c.d -eq "z") "Expand-Template nested"
$threw = $false; try { [void](Expand-Template "{{nope}}" @{}) } catch { $threw = $true }
Check $threw "missing variable throws"
$j = '{"items":[{"id":7}],"x":{"y":"z"}}' | ConvertFrom-Json
Check ((Get-JsonPath $j '$.items[0].id') -eq 7 -and (Get-JsonPath $j '$.x.y') -eq "z" -and $null -eq (Get-JsonPath $j '$.nope.deeper')) "Get-JsonPath"

Write-Host "Adapters"
# Every real adapter is published now: add a temporary unpublished one to check the BLOCKED path.
(Get-E2EContext).Adapters | Add-Member -NotePropertyName "selftest.unpublished" -NotePropertyValue ([pscustomobject]@{ owner = "A-BC"; task = "selftest"; method = "GET"; path = $null }) -Force
$msg = ""; try { [void](Invoke-Adapter "selftest.unpublished") } catch { $msg = "$($_.Exception.Message)" }
Check ($msg -like "BLOCKED|A-BC|*") "unpublished adapter -> BLOCKED with owner ($msg)"
$ad = Get-Content -Raw -Encoding UTF8 (Join-Path $e2e "adapters.json") | ConvertFrom-Json
Check (@($ad.PSObject.Properties | Where-Object { $_.Name -notlike "_*" -and -not $_.Value.owner }).Count -eq 0) "every adapter names an owner"

Write-Host "HTTP helper"
$r = Invoke-E2E GET "/nothing-listens-here"
Check ($r.Status -eq 0 -and $r.CorrelationId -like "e2e-*") "connection refused -> Status 0, no throw"

Write-Host "Fake-mode detection (same regex as run.ps1)"
$rx = '"Integrations"\s*:\s*\{(?<body>(?>[^{}]+|\{(?<d>)|\}(?<-d>))*(?(d)(?!)))\}'
$fake = '{ "Logging": {}, "Integrations": { "Billing": { "BaseUrl": "x", "Mode": "Fake" } } }'
$real = '{ "Billing": { "PaymentProvider": { "Mode": "Fake" } }, "Integrations": { "PickleCup": { "Mode": "Real" } } }'
$m1 = [regex]::Match($fake, $rx, "Singleline"); $m2 = [regex]::Match($real, $rx, "Singleline")
Check ($m1.Success -and $m1.Groups["body"].Value -match '"Mode"\s*:\s*"Fake"') "Integrations:Billing:Mode=Fake found"
Check ($m2.Success -and $m2.Groups["body"].Value -notmatch '"Mode"\s*:\s*"Fake"') "PaymentProvider Fake outside Integrations ignored"

Write-Host "Scenario files"
. (Join-Path $e2e "scenarios\_flow.ps1")
$all = @(); foreach ($f in "h1", "m1", "m2", "m3") { $all += @(. (Join-Path $e2e "scenarios\$f.ps1")) }
$ids = @($all | ForEach-Object { $_.Id })
Check ($ids.Count -eq @($ids | Sort-Object -Unique).Count) "unique ids ($($ids.Count) scenarios)"
Check (@($all | Where-Object { -not $_.Owner -or -not $_.Run -or -not $_.Needs -or -not $_.Milestone }).Count -eq 0) "every scenario has Owner, Needs, Milestone, Run"
Check (@($all | Where-Object { @($_.Needs | Where-Object { -not $Sys.ContainsKey($_) }).Count }).Count -eq 0) "Needs refer to known systems"

Write-Host ""
if ($failed) { Write-Host "$failed check(s) failed" -ForegroundColor Red; exit 1 }
Write-Host "selftest OK" -ForegroundColor Green
