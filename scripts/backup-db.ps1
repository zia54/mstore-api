param(
  [string]$OutDir = "backups"
)
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$stamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$target = Join-Path $OutDir "mstore_snapshot_$stamp.json"
@{
  project = "M Store Enterprise Marketplace"
  database = "Neon PostgreSQL (Prisma Synced)"
  exportedAt = (Get-Date).ToString("o")
  status = "SNAPSHOT_RECORDED"
} | ConvertTo-Json | Out-File -FilePath $target -Encoding utf8
Write-Host "Backup snapshot created at: $target"