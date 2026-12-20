# CarmenHub - draws story covers with Carmen's anime figure engine (..\Carmen\js\figure.js, 'kyo' style)
# Characters look as in their portraits (portrait-auto.js + portraits.json); cover-auto.js picks the scene, covers.json (story id -> scene, night, pose, expr) overrides it (also outfit, colors).
# Output: img\c\<story id>.webp (960x540). Run tools\build-data.ps1 before.
# -Layers: the player's stage instead of covers: img\b\<place>-d|n.webp (1280x720) and img\f\<profile id>-c|g|s|y|b.webp (transparent, calm / laughing / surprised / shy / blink overlay); -Ids are profile ids then.
# Usage: powershell -ExecutionPolicy Bypass -File tools\build-covers.ps1 [-Layers] [-Ids a,b | -Missing]   (ASCII only, for Windows PowerShell 5.1.)
param([string[]]$Ids, [switch]$Missing, [switch]$Layers)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$utf8 = New-Object System.Text.UTF8Encoding($false)
$fig = Join-Path (Split-Path $root -Parent) 'Carmen\js\figure.js'
if (-not (Test-Path $fig)) { "figure.js not found: $fig"; exit 2 }
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { 'Microsoft Edge not found.'; exit 2 }
if (-not (Test-Path "$root\data\index.json")) { 'data\index.json missing: run tools\build-data.ps1 first.'; exit 2 }

# the page gets a copy of the engine that also exports its scene and light steps; Carmen itself stays untouched
$src = [IO.File]::ReadAllText($fig, $utf8); $exp = 'return { draw, look, poseOf,'
if ($src.IndexOf($exp) -lt 0) { 'figure.js: export line not found, update $exp in this script.'; exit 2 }
$dir = if ($Layers) { "$root\img\f" } else { "$root\img\c" }; foreach ($x in 'c', 'f', 'b') { [void](New-Item -ItemType Directory -Force "$root\img\$x") }
$work = Join-Path $env:TEMP ('chub-covers-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
[void](New-Item -ItemType Directory $work)
[IO.File]::WriteAllText("$work\figure.js", $src.Replace($exp, 'return { scene, sceneLight, draw, look, poseOf,'), $utf8)
$have = @(Get-ChildItem "$dir\*.webp" | Where-Object { -not $Layers -or $_.BaseName -match '-b$' } | ForEach-Object { if ($Layers) { $_.BaseName -replace '-b$', '' } else { $_.BaseName } })
$want = if ($Ids) { '["' + ((($Ids -join ',') -split ',') -join '","') + '"]' } else { 'null' }
$skip = if ($Missing -and $have.Count) { '["' + ($have -join '","') + '"]' } else { '[]' }
$over = if (Test-Path "$root\covers.json") { [IO.File]::ReadAllText("$root\covers.json", $utf8) } else { '{}' }
$texts = (Get-ChildItem "$root\data\text\*.json" | ForEach-Object { [IO.File]::ReadAllText($_.FullName, $utf8) }) -join ','
$colors = [regex]::Match([IO.File]::ReadAllText("$root\js\data.js", $utf8), 'const CAT_COLOR = \{[\s\S]*?\};').Value
[IO.File]::WriteAllText("$work\data.js", "const DB = $([IO.File]::ReadAllText("$root\data\index.json", $utf8));`nconst POVER = $([IO.File]::ReadAllText("$root\portraits.json", $utf8)), COVER_OVER = $over;`nconst TXT = Object.assign({}, $texts);`nconst WANT = $want, SKIP = $skip, LAYERS = $(if ($Layers) { 'true' } else { 'false' });`n$colors", $utf8)
Copy-Item "$root\js\scenes.js", "$PSScriptRoot\portrait-auto.js", "$PSScriptRoot\cover-auto.js" $work # a long run is not affected by edits
$page = @'
<!doctype html><meta charset="utf-8"><body>
<script>var Stories = {};</script><script src="figure.js"></script><script src="data.js"></script><script src="__PLACES__"></script><script src="__AUTO__"></script><script src="__COVER__"></script>
<script>
const F = Stories.Fig, err = [], log = [], [from, to] = location.hash.slice(1).split('-').map(Number);
F.setStyle('kyo');
for (const g of Object.values(F.GARM)) if (g && (g.s === 'dress' || g.s === 'top' || g.k === 'jump')) delete g.c;
const textOf = s => TXT[s.id]?.text || s.text || '', heads = t => t.split('\u{1F469} ').slice(1).map(b => b.match(/^([^,\n]+), (\d+)(?: \u00B7 ([^\n]*))?\n([\s\S]*)/)).filter(Boolean);
const info = {};
for (const s of DB.stories) for (const m of heads(textOf(s))) {
  const x = info[m[1].trim() + m[2]] ??= { text: '', rels: [] }; if (m[3]) x.rels.push(m[3]); if (x.text.length < 2500) x.text += ' ' + m[4].split('\n\n')[0];
}
// same steps as build-portraits.ps1, so the face matches the portrait
function figureOf(p, c) {
  const i = DB.profiles.indexOf(p), x = info[p.name + p.age] || { text: '', rels: [] };
  const d = mergeDef(AUTO({ ...p, rels: x.rels.slice(0, 3) }, i, x.text), POVER[p.id]);
  d.outfit = c.outfit || POVER[p.id]?.outfit || COVER.wear(c.scene, p.id) || d.outfit; d.colors = c.colors || d.colors;
  const L = F.look({ id: p.id, name: p.name, traits: d.traits, outfit: d.outfit, colors: d.colors, hairFront: d.hairFront });
  if (d.hair) L.hair = d.hair; if (d.eye) L.eye = d.eye; if (d.skin) L.skin = d.skin;
  while ((L.seed + 2) % 4.2 < .25) L.seed += .5; // t = 2: not in the middle of a blink
  const old = +p.age >= 40, k = old ? .84 : .9;
  L.aho = false; L.fv.es *= k; L.fv.eh *= k; L.face.cl += old ? 1 : .6;
  if (d.wide) { for (const q of ['ww', 'hw', 'ua', 'fa', 'nk']) L[q] *= d.wide; L.sh *= 1 + (d.wide - 1) * .5; L.face.cw *= 1.04; L.face.jw *= 1.1; }
  return { L, d };
}
// ages come from the head lines, also "A, 29, B, 30 ve C, 31" (several characters on one line)
const agesOf = t => { const a = {}; for (const b of t.split('\u{1F469} ').slice(1)) for (const m of b.split('\n')[0].split(' \u00B7 ')[0].matchAll(/([^,]+), (\d+)(?:, | ve |$)/g)) a[m[1].trim()] ??= +m[2]; return a; };
const castOf = (s, t) => { const a = agesOf(t); return (s.characters || []).map(n => DB.profiles.find(p => p.name === n && +p.age === a[n]) || DB.profiles.find(p => p.name === n)).filter(Boolean); };
const put = (f, cv, q) => { const im = document.createElement('img'); im.dataset.f = f; im.setAttribute('src', cv.toDataURL('image/webp', q)); document.body.append(im); };
const list = (LAYERS ? DB.profiles.filter(p => DB.stories.some(s => (s.characters || []).includes(p.name))) : DB.stories).filter(s => (!WANT || WANT.includes(s.id)) && !SKIP.includes(s.id)).slice(from, to);
if (LAYERS && !from && !WANT && !SKIP.length) for (const k of Object.keys(SC_PLACES)) for (const n of [0, 1]) put('b/' + k + '-' + (n ? 'n' : 'd'), COVER.place(F, k, !!n, 1280), .82);
if (LAYERS) for (const p of list) {
  try { for (const [x, cv] of Object.entries(COVER.cutouts(F, figureOf(p, {}), p.id))) put('f/' + p.id + '-' + x, cv, .84); log.push(p.id); } catch (e) { err.push(p.id + ': ' + e.message); }
}
else for (const s of list) {
  try {
    const text = textOf(s), cast = castOf(s, text).slice(0, 3);
    if (!cast.length) throw new Error('no character profile');
    const c = COVER.pick(s, text, COVER_OVER[s.id]); c.scene = c.scene || figureOf(cast[0], {}).d.scene || 'home';
    const color = DB.categories.find(x => x.id === s.category)?.color || CAT_COLOR[s.category] || '#444444';
    const big = COVER.draw(F, cast.map(p => figureOf(p, c)), c, color, 1280), o = document.createElement('canvas'); o.width = 960; o.height = 540;
    const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, 960, 540); put('c/' + s.id, o, .82);
    log.push([s.id, c.scene, c.night ? 'night' : 'day', c.pose, cast.length].join(' '));
  } catch (e) { err.push(s.id + ': ' + e.message); }
}
document.body.insertAdjacentHTML('beforeend', '<pre id=' + 'err>' + err.join('\n') + '</pre><pre id=' + 'log>' + log.join('\n') + '</pre><p id=' + 'n>' + list.length + '</p>');
</script>
'@
[IO.File]::WriteAllText("$work\p.html", $page.Replace('__PLACES__', 'scenes.js').Replace('__AUTO__', 'portrait-auto.js').Replace('__COVER__', 'cover-auto.js'), $utf8)
$code = 0; $total = 0; $step = if ($Layers) { 12 } else { 30 }
try {
  for ($a = 0; ; $a += $step) {
    Start-Process $edge -Wait -RedirectStandardOutput "$work\dom.txt" -RedirectStandardError "$work\err.txt" -ArgumentList @('--headless=new', '--no-first-run', '--disable-extensions',
      "--user-data-dir=`"$work\profile`"", '--virtual-time-budget=120000', '--dump-dom', "$(([Uri]"$work\p.html").AbsoluteUri)#$a-$($a + $step)")
    $dom = [IO.File]::ReadAllText("$work\dom.txt", $utf8)
    $n = [regex]::Match($dom, '<p id="n">(\d+)</p>')
    if (-not $n.Success) { "  [FAIL] page script stopped (batch $a)"; $code = 1; break }
    $m = [regex]::Matches($dom, 'data-f="([^"]+)" src="data:image/webp;base64,([^"]+)"')
    foreach ($x in $m) { $f = "$root\img\$($x.Groups[1].Value.Replace('/', '\')).webp"; if ($Missing -and (Test-Path $f)) { continue }; [IO.File]::WriteAllBytes($f, [Convert]::FromBase64String($x.Groups[2].Value)) } # -Missing never replaces a file
    $total += $m.Count
    $e = [regex]::Match($dom, '<pre id="err">([\s\S]*?)</pre>').Groups[1].Value.Trim(); if ($e) { "  [FAIL] $e"; $code = 1 }
    if ($Ids) { [regex]::Match($dom, '<pre id="log">([\s\S]*?)</pre>').Groups[1].Value }
    if ([int]$n.Groups[1].Value -lt $step) { break }
  }
  "  $total images, $(Split-Path $dir -Leaf) $([Math]::Round((Get-ChildItem "$dir\*.webp" | Measure-Object Length -Sum).Sum / 1MB, 2)) MB"
} finally { Start-Sleep -Milliseconds 400; try { Remove-Item -Recurse -Force $work -ErrorAction Stop } catch { } }
exit $code
