<#
.SYNOPSIS
  PF-06 acceptance runner: H1 (access, DevAuth part) and M1-M3 (business, three systems in Real mode) through Nginx DEV.

.EXAMPLE
  powershell -NoProfile -File e2e\run.ps1 -Milestone M1
  powershell -NoProfile -File e2e\run.ps1 -Milestone M2 -Only IT02,M2-REFERRAL-API
  powershell -NoProfile -File e2e\run.ps1 -Milestone H1
  powershell -NoProfile -File e2e\run.ps1 -List

.NOTES
  Milestones are cumulative: M2 runs M1 + M2, M3 runs M1 + M2 + M3 (15 sec.10).
  Before M1-M3: every system must be up and no Integrations:*:Mode may be Fake (20 W-11); only Billing's PayOS is fake.
  Report: e2e\reports\<time>-<milestone>.md / .json (gitignored). Exit: 0 no failure, 1 failure, 2 preflight refused.
  Development only. Keep this file ASCII.
#>
[CmdletBinding()]
param(
    [ValidateSet("H1", "M1", "M2", "M3")][string]$Milestone = "M1",
    [string[]]$Only,
    [string]$BaseUrl = "http://localhost:8080",
    [string]$ReposRoot,
    [switch]$SkipModeCheck,
    [switch]$List
)
$ErrorActionPreference = "Stop"
Import-Module (Join-Path $PSScriptRoot "E2E.psm1") -Force -DisableNameChecking
$ctx = Initialize-E2E -BaseUrl $BaseUrl
if (-not $ReposRoot) { $ReposRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot) }

. (Join-Path $PSScriptRoot "scenarios\_flow.ps1")
$all = @()
foreach ($f in "h1", "m1", "m2", "m3") { $all += @(. (Join-Path $PSScriptRoot "scenarios\$f.ps1")) }

$want = switch ($Milestone) { "H1" { @("H1") } "M1" { @("M1") } "M2" { @("M1", "M2") } "M3" { @("M1", "M2", "M3") } }
$selected = @($all | Where-Object { $want -contains $_.Milestone })
# "powershell -File run.ps1 -Only A,B" passes one string "A,B": split it.
if ($Only) { $Only = @($Only | ForEach-Object { $_ -split "," } | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
if ($Only) { $selected = @($selected | Where-Object { $Only -contains $_.Id }) }

if ($List) {
    $all | ForEach-Object { "{0,-4} {1,-24} {2,-6} {3}" -f $_.Milestone, $_.Id, $_.Owner, $_.Title }
    exit 0
}
if (-not $selected.Count) { throw "No scenario selected" }

Write-Host "PF-06 e2e $Milestone - $($selected.Count) scenarios via $BaseUrl (run $($ctx.RunId))" -ForegroundColor Cyan

# ------------------------------------------------------------------ preflight
$pre = New-Object System.Collections.ArrayList
$ping = Invoke-E2E GET "/"
if ($ping.Status -eq 0) {
    Write-Host "Nginx DEV is not answering on $BaseUrl. Start it: local\nginx.ps1 start (or local\run-all.ps1)." -ForegroundColor Red
    exit 2
}

$health = @{}
$needed = @($selected | ForEach-Object { $_.Needs } | Sort-Object -Unique)
foreach ($n in $needed) {
    $r = Invoke-E2E GET $Sys[$n].Health
    $health[$n] = ($r.Status -eq 200)
    [void]$pre.Add([pscustomobject]@{ Check = "$n health/ready"; Ok = $health[$n]; Detail = "HTTP $($r.Status) corr=$($r.CorrelationId)" })
}

function Find-FakeModes {
    $hits = @()
    $repos = @{ "PickleCup.App" = "A-PC"; "BillingCentre" = "A-BC"; "SaleManagement" = "A-SM" }
    foreach ($repo in $repos.Keys) {
        $dir = Join-Path $ReposRoot $repo
        if (-not (Test-Path $dir)) { continue }
        $files = Get-ChildItem -Path $dir -Recurse -File -Include "appsettings.json", "appsettings.Development.json" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -notmatch '\\(bin|obj|node_modules|\.git)\\' }
        foreach ($f in $files) {
            $text = [IO.File]::ReadAllText($f.FullName)
            # Integrations: { <System>: { ..., "Mode": "Fake" } }  - tolerant of comments, no full JSON parse needed
            $m = [regex]::Match($text, '"Integrations"\s*:\s*\{(?<body>(?>[^{}]+|\{(?<d>)|\}(?<-d>))*(?(d)(?!)))\}', "Singleline")
            if ($m.Success -and $m.Groups["body"].Value -match '"Mode"\s*:\s*"Fake"') {
                $hits += [pscustomobject]@{ Where = $f.FullName.Substring($ReposRoot.Length).TrimStart("\"); Owner = $repos[$repo] }
            }
        }
    }
    foreach ($scope in "Process", "User", "Machine") {
        $vars = [Environment]::GetEnvironmentVariables($scope)
        foreach ($k in $vars.Keys) {
            if ($k -match '^Integrations__.+__Mode$' -and $vars[$k] -eq "Fake") { $hits += [pscustomobject]@{ Where = "env:$k ($scope)"; Owner = "operator" } }
        }
    }
    return , $hits
}

$counted = $true
if ($Milestone -ne "H1") {
    $fake = Find-FakeModes
    if ($fake.Count) {
        foreach ($h in $fake) { [void]$pre.Add([pscustomobject]@{ Check = "Integrations Mode=Fake"; Ok = $false; Detail = "$($h.Where) ($($h.Owner))" }) }
        $counted = $false
        if (-not $SkipModeCheck) {
            $pre | Format-Table -AutoSize | Out-String | Write-Host
            Write-Host "Refused: $Milestone only counts with every Integrations:*:Mode = Real (20 W-11). Fix the files above, or rerun with -SkipModeCheck for a NOT COUNTED trial." -ForegroundColor Red
            exit 2
        }
    }
    else { [void]$pre.Add([pscustomobject]@{ Check = "Integrations Mode"; Ok = $true; Detail = "no Fake in appsettings / env (user-secrets not scanned)" }) }
}
$pre | Format-Table -AutoSize | Out-String | Write-Host

# ------------------------------------------------------------------ run
$results = @()
foreach ($s in $selected) {
    Write-Host ""
    Write-Host "[$($s.Id)] $($s.Title)" -ForegroundColor White
    foreach ($k in @($ctx.Vars.Keys)) { if (@("ownerAuth", "ownerUserId", "runId") -notcontains $k) { $ctx.Vars.Remove($k) } }
    $ctx.Vars["__scenario"] = $s.Id
    $before = $ctx.Steps.Count
    $status = $null; $note = ""; $blockOwner = ""
    $down = @($s.Needs | Where-Object { -not $health[$_] })
    if ($down.Count) {
        $status = "BLOCKED"; $blockOwner = (@($down | ForEach-Object { $Sys[$_].Owner }) | Sort-Object -Unique) -join ","
        $note = "not running / not ready: $($down -join ', ')"
    }
    else {
        $sw = [Diagnostics.Stopwatch]::StartNew()
        try { & $s.Run $s }
        catch {
            $msg = "$($_.Exception.Message)"
            if ($msg -like "BLOCKED|*") { $parts = $msg.Split("|", 3); $status = "BLOCKED"; $blockOwner = $parts[1]; $note = $parts[2] }
            else { Add-Step -Ok $false -Text "error: $msg" -Owner $s.Owner; $note = $msg }
        }
        $note = if ($note) { $note } else { "{0:n1}s" -f $sw.Elapsed.TotalSeconds }
    }
    $steps = @($ctx.Steps | Select-Object -Skip $before)
    $checks = @($steps | Where-Object { -not $_.Info })
    if (-not $status) {
        $status = if (@($checks | Where-Object { -not $_.Ok }).Count) { "FAIL" } elseif ($checks.Count) { "PASS" } else { "BLOCKED" }
    }
    elseif ($status -eq "BLOCKED" -and @($checks | Where-Object { -not $_.Ok }).Count) { $status = "FAIL" }
    $color = @{ PASS = "Green"; FAIL = "Red"; BLOCKED = "Yellow" }[$status]
    Write-Host ("  => $status" + $(if ($status -eq "BLOCKED") { " ($blockOwner): $note" } else { "" })) -ForegroundColor $color
    $results += [pscustomobject]@{ Id = $s.Id; Milestone = $s.Milestone; Title = $s.Title; Ref = $s.Ref; Owner = $s.Owner; Status = $status; BlockedBy = $blockOwner; Note = $note; Steps = $steps }
}

# ------------------------------------------------------------------ report
$reports = Join-Path $PSScriptRoot "reports"
New-Item -ItemType Directory -Force $reports | Out-Null
$base = Join-Path $reports "$($ctx.RunId)-$Milestone"
$count = @{ PASS = @($results | Where-Object Status -eq "PASS").Count; FAIL = @($results | Where-Object Status -eq "FAIL").Count; BLOCKED = @($results | Where-Object Status -eq "BLOCKED").Count }

$md = New-Object System.Text.StringBuilder
[void]$md.AppendLine("# e2e $Milestone - $($ctx.RunId)")
[void]$md.AppendLine("")
[void]$md.AppendLine("- Base: $BaseUrl")
[void]$md.AppendLine("- Counted for the milestone (20 W-11): " + $(if ($Milestone -eq "H1") { "n/a (H1 DevAuth part)" } elseif ($counted) { "yes" } else { "NO - Fake integration present" }))
[void]$md.AppendLine("- Result: PASS $($count.PASS), FAIL $($count.FAIL), BLOCKED $($count.BLOCKED)")
[void]$md.AppendLine("")
[void]$md.AppendLine("## Preflight")
[void]$md.AppendLine("")
[void]$md.AppendLine("| Check | Ok | Detail |"); [void]$md.AppendLine("|---|---|---|")
foreach ($p in $pre) { [void]$md.AppendLine("| $($p.Check) | $(if ($p.Ok) { 'yes' } else { 'NO' }) | $($p.Detail) |") }
[void]$md.AppendLine("")
[void]$md.AppendLine("## Scenarios")
[void]$md.AppendLine("")
[void]$md.AppendLine("| Id | Status | Owner | Title | Note |"); [void]$md.AppendLine("|---|---|---|---|---|")
foreach ($r in $results) { [void]$md.AppendLine("| $($r.Id) | $($r.Status) | $(if ($r.BlockedBy) { $r.BlockedBy } else { $r.Owner }) | $($r.Title) | $($r.Note) |") }
$fails = @($results | ForEach-Object { $res = $_; $_.Steps | Where-Object { -not $_.Ok -and -not $_.Info } | ForEach-Object { $_ | Add-Member -NotePropertyName ScenarioRef -NotePropertyValue $res.Ref -PassThru -Force } })
if ($fails.Count) {
    [void]$md.AppendLine("")
    [void]$md.AppendLine("## Failures (send as INT-<n> blocker to the owner, 20 sec.8)")
    [void]$md.AppendLine("")
    foreach ($f in $fails) {
        [void]$md.AppendLine("- **$($f.Scenario)** -> $($f.Owner): $($f.Text)")
        if ($f.Request) { [void]$md.AppendLine("  - $($f.Request) -> $($f.Status), correlationId ``$($f.CorrelationId)``") }
        if ($f.Detail) { [void]$md.AppendLine("  - body: ``$($f.Detail.Replace('`', "'"))``") }
    }
}
[IO.File]::WriteAllText("$base.md", $md.ToString(), (New-Object Text.UTF8Encoding($false)))
$results | ConvertTo-Json -Depth 6 | ForEach-Object { [IO.File]::WriteAllText("$base.json", $_, (New-Object Text.UTF8Encoding($false))) }

Write-Host ""
Write-Host "PASS $($count.PASS)  FAIL $($count.FAIL)  BLOCKED $($count.BLOCKED)   report: $base.md" -ForegroundColor $(if ($count.FAIL) { "Red" } elseif ($count.BLOCKED) { "Yellow" } else { "Green" })
if ($Milestone -ne "H1" -and -not $counted) { Write-Host "NOT COUNTED for $Milestone (Fake integration present)." -ForegroundColor Yellow }
if ($count.FAIL) { exit 1 }
exit 0
