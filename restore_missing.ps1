param(
    [string]$Commit = "24eed33bbeb62aef8e7f3fc7d138f44557b90c00",
    [string]$ListFile = "recovered_file_list.txt"
)

if (-not (Test-Path $ListFile)) {
    Write-Error "List file not found: $ListFile"
    exit 1
}

$raw = Get-Content -Raw -Path $ListFile
$paths = $raw -split "`r?`n" | Where-Object { $_ -ne '' }

foreach ($p in $paths) {
    if (-not (Test-Path -LiteralPath $p)) {
        Write-Host "Restoring missing file from commit $Commit -> $p"
        $pEsc = $p -replace '"','\"'
        $cmd = "git checkout $Commit -- `"$pEsc`""
        $proc = Start-Process -NoNewWindow -PassThru -FilePath powershell -ArgumentList "-NoProfile","-Command",$cmd
        $proc.WaitForExit()
        if ($proc.ExitCode -ne 0) {
            Write-Warning "Failed to restore: $p"
        }
    }
}

Write-Host "Done checking and restoring missing files."


