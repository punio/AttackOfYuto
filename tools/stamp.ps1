# Run after changing any file in css, js or img (before publishing).
# Lists img\*.png in js\art.js and gives every part a number made from its contents (?v=...).
$ErrorActionPreference = 'Stop'
$site = Split-Path $PSScriptRoot
$utf8 = New-Object Text.UTF8Encoding $false
$sha = [Security.Cryptography.SHA256]::Create()
function Get-Stamp($path) {
  $bytes = [IO.File]::ReadAllBytes($path)
  if ($path -notlike '*.png') { $bytes = $utf8.GetBytes($utf8.GetString($bytes).Replace("`r`n", "`n")) }
  -join ($sha.ComputeHash($bytes)[0..4] | ForEach-Object { $_.ToString('x2') })
}
function Save-IfChanged($path, $text) {
  if (-not (Test-Path $path) -or [IO.File]::ReadAllText($path) -cne $text) {
    [IO.File]::WriteAllText($path, $text, $utf8)
    Write-Output "updated $(Split-Path $path -Leaf)"
  }
}
$rows = Get-ChildItem "$site\img\*.png" | Sort-Object Name | ForEach-Object { "'$($_.BaseName)':'img/$($_.Name)?v=$(Get-Stamp $_.FullName)'," }
Save-IfChanged "$site\js\art.js" ("// Made by tools/stamp.ps1. Do not edit.`nconst ART={`n" + ($rows -join "`n") + "`n};`n")
foreach ($file in Get-ChildItem "$site\*.html") {
  $page = [IO.File]::ReadAllText($file.FullName)
  $new = [regex]::Replace($page, '(?<=(?:src|href)=")((?:js|css|img)/[\w-]+\.(?:js|css|png))(?:\?v=\w+)?(?=")', [Text.RegularExpressions.MatchEvaluator]{
    param($m) $m.Groups[1].Value + '?v=' + (Get-Stamp "$site\$($m.Groups[1].Value)") })
  Save-IfChanged $file.FullName $new
}
