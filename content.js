// YouTube Speed Controller Content Script

let speedDisplay = null;
const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];

// Create speed display overlay
function createSpeedDisplay() {
  if (speedDisplay) return;
  
  speedDisplay = document.createElement('div');
  speedDisplay.id = 'yt-speed-display';
  speedDisplay.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    font-size: 24px;
    font-weight: bold;
    z-index: 10000;
    display: none;
    transition: opacity 0.3s;
    font-family: Arial, sans-serif;
  `;
  document.body.appendChild(speedDisplay);
}

// Show speed notification
function showSpeed(speed) {
  if (!speedDisplay) createSpeedDisplay();
  
  speedDisplay.textContent = `Speed: ${speed}x`;
  speedDisplay.style.display = 'block';
  
  setTimeout(() => {
    speedDisplay.style.display = 'none';
  }, 1500);
}

// Get video element
function getVideo() {
  return document.querySelector('video');
}

// Set playback speed
function setSpeed(speed) {
  const video = getVideo();
  if (video) {
    video.playbackRate = speed;
    showSpeed(speed);
    
    // Save speed preference
    chrome.storage.local.set({ lastSpeed: speed });
  }
}

// Increase speed
function increaseSpeed() {
  const video = getVideo();
  if (!video) return;
  
  const currentSpeed = video.playbackRate;
  const nextSpeed = speeds.find(s => s > currentSpeed) || speeds[speeds.length - 1];
  setSpeed(nextSpeed);
}

// Decrease speed
function decreaseSpeed() {
  const video = getVideo();
  if (!video) return;
  
  const currentSpeed = video.playbackRate;
  const prevSpeed = speeds.reverse().find(s => s < currentSpeed) || speeds[0];
  speeds.reverse();
  setSpeed(prevSpeed);
}

// Reset to normal speed
function resetSpeed() {
  setSpeed(1);
}

// Keyboard shortcuts handler
document.addEventListener('keydown', (e) => {
  // Ignore if user is typing in input fields
  if (e.target.tagName === 'INPUT' || 
      e.target.tagName === 'TEXTAREA' || 
      e.target.isContentEditable) {
    return;
  }
  
  // Shortcuts (you can customize these)
  switch(e.key.toLowerCase()) {
    case 's': // S - Decrease speed
      e.preventDefault();
      decreaseSpeed();
      break;
    case 'd': // D - Increase speed
      e.preventDefault();
      increaseSpeed();
      break;
    case 'r': // R - Reset speed
      e.preventDefault();
      resetSpeed();
      break;
    case '1': // 1 - 1x speed
    case '2': // 2 - 2x speed
    case '3': // 3 - 3x speed
      if (!e.shiftKey) {
        e.preventDefault();
        setSpeed(parseInt(e.key));
      }
      break;
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'setSpeed') {
    setSpeed(request.speed);
    sendResponse({ success: true });
  }
  return true;
});

// Initialize
createSpeedDisplay();

// Restore last speed preference
chrome.storage.local.get(['lastSpeed'], (result) => {
  if (result.lastSpeed) {
    const video = getVideo();
    if (video) {
      video.playbackRate = result.lastSpeed;
    }
  }
});

console.log('YouTube Speed Controller loaded! Use S/D to adjust speed, R to reset.');