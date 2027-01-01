# Requires a fresh v0.5.1 x64 portable copy. Never launches the desktop pet.
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$Runtime,
  [ValidateSet('All','Launcher','Native','App')][string]$Target='All',
  [string]$Artwork
)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$run=(Resolve-Path -LiteralPath $Runtime).Path
$dev=Join-Path $repo '开发'
$app=Join-Path $run 'Coopanion\resources\app'
$live=Join-Path $app 'app\snow-live'
$cache=Join-Path $repo 'work\build'
$fx=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$envs=@($env:TEMP,$env:TMP,$env:npm_config_cache)
function Invoke-BuildStep([string]$Program,[string[]]$Arguments) {
  & $Program @Arguments
  if ($LASTEXITCODE -ne 0) {throw "构建失败 $Program (exit $LASTEXITCODE)"}
}
if($repo -eq $run){throw '请使用独立的运行包副本。'}
foreach($path in @('启动桌宠.exe','Coopanion\Coopanion.exe','形象包\snowbreak\roster.json','Coopanion\resources\app\app\snow-live\package.json','Coopanion\resources\app\build\core-modules.json')){
  if(!(Test-Path -LiteralPath (Join-Path $run $path) -PathType Leaf)){throw "完整运行包缺少 $path"}
}
$version=(Get-Content -LiteralPath (Join-Path $live 'package.json') -Raw -Encoding utf8 | ConvertFrom-Json).version
if ($version -ne '0.5.1'){throw '该脚本适用于 v0.5.1 内置实时陪伴版。'}
if(Get-Process -Name 'Coopanion' -ErrorAction SilentlyContinue | Where-Object Path -eq (Join-Path $run 'Coopanion\Coopanion.exe')){throw '请先退出目标副本。'}
if($Artwork){$Artwork=(Resolve-Path -LiteralPath $Artwork).Path}
else{$Artwork=Join-Path $app 'build\console\snow-lyfe.jpg'}
[void][IO.Directory]::CreateDirectory($cache)
Push-Location -LiteralPath $cache
try {
  $env:TMP=$env:TEMP=$cache
  $env:npm_config_cache=Join-Path $repo 'work\npm-cache'
  if($Target -in 'All','Native','App'){
    $net=Join-Path $live 'node_modules\node-api-dotnet\net472'
    foreach($name in @('Microsoft.JavaScript.NodeApi.dll','Microsoft.JavaScript.NodeApi.DotNetHost.dll','System.Memory.dll','System.Buffers.dll','System.Numerics.Vectors.dll')){
      if(!(Test-Path -LiteralPath (Join-Path $net $name))){throw "缺少 $name，请查阅构建指南中的桥接依赖一节。"}
    }
  }
  if($Target -in 'All','App'){
    if ((& node.exe -p 'process.versions.node.split(".")[0]') -ne '24'){throw '请使用 Node.js 24。'}
    Invoke-BuildStep 'npm.cmd' @('--prefix',$dev,'ci','--ignore-scripts','--no-audit','--no-fund')
    Invoke-BuildStep 'node.exe' @((Join-Path $dev 'build.cjs'),$run)
    Invoke-BuildStep 'node.exe' @((Join-Path $PSScriptRoot 'apply.cjs'),$run)
  }
  if($Target -in 'All','Native'){
    Invoke-BuildStep 'pwsh.exe' @('-NoProfile','-File',(Join-Path $repo 'native\build.ps1'),'-OutputFolder',$live)
  }
  if($Target -in 'All','Launcher'){
    if(!(Test-Path -LiteralPath $Artwork -PathType Leaf)){throw '请通过 -Artwork 指定有权使用的 JPG 文件。'}
    $csc=Join-Path $fx 'csc.exe'
    $common=@('/nologo','/codepage:65001','/langversion:5','/optimize+','/platform:x64')
    $wpf=@("/r:$fx\WPF\PresentationCore.dll","/r:$fx\WPF\PresentationFramework.dll","/r:$fx\WPF\WindowsBase.dll",'/r:System.Xaml.dll','/r:System.Web.Extensions.dll')
    $icon=Join-Path $cache 'Picker.ico'
    $maker=Join-Path $cache 'IconMaker.exe'
    Invoke-BuildStep $csc ($common+$wpf+@('/target:exe',"/out:$maker",(Join-Path $dev '切换器\IconMaker.cs')))
    Invoke-BuildStep $maker @()
    $gui=$common+@('/target:winexe',"/win32icon:$icon")
    Invoke-BuildStep $csc ($gui+@("/win32manifest:$dev\Launcher.manifest",'/r:System.Windows.Forms.dll','/r:System.Drawing.dll',"/resource:$Artwork,Snowbreak.Lyfe.jpg","/out:$run\启动桌宠.exe","$dev\Launch.cs","$dev\Welcome.cs"))
    Copy-Item -LiteralPath "$run\启动桌宠.exe" -Destination "$run\Start SnowPet.exe" -Force
    if ($Target -in 'All','Launcher'){
      Invoke-BuildStep $csc ($gui+$wpf+@("/win32manifest:$dev\切换器\Picker.manifest","/resource:$dev\切换器\Picker.xaml,Picker.xaml","/out:$run\切换角色.exe","$dev\切换器\Pet.cs","$dev\切换器\Picker.cs"))
      Invoke-BuildStep $csc ($gui+$wpf+@('/r:System.Net.WebSockets.dll','/r:System.Net.WebSockets.Client.dll',"/resource:$dev\看屏反馈\Panel.xaml,Panel.xaml","/win32manifest:$dev\看屏反馈\Panel.manifest","/out:$run\看屏反馈.exe","$dev\看屏反馈\Desktop.cs","$dev\看屏反馈\Panel.cs"))
    }
  }
  Write-Host "已在目标副本完成 $Target 构建。"
}finally{
  $env:TEMP,$env:TMP,$env:npm_config_cache=$envs
  Pop-Location
}
