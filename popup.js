document.addEventListener('DOMContentLoaded', () => {
  const statusCard = document.getElementById('status-card');
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const permissionGuide = document.getElementById('permission-guide');
  const successGuide = document.getElementById('success-guide');
  const btnSettings = document.getElementById('btn-settings');

  // Check file access permission
  function checkFileAccess() {
    if (typeof chrome !== 'undefined' && chrome.extension && chrome.extension.isAllowedFileSchemeAccess) {
      chrome.extension.isAllowedFileSchemeAccess((isAllowed) => {
        if (isAllowed) {
          // Access Granted
          statusCard.classList.remove('denied');
          statusCard.classList.add('granted');
          statusDot.className = 'status-dot green pulse';
          statusText.innerText = 'Access Granted';
          permissionGuide.style.display = 'none';
          successGuide.style.display = 'block';
        } else {
          // Access Denied
          statusCard.classList.remove('granted');
          statusCard.classList.add('denied');
          statusDot.className = 'status-dot red pulse';
          statusText.innerText = 'File URL Access Required';
          permissionGuide.style.display = 'block';
          successGuide.style.display = 'none';
        }
      });
    } else {
      // Fallback/Non-extension context testing
      statusDot.className = 'status-dot red pulse';
      statusText.innerText = 'Extension context not found';
      permissionGuide.style.display = 'block';
    }
  }

  // Open chrome://extensions/?id=YOUR_EXTENSION_ID
  btnSettings.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
      chrome.tabs.create({
        url: `chrome://extensions/?id=${chrome.runtime.id}`
      });
    } else {
      alert('Extension details page is only available in Chrome browser extensions bar.');
    }
  });

  // Check on load
  checkFileAccess();
  
  // Re-check when window gains focus (user toggles settings and comes back)
  window.addEventListener('focus', checkFileAccess);
});
