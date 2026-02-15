// Calibration Eye Scroll Pro avec TensorFlow.js FaceMesh
let model;
let video;
let isCalibrating = false;
let currentPointIndex = 0;
let calibrationData = [];
let calibrationPoints = [];
let recordingFrames = [];
let isRecording = false;
let animationFrameId;

const GRID_SIZE = 5;
const FRAMES_PER_POINT = 50;
const RECORDING_DURATION = 800;
const VALIDATION_POINTS = 5;

function setupAndInit() {
  document.getElementById('start-btn')?.addEventListener('click', startCalibration);
  document.getElementById('finish-btn')?.addEventListener('click', finishCalibration);
  document.getElementById('restart-btn')?.addEventListener('click', () => location.reload());
  init();
}

document.addEventListener('DOMContentLoaded', setupAndInit);
window.runCalibrationInit = setupAndInit;

async function init() {
  updateStatus('Chargement du modèle IA...');
  
  try {
    // Attendre que TensorFlow.js soit chargé
    await tf.ready();
    
    // Charger le modèle FaceMesh de TensorFlow.js
    model = await faceLandmarksDetection.load(
      faceLandmarksDetection.SupportedPackages.mediapipeFacemesh,
      { maxFaces: 1 }
    );
    
    // Initialiser la caméra
    video = document.getElementById('video-preview');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 }
    });
    video.srcObject = stream;
    
    await new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play();
        resolve();
      };
    });
    
    updateStatus('✓ Système prêt !');
    detectFaces();
    
  } catch (error) {
    console.error('Erreur init:', error);
    updateStatus('❌ Erreur: ' + error.message);
  }
}

let latestLandmarks = null;

async function detectFaces() {
  if (!model || !video) return;
  
  try {
    const predictions = await model.estimateFaces({
      input: video,
      returnTensors: false,
      flipHorizontal: false,
      predictIrises: true
    });
    
    if (predictions.length > 0) {
      latestLandmarks = predictions[0].scaledMesh;
      if (isRecording && latestLandmarks) {
        recordFrame(latestLandmarks);
      }
    }
  } catch (error) {
    console.error('Erreur détection:', error);
  }
  
  animationFrameId = requestAnimationFrame(detectFaces);
}

function extractEyeData(landmarks) {
  // Indices pour TensorFlow.js FaceMesh (identiques à MediaPipe)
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

function startCalibration() {
  document.getElementById('intro-screen').style.display = 'none';
  document.getElementById('grid-screen').style.display = 'block';
  updateStatus('Préparation de la grille...');
  createCalibrationGrid();
  setTimeout(() => {
    isCalibrating = true;
    activateNextPoint();
  }, 1000);
}

function createCalibrationGrid() {
  const gridScreen = document.getElementById('grid-screen');
  gridScreen.innerHTML = '';
  calibrationPoints = [];
  
  const marginX = window.innerWidth * 0.1;
  const marginY = window.innerHeight * 0.1;
  const stepX = (window.innerWidth - 2 * marginX) / (GRID_SIZE - 1);
  const stepY = (window.innerHeight - 2 * marginY) / (GRID_SIZE - 1);
  
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const x = marginX + col * stepX;
      const y = marginY + row * stepY;
      const point = document.createElement('div');
      point.className = 'calibration-point';
      point.style.left = x + 'px';
      point.style.top = y + 'px';
      point.dataset.index = calibrationPoints.length;
      gridScreen.appendChild(point);
      calibrationPoints.push({ x, y, element: point });
    }
  }
}

function activateNextPoint() {
  if (currentPointIndex >= calibrationPoints.length) {
    finishCalibrationPhase();
    return;
  }
  
  const point = calibrationPoints[currentPointIndex];
  point.element.classList.add('active');
  updateStatus(`Fixez le point ${currentPointIndex + 1}/${calibrationPoints.length}`);
  updateProgress((currentPointIndex / calibrationPoints.length) * 100);
  setTimeout(() => startRecording(point), 500);
}

function startRecording(point) {
  isRecording = true;
  recordingFrames = [];
  const startTime = Date.now();
  const checkRecording = setInterval(() => {
    if (Date.now() - startTime >= RECORDING_DURATION || recordingFrames.length >= FRAMES_PER_POINT) {
      clearInterval(checkRecording);
      stopRecording(point);
    }
  }, 16);
}

function recordFrame(landmarks) {
  if (!isRecording) return;
  const eyeData = extractEyeData(landmarks);
  const point = calibrationPoints[currentPointIndex];
  recordingFrames.push({
    ...eyeData,
    screenX: point.x,
    screenY: point.y,
    timestamp: Date.now()
  });
}

function stopRecording(point) {
  isRecording = false;
  const cleanedFrames = removeOutliers(recordingFrames);
  calibrationData.push({
    screenX: point.x,
    screenY: point.y,
    frames: cleanedFrames
  });
  point.element.classList.remove('active');
  point.element.classList.add('done');
  currentPointIndex++;
  setTimeout(() => activateNextPoint(), 300);
}

function removeOutliers(frames) {
  if (frames.length < 10) return frames;
  const irisXValues = frames.map(f => f.irisX).sort((a, b) => a - b);
  const irisYValues = frames.map(f => f.irisY).sort((a, b) => a - b);
  const q1X = irisXValues[Math.floor(irisXValues.length * 0.25)];
  const q3X = irisXValues[Math.floor(irisXValues.length * 0.75)];
  const iqrX = q3X - q1X;
  const q1Y = irisYValues[Math.floor(irisYValues.length * 0.25)];
  const q3Y = irisYValues[Math.floor(irisYValues.length * 0.75)];
  const iqrY = q3Y - q1Y;
  return frames.filter(f => {
    return f.irisX >= q1X - 1.5 * iqrX && f.irisX <= q3X + 1.5 * iqrX &&
           f.irisY >= q1Y - 1.5 * iqrY && f.irisY <= q3Y + 1.5 * iqrY;
  });
}

async function finishCalibrationPhase() {
  updateStatus('Calcul du modèle de régression...');
  const trainingData = [];
  calibrationData.forEach(point => {
    point.frames.forEach(frame => {
      trainingData.push({
        x: frame.irisX,
        y: frame.irisY,
        yaw: frame.yaw,
        pitch: frame.pitch,
        distance: frame.distance,
        screenX: point.screenX,
        screenY: point.screenY
      });
    });
  });
  
  console.log('Training data:', trainingData.length, 'frames');
  const calibrationModel = computePolynomialRegression(trainingData);
  
  await chrome.storage.local.set({
    calibrationModel: calibrationModel,
    calibrationDate: new Date().toISOString(),
    trainingDataCount: trainingData.length
  });
  
  console.log('Modèle sauvegardé:', calibrationModel);
  startValidation(calibrationModel);
}

function computePolynomialRegression(data) {
  const n = data.length;
  const X = [];
  const ScreenX = [];
  const ScreenY = [];
  
  data.forEach(d => {
    const x = d.x;
    const y = d.y;
    X.push([1, x, y, x*x, y*y, x*y]);
    ScreenX.push(d.screenX);
    ScreenY.push(d.screenY);
  });
  
  const coeffsX = leastSquares(X, ScreenX);
  const coeffsY = leastSquares(X, ScreenY);
  
  return { coeffsX, coeffsY };
}

function leastSquares(X, y) {
  const XT = transpose(X);
  const XTX = multiply(XT, X);
  const XTX_inv = inverse(XTX);
  const XTy = multiplyVector(XT, y);
  return multiplyVector(XTX_inv, XTy);
}

function transpose(matrix) {
  return matrix[0].map((_, i) => matrix.map(row => row[i]));
}

function multiply(A, B) {
  const result = [];
  for (let i = 0; i < A.length; i++) {
    result[i] = [];
    for (let j = 0; j < B[0].length; j++) {
      let sum = 0;
      for (let k = 0; k < A[0].length; k++) {
        sum += A[i][k] * B[k][j];
      }
      result[i][j] = sum;
    }
  }
  return result;
}

function multiplyVector(matrix, vector) {
  return matrix.map(row => row.reduce((sum, val, i) => sum + val * vector[i], 0));
}

function inverse(matrix) {
  const n = matrix.length;
  const augmented = matrix.map((row, i) => [
    ...row,
    ...Array(n).fill(0).map((_, j) => i === j ? 1 : 0)
  ]);
  
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
        maxRow = k;
      }
    }
    [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];
    
    const pivot = augmented[i][i];
    for (let j = 0; j < 2 * n; j++) {
      augmented[i][j] /= pivot;
    }
    
    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = augmented[k][i];
        for (let j = 0; j < 2 * n; j++) {
          augmented[k][j] -= factor * augmented[i][j];
        }
      }
    }
  }
  
  return augmented.map(row => row.slice(n));
}

function predictGaze(model, eyeData) {
  const { irisX, irisY } = eyeData;
  const features = [1, irisX, irisY, irisX*irisX, irisY*irisY, irisX*irisY];
  const screenX = features.reduce((sum, f, i) => sum + f * model.coeffsX[i], 0);
  const screenY = features.reduce((sum, f, i) => sum + f * model.coeffsY[i], 0);
  return { screenX, screenY };
}

function startValidation(calibrationModel) {
  document.getElementById('grid-screen').style.display = 'none';
  updateStatus('Validation du modèle...');
  
  const validationPoints = [];
  for (let i = 0; i < VALIDATION_POINTS; i++) {
    validationPoints.push({
      x: Math.random() * window.innerWidth * 0.8 + window.innerWidth * 0.1,
      y: Math.random() * window.innerHeight * 0.8 + window.innerHeight * 0.1
    });
  }
  
  let totalError = 0;
  let validationIndex = 0;
  
  const validatePoint = () => {
    if (validationIndex >= validationPoints.length) {
      const avgError = totalError / validationPoints.length;
      const accuracy = Math.max(0, 100 - avgError / 10);
      showValidationResults(accuracy);
      return;
    }
    
    const point = validationPoints[validationIndex];
    const gridScreen = document.getElementById('grid-screen');
    gridScreen.style.display = 'block';
    gridScreen.innerHTML = '';
    
    const pointEl = document.createElement('div');
    pointEl.className = 'validation-point';
    pointEl.style.cssText = `position: absolute; width: 40px; height: 40px; border-radius: 50%; background: #3b82f6; border: 3px solid white; transform: translate(-50%, -50%); left: ${point.x}px; top: ${point.y}px;`;
    gridScreen.appendChild(pointEl);
    
    const predictions = [];
    const startTime = Date.now();
    
    const recordPrediction = setInterval(() => {
      if (Date.now() - startTime > 1000) {
        clearInterval(recordPrediction);
        if (predictions.length > 0) {
          const avgPredX = predictions.reduce((sum, p) => sum + p.x, 0) / predictions.length;
          const avgPredY = predictions.reduce((sum, p) => sum + p.y, 0) / predictions.length;
          const error = Math.sqrt(Math.pow(avgPredX - point.x, 2) + Math.pow(avgPredY - point.y, 2));
          totalError += error;
          console.log(`Point ${validationIndex + 1}: Erreur = ${error.toFixed(2)}px`);
        }
        validationIndex++;
        validatePoint();
      } else if (latestLandmarks) {
        const eyeData = extractEyeData(latestLandmarks);
        const pred = predictGaze(calibrationModel, eyeData);
        predictions.push({ x: pred.screenX, y: pred.screenY });
      }
    }, 50);
  };
  
  setTimeout(validatePoint, 500);
}

function showValidationResults(accuracy) {
  document.getElementById('grid-screen').style.display = 'none';
  document.getElementById('validation-screen').style.display = 'block';
  document.getElementById('status').style.display = 'none';
  document.getElementById('accuracy-score').textContent = Math.round(accuracy) + '%';
  
  let message = '';
  if (accuracy >= 90) message = '🎉 Excellente précision ! Le système est prêt.';
  else if (accuracy >= 75) message = '✓ Bonne précision. Vous pouvez l\'utiliser.';
  else if (accuracy >= 60) message = '⚠️ Précision moyenne. Recalibration recommandée.';
  else message = '❌ Précision faible. Veuillez recalibrer.';
  
  document.getElementById('accuracy-message').textContent = message;
  chrome.storage.local.set({ calibrationAccuracy: accuracy });
}

function finishCalibration() {
  chrome.storage.local.set({ eyeScrollCalibrated: true });
  window.close();
}

function updateStatus(text) {
  document.getElementById('status-text').textContent = text;
}

function updateProgress(percent) {
  document.getElementById('progress-bar').style.width = percent + '%';
}
