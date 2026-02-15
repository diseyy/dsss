# Script PowerShell pour telecharger TensorFlow.js ESM + Backend WASM
# Compatible Manifest V3 - Pas de unsafe-eval necessaire

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TensorFlow.js ESM + WASM Download" -ForegroundColor Cyan
Write-Host "  Compatible Manifest V3" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Creer les dossiers
Write-Host "Creation des dossiers..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "libs" | Out-Null
New-Item -ItemType Directory -Force -Path "libs\wasm" | Out-Null

# Versions a utiliser - 3.x est la derniere avec bundles UMD complets
$TFJS_VERSION = "3.21.0"
$FACE_LANDMARKS_VERSION = "0.0.3"

Write-Host "TensorFlow.js version: $TFJS_VERSION" -ForegroundColor Green
Write-Host "Face Landmarks Detection version: $FACE_LANDMARKS_VERSION" -ForegroundColor Green
Write-Host ""

# URLs des fichiers - FESM (Flat ESM) = pas de eval, compatible Manifest V3
# Backend WASM uniquement, pas de backend CPU
$files = @{
    # TensorFlow.js Core - FESM (pas d'unsafe-eval)
    "libs\tf-core.fesm.js" = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-core@$TFJS_VERSION/dist/tf-core.fesm.js"
    
    # TensorFlow.js Backend WASM - FESM
    "libs\tf-backend-wasm.fesm.js" = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-wasm@$TFJS_VERSION/dist/tf-backend-wasm.fesm.js"
    
    # Fichiers WASM (obligatoires pour le backend)
    "libs\wasm\tfjs-backend-wasm.wasm" = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-wasm@$TFJS_VERSION/dist/tfjs-backend-wasm.wasm"
    "libs\wasm\tfjs-backend-wasm-simd.wasm" = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-wasm@$TFJS_VERSION/dist/tfjs-backend-wasm-simd.wasm"
    "libs\wasm\tfjs-backend-wasm-threaded-simd.wasm" = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-wasm@$TFJS_VERSION/dist/tfjs-backend-wasm-threaded-simd.wasm"
    
    # Face Landmarks Detection (UMD, utilise window.tf fourni par notre module)
    "libs\face-landmarks-detection.js" = "https://cdn.jsdelivr.net/npm/@tensorflow-models/face-landmarks-detection@$FACE_LANDMARKS_VERSION/dist/face-landmarks-detection.js"
}

$count = 0
$total = $files.Count

foreach ($file in $files.GetEnumerator()) {
    $count++
    Write-Host ""
    Write-Host "[$count/$total] Telechargement de: $($file.Key)" -ForegroundColor Green
    
    try {
        Invoke-WebRequest -Uri $file.Value -OutFile $file.Key -UseBasicParsing
        $fileSize = (Get-Item $file.Key).Length
        $sizeMB = "{0:N2} MB" -f ($fileSize / 1MB)
        $sizeKB = "{0:N0} KB" -f ($fileSize / 1KB)
        if ($fileSize -gt 1MB) {
            Write-Host "  OK Telecharge avec succes! ($sizeMB)" -ForegroundColor Green
        } else {
            Write-Host "  OK Telecharge avec succes! ($sizeKB)" -ForegroundColor Green
        }
    }
    catch {
        Write-Host "  ERREUR lors du telechargement: $_" -ForegroundColor Red
        Write-Host "  -> Telechargez manuellement depuis: $($file.Value)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Telechargement termine!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Fichiers telecharges:" -ForegroundColor Yellow
Get-ChildItem -Path "libs" -Recurse -File | ForEach-Object {
    $size = if ($_.Length -gt 1MB) {
        "{0:N2} MB" -f ($_.Length / 1MB)
    } else {
        "{0:N0} KB" -f ($_.Length / 1KB)
    }
    Write-Host "  OK $($_.Name) ($size)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "OK Architecture ESM + WASM prete!" -ForegroundColor Green
Write-Host "OK Compatible Manifest V3 sans unsafe-eval" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur une touche pour fermer..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')
