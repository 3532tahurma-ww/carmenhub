# CarmenHub: short lookup in stories.json, so the big file never has to be read.
#   kisi.ps1 zehra            person card (name or id): profile, ledger, relations, stories, last hook (several names allowed)
#   kisi.ps1 -Kancalar        open hooks: story hooks nobody follows yet + ledger "sonraki" of the others
#   kisi.ps1 -Ara "metin"     stories whose id / title / summary / tags contain the text ("is this title taken?")
#   kisi.ps1 -Metin <id>      full text of one story; -Son 12 = only the last 12 paragraphs
# Usage: powershell -ExecutionPolicy Bypass -File tools\kisi.ps1 ...     (ASCII only)
[CmdletBinding(PositionalBinding = $false)]
param([Parameter(Position = 0, ValueFromRemainingArguments = $true)][string[]]$Ad, [switch]$Kancalar, [string]$Ara, [string]$Metin, [int]$Son)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$root = Split-Path $PSScriptRoot -Parent
Add-Type -AssemblyName System.Web.Extensions
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue
$d = $js.DeserializeObject([IO.File]::ReadAllText("$root\stories.json", (New-Object System.Text.UTF8Encoding($false))))
$tr = [Globalization.CultureInfo]::GetCultureInfo('tr-TR'); $cmp = $tr.CompareInfo
$loose = [Globalization.CompareOptions]'IgnoreCase, IgnoreNonSpace'
function Test-Has([string]$text, [string]$q) { $cmp.IndexOf($text, $q, $loose) -ge 0 }
$followed = @{}; foreach ($s in $d['stories']) { if ($s['follows']) { $followed[$s['follows']] = $s['id'] } }

# people of a story = names + ages in its first line
function Get-People($s) {
  $head = ([string]$s['text'] -split "`n", 2)[0]
  foreach ($m in [regex]::Matches($head, '(\p{Lu}\p{Ll}+), (\d+)')) { $m.Groups[1].Value + '|' + $m.Groups[2].Value }
}

if ($Metin) {
  $s = $d['stories'] | Where-Object { $_['id'] -eq $Metin }; if (-not $s) { "no story: $Metin"; exit 1 }
  $p = $s['text'] -split "\n\s*\n+"; if ($Son -gt 0) { $p = $p | Select-Object -Last $Son }
  "$($s['title'])  [$($s['id'])]"; ''; $p -join "`n`n"
  exit 0
}
if ($Ara) {
  $hit = @($d['stories'] | Where-Object { Test-Has (@($_['id'], $_['title'], $_['summary'], ($_['tags'] -join ' ')) -join ' | ') $Ara })
  foreach ($s in $hit) { "$($s['date'])  $($s['id'])  $($s['title'])  - $($s['summary'])" }
  "--- $($hit.Count)"
  exit 0
}
if ($Kancalar) {
  $withHook = @{}
  foreach ($s in $d['stories']) {
    if (-not $s['hook']) { continue }
    foreach ($w in Get-People $s) { $withHook[$w] = 1 }
    if (-not $followed.ContainsKey($s['id'])) { "$($s['date'])  $($s['id']): $($s['hook'])" }
  }
  '--- ledger (kisi: sonraki)'
  foreach ($p in $d['profiles']) { if ($p['ledger'] -and $p['ledger']['sonraki'] -and -not $withHook.ContainsKey("$($p['name'])|$($p['age'])")) { "$($p['id']): $($p['ledger']['sonraki'])" } }
  exit 0
}
if (-not $Ad) { Get-Content $PSCommandPath -TotalCount 6; exit 1 }

foreach ($q in $Ad) {
  $found = @($d['profiles'] | Where-Object { $_['id'] -eq $q -or $cmp.Compare($_['name'], $q, $loose) -eq 0 -or ($_['id'] -replace '-\d+$', '') -eq $q })
  if (-not $found.Count) { "no profile: $q"; continue }
  foreach ($p in $found) {
    "== $($p['name']), $($p['age'])  [$($p['id'])]$(if ($p['country']) { '  ' + $p['country'] })  $($p['traits'] -join ', ')"
    "look : $($p['look'])"
    "voice: $($p['voice'])"
    "likes: $(@($p['likes']) -join ', ')"
    if ($p['ledger']) { foreach ($k in $p['ledger'].Keys) { "$k : $($p['ledger'][$k])" } }
    $rel = @($p['rel'] | Where-Object { $_ } | ForEach-Object { "$($_['to']) ($($_['type']))" })
    $rel += @($d['profiles'] | Where-Object { $_['id'] -ne $p['id'] } | ForEach-Object { $o = $_; foreach ($r in @($o['rel'])) { if ($r -and $r['to'] -eq $p['id']) { "$($o['id']) ($($r['type']))" } } })
    if ($rel.Count) { "rel  : $(($rel | Select-Object -Unique) -join ', ')" }
    if ($p['photos']) { "photos: $(@($p['photos']).Count)" }
    $me = "$($p['name'])|$($p['age'])"
    $mine = @($d['stories'] | Where-Object { @(Get-People $_) -contains $me } | Sort-Object { $_['date'] }, { $_['id'] -replace '^\D+', '' })
    "stories ($($mine.Count)):"
    foreach ($s in $mine) { "  $($s['date'])  $($s['id'])  $($s['title'])$(if ($s['series']) { "  [$($s['series']) $($s['part'])]" })" }
    $h = @($mine | Where-Object { $_['hook'] }) | Select-Object -Last 1
    if ($h) { "hook : $($h['hook'])  ($(if ($followed.ContainsKey($h['id'])) { 'closed by ' + $followed[$h['id']] } else { 'OPEN' }), $($h['id']))" }
    ''
  }
}
