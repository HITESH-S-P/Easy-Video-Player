// Local Video Speed HUD & Playlist Navigator - Content Script

(function () {
  // Prevent double injection
  if (window.LocalVideoControllerInjected) return;
  window.LocalVideoControllerInjected = true;

  let videoElement = null;
  let videoPlaylist = [];
  let currentIndex = -1;
  let autoplayEnabled = false;
  let isCollapsed = false;

  // Initialize extension logic
  function init() {
    // Check if the page contains a video element
    const video = document.querySelector('video');
    if (video) {
      setupController(video);
    } else {
      // Use MutationObserver in case the video element loads dynamically
      const observer = new MutationObserver((mutations, obs) => {
        const v = document.querySelector('video');
        if (v) {
          obs.disconnect();
          setupController(v);
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });

      // Fallback load event
      window.addEventListener('load', () => {
        const v = document.querySelector('video');
        if (v) setupController(v);
      });
    }
  }

  // Setup HUD and bindings
  function setupController(video) {
    if (videoElement) return; // Already setup
    videoElement = video;

    // Load folder playlist first
    loadPlaylist(window.location.href);

    // Create container and Shadow Root for styling isolation
    const container = document.createElement('div');
    container.id = 'local-video-hud-root';
    container.style.position = 'fixed';
    container.style.top = '20px';
    container.style.right = '20px';
    container.style.zIndex = '2147483647'; // Max z-index
    container.style.fontFamily = "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    
    const shadow = container.attachShadow({ mode: 'open' });

    // CSS Styling
    const style = document.createElement('style');
    style.textContent = `
      :host {
        --color-bg: rgba(18, 18, 28, 0.85);
        --color-border: rgba(255, 255, 255, 0.08);
        --color-accent: #ab7cff;
        --color-accent-hover: #bd94ff;
        --color-accent-rgb: 171, 124, 255;
        --color-green: #00e680;
        --color-red: #ff3366;
        --color-text: #ffffff;
        --color-text-sub: rgba(255, 255, 255, 0.6);
        --transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      }

      /* Panel Main Container */
      .hud-panel {
        background: var(--color-bg);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid var(--color-border);
        border-radius: 12px;
        width: 125px;
        padding: 10px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
        color: var(--color-text);
        display: flex;
        flex-direction: column;
        gap: 8px;
        user-select: none;
        transition: var(--transition);
        transform-origin: top right;
      }

      .hud-panel.collapsed {
        width: 48px;
        height: 48px;
        padding: 0;
        border-radius: 50%;
        justify-content: center;
        align-items: center;
        overflow: hidden;
      }

      /* Drag handle */
      .drag-handle {
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: grab;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }

      .drag-handle:active {
        cursor: grabbing;
      }

      .hud-panel.collapsed .drag-handle {
        display: none;
      }

      .title-group {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .title-group .logo {
        font-size: 14px;
      }

      .title-group h4 {
        margin: 0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        color: var(--color-accent);
      }

      /* Header actions */
      .header-actions {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .icon-btn {
        background: transparent;
        border: none;
        color: var(--color-text-sub);
        cursor: pointer;
        width: 22px;
        height: 22px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: var(--transition);
      }

      .icon-btn:hover {
        background: rgba(255, 255, 255, 0.08);
        color: var(--color-text);
      }

      /* Speed indicator & fine controls */
      .speed-display-section {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }

      .hud-panel.collapsed .speed-display-section {
        display: none;
      }

      .speed-val-row {
        display: flex;
        align-items: baseline;
        gap: 2px;
      }

      .speed-val {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.5px;
        background: linear-gradient(135deg, #ffffff 40%, var(--color-accent) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .speed-unit {
        font-size: 14px;
        font-weight: 600;
        color: var(--color-accent);
      }

      /* Speed fine tuner */
      .fine-tune-row {
        display: flex;
        gap: 4px;
        width: 100%;
      }

      .btn-tune {
        flex: 1;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);
        color: var(--color-text);
        font-size: 9px;
        font-weight: 600;
        padding: 4px 0;
        border-radius: 6px;
        cursor: pointer;
        transition: var(--transition);
        text-align: center;
      }

      .btn-tune:hover {
        background: rgba(var(--color-accent-rgb), 0.15);
        border-color: rgba(var(--color-accent-rgb), 0.3);
      }

      /* Slider */
      .slider-container {
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 100%;
      }

      .hud-panel.collapsed .slider-container {
        display: none;
      }

      .slider-track {
        -webkit-appearance: none;
        width: 100%;
        height: 5px;
        border-radius: 3px;
        background: rgba(255, 255, 255, 0.1);
        outline: none;
      }

      .slider-track::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 13px;
        height: 13px;
        border-radius: 50%;
        background: var(--color-accent);
        box-shadow: 0 0 10px var(--color-accent);
        cursor: pointer;
        transition: var(--transition);
      }

      .slider-track::-webkit-slider-thumb:hover {
        transform: scale(1.2);
        background: var(--color-accent-hover);
      }

      /* Presets */
      .presets-row {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 4px;
        width: 100%;
      }

      .hud-panel.collapsed .presets-row {
        display: none;
      }

      .btn-preset {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);
        color: var(--color-text-sub);
        font-size: 9px;
        padding: 4px 0;
        border-radius: 6px;
        cursor: pointer;
        transition: var(--transition);
        text-align: center;
      }

      .btn-preset:hover, .btn-preset.active {
        background: var(--color-accent);
        border-color: var(--color-accent);
        color: var(--color-text);
        box-shadow: 0 2px 8px rgba(var(--color-accent-rgb), 0.35);
      }

      /* Folder playlist Navigation Controls */
      .nav-section {
        display: flex;
        flex-direction: column;
        gap: 8px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        padding-top: 10px;
      }

      .hud-panel.collapsed .nav-section {
        display: none;
      }

      .playlist-title {
        font-size: 9px;
        color: var(--color-text-sub);
        font-weight: 600;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
      }

      .nav-buttons-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }

      .btn-nav {
        flex: 1;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);
        color: var(--color-text);
        border-radius: 6px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: var(--transition);
      }

      .btn-nav:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.15);
      }

      .btn-nav:disabled {
        opacity: 0.3;
        cursor: not-allowed;
      }

      /* Toggle switch wrapper */
      .toggle-container {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: rgba(255, 255, 255, 0.02);
        padding: 4px 6px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.04);
      }

      .toggle-label {
        font-size: 9px;
        color: var(--color-text-sub);
        font-weight: 500;
      }

      .switch {
        position: relative;
        display: inline-block;
        width: 32px;
        height: 18px;
      }

      .switch input {
        opacity: 0;
        width: 0;
        height: 0;
      }

      .slider-toggle {
        position: absolute;
        cursor: pointer;
        top: 0; left: 0; right: 0; bottom: 0;
        background-color: rgba(255, 255, 255, 0.15);
        transition: .4s;
        border-radius: 18px;
      }

      .slider-toggle:before {
        position: absolute;
        content: "";
        height: 12px;
        width: 12px;
        left: 3px;
        bottom: 3px;
        background-color: white;
        transition: .3s;
        border-radius: 50%;
      }

      input:checked + .slider-toggle {
        background-color: var(--color-green);
      }

      input:checked + .slider-toggle:before {
        transform: translateX(14px);
      }

      /* Collapsed Gear Icon Trigger */
      .collapsed-trigger {
        display: none;
        cursor: pointer;
        font-size: 20px;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        align-items: center;
        justify-content: center;
        transition: var(--transition);
        animation: spin 8s linear infinite;
        background: transparent;
        border: none;
      }

      .hud-panel.collapsed .collapsed-trigger {
        display: flex;
      }

      @keyframes spin {
        100% { transform: rotate(360deg); }
      }

      /* Tooltip */
      .tooltip {
        position: relative;
      }

      .tooltip:hover::after {
        content: attr(data-tip);
        position: absolute;
        bottom: 120%;
        left: 50%;
        transform: translateX(-50%);
        background: #1e1e2d;
        color: #fff;
        font-size: 10px;
        padding: 4px 6px;
        border-radius: 4px;
        white-space: nowrap;
        border: 1px solid rgba(255, 255, 255, 0.1);
        pointer-events: none;
      }
    `;

    // HTML Structure
    const hud = document.createElement('div');
    hud.className = 'hud-panel';

    hud.innerHTML = `
      <!-- Collapsed State Bubble Trigger -->
      <button class="collapsed-trigger" id="collapsed-trigger" title="Expand HUD">⚡</button>

      <!-- Drag Handle -->
      <div class="drag-handle" id="drag-handle">
        <div class="title-group">
          <span class="logo">⚡</span>
          <h4>HUD</h4>
        </div>
        <div class="header-actions">
          <button class="icon-btn tooltip" id="btn-collapse" data-tip="Collapse (Esc)" title="Collapse HUD">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 15l-6-6-6 6"/></svg>
          </button>
        </div>
      </div>

      <!-- Playback Speed Section -->
      <div class="speed-display-section">
        <div class="speed-val-row">
          <span class="speed-val" id="speed-val">1.00</span>
          <span class="speed-unit">x</span>
        </div>
        
        <div class="fine-tune-row">
          <button class="btn-tune tooltip" id="btn-slow" data-tip="[ Slow Down" title="Slower (0.1x)">-0.1</button>
          <button class="btn-tune tooltip" id="btn-reset" data-tip="\\ Reset" title="Reset (1x)">1.0</button>
          <button class="btn-tune tooltip" id="btn-fast" data-tip="] Speed Up" title="Faster (+0.1x)">+0.1</button>
        </div>
      </div>

      <!-- Speed Slider -->
      <div class="slider-container">
        <input type="range" class="slider-track" id="speed-slider" min="0.25" max="5.0" step="0.05" value="1.00">
        <div class="presets-row">
          <button class="btn-preset active" data-speed="1.0">1.0x</button>
          <button class="btn-preset" data-speed="1.25">1.25x</button>
          <button class="btn-preset" data-speed="1.5">1.5x</button>
          <button class="btn-preset" data-speed="2.0">2.0x</button>
        </div>
      </div>

      <!-- Playlist Navigation Section -->
      <div class="nav-section">
        <div class="playlist-title" id="playlist-title">No Playlist</div>
        <div class="nav-buttons-row">
          <button class="btn-nav tooltip" id="btn-prev" data-tip="Shift+P" disabled title="Previous video">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
          </button>
          <button class="btn-nav tooltip" id="btn-next" data-tip="Shift+N" disabled title="Next video">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6zm9-12h2v12h-2z"/></svg>
          </button>
        </div>
        
        <!-- Autoplay toggle -->
        <div class="toggle-container">
          <span class="toggle-label">Autoplay</span>
          <label class="switch">
            <input type="checkbox" id="toggle-autoplay">
            <span class="slider-toggle"></span>
          </label>
        </div>
      </div>
    `;

    shadow.appendChild(style);
    shadow.appendChild(hud);
    document.body.appendChild(container);

    // Get HTML elements inside shadow root
    const elSpeedVal = shadow.getElementById('speed-val');
    const elSpeedSlider = shadow.getElementById('speed-slider');
    const elBtnSlow = shadow.getElementById('btn-slow');
    const elBtnReset = shadow.getElementById('btn-reset');
    const elBtnFast = shadow.getElementById('btn-fast');
    const elBtnPrev = shadow.getElementById('btn-prev');
    const elBtnNext = shadow.getElementById('btn-next');
    const elToggleAutoplay = shadow.getElementById('toggle-autoplay');
    const elPlaylistTitle = shadow.getElementById('playlist-title');
    const elBtnCollapse = shadow.getElementById('btn-collapse');
    const elCollapsedTrigger = shadow.getElementById('collapsed-trigger');
    const elDragHandle = shadow.getElementById('drag-handle');
    const elPresetBtns = shadow.querySelectorAll('.btn-preset');

    // Load initial settings from chrome.storage
    chrome.storage.local.get(['autoplay', 'lastSpeed', 'hudCollapsed', 'hudPosition'], (res) => {
      if (res.autoplay !== undefined) {
        autoplayEnabled = res.autoplay;
        elToggleAutoplay.checked = autoplayEnabled;
      }
      if (res.lastSpeed !== undefined) {
        setSpeed(res.lastSpeed);
      } else {
        setSpeed(videoElement.playbackRate);
      }
      if (res.hudCollapsed !== undefined) {
        setCollapsed(res.hudCollapsed);
      }
      if (res.hudPosition !== undefined) {
        container.style.top = res.hudPosition.top;
        container.style.right = 'auto'; // override default right
        container.style.left = res.hudPosition.left;
      }
    });

    // Speed Control Logic
    function setSpeed(speed) {
      // Chrome caps speed between 0.0625 and 16.0
      speed = Math.max(0.0625, Math.min(speed, 16.0));
      speed = Math.round(speed * 100) / 100; // Round to 2 decimal places

      videoElement.playbackRate = speed;
      elSpeedVal.innerText = speed.toFixed(2);
      elSpeedSlider.value = speed;

      // Update preset active classes
      elPresetBtns.forEach(btn => {
        if (parseFloat(btn.dataset.speed) === speed) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      // Save speed
      chrome.storage.local.set({ lastSpeed: speed });
    }

    // Toggle Collapsed Panel
    function setCollapsed(collapsed) {
      isCollapsed = collapsed;
      if (collapsed) {
        hud.classList.add('collapsed');
      } else {
        hud.classList.remove('collapsed');
      }
      chrome.storage.local.set({ hudCollapsed: collapsed });
    }

    // Event Bindings
    elSpeedSlider.addEventListener('input', (e) => {
      setSpeed(parseFloat(e.target.value));
    });

    elBtnSlow.addEventListener('click', () => {
      setSpeed(videoElement.playbackRate - 0.10);
    });

    elBtnReset.addEventListener('click', () => {
      setSpeed(1.0);
    });

    elBtnFast.addEventListener('click', () => {
      setSpeed(videoElement.playbackRate + 0.10);
    });

    elPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setSpeed(parseFloat(btn.dataset.speed));
      });
    });

    elToggleAutoplay.addEventListener('change', (e) => {
      autoplayEnabled = e.target.checked;
      chrome.storage.local.set({ autoplay: autoplayEnabled });
    });

    elBtnCollapse.addEventListener('click', () => {
      setCollapsed(true);
    });

    elCollapsedTrigger.addEventListener('click', () => {
      setCollapsed(false);
    });

    // Navigation buttons click events
    elBtnPrev.addEventListener('click', playPrev);
    elBtnNext.addEventListener('click', playNext);

    // Draggable HUD functionality
    let isDragging = false;
    let dragStartX, dragStartY;

    elDragHandle.addEventListener('mousedown', (e) => {
      isDragging = true;
      const rect = container.getBoundingClientRect();
      dragStartX = e.clientX - rect.left;
      dragStartY = e.clientY - rect.top;

      function onMouseMove(e) {
        if (!isDragging) return;
        let left = e.clientX - dragStartX;
        let top = e.clientY - dragStartY;

        // Constraint check
        const maxX = window.innerWidth - rect.width;
        const maxY = window.innerHeight - rect.height;
        left = Math.max(0, Math.min(left, maxX));
        top = Math.max(0, Math.min(top, maxY));

        container.style.left = `${left}px`;
        container.style.top = `${top}px`;
        container.style.right = 'auto'; // Disable default right positioning
      }

      function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);

        // Save position in storage
        chrome.storage.local.set({
          hudPosition: {
            top: container.style.top,
            left: container.style.left
          }
        });
      }

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      // Ignore if user is typing in a text field
      if (['input', 'textarea', 'select'].includes(document.activeElement.tagName.toLowerCase())) {
        return;
      }

      switch (e.key) {
        case ']':
          setSpeed(videoElement.playbackRate + 0.10);
          break;
        case '[':
          setSpeed(videoElement.playbackRate - 0.10);
          break;
        case '\\':
          setSpeed(1.0);
          break;
        case 'n':
        case 'N':
          if (e.shiftKey || e.key === 'N') {
            playNext();
          } else {
            // Check if shift is pressed, if not, also allow 'N' for raw video pages
            if (document.body.childElementCount === 1 && document.body.firstElementChild.tagName === 'VIDEO') {
              playNext();
            }
          }
          break;
        case 'p':
        case 'P':
          if (e.shiftKey || e.key === 'P') {
            playPrev();
          } else {
            if (document.body.childElementCount === 1 && document.body.firstElementChild.tagName === 'VIDEO') {
              playPrev();
            }
          }
          break;
        case 'a':
        case 'A':
          if (e.shiftKey || e.key === 'A') {
            autoplayEnabled = !autoplayEnabled;
            elToggleAutoplay.checked = autoplayEnabled;
            chrome.storage.local.set({ autoplay: autoplayEnabled });
          }
          break;
        case 'Escape':
          setCollapsed(!isCollapsed);
          break;
      }
    });

    // Autoplay when video ends
    videoElement.addEventListener('ended', () => {
      if (autoplayEnabled) {
        playNext();
      }
    });

    // Sync speed display with native events (in case changed by other means like default controls)
    videoElement.addEventListener('ratechange', () => {
      const speed = videoElement.playbackRate;
      elSpeedVal.innerText = speed.toFixed(2);
      elSpeedSlider.value = speed;
    });
  }

  // Load parent folder directory and list files
  async function loadPlaylist(currentVideoUrl) {
    const parentUrl = currentVideoUrl.substring(0, currentVideoUrl.lastIndexOf('/') + 1);
    try {
      // Fetch via background service worker to bypass CORS / local file fetch restrictions in page context
      const html = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ action: 'fetchLocalUrl', url: parentUrl }, (response) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else if (response && response.success) {
            resolve(response.text);
          } else {
            reject(new Error(response ? response.error : 'Failed to query directory from background'));
          }
        });
      });

      const files = [];
      const lines = html.split('\n');
      for (const line of lines) {
        if (line.includes('addRow(')) {
          const startIndex = line.indexOf('addRow(') + 7;
          const endIndex = line.lastIndexOf(');');
          if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
            const argsText = '[' + line.substring(startIndex, endIndex) + ']';
            try {
              const args = JSON.parse(argsText);
              files.push({
                name: args[0],
                url: args[1],
                isdir: !!args[2],
                size: args[3],
                sizeString: args[4],
                dateModified: args[5],
                dateModifiedString: args[6]
              });
            } catch (e) {
              // Ignore line parse issues
            }
          }
        }
      }

      // Filter to video files only
      const videoExtensions = ['mp4', 'webm', 'ogg', 'ogv', 'mov', 'mkv', 'avi', 'flv', 'wmv', 'm4v', '3gp'];
      const videoFiles = files.filter(file => {
        if (file.isdir) return false;
        const ext = file.name.split('.').pop().toLowerCase();
        return videoExtensions.includes(ext);
      });

      // Sort files alphabetically
      videoFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

      // Map to absolute URLs
      videoPlaylist = videoFiles.map(file => {
        return {
          name: file.name,
          url: new URL(file.url, parentUrl).href
        };
      });

      // Find current video index
      const normalizedCurrent = new URL(currentVideoUrl).href;
      currentIndex = videoPlaylist.findIndex(item => {
        return new URL(item.url).href === normalizedCurrent;
      });

      updateNavigationButtons();
    } catch (err) {
      console.error("Failed to load local folder files:", err);
      const root = document.getElementById('local-video-hud-root');
      if (root && root.shadowRoot) {
        const elPlaylistTitle = root.shadowRoot.getElementById('playlist-title');
        if (elPlaylistTitle) {
          elPlaylistTitle.innerText = "Error reading directory";
          elPlaylistTitle.style.color = "#ff3366";
        }
      }
    }
  }

  // Update enable/disabled status of buttons
  function updateNavigationButtons() {
    const root = document.getElementById('local-video-hud-root');
    if (!root || !root.shadowRoot) return;

    const elBtnPrev = root.shadowRoot.getElementById('btn-prev');
    const elBtnNext = root.shadowRoot.getElementById('btn-next');
    const elPlaylistTitle = root.shadowRoot.getElementById('playlist-title');

    if (currentIndex !== -1 && videoPlaylist.length > 0) {
      elBtnPrev.disabled = (currentIndex === 0);
      elBtnNext.disabled = (currentIndex === videoPlaylist.length - 1);
      
      const currentName = videoPlaylist[currentIndex].name;
      elPlaylistTitle.innerText = `Playlist: ${currentIndex + 1} / ${videoPlaylist.length}`;
      elPlaylistTitle.title = currentName;
      elPlaylistTitle.style.color = 'rgba(255, 255, 255, 0.6)';
    } else {
      elBtnPrev.disabled = true;
      elBtnNext.disabled = true;
      elPlaylistTitle.innerText = "No playlist found";
    }
  }

  // Play next video
  function playNext() {
    if (currentIndex !== -1 && currentIndex < videoPlaylist.length - 1) {
      window.location.href = videoPlaylist[currentIndex + 1].url;
    }
  }

  // Play previous video
  function playPrev() {
    if (currentIndex > 0) {
      window.location.href = videoPlaylist[currentIndex - 1].url;
    }
  }

  // Start initialization
  init();
})();
