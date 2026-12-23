# CarmenHub - local web server to try the app (dene.bat starts it; only reachable from this computer). ASCII only.
# Usage: powershell -ExecutionPolicy Bypass -File tools\serve.ps1 [-Page '#/people'] [-NoOpen]
param([string]$Page = '#/people', [switch]$NoOpen)
$root = Split-Path $PSScriptRoot -Parent
$url = 'http://localhost:8765/'   # fixed port: reading progress is stored per address
$listener = New-Object Net.HttpListener; $listener.Prefixes.Add($url)
try { $listener.Start() } catch {
  $app = $false
  try { $app = (Invoke-WebRequest "${url}manifest.json" -UseBasicParsing -TimeoutSec 3).Content -match 'Carmen' } catch { }
  if ($app) { 'Already running, opening the browser.'; if (-not $NoOpen) { Start-Process "$url$Page" }; exit 0 }
  "Port 8765 could not be opened: $($_.Exception.Message)"; exit 1
}
$mime = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.png' = 'image/png'; '.webp' = 'image/webp'; '.mp3' = 'audio/mpeg'; '.md' = 'text/plain; charset=utf-8' }
"CarmenHub: $url$Page"
'Close this window to stop.'
if (-not $NoOpen) { Start-Process "$url$Page" }
try {
  while ($listener.IsListening) {
    # short waits, so Ctrl+C works
    $task = $listener.GetContextAsync(); while (-not $task.Wait(300)) { }
    $c = $task.Result
    try {
      $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if (-not $rel) { $rel = 'index.html' }
      $f = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
      $c.Response.Headers['Cache-Control'] = 'no-cache'
      if ($f.StartsWith($root + '\') -and [IO.File]::Exists($f)) {
        $b = [IO.File]::ReadAllBytes($f); $type = $mime[[IO.Path]::GetExtension($f).ToLower()]
        if ($type) { $c.Response.ContentType = $type }
        $c.Response.ContentLength64 = $b.Length; $c.Response.OutputStream.Write($b, 0, $b.Length)
      } else { $c.Response.StatusCode = 404 }
    } catch { } finally { try { $c.Response.Close() } catch { } }
  }
} finally { $listener.Stop() }
