# CarmenHub - headless smoke test (throwaway Edge profile + local web server, real data is only read)
#   1. boot   : JS errors while the app starts, story count equals stories.json
#   2. pages  : every screen opens without errors, is not empty, shows no undefined / NaN / [object
#   3. search : a word found only deep inside a story text must find that story
#   4. reader : opens sample stories (-All: every story) and compares the text with stories.json
#   5. files that failed to load
# Usage: powershell -ExecutionPolicy Bypass -File tools\smoke.ps1 [-All | -Ids <id>] [-Shot <out.png> [-Page '#/yol'] [-Looks kor,picker]]  (-Looks: one <out>-<look>.png per look, 'picker' = the look sheet)
#   -Only pages,fresh,looks,journey,search,sounds,watch,reader: just these parts (each run has its own browser, so parts can run side by side)
# Exit code 0 = clean, 1 = something to look at, 2 = could not run. (ASCII only, for Windows PowerShell 5.1.)
param([switch]$All, [string[]]$Ids, [string]$Shot, [string]$Page = '#/', [string]$Looks, [string]$JsFile, [string]$Only)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$root = Split-Path $PSScriptRoot -Parent
$utf8 = New-Object System.Text.UTF8Encoding($false)
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { 'Microsoft Edge not found.'; exit 2 }

# --- local static server (fetch does not work on file://) ---
$probe = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, 0); $probe.Start(); $port = $probe.LocalEndpoint.Port; $probe.Stop()
$listener = New-Object Net.HttpListener; $listener.Prefixes.Add("http://localhost:$port/"); $listener.Start()
$srv = [PowerShell]::Create().AddScript({
  param($listener, $root)
  $mime = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.png' = 'image/png'; '.md' = 'text/plain; charset=utf-8' }
  while ($listener.IsListening) {
    try { $c = $listener.GetContext() } catch { break }
    try {
      $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if (-not $rel) { $rel = 'index.html' }
      $f = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
      if ($f.StartsWith($root + '\') -and [IO.File]::Exists($f)) {
        $b = [IO.File]::ReadAllBytes($f); $c.Response.ContentType = $mime[[IO.Path]::GetExtension($f)]
        $c.Response.ContentLength64 = $b.Length; $c.Response.OutputStream.Write($b, 0, $b.Length)
      } else { $c.Response.StatusCode = 404 }
    } catch { } finally { try { $c.Response.Close() } catch { } }
  }
}).AddArgument($listener).AddArgument($root)
[void]$srv.BeginInvoke()

$udd = Join-Path $env:TEMP ('chub-smoke-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $udd | Out-Null
$proc = Start-Process $edge -PassThru -ArgumentList @('--headless=new', '--remote-debugging-port=0', "--user-data-dir=`"$udd`"", '--window-size=492,900',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank')
$ws = $null; $script:nextId = 0; $script:rx = $null; $script:buf = New-Object byte[] 1048576
$script:errs = New-Object System.Collections.ArrayList; $script:net = @{}; $script:at = 'boot'

function Get-DevToolsUrl {
  $f = Join-Path $udd 'DevToolsActivePort'
  for ($i = 0; $i -lt 100; $i++) { if (Test-Path $f) { $p = (Get-Content $f -TotalCount 1); if ($p) { break } }; Start-Sleep -Milliseconds 100 }
  if (-not $p) { throw 'Edge did not open a DevTools port.' }
  for ($i = 0; $i -lt 50; $i++) {
    try { $t = Invoke-RestMethod "http://127.0.0.1:$p/json/list" -UseBasicParsing; $pg = @($t | Where-Object { $_.type -eq 'page' })[0]; if ($pg) { return $pg.webSocketDebuggerUrl } } catch { }
    Start-Sleep -Milliseconds 100
  }
  throw 'No page target in Edge.'
}
function Read-Message([int]$ms) {
  $sb = New-Object IO.MemoryStream
  while ($true) {
    if (-not $script:rx) { $script:rx = $ws.ReceiveAsync((New-Object ArraySegment[byte] -ArgumentList (, $script:buf)), [Threading.CancellationToken]::None) }
    if (-not $script:rx.Wait($ms)) { return $null }
    $r = $script:rx.Result; $script:rx = $null
    $sb.Write($script:buf, 0, $r.Count)
    if ($r.EndOfMessage) { break }
  }
  return ($utf8.GetString($sb.ToArray()) | ConvertFrom-Json)
}
function Add-Event($m) {
  switch ($m.method) {
    'Runtime.exceptionThrown' {
      $d = $m.params.exceptionDetails
      $t = if ($d.exception -and $d.exception.description) { ($d.exception.description -split "`n")[0] } else { $d.text }
      if ($d.url) { $t += ' (' + ($d.url -split '/')[-1] + ':' + ($d.lineNumber + 1) + ')' }
      [void]$script:errs.Add("$($script:at): $t")
    }
    'Log.entryAdded' { $e = $m.params.entry; if ($e.level -eq 'error' -and $e.source -eq 'network' -and $e.url -and $e.url -notmatch 'favicon') { $script:net[$e.url] = 1 } }
  }
}
function Invoke-Cdp([string]$method, $params = @{}, [int]$timeoutMs = 60000) {
  $id = ++$script:nextId
  $bytes = $utf8.GetBytes((@{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 10 -Compress))
  $ws.SendAsync((New-Object ArraySegment[byte] -ArgumentList (, $bytes)), [Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).Wait()
  $end = [DateTime]::Now.AddMilliseconds($timeoutMs)
  while ([DateTime]::Now -lt $end) {
    $m = Read-Message 500
    if (-not $m) { continue }
    if ($m.id -eq $id) { if ($m.error) { throw "$method : $($m.error.message)" }; return $m.result }
    if ($m.method) { Add-Event $m }
  }
  throw "$method timed out"
}
function Invoke-Js([string]$expr, [int]$timeoutMs = 60000) {
  $r = Invoke-Cdp 'Runtime.evaluate' @{ expression = $expr; returnByValue = $true; awaitPromise = $true } $timeoutMs
  if ($r.exceptionDetails) { throw ('page JS: ' + $r.exceptionDetails.exception.description) }
  return $r.result.value
}

# helpers inside the page: T = source data, go(hash, ready), bad(text)
$helpers = @'
window.SM = {
  wait: ms => new Promise(r => setTimeout(r, ms)),
  until: async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) {} await SM.wait(20); } return false; },
  bad: t => (t.match(/.{0,30}(undefined|\bNaN\b|\[object ).{0,30}/) || [''])[0],
  flat: t => t.replace(/[^\p{L}]+/gu, ''),
  async page(h) {
    const v = document.querySelector('#view'); v.innerHTML = '';
    if (location.hash === h) location.hash = '#/x'; await SM.wait(30);
    v.innerHTML = ''; location.hash = h;
    const ok = await SM.until(() => v.innerText.trim().length > 20);
    await SM.wait(150);
    return !ok ? 'empty page' : SM.bad(v.innerText) ? 'broken text: ' + SM.bad(v.innerText) : '';
  },
  async read(s) {
    await SM.wait(60); // Chromium drops hash changes above about 200 per 10 s
    const v = document.querySelector('#view'); v.innerHTML = ''; location.hash = '#/r/' + encodeURIComponent(s.id);
    const want = SM.flat(s.text.split('\n\n').filter(x => !x.startsWith('\u{1F4F7}')).pop()).slice(-40);
    const steps = /[\u{1F7E9}⬜]{2,}$/mu.test(s.text);
    const ok = await SM.until(() => { const b = v.querySelector('#rbody'); return b && (steps ? b.textContent.length > 200 : SM.flat(b.textContent).includes(want)); });
    if (!ok) { const b = v.querySelector('#rbody'); return 'text does not match stories.json; want ...' + want + ' got ...' + (b ? SM.flat(b.textContent).slice(-60) : 'no reader'); }
    if (Object.keys(s.gloss || {}).length && !steps && !v.querySelector('#rbody .gl')) return 'no detail (gloss) links';
    return SM.bad(v.innerText) ? 'broken text: ' + SM.bad(v.innerText) : '';
  }
};
fetch('stories.json').then(r => r.json()).then(d => { SM.T = d; return d.stories.length; })
'@

$fail = 0; $t0 = Get-Date
$parts = 'pages', 'fresh', 'looks', 'journey', 'search', 'sounds', 'watch', 'reader'
$run = if ($Only) { $Only -split '[,\s]+' } else { $parts }
if ($run | Where-Object { $parts -notcontains $_ }) { "Unknown part in -Only: $Only"; $run = @(); $fail = 2 }
function Show-Result([string]$name, $bad, [string]$okText) {
  $bad = @($bad | Where-Object { $_ })
  if ($bad.Count) { $script:fail = 1; "  [FAIL] ${name}: $($bad.Count)"; $bad | Select-Object -First 12 | ForEach-Object { "      $_" } } else { "  [ OK ] ${name}: $okText" }
}
try {
  $ws = New-Object Net.WebSockets.ClientWebSocket
  $ws.ConnectAsync([Uri](Get-DevToolsUrl), [Threading.CancellationToken]::None).Wait()
  [void](Invoke-Cdp 'Runtime.enable'); [void](Invoke-Cdp 'Log.enable'); [void](Invoke-Cdp 'Page.enable')
  [void](Invoke-Cdp 'Page.addScriptToEvaluateOnNewDocument' @{ source = "try{localStorage.setItem('ch.adult','true')}catch(e){}" })
  [void](Invoke-Cdp 'Page.navigate' @{ url = "http://localhost:$port/index.html$Page" })
  Start-Sleep -Milliseconds 800
  $n = Invoke-Js $helpers
  $up = Invoke-Js "SM.until(()=>!document.querySelector('#view .sk-hero')&&document.querySelector('#view').innerText.trim().length>20,30000)"
  $boot = @(); if (-not $up) { $boot += 'home page did not render in 30 s' }

  if ($Shot) {
    [void](Invoke-Js "(document.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important;transition:none!important}</style>'),SM.wait(700))")
    if ($JsFile) { [void](Invoke-Js ([IO.File]::ReadAllText($JsFile, $utf8))) } # page script that prepares the screen
    foreach ($k in @(if ($Looks) { $Looks -split ',' } else { '' })) {
      $out = $Shot
      if ($k) { $out = $Shot -replace '\.png$', "-$k.png"; [void](Invoke-Js $(if ($k -eq 'picker') { "(document.querySelector('#theme').click(),SM.wait(300))" } else { "(applyTheme('$k'),SM.wait(150))" })) }
      $png = (Invoke-Cdp 'Page.captureScreenshot' @{ format = 'png' }).data
      [IO.File]::WriteAllBytes($out, [Convert]::FromBase64String($png)); "  screenshot: $out"
    }
  } else {
    $script:at = 'boot'
    $ms = Invoke-Js "Math.round(performance.getEntriesByType('resource').filter(e=>/\.(json|js|css)/.test(e.name)&&!/\/stories\.json/.test(e.name)).reduce((a,e)=>a+e.encodedBodySize,0)/1024)"
    Show-Result 'boot' ($boot + @($script:errs)) "$n stories in stories.json, $ms KB loaded at start"; $script:errs.Clear()

    if ($run -contains 'pages') {
    $pages = Invoke-Js @'
[ '#/', '#/yeni', '#/cats', '#/people', '#/yol', '#/favs', '#/history', '#/lists', '#/quotes', '#/moments', '#/lib', '#/later', '#/subs', '#/y/kitchen', '#/stats', '#/sesler', '#/more', '#/import', '#/health', '#/hooks', '#/rec', '#/idea',
  ...SM.T.profiles.slice(0, 3).concat(SM.T.profiles.filter(p => p.photos).slice(0, 2), SM.T.profiles.slice(-2)).map(p => '#/p/' + p.id),
  ...(SM.T.countries || []).map(c => '#/c/' + c.id), ...(SM.T.themes || []).map(t => '#/t/' + t.id), ...(SM.T.places || []).map(m => '#/m/' + m.id) ]
'@
    $bad = @(); foreach ($h in $pages) { $script:at = $h; $r = Invoke-Js "SM.page('$h')"; if ($r) { $bad += "${h}: $r" } }
    Show-Result 'pages' ($bad + @($script:errs)) "$(@($pages).Count) screens"; $script:errs.Clear()
    }

    if ($run -contains 'fresh') {
    $script:at = 'fresh'
    $r = Invoke-Js @'
(async () => {
  const bad = [], was = LS.get('nw', null), go = async h => { location.hash = h; await SM.wait(150); }, n = () => document.querySelectorAll('#view .card').length;
  const all = allStories(), D = nwData(progress());
  if (!D.list.length || D.list.some((s, i) => i && s.date > D.list[i - 1].date)) bad.push('list is empty or not sorted');
  for (const k of Object.keys(NW_KINDS)) {
    nwKind = k; await go('#/people'); await go('#/yeni'); if (n() !== D.of[k].length) bad.push('#/yeni ' + k + ': ' + n() + ' cards, expected ' + D.of[k].length);
  }
  nwKind = 'all'; await go('#/');
  const want = Math.min(12, D.list.length - 1), shown = () => document.querySelectorAll('#view .nw .shelf .card').length;
  if (shown() !== want) bad.push('home shows ' + shown() + ' of ' + want);
  for (const k of Object.keys(NW_KINDS)) { const b = document.querySelector('#view .nw [data-nw="' + k + '"]'); if (!b) continue; b.click(); if (document.querySelector('#view .nw .chip.on')?.dataset.nw !== k || SM.bad(document.querySelector('#view .nw').innerText)) bad.push('home filter ' + k); }
  // a new night: only the video that was unknown last night counts as new
  const last = D.list[0].id; LS.set('nw', { day: '2000-01-01', base: [], ids: all.map(s => s.id).filter(x => x !== last) }); nwFreshC = null;
  const f = [...nwFresh()]; if (f.length !== 1 || f[0] !== last) bad.push('new since last visit: ' + f.length);
  nwFreshC = null; nwKind = 'all'; LS.set('nw', was); await go('#/');
  return { bad, info: D.list.length + ' videos, ' + D.of.face.length + ' with new faces, ' + D.of.next.length + ' sequels' };
})()
'@
    Show-Result 'fresh' (@($r.bad) + @($script:errs)) $r.info; $script:errs.Clear()
    }

    if ($run -contains 'looks') {
    $script:at = 'looks'
    $r = Invoke-Js @'
(async () => {
  const bad = [], was = LS.get('theme', 'dark'), ks = Object.keys(THEMES), de = document.documentElement;
  const lum = h => { const c = h.trim().replace('#', ''), f = c.length === 3 ? [...c].map(x => x + x).join('') : c, v = [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  document.querySelector('#theme').click();
  const tiles = () => [...document.querySelectorAll('.look-card [data-look]')];
  if (tiles().length !== ks.length) bad.push('picker shows ' + tiles().length + ' of ' + ks.length);
  for (const k of ks) {
    tiles().find(x => x.dataset.look === k)?.click();
    if (de.dataset.theme !== k) { bad.push(k + ' is not applied'); continue; }
    if (tiles().filter(x => x.classList.contains('on')).map(x => x.dataset.look).join() !== k) bad.push(k + ' is not marked');
    const g = n => getComputedStyle(de).getPropertyValue(n), n = ratio(g('--text'), g('--card'));
    if (n < 4.5) bad.push(k + ': text contrast ' + n.toFixed(1));
  }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  if (!await SM.until(() => !document.querySelector('.look-card'), 2000)) bad.push('picker does not close');
  LS.set('theme', was); applyTheme(was);
  return { bad, info: ks.length + ' looks, picker' };
})()
'@
    Show-Result 'looks' (@($r.bad) + @($script:errs)) $r.info; $script:errs.Clear()
    }

    if ($run -contains 'journey') {
    $script:at = 'journey'
    $r = Invoke-Js @'
(() => {
  const bad = [], keep = LS.get('yol', null), all = allStories(), pid = s => peopleOf(s).map(q => q.id), news = new Set(all.filter(isNewS).map(s => s.id));
  const check = (c, Y, tag) => {
    const l = c.tasks.map(t => byId(t.id)), nw = l.filter(s => news.has(s.id)), at = id => l.findIndex(s => s.id === id), before = new Set(Y.done.flatMap(d => d.tasks.map(t => t.id)));
    if (l.length !== YOL_MAX) bad.push(tag + ': ' + l.length + ' tasks');
    if (nw.length > YOL_NEW) bad.push(tag + ': ' + nw.length + ' new videos');
    const w = nw.flatMap(pid); if (new Set(w).size !== w.length) bad.push(tag + ': same woman twice');
    l.forEach((s, i) => {
      if (s.follows && byId(s.follows) && !before.has(s.follows) && !isRead(progress(), s.follows) && !(at(s.follows) >= 0 && at(s.follows) < i)) bad.push(tag + ': ' + s.id + ' before ' + s.follows);
      if (before.has(s.id)) bad.push(tag + ': repeated ' + s.id);
    });
  };
  let most = 0;
  for (const seed of [1, 77, 4242]) {
    const Y = { seed, done: [], cur: null, queue: [], acks: [] }, left = () => { const u = yolState(Y).placed; return [...news].filter(id => !u.has(id)).length; };
    yolIntake(Y); const miss = [...news].filter(id => !Y.queue.some(t => t.id === id)); if (miss.length) bad.push('never queued: ' + miss.join(' ')); Y.cur = yolMake(Y);
    let k = 1;
    for (; k <= 15; k++) { check(Y.cur, Y, 'seed ' + seed + ' ch ' + k); if (!left()) break; Y.done.push(Y.cur); Y.cur = null; yolIntake(Y); Y.cur = yolMake(Y); }
    if (news.size <= 15 && left()) bad.push('seed ' + seed + ': ' + left() + ' new videos never placed');
    most = Math.max(most, Math.min(k, 15));
  }
  // old layout: chapter 2 full of new videos, one of them skipped -> rebuilt; finished chapter and skip stay
  const O = { seed: 5, done: [], cur: null, queue: [], acks: [], seen: all.map(s => s.id) };
  O.done.push(yolMake(O)); const d0 = JSON.stringify(O.done), used = new Set(O.done[0].tasks.map(t => t.id));
  const n4 = [...news].filter(id => !byId(id).follows && !used.has(id)).slice(0, 4);
  O.cur = { n: 2, tasks: n4.map(id => ({ type: 'yeni', id })), skip: 1 };
  yolReplan(O);
  if (n4.length > 1) { check(O.cur, O, 'replan'); if (O.cur.tasks[O.cur.skip]?.id !== n4[1]) bad.push('replan lost the skipped task'); }
  if (JSON.stringify(O.done) !== d0) bad.push('replan changed finished chapters');
  // stuck journey: full queue, later additions never taken in -> all of them are queued or placed
  const lt = DB.stories.slice(-40).map(s => s.id), W = { seed: 6, done: [], cur: null, acks: [], plan: 2, seen: all.map(s => s.id).filter(id => !lt.includes(id)), queue: DB.stories.slice(-48, -40).map(s => ({ type: 'yeni', id: s.id })) };
  yolReplan(W); const inW = yolState(W).used, out = lt.filter(id => !inW.has(id)); if (out.length) bad.push('stuck journey still misses ' + out.join(' '));
  // theme door: every theme that is offered fills the whole chapter, in series order
  let fit = 0;
  for (const t of DB.themes) {
    const Y = { seed: 9, done: [], cur: null, queue: [], acks: [] };
    yolIntake(Y); Y.cur = yolMake(Y); if (!yolThemeFits(t, Y)) continue;
    fit++; Y.cur.door = { k: 'theme', id: t.id }; Y.done.push(Y.cur); Y.cur = null; yolIntake(Y); const c = yolMake(Y), before = new Set(Y.done[0].tasks.map(z => z.id)), l = c.tasks.map(z => byId(z.id));
    if (c.theme !== t.id || l.length !== YOL_MAX || l.some(s => !inTheme(s, t))) bad.push('theme chapter ' + t.id + ' is mixed');
    l.forEach((s, i) => { if (s.follows && byId(s.follows) && !before.has(s.follows) && !isRead(progress(), s.follows) && !l.slice(0, i).some(q => q.id === s.follows)) bad.push('theme ' + t.id + ': ' + s.id + ' too early'); });
    if (Y.queue.some(q => l.some(s => s.id === q.id))) bad.push('theme ' + t.id + ': video is still queued');
  }
  if (DB.themes.length && !fit) bad.push('no theme can fill a chapter');
  const big = DB.themes.map(t => [t, all.filter(s => inTheme(s, t))]).find(v => v[1].length >= 25);
  if (big) for (const [n, k] of [[2, 0], [3, 1], [10, 2], [25, 3]]) if (themeRank(big[0], Object.fromEntries(big[1].slice(0, n).map(s => [s.id, 1]))).k !== k) bad.push('mastery is wrong at ' + n);
  if (keep) LS.set('yol', keep);
  return { bad, info: news.size + ' new videos spread over ' + most + ' chapters, ' + fit + ' theme doors' };
})()
'@
    Show-Result 'journey' (@($r.bad) + @($script:errs)) $r.info; $script:errs.Clear()
    }

    if ($run -contains 'search') {
    $script:at = 'search'
    $r = Invoke-Js @'
(async () => {
  const all = SM.T.stories, s = all[Math.floor(all.length / 2)], body = s.text.split('\n\n').pop().trim();
  const q = body.slice(0, 45).trim();
  location.hash = '#/'; await SM.wait(300);
  const i = document.querySelector('#search'); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true }));
  const ok = await SM.until(() => document.querySelector('#view a[href="#/s/' + s.id + '"]') && document.querySelectorAll('#view .card').length < 10, 15000);
  i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); await SM.wait(400);
  return ok ? '' : 'full text search did not find ' + s.id;
})()
'@
    Show-Result 'search' (@($r) + @($script:errs)) 'full text'; $script:errs.Clear()
    }

    if ($run -contains 'sounds') {
    $script:at = 'sounds'
    $r = Invoke-Js @'
(async () => {
  const bad = [], was = LS.get('sndVoice', ''), on = () => document.querySelector('.snd.on')?.dataset.snd || '';
  location.hash = '#/sesler'; if (!await SM.until(() => document.querySelector('.snd'))) return { bad: ['no clips on the page'], info: '' };
  const want = sndIx.groups.flatMap(g => g.lines.flatMap(l => sndIx.voices.map(v => l.id + '-' + v.id))), ac = new AudioContext();
  await Promise.all(want.map(async k => {
    const c = sndIx.clips[k]; if (!c) { bad.push(k + ': not made'); return; }
    try { const b = await ac.decodeAudioData(await (await fetch('snd/' + k + '.mp3?v=' + c.v)).arrayBuffer()), d = b.getChannelData(0);
      if (Math.abs(b.duration - c.sec) > .3) bad.push(k + ': ' + b.duration.toFixed(1) + ' s, index says ' + c.sec);
      if (!d.some(x => Math.abs(x) > .3)) bad.push(k + ': silent'); } catch (e) { bad.push(k + ': ' + e.message); }
  }));
  const tap = document.querySelector('.snd');
  tap.click(); if (!await SM.until(() => sndEl.currentTime > .1)) bad.push('a tap does not play');
  if (on() !== tap.dataset.snd) bad.push('playing clip is not marked');
  if (!await SM.until(() => !on())) bad.push('mark stays after the end');
  tap.click(); await SM.until(() => !sndEl.paused); tap.click(); if (!sndEl.paused || on()) bad.push('second tap does not stop');
  document.querySelector('#snd-mix').click(); const first = on();
  if (!first || !await SM.until(() => on() && on() !== first, 12000)) bad.push('mix does not go on');
  location.hash = '#/more'; await SM.wait(200); if (sndCur || !sndEl.paused) bad.push('sound goes on after leaving');
  LS.set('sndVoice', was);
  // scene mixer: every hit decodes, the beat runs, a layer switches off, leaving the page stops it
  const mx = LS.get('mx', null); LS.set('mx', { tempo: 'fast', kit: '1', on: { yatak: true, carsaf: true, ses: true } });
  location.hash = '#/sesler'; if (!await SM.until(() => document.querySelector('#mx-play'))) bad.push('no mixer');
  else {
    const hits = mxIx.sets.flatMap(k => k.layers.flatMap(l => l.clips.map(c => ({ l, c }))));
    mxIx.sets.forEach(k => k.layers.forEach(l => { if (l.clips.length < 3) bad.push('mixer ' + k.id + '/' + l.id + ': only ' + l.clips.length + ' clips'); }));
    await Promise.all(hits.map(async ({ c }) => {
      try { const d = (await ac.decodeAudioData(await (await fetch('snd/fx/' + c.f + '?v=' + c.v)).arrayBuffer())).getChannelData(0);
        if (!d.some(x => Math.abs(x) > .3)) bad.push(c.f + ': silent'); } catch (e) { bad.push(c.f + ': ' + e.message); }
    }));
    document.querySelector('#mx-play').click();
    const none = l => mxRun?.last[l.id] === undefined, quiet = () => mxLayers().filter(l => l.beat !== 'peak' && none(l)).map(l => l.id), late = () => mxLayers().filter(l => l.beat === 'peak' && none(l)).map(l => l.id);
    for (const k of mxIx.sets) {
      const chip = document.querySelector('[data-mxk="' + k.id + '"]'); if (chip && k.id !== mxKit().id) chip.click();
      if (document.querySelectorAll('.mx-row').length !== mxLayers().length) bad.push('mixer set ' + k.id + ': rows do not match its layers');
      if (mxKit().id !== k.id || !await SM.until(() => mxRun?.n > 5 && !quiet().length, 15000)) bad.push('mixer set ' + k.id + ' silent: ' + quiet());
      if (mxHasPeak()) {
        await SM.until(() => mxRun?.t0); document.querySelector('#mx-peak').click();
        if (!mxRun.peak || mxBpm(mxSet(), mxRun.peak - .1 - mxRun.t0) < 150 || mxBpm(mxSet(), mxRun.peak + 9 - mxRun.t0) > 60) bad.push('climax does not run');
        if (late().length) bad.push('climax silent: ' + late());
      }
    }
    document.querySelector('[data-mxl="ten"]').click(); if (mxOn(mxLayers().find(l => l.id === 'ten'), mxSet())) bad.push('layer does not switch off');
    // try-out panel: a sound plays alone and ends, a removed sound leaves the mix and comes back
    const p = document.querySelector('[data-mxp="ten:0"]'), x = document.querySelector('[data-mxo="ten:0"]'), n = () => mxLayers().find(l => l.id === 'ten').clips.length, all = n();
    p.click(); if (mxRun || !p.classList.contains('on') || !await SM.until(() => mxTry?.live.length)) bad.push('panel does not play');
    if (!await SM.until(() => !mxTry && !p.classList.contains('on'), 15000)) bad.push('panel sound does not end');
    x.click(); if (n() >= all) bad.push('removed sound still in the mix'); x.click(); if (n() !== all) bad.push('sound does not come back');
    document.querySelector('#mx-play').click(); await SM.until(() => mxRun?.n > 1);
    location.hash = '#/more'; await SM.wait(200); if (mxRun) bad.push('mixer goes on after leaving');
  }
  LS.set('mx', mx);
  return { bad, info: want.length + ' clips decode, tap, stop, mix' };
})()
'@
    Show-Result 'sounds' (@($r.bad) + @($script:errs)) $r.info; $script:errs.Clear()
    }

    if ($run -contains 'watch') {
    $script:at = 'watch'
    $r = Invoke-Js @'
(async () => {
  const out = [], box = document.querySelector('#watch');
  await loadTexts();
  SM.T.stories.forEach(s => {
    const c = wtBuild(byId(s.id)), t = SM.flat(c.filter(x => x.k === 'text').map(x => x.raw).join(''));
    const src = SM.flat(s.text.split('\n').filter((l, i) => i && !l.startsWith('\u{1F4F7}') && !STEP_RE.test(l.trim())).join(''));
    if (t !== src) out.push(s.id + ': subtitles differ from the story text');
    if (c.some(x => !c.plan[x.sc] || !SC_PLACES[c.plan[x.sc].place])) out.push(s.id + ': scene without a place');
    const nf = c.plan.flatMap(x => x.cast).find(q => !figUrl(q.id)); if (nf) out.push(s.id + ': no figure for ' + nf.id + ' (build-covers.ps1 -Layers -Missing)');
    if (!c.chaps.length || c.chaps[0].k || c.chaps.some((x, i) => !x.name || SM.bad(x.name + x.sub) || i && x.t <= c.chaps[i - 1].t)) out.push(s.id + ': bad chapters');
    if (c.some(x => !(x.d > 0) || SM.bad(x.html || ''))) out.push(s.id + ': bad subtitle');
  });
  const s = SM.T.stories.find(x => x.follows), id = encodeURIComponent(s.id);
  location.hash = '#/s/' + id;
  if (!await SM.until(() => W && W.s.id === s.id && W.play)) return [...out, 'player did not start'];
  if (document.querySelectorAll('.vside .vrow').length < 5) out.push('too few suggestions');
  if (SM.bad(document.querySelector('#view').innerText)) out.push('broken text: ' + SM.bad(document.querySelector('#view').innerText));
  wtExpand(true); if (box.parentElement !== document.body) out.push('player does not expand'); wtExpand(false); if (!box.closest('#vslot')) out.push('player does not go back into the page');
  if (!document.querySelector('#watch .st-p img')) out.push('no layered stage');
  const sb = document.querySelector('.vch [data-sub]'); sb.click(); if (!subs()[sb.dataset.sub]) out.push('subscribe does not work');
  const qa = document.querySelector('#vlist [data-qadd]'); qa.click(); if (!W.nx || W.nx.x.id !== qa.dataset.qadd) out.push('queue does not come next'); qa.click();
  if (!document.querySelector('#watch .st-bl')) out.push('no blink overlay (build-covers.ps1 -Layers -Missing)');
  const cb = [...document.querySelectorAll('#watch .wt-ch')]; if (cb.length < 2) out.push('no chapters'); else { const i = cb.length - 1; cb[i].click(); if (W.k !== W.cues.chaps[i].k || !document.querySelector('#vchaps .wt-ch.on') || W.ch !== i) out.push('chapter does not open'); }
  wtSeek(W.total / 3); momentSave(); if (moments().length !== 1) out.push('moment not saved'); wtSeek(0);
  const t0 = W.t; if (!await SM.until(() => W.t > t0, 4000)) out.push('player does not advance');
  // scene sounds: every plan is sound; at a climax the layers play, pausing and switching off silence them
  const plans = SM.T.stories.map(x => [x.id, fxPlan(wtBuild(byId(x.id)))]);
  plans.forEach(([i, p]) => { if (p.some(x => !(x.bpm >= 45 && x.bpm <= 150) || Object.values(x.w).some(v => !(v > 0 && v <= 1)))) out.push(i + ': bad sound plan'); });
  const loud = plans.find(([, p]) => p.findIndex(x => x.peak === 2) > 3), pk = loud[1].findIndex(x => x.peak === 2);
  location.hash = '#/s/' + encodeURIComponent(loud[0]); await SM.until(() => W && W.s.id === loud[0] && W.play);
  wtSeek(W.T[pk - 1]); if (!await SM.until(() => mxRun?.auto && mxRun.t0 && W.fxK >= pk - 1, 15000)) out.push('no scene sounds in the player');
  if (!await SM.until(() => mxRun?.peak && mxRun.last.fiskirma !== undefined, 15000)) out.push('no climax in the player');
  wtPlay(false); if (!await SM.until(() => !mxRun, 1000)) out.push('sounds go on while paused');
  wtPlay(true); await SM.until(() => mxRun); document.querySelector('#watch [data-w="fx"]').click(); if (!await SM.until(() => !mxRun, 1000)) out.push('scene sounds do not switch off'); fxToggle();
  location.hash = '#/s/' + id; await SM.until(() => W && W.s.id === s.id);
  wtSeek(W.total / 2); const k = W.k; location.hash = '#/'; await SM.wait(300); if (mxRun) out.push('scene sounds go on after leaving');
  if (!document.querySelector('#view .shelf a[href="#/s/' + id + '"]')) out.push('not in the continue watching shelf');
  location.hash = '#/s/' + id; await SM.until(() => W); if (W.k !== k) out.push('did not resume: ' + W.k + ' / ' + k);
  wtSeek(W.total - 0.1); if (!await SM.until(() => W.ended)) out.push('no end screen');
  if (!isRead(progress(), s.id)) out.push('not marked as read');
  const nx = W.next && W.next.id; if (!await SM.until(() => W && W.s.id === nx, 9000)) out.push('next story did not start');
  const ch = yolGet().cur || (location.hash = '#/yol', await SM.until(() => yolGet().cur), yolGet().cur), P = progress(); ch.tasks.slice(0, -1).forEach(t => { P[t.id] = 1; }); delete P[ch.tasks[ch.tasks.length - 1].id]; LS.set('progress', P);
  const lt = byId(ch.tasks[ch.tasks.length - 1].id); location.hash = '#/s/' + encodeURIComponent(lt.id); await SM.until(() => W && W.s === lt); wtFinish();
  for (let i = 0; i < 3; i++) { if (!await SM.until(() => document.querySelector('.wt-end [data-a]:not(:disabled)'), 4000)) { out.push('no quiz in the player'); break; } const a = document.querySelector('.wt-end .st-p').dataset.p; [...document.querySelectorAll('.wt-end [data-a]')].find(b => b.dataset.a === people().find(q => q.id === a).name).click(); await SM.wait(1800); }
  document.querySelector('.wt-end .btn.primary')?.click(); if (!await SM.until(() => location.hash === '#/yol' && document.querySelector('.yol-doors'))) out.push('chapter does not close after the quiz');
  location.hash = '#/cats'; await SM.wait(200); document.querySelector('[data-ex="fx:rain"]').click(); if (!await SM.until(() => document.querySelectorAll('#ex-body .card').length > 3, 20000)) out.push('explore filter finds nothing');
  location.hash = '#/p/' + SM.T.profiles[0].id; await SM.until(() => document.querySelector('#chplay')); document.querySelector('#chplay').click(); if (!await SM.until(() => document.querySelector('#chban .ww'))) out.push('no trailer'); if (!await SM.until(() => mxRun?.auto && mxRun.live.size, 12000)) out.push('trailer is silent');
  location.hash = '#/moments'; await SM.until(() => document.querySelector('#mplay')); document.querySelector('#mplay').click(); if (!await SM.until(() => document.querySelector('#mreel .ww'))) out.push('moments do not play'); if (fxR?.p !== undefined && !(fxR.p.bpm > 0)) out.push('moments without a sound plan');
  // read aloud with a fake voice: every sentence is spoken once, in order, and the player waits for it
  const said = [], RS0 = [speechSynthesis, SpeechSynthesisUtterance]; let tmr = 0, q = [];
  const run = () => { const u = q[0]; if (!u) return; u.onstart?.({}); tmr = setTimeout(() => { q.shift(); said.push(u.text); u.onend?.({}); run(); }, 40); };
  const fake = { getVoices: () => [{ name: 'Test Ahmet', lang: 'tr-TR', localService: true }, { name: 'Test Emel', lang: 'tr-TR', localService: true }], speak(u) { if (u.text.trim()) { q.push(u); if (q.length === 1) run(); } }, cancel() { clearTimeout(tmr); q = []; }, get speaking() { return !!q.length; }, pending: false };
  Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  location.hash = '#/s/' + id; await SM.until(() => W && W.s.id === s.id); document.querySelector('#watch [data-vo]').click();
  if (!voOn() || voVoice().name !== 'Test Emel') out.push('female voice not chosen');
  wtSeek(0); wtPlay(true); said.length = 0; await SM.wait(2500); wtPlay(false); await SM.wait(100);
  const exp = W.cues.slice(0, W.k + 1).flatMap(c => voParts(c, W.s).map(p => p.t));
  if (said.length < 5 || said.some((t, i) => t !== exp[i])) out.push('read aloud out of step: ' + JSON.stringify([said.slice(0, 4), exp.slice(0, 4)]));
  const n0 = said.length; await SM.wait(300); if (said.length !== n0 || q.length) out.push('voice goes on while paused');
  wtPlay(true); await SM.wait(250); location.hash = '#/'; await SM.wait(150); if (q.length) out.push('voice goes on after leaving the video');
  LS.set('vo', false); Object.defineProperty(window, 'speechSynthesis', { value: RS0[0], configurable: true }); window.SpeechSynthesisUtterance = RS0[1];
  location.hash = '#/kisalar'; if (!await SM.until(() => document.querySelectorAll('#shorts .sh').length >= 3)) out.push('shorts are empty'); if (!await SM.until(() => document.querySelector('#shorts .ww'))) out.push('shorts do not play');
  if (!await SM.until(() => mxRun?.auto && mxRun.t0 && mxRun.live.size, 12000)) out.push('shorts are silent'); document.querySelector('#shorts [data-fx]').click(); if (mxRun) out.push('shorts sounds do not switch off'); document.querySelector('#shorts [data-fx]').click(); if (!await SM.until(() => mxRun?.auto, 4000)) out.push('shorts sounds do not come back');
  if (!box.hidden) out.push('player stays open over shorts');
  const shs = [...document.querySelectorAll('#shorts .sh')], s0 = shs[0];
  if (shs.some((x, i) => i && x.dataset.c === shs[i - 1].dataset.c)) out.push('same category twice in a row in shorts');
  if (!s0.querySelector('.sh-who a[href^="#/p/"]')) out.push('no channel link in shorts');
  LS.set('favs', favs().filter(x => x !== s0._s.id)); s0.querySelector('.rl').click(); s0.querySelector('.rl').click(); if (!favs().includes(s0._s.id)) out.push('double tap does not favourite');
  if (!shMem().seen[s0._s.id]) out.push('short not remembered as seen');
  shBox.scrollTop = shBox.clientHeight; if (!await SM.until(() => shMem().c[s0.dataset.c] < 0, 3000)) out.push('quick skip not learned');
  const s1 = shs[1]; if (!await SM.until(() => s1._r && s1._k >= 1, 12000)) out.push('second short does not advance');
  const go = s1.querySelector('[data-shgo]'), gk = +go.hash.split('~')[1], raw = s1._q[s1._k].c.raw; go.click();
  if (!await SM.until(() => W && W.s === s1._s) || W.k !== gk || W.cues[gk].raw !== raw) out.push('video does not continue from the short');
  location.hash = '#/kisalar'; await SM.wait(200);
  location.hash = '#/'; await SM.wait(200); if (document.body.classList.contains('watching')) out.push('overlay did not close');
  return out;
})()
'@
    Show-Result 'watch' (@($r) + @($script:errs)) "subtitles of $n stories match, player, next story, shorts"; $script:errs.Clear()
    }
    if ($run -contains 'reader') {
    $ids = if ($Ids) { $Ids } elseif ($All) { Invoke-Js 'SM.T.stories.map(s => s.id)' } else { Invoke-Js @'
[...new Set([SM.T.stories[0], SM.T.stories[SM.T.stories.length - 1], ...['other', 'series', 'hook', 'follows', 'country'].map(k => SM.T.stories.find(s => s[k])),
  SM.T.stories.find(s => /^\u{1F4F7}/mu.test(s.text)), SM.T.stories.find(s => s.category === 'adim')].filter(Boolean).map(s => s.id))]
'@ }
    $bad = @(); foreach ($id in $ids) { if ($bad.Count -ge 8) { $bad += 'stopped after 8 failures'; break }; $script:at = $id; $r = Invoke-Js "SM.read(SM.T.stories.find(s => s.id === '$id'))"; if ($r) { $bad += "${id}: $r" } }
    Show-Result 'reader' ($bad + @($script:errs)) "$(@($ids).Count) stories match stories.json"
    }
  }
  Show-Result 'files' @($script:net.Keys) 'nothing missing'
} catch { "  Smoke test could not run: $($_.Exception.Message) (at $($script:at))"; $fail = 2 }
finally {
  try { if ($ws -and $ws.State -eq 'Open') { [void](Invoke-Cdp 'Browser.close' @{} 3000) } } catch { }
  try { if (-not $proc.HasExited) { $proc.WaitForExit(3000) | Out-Null; if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force } } } catch { }
  # leftovers of this throwaway profile only
  $leaf = Split-Path $udd -Leaf
  Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($leaf) } | ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch { } }
  try { $listener.Stop(); $srv.Dispose() } catch { }
  Start-Sleep -Milliseconds 500
  try { Remove-Item -Recurse -Force $udd -ErrorAction Stop } catch { }
}
"  $([Math]::Round(((Get-Date) - $t0).TotalSeconds)) s"
exit $fail
