# M1 - "Mua duoc" (15 sec.10): PickleCup + Billing real, FakePayOS. Keep this file ASCII.

@(
    [pscustomobject]@{
        Id = "M1-BILLING-AUTHZ"; Milestone = "M1"; Ref = "13 sec.2, billing-service.yaml x-required-app-roles"; Owner = "A-BC"
        Title = "CreateOrder: no token 401; staff token and services without orders.write 401/403"
        Needs = @("Billing")
        Run = {
            param($s)
            $body = New-FakeCreateOrder
            $k = [guid]::NewGuid().ToString()
            [void](Assert-Status (Invoke-E2E POST "/svc/billing/v1/orders" -Body $body -IdempotencyKey $k) 401 "no token" $s.Owner)
            [void](Assert-Status (Invoke-E2E POST "/svc/billing/v1/orders" -Body $body -IdempotencyKey $k -Auth (Get-DevAuth -Staff "director")) @(401, 403) "staff (delegated) token" $s.Owner)
            $r = Invoke-E2E POST "/svc/billing/v1/orders" -Body $body -IdempotencyKey $k -Auth (Get-SvcAuth "picklecup-admin-service" "billing-api")
            if (Assert-Status $r 403 "picklecup-admin-service (refunds.request only)" $s.Owner) { [void](Assert-Problem $r $s.Owner) }
            [void](Assert-Status (Invoke-E2E POST "/svc/billing/v1/orders" -Body $body -IdempotencyKey $k -Auth (Get-SvcAuth "sales-service" "billing-api")) 403 "sales-service (orders.read, events.read)" $s.Owner)
            [void](Assert-Status (Invoke-E2E POST "/svc/billing/v1/orders" -Body $body -IdempotencyKey $k -Auth (Get-DevAuth -Service "picklecup-service" -Audience "billing-api" -TenantOverride "00000000-0000-4000-8000-00000000beef")) 401 "right app, wrong tenant" $s.Owner)
        }
    }
    [pscustomobject]@{
        Id = "M1-BILLING-VALIDATION"; Milestone = "M1"; Ref = "13 sec.4.1 layer 1, sec.9"; Owner = "A-BC"
        Title = "CreateOrder layer 1: missing Idempotency-Key, float money, wrong sum, past expiry -> 400/422, no order"
        Needs = @("Billing")
        Run = {
            param($s)
            $auth = Get-SvcAuth "picklecup-service" "billing-api"
            $r = Invoke-E2E POST "/svc/billing/v1/orders" -Body (New-FakeCreateOrder) -Auth $auth
            if (Assert-Status $r 400 "no Idempotency-Key" $s.Owner) { [void](Assert-ProblemCode $r "VALIDATION_FAILED" $s.Owner) }
            $b = New-FakeCreateOrder; $b.total = 300000.5; $b.items[0].unitPrice = 300000.5; $b.items[0].lineTotal = 300000.5
            $r = Invoke-E2E POST "/svc/billing/v1/orders" -Body $b -Auth $auth -IdempotencyKey ([guid]::NewGuid())
            if (Assert-Status $r 400 "money with decimals (VND integer)" $s.Owner) { [void](Assert-ProblemCode $r "VALIDATION_FAILED" $s.Owner) }
            $b = New-FakeCreateOrder; $b.total = 250000
            $r = Invoke-E2E POST "/svc/billing/v1/orders" -Body $b -Auth $auth -IdempotencyKey ([guid]::NewGuid())
            [void](Assert-Status $r @(400, 422) "sum(lineTotal) - discount != total" $s.Owner)
            $b = New-FakeCreateOrder; $b.quote.quotedAt = New-UtcString -20; $b.quote.expiresAt = New-UtcString -10
            $r = Invoke-E2E POST "/svc/billing/v1/orders" -Body $b -Auth $auth -IdempotencyKey ([guid]::NewGuid())
            if (Assert-Status $r 422 "quote already expired" $s.Owner) { [void](Assert-ProblemCode $r "QUOTE_EXPIRED" $s.Owner) }
        }
    }
    [pscustomobject]@{
        Id = "M1-QUOTE-VERIFY"; Milestone = "M1"; Ref = "13 sec.4.1 layer 3, sec.10; picklecup-integration.yaml"; Owner = "A-PC"
        Title = "Billing <-> PickleCup quote check: unknown quote 404 at PickleCup, 422 at Billing; quotes.verify enforced"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $q = [guid]::NewGuid().ToString()
            $p = "/svc/picklecup/integration/billing/quotes/$q"
            [void](Assert-Status (Invoke-E2E GET $p) 401 "PickleCup quote API without token" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET $p -Auth (Get-SvcAuth "picklecup-service" "picklecup-integration-api")) 403 "token without quotes.verify" $s.Owner)
            $r = Invoke-E2E GET $p -Auth (Get-SvcAuth "billing-service" "picklecup-integration-api")
            if (Assert-Status $r 404 "billing-service reads unknown quote" $s.Owner) { [void](Assert-ProblemCode $r "QUOTE_NOT_FOUND" $s.Owner) }
            # Layer 3 seen from Billing: shape is valid, PickleCup never issued the quote.
            $r = Invoke-E2E POST "/svc/billing/v1/orders" -Body (New-FakeCreateOrder) -Auth (Get-SvcAuth "picklecup-service" "billing-api") -IdempotencyKey ([guid]::NewGuid())
            $code = if ($r.Json -and $r.Json.PSObject.Properties["code"]) { $r.Json.code } else { "" }
            [void](Assert-True ($r.Status -eq 422 -and @("QUOTE_INVALID", "QUOTE_MISMATCH") -contains $code) "Billing rejects an order for a quote PickleCup does not know -> 422 QUOTE_INVALID/QUOTE_MISMATCH (got $($r.Status) $code)" "A-BC" $r)
        }
    }
    [pscustomobject]@{
        Id = "M1-EVENT-SIGNATURE-PC"; Milestone = "M1"; Ref = "contracts/v1/hmac.md; PC-06 acceptance"; Owner = "A-PC"
        Title = "PickleCup /integration/billing/events rejects missing, wrong and stale signatures (401 SIGNATURE_INVALID)"
        Needs = @("PickleCup")
        Run = { param($s) Test-SignatureRejection $s "/svc/picklecup/integration/billing/events" "picklecup" }
    }
    [pscustomobject]@{
        Id = "IT01"; Milestone = "M1"; Ref = "05 IT01, 13 sec.11"; Owner = "A-PC"
        Title = "BTC buys without referral: FakePayOS pays -> Billing Paid -> fulfillment Granted -> PickleCup entitlement Purchase"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $p = Start-Purchase
            Invoke-FakePay $p.AttemptId "exact"
            $o = Wait-OrderStatus $p.OrderId "Paid"
            if ($o.Json) {
                [void](Assert-True ([decimal]$o.Json.paidAmount -eq [decimal]$o.Json.total) "paidAmount = total" "A-BC" $o)
                $attr = $o.Json.PSObject.Properties["salesAttribution"]
                [void](Assert-True (-not $attr -or -not $attr.Value) "no salesAttribution when no code was entered" "A-PC" $o)
            }
            Wait-Entitlement -Source "Purchase"
            $fulfilled = Wait-Until -Seconds 60 -Probe { $x = Get-BillingOrder $p.OrderId; $x.Json -and $x.Json.PSObject.Properties["fulfillment"] -and $x.Json.fulfillment.status -eq "Granted" }
            [void](Assert-True $fulfilled "PickleCup reported fulfillment Granted to Billing (13 sec.4.4)" "A-PC")
            $ev = Get-OrderEvents $p.OrderId
            [void](Assert-True (@($ev | Where-Object { $_.eventType -eq "OrderPaid" }).Count -eq 1) "feed has exactly one OrderPaid for the order" "A-BC")
        }
    }
    [pscustomobject]@{
        Id = "IT03"; Milestone = "M1"; Ref = "05 IT03, 13 sec.11"; Owner = "A-BC"
        Title = "CreateOrder twice with the same Idempotency-Key -> one order; same key other body -> 409"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $ctx = Get-E2EContext
            if (-not $ctx.Vars.ContainsKey("ownerAuth")) { [void](Invoke-Adapter "picklecup.ownerAuth") }
            $ctx.Vars["runId"] = $ctx.RunId
            [void](Invoke-Adapter "picklecup.createTournament")
            [void](Invoke-Adapter "picklecup.createQuote" @{ orderType = "New"; referralCode = "" })
            # Build the order exactly from PickleCup's quote view, as PickleCup itself would.
            $qv = Invoke-E2E GET "/svc/picklecup/integration/billing/quotes/$($ctx.Vars.quoteId)" -Auth (Get-SvcAuth "billing-service" "picklecup-integration-api")
            if (-not (Assert-Status $qv 200 "quote view" "A-PC")) { return }
            $q = $qv.Json
            $body = New-FakeCreateOrder
            $body.source.refId = $q.tournamentId
            $body.quote = [ordered]@{ quoteId = $q.quoteId; priceListVersionId = $q.priceListVersionId; quotedAt = $q.quotedAt; expiresAt = $q.expiresAt }
            $body.items = @($q.items); $body.discount = $q.discount; $body.discounts = @($q.discounts); $body.total = $q.total
            if ($ctx.Vars.ContainsKey("ownerUserId")) { $body.buyer.productUserId = $ctx.Vars.ownerUserId }
            $key = [guid]::NewGuid().ToString(); $auth = Get-SvcAuth "picklecup-service" "billing-api"
            $json = $body | ConvertTo-Json -Depth 20 -Compress
            $a = Invoke-E2E POST "/svc/billing/v1/orders" -Body $json -Auth $auth -IdempotencyKey $key
            $b = Invoke-E2E POST "/svc/billing/v1/orders" -Body $json -Auth $auth -IdempotencyKey $key
            [void](Assert-Status $a 201 "first CreateOrder" $s.Owner)
            [void](Assert-Status $b 200 "repeat with same key and body" $s.Owner)
            [void](Assert-True ($a.Json -and $b.Json -and $a.Json.orderId -eq $b.Json.orderId) "same orderId ($($a.Json.orderId) / $($b.Json.orderId))" $s.Owner $b)
            $body.termsVersion = "2026-12-02"
            $c = Invoke-E2E POST "/svc/billing/v1/orders" -Body $body -Auth $auth -IdempotencyKey $key
            if (Assert-Status $c 409 "same key, different body" $s.Owner) { [void](Assert-ProblemCode $c "IDEMPOTENCY_CONFLICT" $s.Owner) }
            $list = Invoke-E2E GET "/svc/billing/v1/orders?sourceRefId=$($q.tournamentId)" -Auth $auth
            if (Assert-Status $list 200 "list orders of the tournament" $s.Owner) {
                [void](Assert-True (@($list.Json.items).Count -eq 1) "exactly one order for the tournament (got $(@($list.Json.items).Count))" $s.Owner $list)
            }
        }
    }
    [pscustomobject]@{
        Id = "IT04"; Milestone = "M1"; Ref = "05 IT04, 13 sec.11"; Owner = "A-BC"
        Title = "Create payment attempt again -> the same Pending attempt, no second charge"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $p = Start-Purchase
            $auth = Get-SvcAuth "picklecup-service" "billing-api"
            $req = [ordered]@{ providerCode = "PAYOS"; returnUrl = "http://localhost:8081/e2e/return"; cancelUrl = "http://localhost:8081/e2e/cancel" }
            $r = Invoke-E2E POST "/svc/billing/v1/orders/$($p.OrderId)/payment-attempts" -Body $req -Auth $auth -IdempotencyKey ([guid]::NewGuid())
            if (Assert-Status $r 200 "second attempt request while one is Pending" $s.Owner) {
                [void](Assert-True ($r.Json.paymentAttemptId -eq $p.AttemptId) "returns the Pending attempt $($p.AttemptId) (got $($r.Json.paymentAttemptId))" $s.Owner $r)
            }
        }
    }
    [pscustomobject]@{
        Id = "IT05"; Milestone = "M1"; Ref = "05 IT05/IT16, 13 sec.11"; Owner = "A-BC"
        Title = "PayOS webhook delivered 3 times -> one payment, one OrderPaid, one entitlement"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $p = Start-Purchase
            Invoke-FakePay $p.AttemptId "exact"
            [void](Wait-OrderStatus $p.OrderId "Paid")
            1..2 | ForEach-Object { [void](Invoke-Adapter "billing.fakeReplayWebhook" @{ paymentAttemptId = $p.AttemptId }) }
            Start-Sleep -Seconds 5
            $o = Get-BillingOrder $p.OrderId
            [void](Assert-True ([decimal]$o.Json.paidAmount -eq [decimal]$o.Json.total -and [decimal]$o.Json.refundedAmount -eq 0) "paidAmount = total, nothing refunded after replays" $s.Owner $o)
            $ev = Get-OrderEvents $p.OrderId
            [void](Assert-True (@($ev | Where-Object { $_.eventType -eq "OrderPaid" }).Count -eq 1) "one OrderPaid in feed" $s.Owner)
            Wait-Entitlement -Source "Purchase"
        }
    }
    [pscustomobject]@{
        Id = "M1-FEED-AUTHZ"; Milestone = "M1"; Ref = "13 sec.3.3; billing-service.yaml /v1/events"; Owner = "A-BC"
        Title = "Event feed: readers with orders.read/events.read get 200 pages; others 403"
        Needs = @("Billing")
        Run = {
            param($s)
            $r = Invoke-E2E GET "/svc/billing/v1/events?limit=5" -Auth (Get-SvcAuth "sales-service" "billing-api")
            if (Assert-Status $r 200 "sales-service (events.read)" $s.Owner) { [void](Assert-True ($r.Json.PSObject.Properties["items"] -ne $null) "page has items[]" $s.Owner $r) }
            [void](Assert-Status (Invoke-E2E GET "/svc/billing/v1/events?limit=5" -Auth (Get-SvcAuth "picklecup-service" "billing-api")) 200 "picklecup-service (orders.read)" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET "/svc/billing/v1/events?limit=5" -Auth (Get-SvcAuth "picklecup-admin-service" "billing-api")) 403 "picklecup-admin-service" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET "/svc/billing/v1/events?limit=5") 401 "no token" $s.Owner)
        }
    }
    [pscustomobject]@{
        Id = "IT11"; Milestone = "M1"; Ref = "05 IT11; 15 sec.6; BC-MSG-0013 FakePayOS modes"; Owner = "A-BC"
        Title = "Amount differs from order: under -> stays PendingPayment, no OrderPaid, no entitlement; over -> Paid once"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $ctx = Get-E2EContext
            $p = Start-Purchase
            Invoke-FakePay $p.AttemptId "under"
            [void](Assert-True ($ctx.Vars["settlement"] -eq "Underpayment") "under: settlement Underpayment (got $($ctx.Vars['settlement']))" $s.Owner)
            Start-Sleep -Seconds 5
            $o = Get-BillingOrder $p.OrderId
            [void](Assert-True ($o.Json.status -eq "PendingPayment") "under: order stays PendingPayment (got $($o.Json.status))" $s.Owner $o)
            [void](Assert-True (@(Get-OrderEvents $p.OrderId "OrderPaid").Count -eq 0) "under: no OrderPaid in feed" $s.Owner)
            $ent = $null
            try { [void](Invoke-Adapter "picklecup.getEntitlement" -Probe); $ent = $ctx.Vars["entitlementSource"] } catch { if ("$_" -like "BLOCKED|*") { throw } }
            [void](Assert-True ($ent -ne "Purchase") "under: no Purchase entitlement (got $ent)" "A-PC")

            $p2 = Start-Purchase
            Invoke-FakePay $p2.AttemptId "over"
            [void](Assert-True ($ctx.Vars["settlement"] -eq "PaidWithSurplus") "over: settlement PaidWithSurplus (got $($ctx.Vars['settlement']))" $s.Owner)
            [void](Wait-OrderStatus $p2.OrderId "Paid")
            [void](Assert-True (@(Get-OrderEvents $p2.OrderId "OrderPaid").Count -eq 1) "over: one OrderPaid in feed" $s.Owner)
            Wait-Entitlement -Source "Purchase"
        }
    }
    [pscustomobject]@{
        Id = "IT12"; Milestone = "M1"; Ref = "05 IT12; 13 sec.4.3; PayOsWebhookController"; Owner = "A-BC"
        Title = "PayOS webhook with a bad or missing signature, or not JSON -> 401"
        Needs = @("Billing")
        Run = {
            param($s)
            $path = "/svc/billing/v1/providers/payos/webhook"
            $data = [ordered]@{ orderCode = 990000001; amount = 300000; description = "SO GIA - DEV"; reference = "E2E-BAD-SIG-" + (Get-E2EContext).RunId; code = "00"; desc = "success"; currency = "VND" }
            $bad = [ordered]@{ code = "00"; desc = "success"; success = $true; data = $data; signature = ("0" * 64) } | ConvertTo-Json -Compress -Depth 5
            [void](Assert-Status (Invoke-E2E POST $path -Body $bad) 401 "wrong signature" $s.Owner)
            $none = [ordered]@{ code = "00"; desc = "success"; success = $true; data = $data } | ConvertTo-Json -Compress -Depth 5
            [void](Assert-Status (Invoke-E2E POST $path -Body $none) 401 "no signature" $s.Owner)
            [void](Assert-Status (Invoke-E2E POST $path -Body "not json") 401 "body is not JSON" $s.Owner)
        }
    }
    [pscustomobject]@{
        Id = "IT13"; Milestone = "M1"; Ref = "05 IT13; BC-MSG-0030 FakePayOS successThenPending"; Owner = "A-BC"
        Title = "Provider sends 'not paid' after success -> order stays Paid, one OrderPaid, entitlement kept"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $p = Start-Purchase
            $r = Invoke-E2E POST "/svc/billing/dev/fake-payos/$($p.AttemptId)/pay" -Body @{ mode = "successThenPending" }
            if (Assert-Status $r 200 "FakePayOS successThenPending" $s.Owner) {
                $res = @($r.Json.results)
                [void](Assert-True ($res.Count -eq 2 -and $res[0].result -eq "Paid" -and $res[1].result -eq "IgnoredUnsuccessful") "webhooks: Paid then IgnoredUnsuccessful (got $(($res | ForEach-Object { $_.result }) -join ', '))" $s.Owner $r)
            }
            [void](Wait-OrderStatus $p.OrderId "Paid")
            Start-Sleep -Seconds 5
            $o = Get-BillingOrder $p.OrderId
            [void](Assert-True ($o.Json.status -eq "Paid") "order still Paid after the later webhook (got $($o.Json.status))" $s.Owner $o)
            [void](Assert-True (@(Get-OrderEvents $p.OrderId "OrderPaid").Count -eq 1) "one OrderPaid in feed" $s.Owner)
            Wait-Entitlement -Source "Purchase"
        }
    }
)
