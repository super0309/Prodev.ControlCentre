# Shared steps for M1-M3 (dot-sourced by run.ps1 before the milestone files). Keep this file ASCII.

$script:Sys = @{
    PickleCup      = @{ Health = "/svc/picklecup/health/ready";       Owner = "A-PC" }
    PickleCupAdmin = @{ Health = "/svc/picklecup-admin/health/ready"; Owner = "A-PC" }
    Billing        = @{ Health = "/svc/billing/health/ready";         Owner = "A-BC" }
    Sales          = @{ Health = "/svc/sales/health/ready";           Owner = "A-SM" }
    Pbis           = @{ Health = "/svc/pbis/health/ready";            Owner = "A-PB" }
    Discovery      = @{ Health = "/svc/discovery/health/ready";       Owner = "A-CD" }
}

function Get-SvcAuth([string]$Service, [string]$Audience) { return Get-DevAuth -Service $Service -Audience $Audience }

function New-UtcString([int]$AddMinutes = 0) { return (Get-Date).ToUniversalTime().AddMinutes($AddMinutes).ToString("yyyy-MM-ddTHH:mm:ssZ") }

# A CreateOrder body that is valid in shape (layer 1) but points to a quote PickleCup never issued.
function New-FakeCreateOrder {
    param([decimal]$Total = 300000)
    return [ordered]@{
        productCode = "PICKLECUP"; orderType = "New"; parentOrderId = $null
        source = [ordered]@{ refType = "Tournament"; refId = [guid]::NewGuid().ToString(); displayName = "E2E giai SO GIA - DEV" }
        buyer = [ordered]@{ productUserId = [guid]::NewGuid().ToString(); displayName = "E2E BTC SO GIA - DEV"; email = "e2e.btc@example.com"; phone = "+84900000099" }
        quote = [ordered]@{ quoteId = [guid]::NewGuid().ToString(); priceListVersionId = [guid]::NewGuid().ToString(); quotedAt = (New-UtcString 0); expiresAt = (New-UtcString 7) }
        items = @([ordered]@{ sku = "PICKLECUP.TOURNAMENT.TIER2"; description = "Goi bac 2 SO GIA - DEV"; quantity = 1; unitPrice = $Total; lineTotal = $Total
                entitlement = [ordered]@{ key = "TournamentTier"; value = "TIER2"; maxMatches = 64 } })
        discount = 0; discounts = @(); total = $Total; currency = "VND"
        termsVersion = "2026-12-01"
    }
}

function Get-BillingOrder([string]$OrderId) {
    return Invoke-E2E GET "/svc/billing/v1/orders/$OrderId" -Auth (Get-SvcAuth "picklecup-service" "billing-api")
}

function Wait-OrderStatus([string]$OrderId, [string]$Status, [int]$Seconds = 60, [string]$Owner = "A-BC") {
    $last = $null
    $ok = Wait-Until -Seconds $Seconds -Probe { $script:lastOrder = Get-BillingOrder $OrderId; $script:lastOrder.Json -and $script:lastOrder.Json.status -eq $Status }
    $last = $script:lastOrder
    $got = if ($last -and $last.Json) { $last.Json.status } else { "<no body>" }
    [void](Assert-True $ok "order $OrderId reaches $Status within ${Seconds}s (last: $got)" $Owner $last)
    return $last
}

# Billing feed (13 sec.3.3) read as Sales would. Returns the events whose aggregate or data.orderId is the order,
# unrolled: @(Get-OrderEvents ...).Count is the number of events. limit <= 100 (Limit in billing-service.yaml).
# A page can be empty while hasMore is true (scope/type filtering), so stop on hasMore, not on an empty page.
function Get-OrderEvents([string]$OrderId, [string]$Types = "OrderCreated,OrderPaid,OrderExpired,OrderCancelled,RefundCompleted", [int]$MaxPages = 50) {
    $auth = Get-SvcAuth "sales-service" "billing-api"
    $after = $null; $found = @()
    for ($i = 0; $i -lt $MaxPages; $i++) {
        $q = "/svc/billing/v1/events?types=$Types&limit=100" + $(if ($after) { "&after=" + [uri]::EscapeDataString($after) } else { "" })
        $r = Invoke-E2E GET $q -Auth $auth
        if ($r.Status -ne 200 -or -not $r.Json) { Add-Step -Ok $false -Text "events feed page $i" -Owner "A-BC" -Response $r; break }
        foreach ($e in @($r.Json.items)) {
            $oid = if ($e.data.PSObject.Properties["orderId"]) { $e.data.orderId } else { $null }
            $inChain = $e.data.PSObject.Properties["orders"] -and (@($e.data.orders | Where-Object { $_.orderId -eq $OrderId }).Count -gt 0)
            if ($e.aggregateId -eq $OrderId -or $oid -eq $OrderId -or $inChain) { $found += $e }
        }
        if (-not $r.Json.hasMore -or -not $r.Json.nextCursor) { break }
        $after = $r.Json.nextCursor
    }
    return $found
}

# Customer side through adapters: fake BTC, a tournament over N, a quote, then PickleCup starts the Billing order.
function Start-Purchase {
    param([string]$ReferralCode = "", [string]$OrderType = "New")
    $ctx = Get-E2EContext
    if (-not $ctx.Vars.ContainsKey("ownerAuth")) { [void](Invoke-Adapter "picklecup.ownerAuth") }
    $ctx.Vars["runId"] = $ctx.RunId
    [void](Invoke-Adapter "picklecup.createTournament")
    [void](Invoke-Adapter "picklecup.createQuote" @{ orderType = $OrderType; referralCode = $ReferralCode })
    [void](Invoke-Adapter "picklecup.startPurchase")
    Add-Step -Ok $true -Info -Text "tournament $($ctx.Vars.tournamentId), quote $($ctx.Vars.quoteId), order $($ctx.Vars.orderId), attempt $($ctx.Vars.paymentAttemptId)"
    $o = Get-BillingOrder $ctx.Vars.orderId
    if (Assert-Status $o 200 "Billing has the order PickleCup created" "A-BC") {
        [void](Assert-True ($o.Json.status -eq "PendingPayment") "order status PendingPayment (got $($o.Json.status))" "A-BC" $o)
        [void](Assert-True ([decimal]$o.Json.total -eq [decimal]$ctx.Vars.quoteTotal) "order total $($o.Json.total) = quote total $($ctx.Vars.quoteTotal)" "A-PC" $o)
        [void](Assert-True ($o.Json.quoteId -eq $ctx.Vars.quoteId) "order keeps quoteId" "A-PC" $o)
    }
    return [pscustomobject]@{ OrderId = $ctx.Vars.orderId; AttemptId = $ctx.Vars.paymentAttemptId; TournamentId = $ctx.Vars.tournamentId; Total = $ctx.Vars.quoteTotal; Order = $o }
}

function Invoke-FakePay([string]$AttemptId, [string]$Mode = "exact") {
    [void](Invoke-Adapter "billing.fakePay" @{ paymentAttemptId = $AttemptId; payMode = $Mode })
}

function Wait-Entitlement([string]$Tier = $null, [string]$Source = "Purchase", [int]$Seconds = 60) {
    $ctx = Get-E2EContext
    $ok = Wait-Until -Seconds $Seconds -Probe {
        try { [void](Invoke-Adapter "picklecup.getEntitlement" -Probe) } catch { if ("$_" -like "BLOCKED|*") { throw }; return $false }
        ($ctx.Vars["entitlementSource"] -eq $Source) -and (-not $Tier -or $ctx.Vars["entitlementTier"] -eq $Tier)
    }
    [void](Assert-True $ok "PickleCup entitlement source=$Source$(if ($Tier) { " tier=$Tier" }) within ${Seconds}s (got $($ctx.Vars['entitlementSource']) $($ctx.Vars['entitlementTier']))" "A-PC")
}

function Complete-ManualRefund {
    <# RefundMode=Manual (DEV BillingSettings): Billing keeps the refund Approved until an accountant records the bank
       transfer. Finds the refund of the order by reason, approves it if still Requested (second person), then completes it. #>
    param([string]$OrderId, [string]$Reason, [int]$Seconds = 60, [string]$Owner = "A-BC")
    $ctx = Get-E2EContext
    $script:refund = $null
    $found = Wait-Until -Seconds $Seconds -Probe {
        $r = Invoke-Adapter "billing.listRefunds"
        $script:refund = @($r.Response.Json | Where-Object { $_.rootOrderId -eq $OrderId -and $_.reason -eq $Reason })[0]
        $null -ne $script:refund
    }
    if (-not (Assert-True $found "Billing created a $Reason refund for order $OrderId" $Owner)) { return $null }
    $refund = $script:refund
    Add-Step -Ok $true -Info -Text "refund $($refund.refundCode) $($refund.refundId) status $($refund.status) mode $($refund.mode)"
    if ($refund.status -eq "Requested") {
        [void](Invoke-Adapter "billing.approveRefund" @{ refundId = $refund.refundId })
    }
    if ($refund.mode -eq "Manual") {
        [void](Invoke-Adapter "billing.completeRefund" @{ refundId = $refund.refundId })
    }
    return $refund
}

function Send-SignedEvent {
    <# Posts an event body to a receiver with a chosen signature header. Only used with INVALID signatures:
       e2e never injects accepted events (they would be real inbox rows). #>
    param([string]$Path, [string]$Body, [string]$Signature)
    $h = @{}; if ($Signature) { $h["X-Billing-Signature"] = $Signature }
    return Invoke-E2E POST $Path -Body $Body -Headers $h
}

function Test-SignatureRejection($s, [string]$Path, [string]$WebhookKey) {
    $secret = (Get-E2EContext).Fixtures.webhooks.$WebhookKey.secrets[0]
    $evId = [guid]::NewGuid().ToString()
    $body = '{"eventId":"' + $evId + '","eventType":"OrderPaid","version":1,"producer":"billing","productCode":"PICKLECUP","note":"e2e signature test SO GIA - DEV"}'
    $now = Get-UnixNow
    $cases = @(
        @{ Name = "no X-Billing-Signature"; Sig = $null; Body = $body }
        @{ Name = "signed with a wrong secret"; Sig = (Get-BillingSignature -Secrets @("wrong-secret-SO-GIA-DEV") -T $now -Body $body); Body = $body }
        @{ Name = "right secret, t 10 minutes old"; Sig = (Get-BillingSignature -Secrets @($secret) -T ($now - 600) -Body $body); Body = $body }
        @{ Name = "right secret, body changed after signing"; Sig = (Get-BillingSignature -Secrets @($secret) -T $now -Body $body); Body = $body.Replace('"version":1', '"version":2') }
        @{ Name = "header without v1"; Sig = "t=$now"; Body = $body }
    )
    foreach ($c in $cases) {
        $r = Send-SignedEvent -Path $Path -Body $c.Body -Signature $c.Sig
        if (Assert-Status $r 401 $c.Name $s.Owner) { [void](Assert-ProblemCode $r "SIGNATURE_INVALID" $s.Owner) }
    }
}