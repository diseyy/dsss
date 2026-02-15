/**
 * Calibration Eye Scroll Pro - Point d'entrée ESM
 * Imports relatifs uniquement (pas d'import map requis, compatible MV3)
 */
import * as tf from './libs/tf-core.fesm.js';
import { setWasmPaths } from './libs/tf-backend-wasm.fesm.js';
import './libs/tf-backend-wasm.fesm.js';

async function main() {
  try {
    // Désactiver le multithread WASM pour éviter les Web Workers (blob: bloqués par la CSP)
    tf.env().set('WASM_HAS_MULTITHREAD_SUPPORT', false);

    const wasmDir = chrome.runtime.getURL('libs/wasm/');
    setWasmPaths(wasmDir);

    await tf.setBackend('wasm');
    await tf.ready();
    console.log('TF.js ready, backend:', tf.getBackend());

    window.tf = tf;

    await loadScript(chrome.runtime.getURL('libs/face-landmarks-detection.js'));
    await loadScript(chrome.runtime.getURL('calibration.js'));

    if (typeof window.runCalibrationInit === 'function') {
      window.runCalibrationInit();
    }
  } catch (err) {
    console.error('Erreur calibration-init:', err);
    const statusEl = document.getElementById('status-text');
    if (statusEl) statusEl.textContent = 'Erreur: ' + err.message;
  }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load ' + src));
    document.body.appendChild(s);
  });
}

main();
