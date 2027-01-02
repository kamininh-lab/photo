# 島灯りの空：いま書き出した物を 1 つのページに組み、窓を出さない Edge（GPU）で速さと見え方を測る。結果は sokudo\kekka.txt と sokudo\out\*.jpg。外へは つながない
param([string]$sc = '', [int]$w = 1920, [int]$h = 1080, [string]$out = 'out', [string]$args2 = '', [switch]$futsu)      # -futsu：ふつうの遊び方と同じく、画面の書きかえ（毎秒 60 回など）に合わせて動かす
$ErrorActionPreference = 'Stop'; $O = $PSScriptRoot; $P = Split-Path -Parent (Split-Path -Parent $O)
$node = (Get-ChildItem 'C:\Program Files\Unity\Hub\Editor\6000.7.1f1\Editor\Data' -Recurse -Filter node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).FullName; if (!$node) { 'node が無い'; exit 1 }
& $node "$O\kumu.js" "$P\Builds\web\Build" $O "$O\page.html"
$env:CDP_ARGS = ('--use-angle=d3d11 ' + $(if ($futsu) { '' } else { '--disable-gpu-vsync --disable-frame-rate-limit ' }) + $args2).Trim(); $env:AKARI_URL = 'file:///' + ($O -replace '\\', '/') + '/page.html'; $env:SC = $sc; $env:W = $w; $env:H = $h
$ErrorActionPreference = 'Continue'; & $node "$O\cdp_run.js" "$O\akari_hayasa.js" "$O\$out" 9761 2>&1 | Tee-Object "$O\kekka_$out.txt"
