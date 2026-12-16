# CarmenHub: tekrar kontrolü. kurallar/sozluk.md çeşitleme sözlüğündeki kalıpları ve çok kullanılan sıfatları sayar.
# Kullanım: powershell -ExecutionPolicy Bypass -File tools\kalip-kontrol.ps1 [id ...]   (id yoksa bütün hikayeler)
# Ayrıca: sık kelime sınırı, son 2 hikayeyle alet tekrarı, son 10 hikayeyle ortak 4 kelimelik kalıp, eksik öğe ipuçları.
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Ids)
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$root = Split-Path $PSScriptRoot -Parent
$enc = New-Object System.Text.UTF8Encoding($false)
$sec = [IO.File]::ReadAllText("$root\kurallar\sozluk.md", $enc)
$phrases = [regex]::Matches($sec, '"([^"]{6,})"') | % { $_.Groups[1].Value.TrimEnd('.', ',', '!') } | ? { $_ -notmatch '…' } | Sort-Object -Unique
$adjs = 'dolgun', 'yuvarlak', 'ağır', 'sıcak', 'ıslak', 'yumuşak', 'kaygan'
$d = [IO.File]::ReadAllText("$root\stories.json", $enc) | ConvertFrom-Json
$list = if ($Ids) { $d.stories | ? { $Ids -contains $_.id } } else { $d.stories }
$texts = @($d.stories | ? { $_.text })
# Tahrik teknikleri (kurallar/genel.md): hikaye başına üst sınır, alet tekrarı, eksik öğeler
$limits = [ordered]@{ 'ağır' = 4; 'yavaş' = 4; 'fısıldıyor' = 4; 'sonra' = 6; 'sıcak' = 5; 'nefes' = 5 }
$devices = [ordered]@{ kart = '(?<!\p{L})kart(?!\p{L})|(?<!\p{L})kartı|(?<!\p{L})kartta'; sayma = '(?<!\p{L})(sayıyor|sayacağım|saydım|sayarak)'; kural = '(?<!\p{L})kural'; 'not/çizelge' = 'çizelge|defter' }
$checks = [ordered]@{ 'bakışma' = 'göz göze|gözüme|gözlerime|gözlerimi|gözlerimin|gözlerimden|gözümün|bana bak|bakışını|gözlerini benden|bana bakıyor|bana bakarak|gözleri yüzümde|gözleri gözlerimde'; 'kadının bedeni (klitoris/ıslaklık/meme ucu)' = 'klitoris|meme u[cç]|[ıi]slaklığ|[ıi]sland|[ıi]slanmış|sırılsıklam|vajinası[^.]{0,40}[ıi]sla|[ıi]çi[^.]{0,20}[ıi]slak|[ıi]slak dudak|uçları[^.]{0,30}sertleş'; 'tat' = 'tadı|tadın|tuzlu|tuzu|tatlı|ekşi|acımsı|(?<!\p{L})tat(?!il)|tadıyla' }
function Get-Grams([string]$x) {
  $w = [regex]::Matches($x, '\p{L}+') | % { $_.Value }
  $h = @{}
  for ($i = 0; $i -le $w.Count - 4; $i++) { $h[($w[$i..($i + 3)] -join ' ')] = 1 }
  $h
}
$warn = 0
$tip = 0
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
  foreach ($k in $limits.Keys) {
    $n = ([regex]::Matches($t, "(?<!\p{L})$k\p{L}*")).Count
    if ($n -gt $limits[$k]) { $out += "  sık kelime : '$k' x$n (en fazla $($limits[$k]))" }
  }
  $idx = [array]::IndexOf($texts, $s)
  $prev = if ($idx -gt 0) { $texts[([Math]::Max(0, $idx - 10))..($idx - 1)] } else { @() }
  foreach ($k in $devices.Keys) {
    if ($t -notmatch $devices[$k]) { continue }
    $hit = $prev | Select-Object -Last 2 | ? { -not ($s.series -and $_.series -eq $s.series) -and $_.text.ToLower() -match $devices[$k] } | % { $_.id }
    if ($hit) { $out += "  alet tekrarı : $k (önceki: $($hit -join ', '))" }
  }
  if ($Ids -and $prev.Count) {
    $mine = Get-Grams $t
    $seen = @{}
    foreach ($p in $prev) { foreach ($g in (Get-Grams $p.text.ToLower()).Keys) { if ($mine.ContainsKey($g)) { $seen[$g] = 1 + [int]$seen[$g] } } }
    $stock = $seen.Keys | ? { $seen[$_] -ge 2 } | Sort-Object { -$seen[$_] } | Select-Object -First 5
    foreach ($g in $stock) { $out += "  ortak kalıp : '$g' (son 10 hikayeden $($seen[$g]) tanesinde)" }
  }
  $tips = @($checks.Keys | ? { $t -notmatch $checks[$_] })
  # Boşalma yayı (kurallar/genel.md): gevşeme ve son boşalmadan sonraki pay
  if ($t -notmatch 'gevşe|çözül|omuzlarını (indir|bırak)|çeneni bırak|karnını bırak|sıkma(?!\p{L})') { $tips += 'gevşeme' }
  $cum = [regex]::Matches($t, 'boşal(ıyor|dı)|fışkır')
  if ($cum.Count) { $after = [int](100 * (1 - $cum[$cum.Count - 1].Index / $t.Length)); if ($after -lt 15) { $tips += "sonrası kısa (%$after, hedef 15)" } }
  $tot = ($adjs | % { "$_ $(([regex]::Matches($t, "(?<!\p{L})$_\p{L}*")).Count)" }) -join ', '
  if ($out.Count) { $warn += $out.Count; "$($s.id)  [$tot]"; $out }
  elseif ($Ids) { "$($s.id)  temiz  [$tot]" }
  if ($Ids -and $tips.Count) { $tip += $tips.Count; "  ipucu : eksik → $($tips -join ', ')" }
}
"--- $($list.Count) hikaye, $warn uyarı" + $(if ($Ids) { ", $tip ipucu" })
