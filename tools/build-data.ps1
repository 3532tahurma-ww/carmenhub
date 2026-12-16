# CarmenHub: builds the files the app loads from stories.json (the source; never edit data\ by hand).
#   data\index.json            everything except story texts; "text" holds only header + intro + photo paragraphs ("lite": true, "wc": word count)
#   data\text\<category>.json  { "<story id>": { text, gloss, other } }, loaded when a story is opened or a full text search runs
# Usage: powershell -ExecutionPolicy Bypass -File tools\build-data.ps1     (add-stories.ps1 runs it by itself; ASCII only)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$enc = New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Web.Extensions
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue
function ConvertTo-Text($o) { [regex]::Replace($js.Serialize($o), '(?<!\\)\\u0027', "'") }
$d = $js.DeserializeObject([IO.File]::ReadAllText("$root\stories.json", $enc))
$dash = [string][char]0x2014; $sep = "`n`n$dash $dash $dash`n`n"
$camera = [char]::ConvertFromUtf32(0x1F4F7) + '{'
New-Item -ItemType Directory -Force "$root\data\text" | Out-Null
$sha = [Security.Cryptography.SHA1]::Create()

# ::new(), not New-Object: a PSObject wrapper breaks Serialize (circular reference)
$byCat = [ordered]@{}
foreach ($s in $d['stories']) {
  $c = $s['category']; if ($c -notmatch '^[a-z]+$') { throw "category id: $c" }
  if (-not $byCat.Contains($c)) { $byCat[$c] = [System.Collections.Generic.Dictionary[string,object]]::new() }
  if (-not $s['text']) { continue }
  $full = [System.Collections.Generic.Dictionary[string,object]]::new()
  foreach ($k in 'text', 'gloss', 'other') { if ($s[$k]) { $full[$k] = $s[$k]; [void]$s.Remove($k) } }
  $byCat[$c][$s['id']] = $full
  $t = $full['text']; $i = $t.IndexOf($sep)
  [string]$stub = if ($i -ge 0) { $t.Substring(0, $i) + $sep } else { $t.Substring(0, [Math]::Max(0, $t.IndexOf("`n"))) + "`n`n" }
  foreach ($p in [regex]::Split($t, "\n\s*\n+")) { if ($p.Trim().StartsWith($camera, [StringComparison]::Ordinal)) { $stub += $p.Trim() + "`n`n" } }
  $s['text'] = $stub
  $s['wc'] = [regex]::Matches($t, '\S+').Count
  $s['lite'] = $true
}
$files = [System.Collections.Generic.Dictionary[string,object]]::new()
foreach ($c in $byCat.Keys) {
  $json = ConvertTo-Text $byCat[$c]
  [IO.File]::WriteAllText("$root\data\text\$c.json", $json, $enc)
  $files[$c] = ([BitConverter]::ToString($sha.ComputeHash($enc.GetBytes($json))) -replace '-', '').Substring(0, 10).ToLower()
}
$d['files'] = $files
# portraits drawn by tools\build-portraits.ps1: profile id -> short hash (cache key)
$pics = [System.Collections.Generic.Dictionary[string,object]]::new()
foreach ($f in Get-ChildItem "$root\img\p\*.webp" -ErrorAction SilentlyContinue) { if ($f.BaseName -notmatch '-h$') { $pics[$f.BaseName] = ([BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($f.FullName))) -replace '-', '').Substring(0, 8).ToLower() } }
$d['portraits'] = $pics
# story covers drawn by tools\build-covers.ps1: story id -> short hash
$covers = [System.Collections.Generic.Dictionary[string,object]]::new()
foreach ($f in Get-ChildItem "$root\img\c\*.webp" -ErrorAction SilentlyContinue) { $covers[$f.BaseName] = ([BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($f.FullName))) -replace '-', '').Substring(0, 8).ToLower() }
$d['covers'] = $covers
# player stage (build-covers.ps1 -Layers): cutouts by profile id, backgrounds by place-d|n
$figs = [System.Collections.Generic.Dictionary[string,object]]::new()
foreach ($f in Get-ChildItem "$root\img\f\*-c.webp" -ErrorAction SilentlyContinue) { $figs[($f.BaseName -replace '-c$', '')] = ([BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($f.FullName))) -replace '-', '').Substring(0, 8).ToLower() }
$d['figs'] = $figs
$bgs = [System.Collections.Generic.Dictionary[string,object]]::new()
foreach ($f in Get-ChildItem "$root\img\b\*.webp" -ErrorAction SilentlyContinue) { $bgs[$f.BaseName] = ([BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($f.FullName))) -replace '-', '').Substring(0, 8).ToLower() }
$d['bgs'] = $bgs
[IO.File]::WriteAllText("$root\data\index.json", (ConvertTo-Text $d), $enc)
$sum = (Get-ChildItem "$root\data\text\*.json" | Measure-Object Length -Sum).Sum
"data: index.json $([Math]::Round((Get-Item "$root\data\index.json").Length / 1KB)) KB, $($files.Count) text files $([Math]::Round($sum / 1KB)) KB"
