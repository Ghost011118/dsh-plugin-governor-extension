param(
  [Parameter(Mandatory = $true)]
  [string]$DshPath
)

$target = [IO.Path]::GetFullPath($DshPath)
if (-not (Test-Path -LiteralPath (Join-Path $target '.git') -PathType Container)) {
  throw "DshPath must be a DeepSeek Harness Git checkout: $target"
}

$patches = Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'patches') -Filter '*.patch' | Sort-Object Name
if ($patches.Count -eq 0) { throw 'No extension patches were found.' }
foreach ($patch in $patches) {
  & git -C $target apply --check $patch.FullName
  if ($LASTEXITCODE -ne 0) { throw "Patch cannot be applied cleanly: $($patch.Name)" }
}
foreach ($patch in $patches) {
  & git -C $target am $patch.FullName
  if ($LASTEXITCODE -ne 0) { throw "Patch application failed: $($patch.Name). Run git am --abort in the DSH checkout." }
}
Write-Host 'DSH Plugin Governor installed. Build DSH, then start autostart/dsh-web-launcher.ps1.'
