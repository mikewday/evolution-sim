# Primordial Pond: connect this PC's publisher to Cloudflare R2 (one time). Safe to run again.
# Asks for the R2 upload key, saves it ONLY on this PC (Documents\evolution-sim\r2-key.json, readable by your account only),
# switches the publishing task to every 30 minutes, and publishes once to check it works.
$ErrorActionPreference = 'Continue'
$Base = Join-Path $env:USERPROFILE 'Documents\evolution-sim'
$Repo = Join-Path $Base 'publisher'
$KeyFile = Join-Path $Base 'r2-key.json'
$TaskName = 'Primordial Pond - publish live pond'
function Done($m) { Write-Host ''; Write-Host $m; Read-Host 'Press Enter to close'; exit }

Write-Host 'Primordial Pond - connect to Cloudflare R2'
Write-Host 'Copy each value from the Cloudflare page that appeared after you created the R2 API token.'
Write-Host ''
$ep = Read-Host 'Paste the S3 endpoint URL (https://....r2.cloudflarestorage.com), or just the Account ID'
$acct = ($ep -replace '^https?://', '' -replace '\.r2\.cloudflarestorage\.com.*$', '' -replace '\.(eu|fedramp)$', '').Trim()
if ($acct -notmatch '^[0-9a-f]{32}$') { Done "That doesn't look like a Cloudflare account ID (32 letters and numbers). Run this again." }
$kid = (Read-Host 'Paste the Access Key ID').Trim()
$sec = Read-Host 'Paste the Secret Access Key (it will not show as you paste)' -AsSecureString
$secPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)).Trim()
$bucket = (Read-Host 'Bucket name [pond-live]').Trim(); if (-not $bucket) { $bucket = 'pond-live' }
if (-not $kid -or -not $secPlain) { Done 'A key was empty. Run this again.' }

@{ accountId = $acct; accessKeyId = $kid; secretAccessKey = $secPlain; bucket = $bucket } | ConvertTo-Json | Set-Content -Path $KeyFile -Encoding ASCII
try { icacls $KeyFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null } catch {}
Write-Host "Saved the key to $KeyFile (only your Windows account can read it)."

$action   = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + (Join-Path $Repo 'tools\publish-local.ps1') + '"')
$trigger  = New-ScheduledTaskTrigger -Once -At ((Get-Date).AddMinutes(30)) -RepetitionInterval (New-TimeSpan -Minutes 30)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 20) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Force `
  -Description 'Publishes the running Primordial Pond every 30 minutes (Cloudflare R2; GitHub backup every 6 hours). Log: Documents\evolution-sim\publish-log.txt' | Out-Null
Write-Host 'The publishing task now runs every 30 minutes.'

Write-Host ''; Write-Host 'Publishing once now to check it works...'
& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Repo 'tools\publish-local.ps1')
$last = (Get-Content (Join-Path $Base 'publish-log.txt') -Tail 1)
Done ("Last log line: " + $last)
