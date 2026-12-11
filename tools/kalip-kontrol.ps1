# CarmenHub: tekrar kontrolü. YAZIM-KURALLARI.md çeşitleme sözlüğündeki kalıpları ve çok kullanılan sıfatları sayar.
# Kullanım: powershell -ExecutionPolicy Bypass -File tools\kalip-kontrol.ps1 [id ...]   (id yoksa bütün hikayeler)
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Ids)
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$root = Split-Path $PSScriptRoot -Parent
$enc = New-Object System.Text.UTF8Encoding($false)
$md = [IO.File]::ReadAllText("$root\YAZIM-KURALLARI.md", $enc)
$sec = $md.Substring($md.IndexOf('**Çeşitleme sözlüğü**'))
$sec = $sec.Substring(0, $sec.IndexOf('**Kontrol:**'))
$phrases = [regex]::Matches($sec, '"([^"]{6,})"') | % { $_.Groups[1].Value.TrimEnd('.', ',', '!') } | ? { $_ -notmatch '…' } | Sort-Object -Unique
$adjs = 'dolgun', 'yuvarlak', 'ağır', 'sıcak', 'ıslak', 'yumuşak', 'kaygan'
$d = [IO.File]::ReadAllText("$root\stories.json", $enc) | ConvertFrom-Json
$list = if ($Ids) { $d.stories | ? { $Ids -contains $_.id } } else { $d.stories }
$warn = 0
foreach ($s in $list) {
  if (-not $s.text) { continue }
  $t = $s.text.ToLower() -replace '(?<!\p{L})(\p{L}+) \1(?!\p{L})', '$1'
  $out = @()
  foreach ($p in $phrases) {
    $n = ([regex]::Matches($t, [regex]::Escape($p.ToLower()))).Count
    if ($n -gt 1) { $out += "  kalıp x$n : $p" }
  }
  $pi = 0
  foreach ($para in ($t -split "\n\n")) {
    $pi++
    foreach ($a in $adjs) {
      $n = ([regex]::Matches($para, "(?<!\p{L})$a\p{L}*")).Count
      if ($n -gt 1) { $out += "  paragraf $pi : '$a' x$n" }
    }
    $n = ([regex]::Matches($para, '(?<!\p{L})diyor(?!\p{L})')).Count
    if ($n -gt 1) { $out += "  paragraf $pi : 'diyor' x$n" }
  }
  $tot = ($adjs | % { "$_ $(([regex]::Matches($t, "(?<!\p{L})$_\p{L}*")).Count)" }) -join ', '
  if ($out.Count) { $warn += $out.Count; "$($s.id)  [$tot]"; $out }
  elseif ($Ids) { "$($s.id)  temiz  [$tot]" }
}
"--- $($list.Count) hikaye, $warn uyarı"
