param(
 [Parameter(Mandatory=$true)][ValidatePattern('^\d{2}$')][string]$Cycle,
 [Parameter(Mandatory=$true)][ValidateSet('red','green','refactor')][string]$Phase,
 [string]$TestFile='src/app/features/catalog/catalog-query.spec.ts',
 [string]$ExpectedPattern=''
)
$ErrorActionPreference='Stop'
New-Item -ItemType Directory -Path tmp/tdd,docs/milestones/M5/evidence -Force | Out-Null
$destinationLog='docs/milestones/M5/evidence/'+$Cycle+'-'+$Phase+'.log'
if (Test-Path -LiteralPath $destinationLog) { throw 'La fase ya tiene evidencia. Usa otro ciclo para registrar una ejecución nueva.' }
$started=(Get-Date).ToUniversalTime().ToString('o')
$before=git rev-parse HEAD
$logFile=Join-Path 'tmp/tdd' ($Cycle+'-'+$Phase+'.log')
& npm.cmd run test:ci -- --include $TestFile *> $logFile
$resultCode=$LASTEXITCODE
$content=Get-Content -LiteralPath $logFile -Raw
$content=$content -replace '\x1B\[[0-?]*[ -/]*[@-~]',''
$repoPath=(Get-Location).Path
$content=$content.Replace($repoPath,'<repo>').Replace($repoPath.Replace('\','/'),'<repo>')
if ($Phase -eq 'red' -and $resultCode -eq 0) { throw 'El caso RED no falló; no se registra como TDD.' }
if ($Phase -ne 'red' -and $resultCode -ne 0) { Get-Content $logFile -Tail 25; throw 'La fase debe estar en verde.' }
if ($ExpectedPattern -and $content -notmatch $ExpectedPattern) { Get-Content $logFile -Tail 25; throw 'El fallo no coincide con el comportamiento esperado.' }
New-Item -ItemType Directory -Path docs/milestones/M5/evidence -Force | Out-Null
$content | Set-Content -LiteralPath ('docs/milestones/M5/evidence/'+$Cycle+'-'+$Phase+'.log') -Encoding utf8
[pscustomobject]@{cycle=$Cycle;phase=$Phase;started_at_utc=$started;parent_sha=$before;command=('npm run test:ci -- --include '+$TestFile);exit_code=$resultCode} | ConvertTo-Json -Compress | Add-Content -LiteralPath docs/milestones/M5/evidence/runs.jsonl -Encoding utf8
Get-Content -LiteralPath $logFile -Tail 14
Write-Output ('TDD registrado: '+$Cycle+' '+$Phase+' exit='+$resultCode)
