// Eye Scroll Pro - Content Script
// Le tracking (TF.js + webcam) tourne dans une iframe extension ; ce script ne fait que scroll et gérer l'iframe.

let trackingIframe = null;
let messageHandler = null;
const EXTENSION_ORIGIN = new URL(chrome.runtime.getURL('')).origin;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'start') {
    startEyeScroll();
    sendResponse({ status: 'started' });
  } else if (message.action === 'stop') {
    stopEyeScroll();
    sendResponse({ status: 'stopped' });
  } else if (message.action === 'openCalibration') {
    window.open(chrome.runtime.getURL('calibration.html'), 'EyeScrollCalibration', 'width=1200,height=800,fullscreen=yes');
    sendResponse({ status: 'opening' });
  }
  return true;
});

async function startEyeScroll() {
  const { eyeScrollCalibrated, calibrationModel } = await chrome.storage.local.get([
    'eyeScrollCalibrated',
    'calibrationModel'
  ]);

  if (!eyeScrollCalibrated || !calibrationModel) {
    window.open(chrome.runtime.getURL('calibration.html'), 'EyeScrollCalibration', 'width=1200,height=800,fullscreen=yes');
    return;
  }

  if (trackingIframe) {
    return;
  }

  trackingIframe = document.createElement('iframe');
  trackingIframe.id = 'eye-scroll-tracking-iframe';
  trackingIframe.src = chrome.runtime.getURL('tracking.html');
  trackingIframe.style.cssText = 'position:fixed;width:1px;height:1px;border:0;opacity:0;pointer-events:none;top:0;left:0;';
  document.documentElement.appendChild(trackingIframe);

  messageHandler = function (e) {
    if (e.origin !== EXTENSION_ORIGIN) return;
    if (!e.data || typeof e.data.type !== 'string') return;
    if (e.data.type === 'eye-scroll-delta') {
      const delta = Number(e.data.delta);
      if (Number.isFinite(delta) && delta !== 0) {
        window.scrollBy({ top: delta, behavior: 'auto' });
      }
    } else if (e.data.type === 'eye-scroll-ready') {
      try {
        trackingIframe.contentWindow.postMessage({
          type: 'viewport-size',
          width: window.innerWidth,
          height: window.innerHeight
        }, EXTENSION_ORIGIN);
      } catch (_) {}
    } else if (e.data.type === 'eye-scroll-error') {
      console.warn('Eye Scroll Pro:', e.data.message);
    }
  };

  window.addEventListener('message', messageHandler);
}

function stopEyeScroll() {
  if (trackingIframe && trackingIframe.contentWindow) {
    try {
      trackingIframe.contentWindow.postMessage({ type: 'eye-scroll-stop' }, EXTENSION_ORIGIN);
    } catch (_) {}
  }
  if (messageHandler) {
    window.removeEventListener('message', messageHandler);
    messageHandler = null;
  }
  if (trackingIframe && trackingIframe.parentNode) {
    trackingIframe.parentNode.removeChild(trackingIframe);
  }
  trackingIframe = null;
}

chrome.storage.local.get(['eyeScrollActive'], (result) => {
  if (result.eyeScrollActive) {
    setTimeout(() => startEyeScroll(), 1000);
  }
});
