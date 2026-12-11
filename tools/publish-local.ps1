# Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic). No license is granted; see LICENSE at https://github.com/mikewday/evolution-sim
# Publish the running pond from this PC to the public site (live/), then push to GitHub.
# Windows Task Scheduler runs it (set up once by setup-auto-publish.ps1). It lives in the repo, so a change
# made here on GitHub reaches the PC on its next run: edit the settings below when the pond changes.
# The clone it runs in is a dedicated publishing copy: every run resets it to origin/main first.
# Never "fixes" a failed ledger check: it stops, logs it and shows a Windows alert instead.

# ---- Which pond to publish ----
$PondName    = 'Pond 6'
$Slug        = 'pond6'
$SaveDir     = Join-Path $env:USERPROFILE 'Documents\evolution-sim\saves-pond6'
$PondUrl     = 'mikewday.github.io/evolution-sim/index.html?pond=6 (the pinned tab; it resumes by itself)'
$MaxAgeHours = 1
# -------------------------------

$ErrorActionPreference = 'Continue'
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
$Repo = Split-Path -Parent $PSScriptRoot
$Log  = Join-Path $env:USERPROFILE 'Documents\evolution-sim\publish-log.txt'
$Tmp  = Join-Path $env:TEMP 'pond-publish'
New-Item -ItemType Directory -Force -Path $Tmp | Out-Null

function Log($m) {
  $line = (Get-Date -Format 'yyyy-MM-dd HH:mm') + '  ' + $m
  Write-Host $line
  try { Add-Content -Path $Log -Value $line; $all = Get-Content $Log; if ($all.Count -gt 1000) { $all[-500..-1] | Set-Content $Log } } catch {}
}
function Alert($m) {
  Log ('PROBLEM: ' + $m)
  try {
    Add-Type -AssemblyName System.Windows.Forms, System.Drawing
    $n = New-Object System.Windows.Forms.NotifyIcon
    $n.Icon = [System.Drawing.SystemIcons]::Warning; $n.Visible = $true
    $n.ShowBalloonTip(30000, 'Primordial Pond publish', $m, 'Warning'); Start-Sleep -Seconds 30; $n.Dispose()
  } catch {}
}
function G { & git.exe -C $Repo @args; if ($LASTEXITCODE -ne 0) { throw ('git ' + ($args -join ' ') + ' failed') } }
function Q($s) { '"' + $s + '"' }
function RunTool($save) {
  $a = @('tools/publish-live.js', (Q $save), (Q $PondName), $Slug)
  $mom = Join-Path $SaveDir 'moments'
  if (Test-Path (Join-Path $mom 'moments.json')) { $a += @('--moments', (Q $mom)) }
  $p = Start-Process -FilePath 'node' -ArgumentList $a -WorkingDirectory $Repo -NoNewWindow -Wait -PassThru `
       -RedirectStandardOutput (Join-Path $Tmp 'out.txt') -RedirectStandardError (Join-Path $Tmp 'err.txt')
  return @{ code = $p.ExitCode; out = @(Get-Content (Join-Path $Tmp 'out.txt')); err = ('' + (Get-Content (Join-Path $Tmp 'err.txt') -Raw)).Trim() }
}

try {
  $save = Join-Path $SaveDir 'latest.evo'
  if (-not (Test-Path $save)) { Alert "$PondName has no save at $save."; exit 1 }
  $age = (Get-Date) - (Get-Item $save).LastWriteTime
  if ($age.TotalHours -gt $MaxAgeHours) {
    Alert ("$PondName seems to have stopped: its last save is {0:N1} hours old. Check the Chrome tab at $PondUrl (resume from the saves folder). Not published." -f $age.TotalHours); exit 1
  }

  G fetch -q origin
  G checkout -q -f -B main origin/main   # -f: this copy is only for publishing; any local edit is thrown away
  G reset -q --hard origin/main
  G clean -q -fd -- live

  $r = $null
  foreach ($try in 1, 2) {
    $copy = Join-Path $Tmp 'latest.evo'
    Copy-Item $save $copy -Force
    $r = RunTool $copy
    if ($r.code -eq 0) { break }
    if ($r.err -match 'ledger check failed') { break }
    if ($try -eq 1) { Log 'Save looked damaged or half-written; trying again in 30 s.'; Start-Sleep -Seconds 30 }
  }
  if ($r.code -ne 0) {
    G reset -q --hard origin/main; G clean -q -fd -- live
    if ($r.err -match 'ledger check failed') {
      Alert "$PondName ledger check failed (matter or energy no longer adds up). Not published. Ask Claude to investigate. Details: $($r.err)"
    } else {
      Alert "$PondName could not be published: $($r.err)"
    }
    exit 1
  }

  $info = $r.out[0] | ConvertFrom-Json
  $savedAge = (Get-Date).ToUniversalTime() - [DateTimeOffset]::FromUnixTimeMilliseconds([int64]$info.saved).UtcDateTime
  if ($savedAge.TotalHours -gt $MaxAgeHours) {
    G reset -q --hard origin/main; G clean -q -fd -- live
    Alert ("$PondName seems to have stopped: the world inside its save is {0:N1} hours old. Check the Chrome tab at $PondUrl. Not published." -f $savedAge.TotalHours); exit 1
  }

  G add -- "live/$Slug.evo" "live/$Slug.json"
  if (Test-Path (Join-Path $Repo "live/$Slug-moments.json")) { G add -- "live/$Slug-moments.json" }
  if (Test-Path (Join-Path $Repo "live/$Slug-clips")) { G add -A -- "live/$Slug-clips" }
  & git.exe -C $Repo diff --cached --quiet
  if ($LASTEXITCODE -eq 0) { Log "$PondName unchanged since the last publish."; exit 0 }
  $msg = "Live $($PondName.ToLower()): Year $($info.year) Day $($info.day), $($info.pop) colonies"
  G -c user.name=mikewday -c user.email=mikewday@users.noreply.github.com commit -q -m $msg
  & git.exe -C $Repo -c push.negotiate=true push -q origin main
  if ($LASTEXITCODE -ne 0) {   # someone else pushed meanwhile: put this commit on top and try once more
    G fetch -q origin; G rebase -q origin/main
    G -c push.negotiate=true push -q origin main
  }
  $moments = ($r.out | Where-Object { $_ -like 'moments:*' }) -join ''
  Log "Published $PondName Year $($info.year) Day $($info.day): $($info.pop) colonies, $($info.strains) strains. $moments"
  exit 0
} catch {
  Alert "$PondName publish failed: $($_.Exception.Message)"
  exit 1
}
