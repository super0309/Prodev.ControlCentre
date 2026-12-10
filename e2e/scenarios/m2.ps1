# M2 - "Hoa hong" (15 sec.10): + Sales. Keep this file ASCII.

function Get-CommissionLines([string]$OrderId, [int]$Seconds = 60, [int]$AtLeast = 1) {
    $ctx = Get-E2EContext
    [void](Wait-Until -Seconds $Seconds -Probe {
        try { [void](Invoke-Adapter "sales.commissionsByOrder" @{ orderId = $OrderId } -Probe) } catch { if ("$_" -like "BLOCKED|*") { throw }; return $false }
        @($ctx.Vars["commissionLines"] | Where-Object { $null -ne $_ }).Count -ge $AtLeast
    })
    # PS 5.1: a one-item list unrolls to a PSCustomObject without .Count, an empty one to $null -> always return an array.
    return ,@($ctx.Vars["commissionLines"] | Where-Object { $null -ne $_ })
}

@(
    [pscustomobject]@{
        Id = "M2-REFERRAL-API"; Milestone = "M2"; Ref = "13 sec.7, sales-service.yaml, C-09"; Owner = "A-SM"
        Title = "Referral check: valid code -> {valid, displayName}; unknown -> {valid:false}; no personal data; referrals.validate enforced"
        Needs = @("Sales")
        Run = {
            param($s)
            $fx = (Get-E2EContext).Fixtures
            $active = @($fx.sales.referralCodes | Where-Object { $_.active })[0].code
            $auth = Get-SvcAuth "picklecup-service" "sales-api"
            $r = Invoke-E2E GET "/svc/sales/v1/referrals/$active" -Auth $auth
            if (Assert-Status $r 200 "active code $active" $s.Owner) {
                [void](Assert-True ($r.Json.valid -eq $true -and $r.Json.displayName) "valid=true with displayName" $s.Owner $r)
                $extra = @($r.Json.PSObject.Properties.Name | Where-Object { @("valid", "displayName") -notcontains $_ })
                [void](Assert-True ($extra.Count -eq 0) "no other fields (got: $($extra -join ','))" $s.Owner $r)
            }
            $r = Invoke-E2E GET "/svc/sales/v1/referrals/NO-SUCH-CODE-E2E" -Auth $auth
            if (Assert-Status $r 200 "unknown code") {
                [void](Assert-True ($r.Json.valid -eq $false -and @($r.Json.PSObject.Properties.Name).Count -eq 1) "only {valid:false}" $s.Owner $r)
            }
            [void](Assert-Status (Invoke-E2E GET "/svc/sales/v1/referrals/$active") 401 "no token" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET "/svc/sales/v1/referrals/$active" -Auth (Get-SvcAuth "billing-service" "sales-api")) 403 "billing-service (no referrals.validate)" $s.Owner)
        }
    }
    [pscustomobject]@{
        Id = "M2-EVENT-SIGNATURE-SM"; Milestone = "M2"; Ref = "contracts/v1/hmac.md; SM-04"; Owner = "A-SM"
        Title = "Sales /integration/billing/events rejects missing, wrong and stale signatures (401 SIGNATURE_INVALID)"
        Needs = @("Sales")
        Run = { param($s) Test-SignatureRejection $s "/svc/sales/integration/billing/events" "sales" }
    }
    [pscustomobject]@{
        Id = "IT01-SALES"; Milestone = "M2"; Ref = "05 IT01; 13 sec.11 'khach tu mua'"; Owner = "A-SM"
        Title = "Purchase without code: Sales rule Unassigned (no commission) or ReturningCustomer (C-09), never NewCode"
        Needs = @("PickleCup", "Billing", "Sales")
        Run = {
            param($s)
            $ctx = Get-E2EContext
            $p = Start-Purchase
            Invoke-FakePay $p.AttemptId "exact"
            [void](Wait-OrderStatus $p.OrderId "Paid")
            $script:salesRule = $null
            [void](Wait-Until -Seconds 60 -Probe {
                try { $r = Invoke-Adapter "sales.orderDetail" @{ orderId = $p.OrderId } -Probe; $script:salesRule = $r.Response.Json.order.rule } catch { if ("$_" -like "BLOCKED|*") { throw } }
                [bool]$script:salesRule
            })
            $rule = $script:salesRule
            [void](Assert-True (@("Unassigned", "ReturningCustomer") -contains $rule) "Sales rule for an order without code is Unassigned or ReturningCustomer (got '$rule')" $s.Owner)
            $lines = Get-CommissionLines $p.OrderId -Seconds 5 -AtLeast 0
            # Sales ledger field is commissionAmount (SM-07); 'amount' never existed, so this check used to pass vacuously.
            $paid = @($lines | Where-Object { $_.PSObject.Properties["commissionAmount"] -and [decimal]$_.commissionAmount -ne 0 })
            if ($rule -eq "Unassigned") {
                [void](Assert-True ($paid.Count -eq 0) "Unassigned: no commission amount (got $($paid.Count) lines)" $s.Owner)
            } elseif ($rule -eq "ReturningCustomer") {
                # The DEV e2e BTC is reused and bought with a code before (IT02): C-09 gives the previous seller x coefficient.
                Add-Step -Ok $true -Info -Text "ReturningCustomer (C-09): the reused e2e BTC bought with a code before; $($paid.Count) line(s) $((@($paid | ForEach-Object { $_.commissionAmount })) -join ',')"
                [void](Assert-True ($paid.Count -le 1) "ReturningCustomer: at most one commission line (got $($paid.Count))" $s.Owner)
            }
        }
    }
    [pscustomobject]@{
        Id = "IT02"; Milestone = "M2"; Ref = "05 IT02; 13 sec.11"; Owner = "A-SM"
        Title = "Purchase with a staff referral code: order keeps salesAttribution, Sales writes one commission line"
        Needs = @("PickleCup", "Billing", "Sales")
        Run = {
            param($s)
            $fx = (Get-E2EContext).Fixtures
            $code = @($fx.sales.referralCodes | Where-Object { $_.active -and $_.PSObject.Properties["ownerStaffKey"] })[0].code
            $p = Start-Purchase -ReferralCode $code
            [void](Assert-True ($p.Order.Json -and $p.Order.Json.salesAttribution.referralCode -eq $code -and $p.Order.Json.salesAttribution.inherited -eq $false) "order salesAttribution = $code, inherited=false" "A-PC" $p.Order)
            Invoke-FakePay $p.AttemptId "exact"
            [void](Wait-OrderStatus $p.OrderId "Paid")
            $lines = Get-CommissionLines $p.OrderId
            [void](Assert-True ($lines.Count -eq 1) "exactly one commission line (got $($lines.Count))" $s.Owner)
        }
    }
    [pscustomobject]@{
        Id = "IT09"; Milestone = "M2"; Ref = "05 IT09; 13 sec.11"; Owner = "A-SM"; Manual = $true
        Title = "Sales offline: purchase and entitlement still succeed; Sales catches up after restart"
        Needs = @("PickleCup", "Billing")
        Run = {
            param($s)
            Stop-Blocked "operator" "manual: stop Sales.Api (run-all window), run IT02 steps, check order Paid + entitlement; start Sales.Api, wait 15 min feed catch-up or Billing retry, check commission line (e2e/README.md sec.4)"
        }
    }
)
