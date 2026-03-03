# Study++ – Focused YouTube Experience

Study++ is a lightweight Chrome/Edge extension designed to help learners stay focused while using YouTube.
It removes distractions, blocks Shorts, and allows users to bookmark important timestamps, transforming YouTube into a structured learning environment.

---

## Overview

Study++ enhances productivity on YouTube by:

- Removing distracting content elements
- Blocking YouTube Shorts
- Enabling timestamp bookmarking per video
- Providing a minimal popup interface for control and navigation

The extension is built using Manifest V3 and follows a clean, modular architecture.

---

## Core Features

### Focus Mode

When enabled, Study++:

- Hides homepage recommendations
- Removes Shorts sections from feeds
- Removes right sidebar suggestions on video pages
- Displays a centered focus message on the homepage
- Blocks direct Shorts URLs by:
  - Pausing playback immediately
  - Displaying a toast notification
  - Redirecting to the homepage

Focus Mode preserves:

- Navigation bar
- Search functionality
- Account login and switching
- Standard video playback

---

### Timestamp Bookmarking

Study++ integrates directly into the YouTube video player:

- Adds a bookmark button inside the video control bar
- Saves the current timestamp when clicked
- Displays a temporary visual animation for feedback
- Stores bookmarks per video using `chrome.storage.local`
- Automatically sorts timestamps chronologically
- Persists bookmarks across sessions

---

### Popup Interface

The popup provides:

- Toggle switch for enabling or disabling Focus Mode
- List of saved bookmarks for the currently active video
- Clickable timestamps to jump to saved moments
- Delete button for removing bookmarks

The interface is minimal and optimized for speed.

---

## Technical Highlights

- Built with Chrome Extension Manifest V3
- Uses `chrome.storage.local` for state management
- Implements a `MutationObserver` to detect YouTube SPA navigation
- Uses message passing between popup and content script
- Custom toast notification replaces blocking alerts
- Scoped DOM manipulation to preserve YouTube core functionality

---

## Project Structure

```
background.js        # Reserved for future background tasks
content.js           # Main logic injected into YouTube pages
manifest.json        # Extension configuration (Manifest V3)
popup.html           # Popup structure
popup.css            # Popup styling
popup.js             # Popup logic and bookmark management
icons/               # Extension icons (16, 32, 48, 128 px)
```

---

## Installation (Developer Mode)

1. Clone or download the repository.
2. Open `chrome://extensions/` in your browser.
3. Enable Developer Mode.
4. Click “Load unpacked”.
5. Select the project folder.
6. The extension will appear in the browser toolbar as Study++.

Reload the extension after making source code changes.

---

## Usage

1. Click the Study++ icon in the browser toolbar.
2. Enable Focus Mode using the toggle.
3. Navigate to YouTube.
4. Search for educational content.
5. While watching a video:
   - Click the bookmark button to save timestamps.

6. Open the popup to:
   - View saved bookmarks
   - Jump to specific timestamps
   - Delete bookmarks

---

## Permissions Used

- `storage` – Save focus mode state and bookmarks
- `tabs` – Identify active tab for jump functionality
- `host_permissions` – Access YouTube pages

All data is stored locally.
No external servers or tracking mechanisms are used.

---

## Future Improvements

### Notes for Timestamps

- Add optional text notes for each bookmark
- Edit and update notes
- Display notes within popup

### Pomodoro Integration

- Built-in focus timer
- Background service worker integration
- Session completion notifications
- Daily focus statistics tracking

### Multi-Site Distraction Blocking

- Extend Focus Mode to additional websites
- Custom blacklist support
- Block or limit social media platforms
- Configurable domain restrictions

### Keyboard Shortcuts

- Shortcut to toggle Focus Mode
- Shortcut to bookmark current timestamp

### Cross-Device Sync

- Optional `chrome.storage.sync` support

### Focus Analytics

- Daily focus time tracking
- Streak counter
- Attempted Shorts access counter

### Export / Import

- Backup bookmarks
- Transfer bookmarks between devices

---

## License

This project is provided for educational and productivity use.
