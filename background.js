// Local Video Speed HUD & Playlist Navigator - Background Service Worker

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'fetchLocalUrl') {
    fetch(message.url)
      .then(response => {
        return response.text();
      })
      .then(text => {
        sendResponse({ success: true, text: text });
      })
      .catch(error => {
        console.error('Error fetching local URL from background:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep the message channel open for asynchronous response
  }
});
