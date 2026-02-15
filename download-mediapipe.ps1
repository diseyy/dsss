# Script PowerShell pour télécharger MediaPipe sur Windows
# Double-cliquez sur ce fichier pour l'exécuter

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Téléchargement MediaPipe pour Windows" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Créer les dossiers
Write-Host "Création des dossiers..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "libs" | Out-Null
New-Item -ItemType Directory -Force -Path "libs\wasm" | Out-Null

# URLs des fichiers
$files = @{
    "libs\face_mesh.js" = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh.js"
    "libs\camera_utils.js" = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1632432234/camera_utils.js"
    "libs\wasm\face_mesh_solution_packed_assets.data" = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh_solution_packed_assets.data"
    "libs\wasm\face_mesh_solution_simd_wasm_bin.wasm" = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh_solution_simd_wasm_bin.wasm"
    "libs\wasm\face_mesh_solution_packed_assets_loader.js" = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh_solution_packed_assets_loader.js"
}

$count = 0
$total = $files.Count

foreach ($file in $files.GetEnumerator()) {
    $count++
    Write-Host ""
    Write-Host "[$count/$total] Téléchargement de: $($file.Key)" -ForegroundColor Green
    
    try {
        Invoke-WebRequest -Uri $file.Value -OutFile $file.Key -UseBasicParsing
        Write-Host "  ✓ Téléchargé avec succès!" -ForegroundColor Green
    }
    catch {
        Write-Host "  ✗ Erreur lors du téléchargement: $_" -ForegroundColor Red
        Write-Host "  → Téléchargez manuellement depuis: $($file.Value)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Téléchargement terminé!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Fichiers téléchargés:" -ForegroundColor Yellow
Get-ChildItem -Path "libs" -Recurse -File | ForEach-Object {
    $size = "{0:N2} MB" -f ($_.Length / 1MB)
    Write-Host "  ✓ $($_.FullName) ($size)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Vous pouvez maintenant charger l'extension dans Chrome!" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur une touche pour fermer..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
