# setup-deps.ps1 —— 安装视频流水线的本地依赖到 .deps/
#
# 用法：pwsh scripts/setup-deps.ps1
# 幂等：已存在的组件会跳过。
#
# 注意：本机 HTTP 代理会截断 TLS 连接，脚本内部会清空代理环境变量。

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Deps = Join-Path $Root '.deps'

$env:HTTP_PROXY = ''; $env:HTTPS_PROXY = ''
$env:http_proxy = ''; $env:https_proxy = ''

New-Item -ItemType Directory -Force -Path $Deps, "$Deps\bin" | Out-Null

function Have($p) { Test-Path $p }
function Report($name, $ok) {
  if ($ok) { Write-Host "  [ok]      $name" } else { Write-Host "  [missing] $name" }
}

Write-Host "检查依赖..."

# ── ffmpeg ──
$ffmpegOk = Have "$Deps\bin\ffmpeg.exe"
Report 'ffmpeg' $ffmpegOk
if (-not $ffmpegOk) {
  Write-Host '  下载 ffmpeg（BtbN build，约 88 MB）...'
  $env:PATH = "$Deps\bin;$env:PATH"
  node "$Deps\fetch-ffmpeg.mjs"
  if (-not (Have "$Deps\ffmpeg.zip")) { throw 'ffmpeg 下载失败' }
  Expand-Archive "$Deps\ffmpeg.zip" "$Deps\ffmpeg-tmp" -Force
  $b = Get-ChildItem "$Deps\ffmpeg-tmp" -Recurse -Filter ffmpeg.exe | Select-Object -First 1
  Copy-Item $b.FullName "$Deps\bin\ffmpeg.exe" -Force
  Copy-Item (Join-Path $b.DirectoryName 'ffprobe.exe') "$Deps\bin\ffprobe.exe" -Force
  Get-ChildItem "$Deps\ffmpeg-tmp" -Recurse -Filter '*.dll' | Copy-Item -Destination "$Deps\bin"
}

# ── Playwright ──
$pwOk = Have "$Deps\node_modules\playwright"
Report 'playwright' $pwOk
if (-not $pwOk) {
  Write-Host '  安装 playwright...'
  Push-Location $Deps
  $env:npm_config_cache = "$Deps\npm-cache"
  if (-not (Have "$Deps\package.json")) { npm init -y | Out-Null }
  npm install playwright@1.55.0 --no-audit --no-fund
  Pop-Location
}

# ── Chromium ──
$crOk = Have "$Deps\browsers\chromium-1187\chrome-win\chrome.exe"
Report 'chromium' $crOk
if (-not $crOk) {
  Write-Host '  下载 Chromium（约 149 MB）...'
  node "$Deps\fetch-chromium.mjs"
  Expand-Archive "$Deps\chromium.zip" "$Deps\browsers\chromium-1187" -Force
}

# ── edge-tts (Python) ──
$pyOk = Have "$Deps\pylibs\edge_tts"
Report 'edge-tts (python)' $pyOk
if (-not $pyOk) {
  Write-Host '  安装 edge-tts...'
  $env:PIP_CACHE_DIR = "$Deps\pip-cache"
  python -m pip install --quiet --target "$Deps\pylibs" edge-tts
}

Write-Host ''
Write-Host '完成。运行构建时需把 .deps\bin 加入 PATH，并设置 CHROME_PATH。'
Write-Host '详见 docs/pipeline.md。'