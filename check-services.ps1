Get-Service | Where-Object { $_.Name -like "*mongo*" -or $_.Name -like "*redis*" } | Format-Table Name, Status, StartType -AutoSize
