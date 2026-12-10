# M3 - "Hoan tien" (15 sec.10): + BC-08, PA-07, SM-07. Keep this file ASCII.

@(
    [pscustomobject]@{
        Id = "M3-REFUND-AUTHZ"; Milestone = "M3"; Ref = "13 sec.2, billing-service.yaml /v1/refunds"; Owner = "A-BC"
        Title = "POST /v1/refunds: only refunds.request (picklecup-admin-service); others 401/403"
        Needs = @("Billing")
        Run = {
            param($s)
            $body = [ordered]@{ orderId = [guid]::NewGuid().ToString(); scope = "OrderChain"; reason = "SystemError"; note = "E2E SO GIA - DEV"
                requestedBy = [ordered]@{ source = "Internal"; internalUserId = [guid]::NewGuid().ToString(); tenantId = (Get-E2EContext).Fixtures.tenant.tid } }
            $k = [guid]::NewGuid().ToString()
            [void](Assert-Status (Invoke-E2E POST "/svc/billing/v1/refunds" -Body $body -IdempotencyKey $k) 401 "no token" $s.Owner)
            [void](Assert-Status (Invoke-E2E POST "/svc/billing/v1/refunds" -Body $body -IdempotencyKey $k -Auth (Get-SvcAuth "picklecup-service" "billing-api")) 403 "picklecup-service (no refunds.request)" $s.Owner)
            $r = Invoke-E2E POST "/svc/billing/v1/refunds" -Body $body -IdempotencyKey $k -Auth (Get-SvcAuth "picklecup-admin-service" "billing-api")
            if (Assert-Status $r 404 "allowed caller, unknown order" $s.Owner) { [void](Assert-ProblemCode $r "ORDER_NOT_FOUND" $s.Owner) }
        }
    }
    [pscustomobject]@{
        Id = "IT36"; Milestone = "M3"; Ref = "05 IT36; 15 sec.6.1"; Owner = "A-BC"
        Title = "Paid twice for one order: duplicate refunded 100% automatically, one entitlement"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            $p = Start-Purchase
            Invoke-FakePay $p.AttemptId "twice"
            [void](Wait-OrderStatus $p.OrderId "Paid")
            [void](Complete-ManualRefund $p.OrderId "Duplicate")
            $ok = Wait-Until -Seconds 120 -Probe { @(@(Get-OrderEvents $p.OrderId "RefundCompleted") | Where-Object { $_.data.reason -eq "Duplicate" }).Count -ge 1 }
            [void](Assert-True $ok "RefundCompleted reason=Duplicate within 120s" $s.Owner)
            $ev = @(Get-OrderEvents $p.OrderId "RefundCompleted" | Where-Object { $_.data.reason -eq "Duplicate" })
            if ($ev.Count) {
                [void](Assert-True ([decimal]$ev[0].data.totalRefunded -eq [decimal]$p.Total) "refunded the full duplicate amount $($p.Total) (got $($ev[0].data.totalRefunded))" $s.Owner)
                [void](Assert-True ($ev[0].data.entitlementAction -eq "None") "entitlementAction None (entitlement stays)" $s.Owner)
            }
            $o = Get-BillingOrder $p.OrderId
            [void](Assert-True ($o.Json.status -eq "Paid") "order stays Paid" $s.Owner $o)
            Wait-Entitlement -Source "Purchase"
        }
    }
    [pscustomobject]@{
        Id = "IT37"; Milestone = "M3"; Ref = "05 IT37; 13 sec.4.5; 15 sec.6.1"; Owner = "A-BC"
        Title = "SystemError refund of the chain, approved by a second person: 100% refunded, entitlement -> ManualGrant, negative commission"
        Needs = @("PickleCup", "PickleCupAdmin", "Billing", "Sales")
        Run = {
            param($s)
            $ctx = Get-E2EContext; $fx = $ctx.Fixtures
            $code = @($fx.sales.referralCodes | Where-Object { $_.active -and $_.PSObject.Properties["ownerStaffKey"] })[0].code
            $p = Start-Purchase -ReferralCode $code
            Invoke-FakePay $p.AttemptId "exact"
            [void](Wait-OrderStatus $p.OrderId "Paid")
            Wait-Entitlement -Source "Purchase"
            $sa = $fx.staff | Where-Object { $_.key -eq "pc-superadmin" }
            $body = [ordered]@{ orderId = $p.OrderId; scope = "OrderChain"; reason = "SystemError"; note = "E2E loi he thong SO GIA - DEV"
                requestedBy = [ordered]@{ source = "Internal"; internalUserId = $sa.oid; tenantId = $sa.tid } }
            $r = Invoke-E2E POST "/svc/billing/v1/refunds" -Body $body -IdempotencyKey ([guid]::NewGuid()) -Auth (Get-SvcAuth "picklecup-admin-service" "billing-api")
            if (-not (Assert-Status $r @(201, 202) "SystemError refund requested" $s.Owner)) { return }
            [void](Assert-True ($r.Json.status -eq "Requested") "refund waits for approval (status Requested)" $s.Owner $r)
            $ctx.Vars["refundId"] = $r.Json.refundId
            [void](Complete-ManualRefund $p.OrderId "SystemError")
            $ok = Wait-Until -Seconds 120 -Probe { @(@(Get-OrderEvents $p.OrderId "RefundCompleted") | Where-Object { $_.data.reason -eq "SystemError" }).Count -ge 1 }
            [void](Assert-True $ok "RefundCompleted reason=SystemError within 120s" $s.Owner)
            $ev = @(Get-OrderEvents $p.OrderId "RefundCompleted" | Where-Object { $_.data.reason -eq "SystemError" })
            if ($ev.Count) {
                [void](Assert-True ([decimal]$ev[0].data.totalRefunded -eq [decimal]$p.Total) "100% of the chain refunded" $s.Owner)
                [void](Assert-True ($ev[0].data.entitlementAction -eq "ConvertToManualGrant") "entitlementAction ConvertToManualGrant" $s.Owner)
            }
            Wait-Entitlement -Source "ManualGrant"
            $lines = Get-CommissionLines $p.OrderId -AtLeast 2
            $neg = @($lines | Where-Object { $_.PSObject.Properties["commissionAmount"] -and [decimal]$_.commissionAmount -lt 0 })
            [void](Assert-True ($neg.Count -ge 1) "Sales wrote a negative commission line" "A-SM")
        }
    }
)
