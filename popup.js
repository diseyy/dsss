// Popup Eye Scroll Pro
let isActive = false;
let isCalibrated = false;
let accuracy = 0;

// Charger l'état
chrome.storage.local.get([
  'eyeScrollActive',
  'eyeScrollCalibrated',
  'calibrationAccuracy'
], (result) => {
  isActive = result.eyeScrollActive || false;
  isCalibrated = result.eyeScrollCalibrated || false;
  accuracy = result.calibrationAccuracy || 0;
  
  updateUI();
});

// Bouton toggle
document.getElementById('toggleBtn').addEventListener('click', async () => {
  if (!isCalibrated) {
    // Ouvrir la calibration
    openCalibration();
    return;
  }
  
  isActive = !isActive;
  await chrome.storage.local.set({ eyeScrollActive: isActive });
  
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (tab) {
    chrome.tabs.sendMessage(tab.id, {
      action: isActive ? 'start' : 'stop'
    }).catch(() => {
      chrome.tabs.reload(tab.id);
    });
  }
  
  updateUI();
});

// Bouton calibration
document.getElementById('calibrateBtn').addEventListener('click', () => {
  openCalibration();
});

function openCalibration() {
  chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
    if (tab) {
      chrome.tabs.sendMessage(tab.id, { action: 'openCalibration' }).catch(() => {
        // Si le content script n'est pas chargé, ouvrir directement la page de calibration
        chrome.tabs.create({ url: chrome.runtime.getURL('calibration.html') });
      });
    }
  });
}

function updateUI() {
  const statusIndicator = document.getElementById('statusIndicator');
  const statusText = document.getElementById('statusText');
  const toggleBtn = document.getElementById('toggleBtn');
  const calibrationStatus = document.getElementById('calibrationStatus');
  const accuracyBadge = document.getElementById('accuracyBadge');
  
  if (isCalibrated) {
    calibrationStatus.innerHTML = `✓ Calibré (Précision: ${Math.round(accuracy)}%)`;
    accuracyBadge.innerHTML = `<span class="accuracy-badge">${Math.round(accuracy)}%</span>`;
  } else {
    calibrationStatus.innerHTML = '⚠️ Calibration requise';
    accuracyBadge.innerHTML = '';
  }
  
  if (isActive && isCalibrated) {
    statusIndicator.className = 'status-indicator status-on';
    statusText.textContent = 'Activé - Suivez vos yeux!';
    toggleBtn.textContent = 'Désactiver';
  } else {
    statusIndicator.className = 'status-indicator status-off';
    statusText.textContent = isCalibrated ? 'Désactivé' : 'Non calibré';
    toggleBtn.textContent = isCalibrated ? 'Activer' : 'Calibrer d\'abord';
  }
}
