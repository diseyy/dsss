/**
 * Eye Scroll Pro - Boucle de tracking (page dédiée extension)
 * Envoie les deltas de scroll au parent (content script) via postMessage.
 */
let model = null;
let video = null;
let calibrationModel = null;
let gazeHistory = [];
const HISTORY_SIZE = 5;
const YAW_THRESHOLD = 30;
const PITCH_THRESHOLD = 25;
const MAX_SCROLL = 15;
let animationFrameId = null;
let isRunning = true;
let viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

function predictGaze(eyeData) {
  const { irisX, irisY } = eyeData;
  const features = [1, irisX, irisY, irisX * irisX, irisY * irisY, irisX * irisY];
  const screenX = features.reduce((sum, f, i) => sum + f * calibrationModel.coeffsX[i], 0);
  const screenY = features.reduce((sum, f, i) => sum + f * calibrationModel.coeffsY[i], 0);
  return { screenX, screenY };
}

function extractEyeData(landmarks) {
  const leftIris = landmarks[468];
  const rightIris = landmarks[473];
  const irisX = (leftIris[0] + rightIris[0]) / 2 / video.videoWidth;
  const irisY = (leftIris[1] + rightIris[1]) / 2 / video.videoHeight;
  const nose = landmarks[1];
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];
  const yaw = (rightIris[0] - leftIris[0]) / video.videoWidth * 100;
  const pitch = (nose[1] - irisY * video.videoHeight) / video.videoHeight * 100;
  const eyeDistance = Math.sqrt(
    Math.pow((rightEye[0] - leftEye[0]) / video.videoWidth, 2) +
    Math.pow((rightEye[1] - leftEye[1]) / video.videoHeight, 2)
  );
  const distance = 1 / eyeDistance;
  return { irisX, irisY, yaw, pitch, distance };
}

function filterGaze(gaze) {
  gazeHistory.push(gaze);
  if (gazeHistory.length > HISTORY_SIZE) gazeHistory.shift();
  const n = gazeHistory.length;
  const avgX = gazeHistory.reduce((s, g) => s + g.screenX, 0) / n;
  const avgY = gazeHistory.reduce((s, g) => s + g.screenY, 0) / n;
  return { screenX: avgX, screenY: avgY };
}

function sendScrollDelta(delta) {
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'eye-scroll-delta', delta }, '*');
  }
}

async function detectLoop() {
  if (!isRunning || !model || !video || !calibrationModel) return;
  try {
    const predictions = await model.estimateFaces({
      input: video,
      returnTensors: false,
      flipHorizontal: false,
      predictIrises: true
    });
    if (predictions.length > 0) {
      const landmarks = predictions[0].scaledMesh;
      const eyeData = extractEyeData(landmarks);
      if (Math.abs(eyeData.yaw) > YAW_THRESHOLD || Math.abs(eyeData.pitch) > PITCH_THRESHOLD) {
        sendScrollDelta(0);
        animationFrameId = requestAnimationFrame(detectLoop);
        return;
      }
      const gaze = predictGaze(eyeData);
      const filtered = filterGaze(gaze);
      const relativeY = filtered.screenY / viewportHeight;
      const deadZone = 0.3;
      const centerStart = 0.5 - deadZone / 2;
      const centerEnd = 0.5 + deadZone / 2;
      let delta = 0;
      if (relativeY < centerStart) {
        const intensity = (centerStart - relativeY) / centerStart;
        delta = -intensity * MAX_SCROLL;
      } else if (relativeY > centerEnd) {
        const intensity = (relativeY - centerEnd) / (1 - centerEnd);
        delta = intensity * MAX_SCROLL;
      }
      sendScrollDelta(Math.round(delta));
    } else {
      sendScrollDelta(0);
    }
  } catch (e) {
    sendScrollDelta(0);
  }
  animationFrameId = requestAnimationFrame(detectLoop);
}

window.runTrackingInit = async function () {
  const { calibrationModel: stored } = await chrome.storage.local.get(['calibrationModel']);
  if (!stored) {
    window.parent.postMessage({ type: 'eye-scroll-error', message: 'Non calibré' }, '*');
    return;
  }
  calibrationModel = stored;
  video = document.createElement('video');
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;';
  document.body.appendChild(video);
  const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
  video.srcObject = stream;
  await new Promise((resolve) => {
    video.onloadedmetadata = () => { video.play(); resolve(); };
  });
  model = await faceLandmarksDetection.load(
    faceLandmarksDetection.SupportedPackages.mediapipeFacemesh,
    { maxFaces: 1 }
  );
  isRunning = true;
  if (typeof window.runTrackingReady === 'function') {
    window.runTrackingReady();
  }
  detectLoop();
};

window.addEventListener('message', (e) => {
  if (!e.data) return;
  if (e.data.type === 'eye-scroll-stop') {
    isRunning = false;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    if (video && video.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
    }
  } else if (e.data.type === 'viewport-size' && typeof e.data.height === 'number') {
    viewportHeight = e.data.height;
  }
});

window.runTrackingReady = function () {
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'eye-scroll-ready' }, '*');
  }
};
