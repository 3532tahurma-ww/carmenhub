# CarmenHub - draws character portraits with Carmen's anime figure engine (..\Carmen\js\figure.js, 'kyo' style)
# Every profile in stories.json: tools\portrait-auto.js reads the written description, portraits.json (profile id -> fields) overrides it.
# Output: img\p\<id>.webp (face, 256) and <id>-h.webp (waist up, 512). Run tools\build-data.ps1 before (new profiles) and after (cache keys).
# Usage: powershell -ExecutionPolicy Bypass -File tools\build-portraits.ps1 [-Ids a,b | -Missing]   (ASCII only, for Windows PowerShell 5.1.)
param([string[]]$Ids, [switch]$Missing)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$utf8 = New-Object System.Text.UTF8Encoding($false)
$fig = Join-Path (Split-Path $root -Parent) 'Carmen\js\figure.js'
if (-not (Test-Path $fig)) { "figure.js not found: $fig"; exit 2 }
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { 'Microsoft Edge not found.'; exit 2 }
if (-not (Test-Path "$root\data\index.json")) { 'data\index.json missing: run tools\build-data.ps1 first.'; exit 2 }

$dir = "$root\img\p"; [void](New-Item -ItemType Directory -Force $dir)
$work = Join-Path $env:TEMP ('chub-portraits-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
[void](New-Item -ItemType Directory $work)
$have = @(Get-ChildItem "$dir\*-h.webp" | ForEach-Object { $_.BaseName -replace '-h$', '' })
$want = if ($Ids) { '["' + ((($Ids -join ',') -split ',') -join '","') + '"]' } else { 'null' }
$skip = if ($Missing -and $have.Count) { '["' + ($have -join '","') + '"]' } else { '[]' }
[IO.File]::WriteAllText("$work\data.js", "const DB = $([IO.File]::ReadAllText("$root\data\index.json", $utf8));`nconst OVER = $([IO.File]::ReadAllText("$root\portraits.json", $utf8));`nconst WANT = $want, SKIP = $skip;", $utf8)
$page = @'
<!doctype html><meta charset="utf-8"><body>
<script>var Stories = {};</script><script src="__FIG__"></script><script src="data.js"></script><script src="__AUTO__"></script>
<script>
const F = Stories.Fig, err = [], [from, to] = location.hash.slice(1).split('-').map(Number);
F.setStyle('kyo'); F.FRAMES.head = [-107, -78]; F.FRAMES.half = [-109, -57];
// garments with a built-in colour would ignore ours (in this page only)
for (const g of Object.values(F.GARM)) if (g && (g.s === 'dress' || g.s === 'top' || g.k === 'jump')) delete g.c;
// intro paragraphs and relation from the story headers
const info = {};
for (const s of DB.stories) for (const b of String(s.text || '').split('\u{1F469} ').slice(1)) {
  const m = b.match(/^([^,\n]+), (\d+)(?: \u00B7 ([^\n]*))?\n([\s\S]*)/); if (!m) continue;
  const x = info[m[1].trim() + m[2]] ??= { text: '', rels: [] }; if (m[3]) x.rels.push(m[3]); if (x.text.length < 2500) x.text += ' ' + m[4].split('\n\n')[0];
}
const list = DB.profiles.map((p, i) => [p, i]).filter(([p]) => (!WANT || WANT.includes(p.id)) && !SKIP.includes(p.id)).slice(from, to);
const out = (c, size) => { const s = document.createElement('canvas'); s.width = s.height = size; const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, size, size); return s.toDataURL('image/webp', .86); };
for (const [p, i] of list) {
  try {
    const x = info[p.name + p.age] || { text: '', rels: [] };
    const d = mergeDef(AUTO({ ...p, rels: x.rels.slice(0, 3) }, i, x.text), OVER[p.id]);
    const L = F.look({ id: p.id, name: p.name, traits: d.traits, outfit: d.outfit, colors: d.colors, hairFront: d.hairFront });
    if (d.hair) L.hair = d.hair; if (d.eye) L.eye = d.eye; if (d.skin) L.skin = d.skin;
    if ((L.seed + .79) % 4.2 < .2) L.seed += .5; // the engine draws 'drink' at t = .79: not in the middle of a blink
    // adult faces: smaller eyes and a longer face, more so from 40 on; no ahoge
    const old = +p.age >= 40, k = old ? .84 : .9;
    L.aho = false; L.fv.es *= k; L.fv.eh *= k; L.face.cl += old ? 1 : .6;
    if (d.wide) { for (const q of ['ww', 'hw', 'ua', 'fa', 'nk']) L[q] *= d.wide; L.sh *= 1 + (d.wide - 1) * .5; L.face.cw *= 1.04; L.face.jw *= 1.1; }
    for (const [suf, frame, size] of [['', 'head', 256], ['-h', 'half', 512]]) {
      const c = F.portrait(L, { size: size * 2, frame, pose: suf ? d.pose : d.headPose || d.pose, expr: typeof d.expr === 'object' ? F.exprOf(d.expr) : d.expr, scene: d.scene || 'home', night: !!d.night });
      const im = document.createElement('img'); im.dataset.f = p.id + suf; im.setAttribute('src', out(c, size)); document.body.append(im);
    }
  } catch (e) { err.push(p.id + ': ' + e.message); }
}
document.body.insertAdjacentHTML('beforeend', '<pre id=' + 'err>' + err.join('\n') + '</pre><p id=' + 'n>' + list.length + '</p>');
</script>
'@
[IO.File]::WriteAllText("$work\p.html", $page.Replace('__FIG__', ([Uri]$fig).AbsoluteUri).Replace('__AUTO__', ([Uri]"$PSScriptRoot\portrait-auto.js").AbsoluteUri), $utf8)
$code = 0; $total = 0; $step = 40
try {
  for ($a = 0; ; $a += $step) {
    Start-Process $edge -Wait -RedirectStandardOutput "$work\dom.txt" -RedirectStandardError "$work\err.txt" -ArgumentList @('--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions',
      "--user-data-dir=`"$work\profile`"", '--virtual-time-budget=120000', '--dump-dom', "$(([Uri]"$work\p.html").AbsoluteUri)#$a-$($a + $step)")
    $dom = [IO.File]::ReadAllText("$work\dom.txt", $utf8)
    $n = [regex]::Match($dom, '<p id="n">(\d+)</p>')
    if (-not $n.Success) { "  [FAIL] page script stopped (batch $a)"; $code = 1; break }
    $m = [regex]::Matches($dom, 'data-f="([a-z0-9-]+)" src="data:image/webp;base64,([^"]+)"')
    foreach ($x in $m) { [IO.File]::WriteAllBytes("$dir\$($x.Groups[1].Value).webp", [Convert]::FromBase64String($x.Groups[2].Value)) }
    $total += $m.Count / 2
    $e = [regex]::Match($dom, '<pre id="err">([\s\S]*?)</pre>').Groups[1].Value.Trim(); if ($e) { "  [FAIL] $e"; $code = 1 }
    if ([int]$n.Groups[1].Value -lt $step) { break }
  }
  "  $total portraits, img\p $([Math]::Round((Get-ChildItem "$dir\*.webp" | Measure-Object Length -Sum).Sum / 1MB, 1)) MB"
} finally { Start-Sleep -Milliseconds 400; try { Remove-Item -Recurse -Force $work -ErrorAction Stop } catch { } }
exit $code
