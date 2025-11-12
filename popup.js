// Popup script for YouTube Speed Controller

document.addEventListener('DOMContentLoaded', () => {
    const speedButtons = document.querySelectorAll('.speed-btn');
    
    speedButtons.forEach(button => {
      button.addEventListener('click', () => {
        const speed = parseFloat(button.dataset.speed);
        
        // Send message to content script
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'setSpeed',
              speed: speed
            }, (response) => {
              if (chrome.runtime.lastError) {
                console.error('Error:', chrome.runtime.lastError.message);
              }
            });
          }
        });
        
        // Visual feedback
        speedButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
      });
    });
    
    // Load and highlight current speed
    chrome.storage.local.get(['lastSpeed'], (result) => {
      if (result.lastSpeed) {
        speedButtons.forEach(btn => {
          if (parseFloat(btn.dataset.speed) === result.lastSpeed) {
            btn.classList.add('active');
          }
        });
      }
    });
  });