// Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Eye Scroll Pro installé');
  
  chrome.storage.local.set({
    eyeScrollActive: false,
    eyeScrollCalibrated: false,
    calibrationAccuracy: 0
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getStatus') {
    chrome.storage.local.get(['eyeScrollActive', 'eyeScrollCalibrated'], (result) => {
      sendResponse(result);
    });
    return true;
  }
});
