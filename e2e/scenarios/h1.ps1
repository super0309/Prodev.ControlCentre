# H1 - SSO and access (fixture part, DevAuth through Nginx DEV). Real Entra part is manual: see e2e/README.md.
# Expected results come from contracts/v1/app-catalog.json + local/dev-fixtures.json, never hard-coded.
# Keep this file ASCII.

$catalogPath = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) "AIContract\contracts\v1\app-catalog.json"
$catalog = Get-Content -Raw -Encoding UTF8 -LiteralPath $catalogPath | ConvertFrom-Json
$owners = @{ PICKLECUP_ADMIN = "A-PC"; BILLING_ADMIN = "A-BC"; SALES = "A-SM"; PBIS = "A-PB"; DISCOVERY = "A-CD" }
$systems = @{ PICKLECUP_ADMIN = "PickleCupAdmin"; BILLING_ADMIN = "Billing"; SALES = "Sales"; PBIS = "Pbis"; DISCOVERY = "Discovery" }

$h1Scenarios = @()
foreach ($app in $catalog.apps) {
    $h1Scenarios += [pscustomobject]@{
        Id = "H1-ME-$($app.code)"; Milestone = "H1"; Ref = "14 sec.10, ADMIN_ACCESS.md"
        Title = "$($app.code) /me: every DEV staff gets 200 with their roles or 403"
        Needs = @($systems[$app.code]); Owner = $owners[$app.code]
        Data = $app
        Run = {
            param($s)
            $app = $s.Data; $fx = (Get-E2EContext).Fixtures
            foreach ($st in $fx.staff) {
                $mine = @($st.roles | Where-Object { $app.roles -contains $_ })
                $r = Invoke-E2E GET $app.meUrl -Auth (Get-DevAuth -Staff $st.key)
                if ($mine.Count) {
                    if (Assert-Status $r 200 "$($st.key) /me" $s.Owner) {
                        $j = $r.Json
                        [void](Assert-True ($j -and $j.oid -eq $st.oid -and $j.tid -eq $st.tid) "$($st.key) /me returns own oid/tid" $s.Owner $r)
                        $got = if ($j -and $j.PSObject.Properties["roles"]) { @($j.roles) } else { @() }
                        # 1.2.0: /me may also list additive roles of the same API (PBIS.PayrollViewer). The app roles in
                        # the answer must match exactly, and every role returned must belong to the caller.
                        $gotApp = @($got | Where-Object { $app.roles -contains $_ })
                        $same = ((@($mine | Sort-Object) -join ",") -eq (@($gotApp | Sort-Object) -join ","))
                        $own = @($got | Where-Object { $st.roles -notcontains $_ }).Count -eq 0
                        [void](Assert-True ($same -and $own) "$($st.key) roles = $($mine -join ',') (got $($got -join ','))" $s.Owner $r)
                    }
                }
                else {
                    $r403 = Assert-Status $r 403 "$($st.key) (no role of $($app.code)) /me" $s.Owner
                    if ($r403) { [void](Assert-Problem $r $s.Owner) }
                }
            }
        }
    }
    $h1Scenarios += [pscustomobject]@{
        Id = "H1-AUTHN-$($app.code)"; Milestone = "H1"; Ref = "ADMIN_ACCESS.md, 15 sec.4.3"
        Title = "$($app.code) /me: no token, garbage token, wrong tenant, service token -> 401/403"
        Needs = @($systems[$app.code]); Owner = $owners[$app.code]
        Data = $app
        Run = {
            param($s)
            $app = $s.Data
            [void](Assert-Status (Invoke-E2E GET $app.meUrl) 401 "no Authorization" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET $app.meUrl -Auth "Dev not-base64!") 401 "malformed DevAuth" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET $app.meUrl -Auth (Get-DevAuth -Staff "director" -TenantOverride "00000000-0000-4000-8000-00000000beef")) 401 "staff from another tenant" $s.Owner)
            [void](Assert-Status (Invoke-E2E GET $app.meUrl -Auth (Get-DevAuth -Service "picklecup-service" -Audience "billing-api")) @(401, 403) "app-only (service) token on a staff endpoint" $s.Owner)
        }
    }
}
$h1Scenarios
