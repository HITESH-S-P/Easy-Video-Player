# Local Video Speed HUD & Playlist Navigator ⚡

A premium Google Chrome extension designed to enhance local video playback. It overlays a glassmorphic, floating controller panel directly onto local video files (`file://` URLs) opened in Chrome, enabling smooth speed adjustments, a smart autoplay engine, and effortless folder-based playlist navigation.

---

## Previews

### Floating HUD Overlay (Half-Width)

The HUD overlay is extremely compact, sitting comfortably on top of any widescreen video. It remains isolated inside the Shadow DOM to prevent CSS styling pollution from local pages.

![HUD Overlay Screenshot](images/hud_screenshot.png)

### Extension Configuration Dashboard

The extension dashboard allows you to verify file system access permissions at a glance and lists essential shortcuts.

![Popup Configuration Screenshot](images/popup_screenshot.png)

---

## Core Features

- 🛸 **Glassmorphic Floating HUD**: Isolated using **Shadow DOM** boundaries. The panel can be repositioned dynamically by dragging its header handle, and it stores its coordinates in local storage.
- ⚡ **Always-on-Screen Speed Controls**:
  - **Fine Tuning**: Click `-0.1` and `+0.1` to adjust playback speed incrementally.
  - **Presets**: Rapidly snap speed to common profiles: `1.0x`, `1.25x`, `1.5x`, and `2.0x`.
  - **Fine Control Slider**: Slide smoothly through rates between `0.25x` and `5.0x`.
  - **Persistence**: Recalls your chosen playback rate across folder files.
- 📁 **Folder-to-Playlist Navigator**:
  - Automatically queries the native Chrome local folder layout to index sibling items.
  - Previous (`⏮`) and Next (`⏭`) buttons handle playlist skipping.
  - **Autoplay Engine**: Auto-advances to the next alphabetical video when the current file ends.
- ⌨ **System-Wide Key Bindings**:
  - Change playback rates and navigation instantaneously without click interactions.

---

## Installation & Setup

### Step 1: Copy Assets & Generate Resized Icons

To register the extension with Chrome, copy the generated design assets and create the resized icons.

1. Open your terminal (Command Prompt or PowerShell).
2. Run the asset application script:
   ```bash
   node apply_icon.js
   ```
3. Verify that the output confirms:
   - Resized icons: `icon16.png`, `icon48.png`, and `icon128.png`
   - Copied screenshots in `images/` directory
   - Updated `manifest.json`

### Step 2: Load the Extension into Google Chrome

1. Open Google Chrome.
2. Go to: **`chrome://extensions/`**
3. Enable **Developer mode** by toggling the switch in the top-right corner.
4. Click **Load unpacked** in the top-left.
5. Choose the **`customVideoPlayer`** folder.

### Step 3: Grant File URL Access (CRITICAL)

Chrome disables local file access for unpacked extensions by default. You must enable it manually:

1. Under the **Local Video Speed HUD & Playlist Navigator** card, click the **Details** button.
2. Scroll down and locate the **Allow access to file URLs** setting.
3. Toggle the switch to **ON**.
4. Open the extension menu from your browser toolbar. The permission check card should now display a green **Access Granted** status.

---

## Complete Usage Guide

### 1. Opening a Local Video

To start playing a local video and activate the overlay:

* **Drag & Drop**: Drag a video file directly from your computer's file explorer and drop it into a blank tab in Chrome.
* **Open File Shortcut**: Open a new tab in Chrome, press `Ctrl` + `O`, search for your video, and click Open.

### 2. Positioning the HUD

* Drag the HUD anywhere on the screen by holding down your left mouse button on the top handle bar (labeled **HUD**).
* To minimize the panel while watching, click the collapse arrow (`▲`) in the top-right or press `Escape`. The panel collapses into a subtle floating gear badge (`⚡`). Click the badge to restore it.

### 3. Autoplay & Playlist controls

* Toggle the **Autoplay** switch at the bottom of the HUD. When active, Chrome automatically navigates to the next video file in alphabetical order.
* Use the skipping buttons (`⏮` and `⏭`) to jump between videos in the directory.

---

## Keyboard Shortcuts Quick Reference

| Action                    | Shortcut Key                                         | Description                                 |
| :------------------------ | :--------------------------------------------------- | :------------------------------------------ |
| **Speed Up**        | `<kbd>`]`</kbd>`                                 | Increases playback speed by `0.10x`       |
| **Slow Down**       | `<kbd>`[`</kbd>`                                 | Decreases playback speed by `0.10x`       |
| **Reset Speed**     | `<kbd>`\</kbd>                                     | Restores speed to standard `1.0x`         |
| **Next Video**      | `<kbd>`N`</kbd>` or `<kbd>`Shift + N`</kbd>` | Skips to the next video in the folder       |
| **Previous Video**  | `<kbd>`P`</kbd>` or `<kbd>`Shift + P`</kbd>` | Returns to the previous video in the folder |
| **Toggle Autoplay** | `<kbd>`A`</kbd>` or `<kbd>`Shift + A`</kbd>` | Turns "Autoplay Next" on/off                |
| **Minimize HUD**    | `<kbd>`Escape`</kbd>`                            | Collapses or expands the floating HUD panel |
