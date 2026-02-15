/**
 * Tracking Eye Scroll Pro - Point d'entrée ESM (même stack que calibration)
 * TF.js WASM single-thread, pas d'import map, compatible MV3
 */
import * as tf from './libs/tf-core.fesm.js';
import { setWasmPaths } from './libs/tf-backend-wasm.fesm.js';
import './libs/tf-backend-wasm.fesm.js';

async function main() {
  try {
    tf.env().set('WASM_HAS_MULTITHREAD_SUPPORT', false);
    const wasmDir = chrome.runtime.getURL('libs/wasm/');
    setWasmPaths(wasmDir);
    await tf.setBackend('wasm');
    await tf.ready();
    window.tf = tf;
    await loadScript(chrome.runtime.getURL('libs/face-landmarks-detection.js'));
    await loadScript(chrome.runtime.getURL('tracking.js'));
    if (typeof window.runTrackingInit === 'function') {
      window.runTrackingInit();
    }
  } catch (err) {
    console.error('Erreur tracking-init:', err);
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'eye-scroll-error', message: err.message }, '*');
    }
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
