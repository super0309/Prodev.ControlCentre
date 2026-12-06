# PF-06 acceptance for M1 (15 sec.10, 20 sec.8). Same options as run.ps1, e.g. -Only IT01 -SkipModeCheck. ASCII only.
& (Join-Path $PSScriptRoot "run.ps1") -Milestone M1 @args
exit $LASTEXITCODE