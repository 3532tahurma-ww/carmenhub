# CarmenHub: adds a batch of new stories (plus profile/place/glossary changes) to stories.json in one go,
# then runs kalip-kontrol, build-data (data\), Carmen build-hub, bumps both sw.js versions and runs the smoke test.
# Usage: powershell -ExecutionPolicy Bypass -File tools\add-stories.ps1 <batch-dir> [-DryRun] [-NoCheck] [-NoPublish]
# <batch-dir> holds meta.json + one text file per story. Format: CLAUDE.md "Hikaye partisi ekleme".
# Re-running the same batch is safe: it always starts from <batch-dir>\stories.before.json.
param([Parameter(Mandatory = $true)][string]$Dir, [switch]$DryRun, [switch]$NoCheck, [switch]$NoPublish)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$root = Split-Path $PSScriptRoot -Parent
$carmen = Join-Path (Split-Path $root -Parent) 'Carmen'
$path = "$root\stories.json"
$Dir = (Resolve-Path $Dir).Path
$before = "$Dir\stories.before.json"
$doneFile = "$Dir\done.txt"
$enc = New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Web.Extensions
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue
function S($o) { $js.Serialize($o) }

if ((Test-Path $doneFile) -and ((Get-FileHash $path -Algorithm SHA1).Hash -ne (Get-Content $doneFile -Raw).Trim())) {
  throw "stories.json changed after this batch was applied. To apply it again on the current file, delete $before and $doneFile."
}
$base = if (Test-Path $before) { $before } else { $path }
$t = [IO.File]::ReadAllText($base, $enc)
$o0 = $js.DeserializeObject($t)
$m = $js.DeserializeObject([IO.File]::ReadAllText("$Dir\meta.json", $enc))
$date = if ($m['date']) { $m['date'] } else { (Get-Date).ToString('yyyy-MM-dd') }
$app = [IO.File]::ReadAllText("$root\js\data.js", $enc) + [IO.File]::ReadAllText("$root\js\yol.js", $enc)
$md = [IO.File]::ReadAllText("$root\kurallar\etiketler.md", $enc)
$sep = [string][char]0x2014 + ' ' + [char]0x2014

$errs = New-Object System.Collections.ArrayList
$warns = New-Object System.Collections.ArrayList
function Get-Block($name) { $i = $app.IndexOf("const $name = {"); if ($i -lt 0) { return '' }; $app.Substring($i, $app.IndexOf("`n}", $i) - $i) }
$catColor = Get-Block 'CAT_COLOR'; $yolNames = Get-Block 'YOL_NAMES'
$hubCats = ''; $mag = "$carmen\js\app\mag-station.js"; if (Test-Path $mag) { $hubCats = [IO.File]::ReadAllText($mag, $enc) }

$catIds = @{}; foreach ($c in $o0['categories']) { $catIds[$c['id']] = 1 }
$names = @{}; $profIds = @{}; foreach ($p in $o0['profiles']) { $names[$p['name']] = 1; $profIds[$p['id']] = 1 }
foreach ($p in @($m['profiles'])) {
  if (-not $p) { continue }
  if ($profIds.ContainsKey($p['id'])) { [void]$errs.Add("profile exists: $($p['id'])") }
  if ($p['id'] -notmatch '^[a-z]+-\d+$') { [void]$errs.Add("profile id format <ad>-<yas>: $($p['id'])") }
  $names[$p['name']] = 1; $profIds[$p['id']] = 1
}
$placeIds = @{}; foreach ($p in $o0['places']) { $placeIds[$p['id']] = 1 }
foreach ($p in @($m['newPlaces'])) { if ($p) { if ($placeIds.ContainsKey($p['id'])) { [void]$errs.Add("place exists: $($p['id'])") }; $placeIds[$p['id']] = 1 } }
$storyIds = @{}; $titles = @{}
foreach ($s in $o0['stories']) { $storyIds[$s['id']] = 1; $titles[($s['title'] -replace '^\S+\s+', '' -replace ' · .*$', '')] = $s['id'] }
foreach ($s in $m['stories']) {
  if ($storyIds.ContainsKey($s['id'])) { [void]$errs.Add("story id exists: $($s['id'])") }
  $storyIds[$s['id']] = 1
}

foreach ($s in $m['stories']) {
  $id = $s['id']
  if ($id -notmatch '^[a-z]+-[a-z0-9]+-\d{2}$') { [void]$errs.Add("id format <kategori>-<ad>-<sira>: $id") }
  $bare = $s['title'] -replace '^\S+\s+', '' -replace ' · .*$', ''
  if ($titles.ContainsKey($bare)) { [void]$errs.Add("title taken: '$bare' by $($titles[$bare])") } else { $titles[$bare] = $id }
  if ($s['title'] -notmatch ' · .+, \d+$') { [void]$warns.Add("$id title should end with ' · Ad, yas'") }
  if (-not $s['summary'] -or $s['summary'].Length -gt 120) { [void]$errs.Add("$id summary missing or > 120 chars") }
  $cat = $s['cat']
  if (-not $catIds.ContainsKey($cat)) { [void]$errs.Add("$id unknown category $cat") }
  $rxCat = '(?m)[\s{,]' + [regex]::Escape($cat) + '\s*:'
  if ($catColor -notmatch $rxCat) { [void]$errs.Add("$id category $cat missing in js/data.js CAT_COLOR") }
  if ($yolNames -notmatch $rxCat) { [void]$errs.Add("$id category $cat missing in js/yol.js YOL_NAMES") }
  if ($hubCats -and -not $hubCats.Contains($cat)) { [void]$warns.Add("$id category $cat not found in Carmen mag-station.js HUB_CATS") }
  if ($s['follows'] -and -not $storyIds.ContainsKey($s['follows'])) { [void]$errs.Add("$id follows unknown $($s['follows'])") }
  if (-not $s['hook']) { [void]$warns.Add("$id has no hook") }
  foreach ($c in @($s['chars'])) { if (-not $names.ContainsKey($c)) { [void]$errs.Add("$id character '$c' has no profile (add it to meta.profiles)") } }
  foreach ($tg in @($s['tags'])) { if (-not $md.Contains($tg)) { [void]$warns.Add("$id tag '$tg' not in kurallar/etiketler.md") } }
  $f = "$Dir\$($s['file'])"
  if (-not (Test-Path $f)) { [void]$errs.Add("$id file missing: $($s['file'])"); continue }
  $body = [IO.File]::ReadAllText($f, $enc)
  $k = $body.IndexOf($sep)
  if ($k -lt 0) { [void]$errs.Add("$id text has no scene separator"); continue }
  if (-not $s['gloss'] -or $s['gloss'].Count -eq 0) { [void]$errs.Add("$id gloss missing") }
  else { $scene = $body.Substring($k).ToLower(); foreach ($g in $s['gloss'].Keys) { if (-not $scene.Contains($g.ToLower())) { [void]$errs.Add("$id gloss key not in scene: $g") } } }
}
foreach ($p in @($m['places'])) { if ($p -and -not $placeIds.ContainsKey($p['id'])) { [void]$errs.Add("unknown place $($p['id'])") } }
if ($m['update']) { foreach ($k in $m['update'].Keys) { if (-not $profIds.ContainsKey($k)) { [void]$errs.Add("update: unknown profile $k") } } }
if ($m['glossary']) { foreach ($k in $m['glossary'].Keys) { if ($o0['glossary'].ContainsKey($k)) { [void]$errs.Add("glossary term exists: $k") } } }
foreach ($w in $warns) { "UYARI: $w" }
if ($errs.Count) { foreach ($e in $errs) { "HATA: $e" }; throw "$($errs.Count) error(s), nothing written." }

function Get-Section($name, $closer) {
  $a = $script:t.IndexOf("`n  `"$name`": "); if ($a -lt 0) { throw "section $name" }
  $b = $script:t.IndexOf("`n  $closer", $a); if ($b -lt 0) { throw "section end $name" }
  return @($a, $b)
}
function Add-Line($name, $closer, $line) {
  $ab = Get-Section $name $closer
  $script:t = $script:t.Substring(0, $ab[1]) + ",`n    " + $line + $script:t.Substring($ab[1])
}
function Edit-Line($name, $id, $fn) {
  $ab = Get-Section $name ']'
  $rx = [regex]('(?m)^(\s*)(\{\s*"id":\s*"' + [regex]::Escape($id) + '",.*\})(,?)$')
  $mm = $rx.Matches($script:t.Substring($ab[0], $ab[1] - $ab[0])); if ($mm.Count -ne 1) { throw "$name line $id" }
  $obj = $js.DeserializeObject($mm[0].Groups[2].Value)
  & $fn $obj
  $at = $ab[0] + $mm[0].Index
  $script:t = $script:t.Substring(0, $at) + $mm[0].Groups[1].Value + (S $obj) + $mm[0].Groups[3].Value + $script:t.Substring($at + $mm[0].Length)
}

foreach ($p in @($m['profiles'])) { if ($p) { Add-Line 'profiles' ']' (S $p) } }
if ($m['update']) {
  foreach ($prId in $m['update'].Keys) {
    $upd = $m['update'][$prId]
    Edit-Line 'profiles' $prId {
      param($p)
      foreach ($k in @($upd.Keys)) {
        $v = $upd[$k]
        if (($k -eq 'rel' -or $k -eq 'photos') -and $p[$k]) {
          $arr = New-Object System.Collections.ArrayList; $arr.AddRange(@($p[$k]))
          foreach ($x in $v) { if ($k -eq 'rel' -and ($arr | Where-Object { $_['to'] -eq $x['to'] -and $_['type'] -eq $x['type'] })) { continue }; [void]$arr.Add($x) }
          $p[$k] = $arr.ToArray()
        } elseif ($k -eq 'ledger' -and $p['ledger']) {
          foreach ($lk in @($v.Keys)) { if ($null -eq $v[$lk]) { [void]$p['ledger'].Remove($lk) } else { $p['ledger'][$lk] = $v[$lk] } }
        } else { $p[$k] = $v }
      }
    }
  }
}
foreach ($p in @($m['newPlaces'])) { if ($p) { Add-Line 'places' ']' (S $p) } }
foreach ($p in @($m['places'])) {
  if (-not $p) { continue }
  $add = @(); foreach ($x in @($p['stories']) + @($p['story'])) { if ($x) { $add += [string]$x } }
  Edit-Line 'places' $p['id'] {
    param($pl)
    $list = New-Object System.Collections.ArrayList
    foreach ($x in @($pl['stories']) + $add) { if ($x -and -not $list.Contains([string]$x)) { [void]$list.Add([string]$x) } }
    $pl['stories'] = $list.ToArray()
  }
}
if ($m['glossary']) { foreach ($k in $m['glossary'].Keys) { Add-Line 'glossary' '}' ((S $k) + ': ' + (S $m['glossary'][$k])) } }

function Arr($a) { "[`n" + ((@($a) | ForEach-Object { '        ' + (S $_) }) -join ",`n") + "`n      ]" }
$known = 'id', 'cat', 'title', 'chars', 'file', 'follows', 'hook', 'tags', 'summary', 'gloss', 'country', 'city', 'series', 'part'
$blocks = foreach ($s in $m['stories']) {
  $body = [IO.File]::ReadAllText("$Dir\$($s['file'])", $enc).Replace("`r", '').Trim()
  $geo = ''; if ($s['country']) { $geo = "`n      `"country`": $(S $s['country']),`n      `"city`": $(S $s['city'])," }
  $ser = ''; if ($s['series']) { $ser = "`n      `"series`": $(S $s['series']),`n      `"part`": $($s['part'])," }
  $extra = ''; foreach ($k in $s.Keys) { if ($known -notcontains $k) { $extra += "`n      $(S $k): $(S $s[$k])," } }
  "    {`n      `"id`": $(S $s['id']),`n      `"gloss`": $(S $s['gloss']),`n      `"title`": $(S $s['title']),`n      `"category`": $(S $s['cat']),`n      `"characters`": $(Arr $s['chars']),`n      `"tags`": $(Arr $s['tags']),`n      `"summary`": $(S $s['summary']),`n      `"date`": $(S $date),$geo$ser`n      `"follows`": $(S $s['follows']),`n      `"hook`": $(S $s['hook']),$extra`n      `"text`": $(S $body)`n    }"
}
$end = "`n    }`n  ]`n}"
$i = $t.LastIndexOf($end); if ($i -lt 0) { throw 'end anchor' }
$t = $t.Substring(0, $i) + "`n    },`n" + ($blocks -join ",`n") + "`n  ]`n}" + $t.Substring($i + $end.Length)
$o = $js.DeserializeObject($t)
"ok: stories $($o0['stories'].Count) -> $($o['stories'].Count), profiles $($o['profiles'].Count)"
foreach ($s in $m['stories']) { $b = [IO.File]::ReadAllText("$Dir\$($s['file'])", $enc); "  $($s['id']): $(([regex]::Matches($b, '\p{L}+')).Count) words" }
if ($DryRun) { [IO.File]::WriteAllText("$Dir\stories.dryrun.json", $t, $enc); "DryRun: stories.json untouched, result in $Dir\stories.dryrun.json"; return }

if (-not (Test-Path $before)) { Copy-Item $path $before }
[IO.File]::WriteAllText($path, $t, $enc)
$ids = @($m['stories'] | ForEach-Object { $_['id'] })
if (-not $NoCheck) { & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\kalip-kontrol.ps1" @ids }
if (-not $NoPublish) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\build-data.ps1"
  if ($LASTEXITCODE) { throw 'build-data failed' }
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\build-portraits.ps1" -Missing
  if ($LASTEXITCODE) { 'WARNING: build-portraits failed, new characters have no profile picture' }
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\build-covers.ps1" ($ids -join ',')
  if ($LASTEXITCODE) { 'WARNING: build-covers failed, stories without a cover keep the pattern' }
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\build-covers.ps1" -Layers -Missing
  if ($LASTEXITCODE) { 'WARNING: build-covers -Layers failed, new characters have no figure in the player (the cover is shown)' }
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\build-data.ps1"
  if ($LASTEXITCODE) { throw 'build-data failed' }
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$carmen\tools\build-hub.ps1" -Src $path
  if ($LASTEXITCODE) { throw 'build-hub failed' }
  foreach ($f in "$root\sw.js", "$carmen\sw.js") {
    $bytes = [IO.File]::ReadAllBytes($f)
    $e = New-Object System.Text.UTF8Encoding($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB)
    $sw = [IO.File]::ReadAllText($f, $e)
    $vm = [regex]::Match($sw, "(const VERSION = '[^']*?v)(\d+)'"); if (-not $vm.Success) { throw "VERSION in $f" }
    $n = [int]$vm.Groups[2].Value + 1
    [IO.File]::WriteAllText($f, $sw.Substring(0, $vm.Index) + $vm.Groups[1].Value + $n + "'" + $sw.Substring($vm.Index + $vm.Length), $e)
    "$f -> v$n"
  }
}
(Get-FileHash $path -Algorithm SHA1).Hash | Set-Content $doneFile
if (-not $NoPublish) { & powershell -NoProfile -ExecutionPolicy Bypass -File "$root\tools\smoke.ps1" }
