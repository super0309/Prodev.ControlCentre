$ErrorActionPreference = 'Stop'
$catalog = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'app-catalog.json') | ConvertFrom-Json
$document = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'openapi/admin-access.openapi.json') | ConvertFrom-Json
$fixtures = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'examples/admin-access.json') | ConvertFrom-Json
$version = (Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'VERSION')).Trim()

if ($version -ne $document.info.version -or $catalog.version -ne $version -or $fixtures.version -ne $version) {
    throw 'Catalog, OpenAPI, fixtures and VERSION must agree.'
}
if ($catalog.apps.Count -ne 3 -or @($document.paths.PSObject.Properties).Count -ne 3) {
    throw 'Expected exactly three app access endpoints.'
}
if (@($catalog.apps.code | Sort-Object -Unique).Count -ne 3 -or @($catalog.apps.path | Sort-Object -Unique).Count -ne 3) {
    throw 'App IDs and frontend paths must be unique.'
}

foreach ($app in $catalog.apps) {
    $operationProperty = $document.paths.PSObject.Properties[$app.meUrl]
    if ($null -eq $operationProperty) { throw "Missing operation for $($app.code)." }
    $operation = $operationProperty.Value.get
    if ($operation.'x-entra-resource' -ne $app.resource -or $operation.'x-upstream-path' -ne $app.upstreamMePath) {
        throw "App route or Entra resource mismatch for $($app.code)."
    }
    if (@(Compare-Object -ReferenceObject @($operation.'x-employee-roles') -DifferenceObject @($app.roles)).Count) {
        throw "App roles mismatch for $($app.code)."
    }
    foreach ($status in @('200', '401', '403', '503')) {
        if ($null -eq $operation.responses.PSObject.Properties[$status]) { throw "Missing $status for $($app.code)." }
    }

    $validCases = @($fixtures.apiResponses | Where-Object { $_.appCode -eq $app.code -and $_.status -eq 200 })
    if ($validCases.Count -ne 1) { throw "Missing or duplicate success fixture for $($app.code)." }
    $identity = $validCases[0].body
    foreach ($field in $document.components.schemas.AdminIdentity.required) {
        if ($null -eq $identity.PSObject.Properties[$field]) { throw "Missing $field for $($app.code)." }
    }
    foreach ($field in @('oid', 'tid')) {
        $parsed = [Guid]::Empty
        if (-not [Guid]::TryParse([string]$identity.$field, [ref]$parsed) -or $parsed -eq [Guid]::Empty) {
            throw "Expected non-empty UUID $field for $($app.code)."
        }
    }
    if ([string]::IsNullOrWhiteSpace($identity.displayName) -or @($identity.roles).Count -eq 0 -or
        @($identity.roles | Where-Object { $_ -cnotin $app.roles }).Count) {
        throw "Invalid display name or employee roles in $($app.code) fixture."
    }
}

foreach ($scenario in $fixtures.shellScenarios) {
    $expectedEnabled = @($catalog.apps | Where-Object { $scenario.statusByApp.PSObject.Properties[$_.code].Value -eq 200 } | ForEach-Object code)
    $expectedUnavailable = @($catalog.apps | Where-Object { $scenario.statusByApp.PSObject.Properties[$_.code].Value -in @(0, 500, 502, 503, 504) } | ForEach-Object code)
    if (($expectedEnabled -join ',') -ne ($scenario.enabled -join ',') -or ($expectedUnavailable -join ',') -ne ($scenario.unavailable -join ',')) {
        throw "Inconsistent expected tile states for $($scenario.name)."
    }
}

Write-Output "Admin access $version OK: $($catalog.apps.Count) endpoints, $($fixtures.apiResponses.Count) fixtures, $($fixtures.shellScenarios.Count) Shell scenarios."
