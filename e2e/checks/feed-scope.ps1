# Check Billing event scope per consumer (PF-MSG-0023, BC-06 738b31d) on DEV through Nginx.
# Feed (GET /svc/billing/v1/events), read from an empty cursor with each service identity:
#   F1 picklecup-service: no OrderCreated, and only its 4 types
#   F2 picklecup-service with types=OrderCreated: no items, the cursor still moves when there are events
#   F3 sales-service: sees every OrderCreated in the outbox and all 5 types
#   F4 picklecup-admin-service (product client, no consumer): 403 with its roles, empty page with events.read
#   F5 every eventId is unique within each read
# Push (-Sql, read-only query on OutboxDelivery, events after -Since):
#   P1 no OrderCreated delivery to consumer 'picklecup'
#   P2 every newer event has a delivery to 'sales'
# Development only. No secrets. Keep this file ASCII-only (Windows PowerShell 5.1).
# Example:
#   powershell -NoProfile -File e2e/checks/feed-scope.ps1 -Sql -Since 2026-12-09T20:00:00+07:00
param(
    [string]$BaseUrl = 'http://localhost:8080',
    [string]$Fixtures = $(if ($env:PICKLECUP_DEV_FIXTURES) { $env:PICKLECUP_DEV_FIXTURES } else { Join-Path $PSScriptRoot '..\..\local\dev-fixtures.json' }),
    [int]$Limit = 100,
    [int]$MaxPages = 200,
    [switch]$Sql,
    [string]$SqlServer = 'localhost,1433',
    [string]$Database = 'BillingCentre',
    [string]$Since
)
$ErrorActionPreference = 'Stop'
$fx = Get-Content -Raw -Encoding UTF8 -LiteralPath $Fixtures | ConvertFrom-Json
$all = @('OrderCreated', 'OrderPaid', 'OrderExpired', 'OrderCancelled', 'RefundCompleted')
$results = New-Object System.Collections.ArrayList

function Get-ServiceAuth([string]$key, [string[]]$Roles) {
    $svc = $fx.services | Where-Object { $_.key -eq $key }
    if (-not $svc) { throw "Unknown service '$key'" }
    if (-not $Roles) { $Roles = @($svc.calls.'billing-api') }
    $payload = [ordered]@{ app = $svc.appId; tid = $fx.tenant.tid; name = $svc.key; roles = @($Roles) }
    return 'Dev ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes(($payload | ConvertTo-Json -Compress)))
}

function Read-Feed([string]$service, [string]$types, [string[]]$Roles) {
    $auth = Get-ServiceAuth $service $Roles
    $after = $null; $items = New-Object System.Collections.ArrayList; $pages = 0; $cursors = @()
    do {
        $q = "limit=$Limit"
        if ($after) { $q += '&after=' + [Uri]::EscapeDataString($after) }
        if ($types) { $q += '&types=' + $types }
        $r = Invoke-RestMethod -Uri "$BaseUrl/svc/billing/v1/events?$q" -Headers @{ Authorization = $auth; 'X-Correlation-Id' = 'scope-' + [guid]::NewGuid().ToString('N').Substring(0, 12) }
        foreach ($i in @($r.items)) { [void]$items.Add($i) }
        $cursors += $r.nextCursor
        $after = $r.nextCursor; $pages++
    } while ($r.hasMore -and $pages -lt $MaxPages)
    if ($r.hasMore) { throw "$service still hasMore after $MaxPages pages; raise -MaxPages" }
    return [pscustomobject]@{ Items = $items; Pages = $pages; FirstCursor = $cursors[0]; LastCursor = $after }
}

function Add-Result([string]$id, [bool]$ok, [string]$detail) {
    [void]$results.Add([pscustomobject]@{ Check = $id; Result = $(if ($ok) { 'PASS' } else { 'FAIL' }); Detail = $detail })
}

function Count-Types($items) {
    $h = [ordered]@{}; foreach ($t in $all) { $h[$t] = @($items | Where-Object { $_.eventType -eq $t }).Count }
    return $h
}
function Format-Counts($h) { return (($h.Keys | ForEach-Object { "$_=$($h[$_])" }) -join ' ') }

$pc = Read-Feed 'picklecup-service' $null
$pcCounts = Count-Types $pc.Items
$pcOther = @($pc.Items | Where-Object { $all -notcontains $_.eventType }).Count
Add-Result 'F1' (($pcCounts['OrderCreated'] -eq 0) -and ($pcOther -eq 0)) ("picklecup-service " + (Format-Counts $pcCounts) + " other=$pcOther pages=$($pc.Pages)")

$pcOc = Read-Feed 'picklecup-service' 'OrderCreated'
$moved = ($pc.Items.Count -eq 0) -or ($pcOc.LastCursor -and $pcOc.LastCursor -ne '')
Add-Result 'F2' (($pcOc.Items.Count -eq 0) -and $moved) ("types=OrderCreated items=$($pcOc.Items.Count) lastCursor=$($pcOc.LastCursor)")

$sa = Read-Feed 'sales-service' $null
$saCounts = Count-Types $sa.Items
$f3 = $true; $f3detail = "sales-service " + (Format-Counts $saCounts) + " pages=$($sa.Pages)"
foreach ($t in @('OrderPaid', 'OrderExpired', 'OrderCancelled', 'RefundCompleted')) {
    if ($saCounts[$t] -ne $pcCounts[$t]) { $f3 = $false; $f3detail += " MISMATCH:$t" }
}
if ($Sql) {
    $outboxOc = [int](& sqlcmd -S $SqlServer -d $Database -E -C -h -1 -W -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM billing.OutboxEvent WHERE EventType = 'OrderCreated'" | Select-Object -First 1)
    if ($saCounts['OrderCreated'] -ne $outboxOc) { $f3 = $false }
    $f3detail += " outboxOrderCreated=$outboxOc"
}
elseif ($saCounts['OrderCreated'] -eq 0) { $f3 = $false; $f3detail += ' (no OrderCreated seen)' }
Add-Result 'F3' $f3 $f3detail

# picklecup-admin-service is a product client without a consumer. Its real roles lack events.read (403);
# the DevAuth token here adds events.read to reach the "no consumer -> empty page" rule.
$code = 0
try { [void](Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl/svc/billing/v1/events?limit=1" -Headers @{ Authorization = (Get-ServiceAuth 'picklecup-admin-service') }); $code = 200 }
catch { $code = [int]$_.Exception.Response.StatusCode }
$ad = Read-Feed 'picklecup-admin-service' $null @('events.read')
Add-Result 'F4' (($ad.Items.Count -eq 0) -and ($code -eq 403)) ("picklecup-admin-service real roles -> $code; with events.read items=$($ad.Items.Count) lastCursor=$($ad.LastCursor)")

$dup = 0
foreach ($set in @($pc.Items, $sa.Items)) { $dup += @($set | Group-Object eventId | Where-Object { $_.Count -gt 1 }).Count }
Add-Result 'F5' ($dup -eq 0) "duplicate eventIds=$dup"

if ($Sql) {
    if (-not $Since) { throw '-Sql needs -Since (time the policy version went live), e.g. 2026-12-09T20:00:00+07:00' }
    $s = ([DateTimeOffset]::Parse($Since)).ToString('o')
    $q1 = "SET NOCOUNT ON; SELECT COUNT(*) FROM billing.OutboxDelivery d JOIN billing.OutboxEvent e ON e.EventId = d.EventId WHERE e.EventType = 'OrderCreated' AND d.Consumer = 'picklecup' AND e.OccurredAt >= '$s'"
    $p1 = [int](& sqlcmd -S $SqlServer -d $Database -E -C -h -1 -W -Q $q1 | Select-Object -First 1)
    Add-Result 'P1' ($p1 -eq 0) "OrderCreated deliveries to picklecup since $Since = $p1"
    $q2 = "SET NOCOUNT ON; SELECT COUNT(*), COUNT(d.EventId) FROM billing.OutboxEvent e LEFT JOIN billing.OutboxDelivery d ON d.EventId = e.EventId AND d.Consumer = 'sales' WHERE e.OccurredAt >= '$s'"
    $row = (& sqlcmd -S $SqlServer -d $Database -E -C -h -1 -W -s ',' -Q $q2 | Select-Object -First 1).Split(',')
    $n = [int]$row[0]; $withSales = [int]$row[1]
    Add-Result 'P2' (($n -gt 0) -and ($withSales -eq $n)) "events since $Since = $n, with sales delivery = $withSales"
}

$results | Format-Table -AutoSize | Out-String -Width 200 | Write-Output
if (@($results | Where-Object { $_.Result -eq 'FAIL' }).Count -gt 0) { exit 1 }
exit 0
