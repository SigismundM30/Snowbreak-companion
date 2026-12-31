# Prepare the .NET Framework assemblies in work/build/bridge, leaving the runtime untouched.
[CmdletBinding()]
param([string]$PackageFolder)
$ErrorActionPreference='Stop'
$repo=Split-Path -Parent $PSScriptRoot
$out=Join-Path $repo 'work\build\bridge'
$offline=[bool]$PackageFolder
if(!$offline){$PackageFolder=Join-Path $repo 'work\build\nuget'}
else{$PackageFolder=(Resolve-Path -LiteralPath $PackageFolder).Path}
[void][IO.Directory]::CreateDirectory($PackageFolder)
[void][IO.Directory]::CreateDirectory($out)
$packages=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'bridge-packages.json') -Raw -Encoding utf8 | ConvertFrom-Json
foreach($pkg in $packages) {
  $id=$pkg.package.ToLowerInvariant()
  $ver=$pkg.version
  $file="$id.$ver.nupkg"
  $nupkg=Join-Path $PackageFolder $file
  if(!$offline -and !(Test-Path -LiteralPath $nupkg)) {
    Invoke-WebRequest -Uri "https://api.nuget.org/v3-flatcontainer/$id/$ver/$file" -OutFile $nupkg
  }
  if((Get-FileHash -LiteralPath $nupkg -Algorithm SHA256).Hash -ne $pkg.archiveSHA256) {
    throw "NuGet 包校验失败，请重新下载 $file"
  }
  $zip=[IO.Compression.ZipFile]::OpenRead($nupkg)
  try {
    $entry=$zip.GetEntry($pkg.source)
    if(!$entry) {throw "未找到 $($pkg.source)"}
    $stream=$entry.Open()
    $memory=[IO.MemoryStream]::new()
    try {
      $stream.CopyTo($memory)
      $memory.Position=0
      if((Get-FileHash -InputStream $memory -Algorithm SHA256).Hash -ne $pkg.dllSHA256) {
        throw "程序集校验失败 $($entry.Name)"
      }
      $dest=Join-Path $out $entry.Name
      [IO.File]::WriteAllBytes($dest,$memory.ToArray())
      Write-Host "已校验 $dest"
    } finally {
      $stream.Dispose()
      $memory.Dispose()
    }
  } finally { $zip.Dispose() }
}
