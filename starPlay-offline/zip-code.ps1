# Builds starPlay.zip from the project folder, one level up (which is only read).
# Run it with a double-click on CLICK-ME.bat

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$project      = Split-Path $PSScriptRoot -Parent
$siteItems    = "index.html", "css", "html", "js", "media"
$instructions = Join-Path $PSScriptRoot "הוראות הפעלה.txt"
$zipPath      = Join-Path $PSScriptRoot "starPlay.zip"
$tempPath     = "$zipPath.tmp"
$zip          = $null

try {
  # Collect the files: name inside the zip (with "/") -> full path
  $files = [ordered]@{}
  foreach ($item in $siteItems) {
    $path = Join-Path $project $item
    if (-not (Test-Path -LiteralPath $path)) { throw "Missing in the project: $path" }
    foreach ($file in Get-ChildItem -LiteralPath $path -Recurse -File) {
      $name = $file.FullName.Substring($project.Length + 1).Replace("\", "/")
      $files[$name] = $file.FullName
    }
  }
  if (-not (Test-Path -LiteralPath $instructions)) { throw "Missing: the instructions file" }
  $files[(Split-Path $instructions -Leaf)] = $instructions

  # Write a temporary zip, so a failure never harms the existing one
  if (Test-Path -LiteralPath $tempPath) { Remove-Item -LiteralPath $tempPath }
  $zip = [System.IO.Compression.ZipFile]::Open($tempPath, "Create", [System.Text.Encoding]::UTF8)
  foreach ($name in $files.Keys) {
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $files[$name], $name)
  }
  $zip.Dispose()
  $zip = $null

  # Success: replace the old zip
  Move-Item -LiteralPath $tempPath -Destination $zipPath -Force
  Write-Host ""
  Write-Host "DONE: starPlay.zip is ready ($($files.Count) files)" -ForegroundColor Green
}
catch {
  if ($zip) { $zip.Dispose() }
  if (Test-Path -LiteralPath $tempPath) { Remove-Item -LiteralPath $tempPath }
  Write-Host ""
  Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "The previous starPlay.zip was not changed. If it is open, close it and try again."
  exit 1
}
