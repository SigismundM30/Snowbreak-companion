param([string]$OutputFolder=(Join-Path $PSScriptRoot '..\Coopanion\resources\app\app\snow-live'),[switch]$RunHudTests)
$ErrorActionPreference='Stop'
$oldTemp,$oldTmp=$env:TEMP,$env:TMP
Push-Location -LiteralPath $PSScriptRoot
try{
  $env:TEMP=$env:TMP=Join-Path $PSScriptRoot '..\work\compiler'
  $null=[IO.Directory]::CreateDirectory($env:TEMP)
  if(!$RunHudTests){$null=[IO.Directory]::CreateDirectory($OutputFolder)}
  $fx=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
  $meta=if($env:SNOW_WINMD){$env:SNOW_WINMD}else{'C:\Program Files (x86)\Windows Kits\10\UnionMetadata\10.0.26100.0\Windows.winmd'}
  if(!(Test-Path -LiteralPath $meta)){throw 'Set SNOW_WINMD to Windows.winmd from the Windows SDK.'}
  $ref=@('/nologo','/codepage:65001','/langversion:5','/optimize+','/platform:x64',"/r:$fx\WPF\PresentationCore.dll","/r:$fx\WPF\PresentationFramework.dll","/r:$fx\WPF\WindowsBase.dll",'/r:System.Xaml.dll','/r:System.Web.Extensions.dll','/r:System.Net.WebSockets.dll','/r:System.Net.WebSockets.Client.dll','/r:System.Net.Http.dll','/r:System.Drawing.dll','/r:System.Runtime.dll','/r:System.Runtime.WindowsRuntime.dll','/r:System.Windows.Forms.dll',"/r:$meta")
  $sources=Get-ChildItem -LiteralPath $PSScriptRoot -File -Filter '*.cs'|ForEach-Object {$_.FullName}
  if($RunHudTests){
    $suite=Join-Path $PSScriptRoot '..\tests\HudTests.cs'
    $test=Join-Path $env:TEMP 'SnowHudTests.exe'
    & "$fx\csc.exe" @ref /target:exe "/out:$test" @sources $suite
    if($LASTEXITCODE -ne 0){throw 'Test build failed.'}
    & $test
    if($LASTEXITCODE -ne 0){throw 'HUD checks failed.'}
    return
  }
  & "$fx\csc.exe" @ref /target:library "/out:$OutputFolder\SnowLive.dll" @sources
  if($LASTEXITCODE -ne 0){throw 'Build failed.'}
}finally{$env:TEMP=$oldTemp;$env:TMP=$oldTmp;Pop-Location}
