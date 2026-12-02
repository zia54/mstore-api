$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
New-Item -ItemType Directory -Force -Path ".\backups" | Out-Null
Write-Host "Creating M Store PostgreSQL backup snapshot: backups\mstore_$stamp.sql"