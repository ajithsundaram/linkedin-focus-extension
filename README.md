# LinkedIn Focus Mode

A Chrome extension that hides images, videos, and media from your LinkedIn feed so you can browse without distractions.

## Features

- Hides all images, videos, GIFs, carousels, and embedded media from the LinkedIn feed
- Preserves navigation icons and UI elements so LinkedIn stays fully usable
- Collapses blank space left behind by hidden media
- Survives SPA navigation (works as you move between pages without a full reload)
- MutationObserver catches lazy-loaded media as it appears
- Toggle on/off instantly from the extension popup — no page reload needed
- State is synced via `chrome.storage.sync` so it persists across sessions

## Installation

Since this extension isn't on the Chrome Web Store, install it in developer mode:

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** and select the project folder

The LinkedIn Focus icon will appear in your toolbar.

## Usage

Click the extension icon on any LinkedIn page and toggle **Hide Images & Videos** on or off. The change takes effect immediately on the active tab.

## Project Structure

```
├── manifest.json       # Extension manifest (Manifest V3)
├── content.js          # Content script — CSS injection + MutationObserver
├── popup.html          # Popup UI
├── popup.js            # Popup logic — reads/writes storage, messages content script
├── generate_icons.py   # Script to generate icon PNGs
├── icon16.png
├── icon48.png
└── icon128.png
```

## How It Works

`content.js` runs at `document_start` and immediately injects a `<style>` tag with CSS rules that hide media elements. A `MutationObserver` watches for newly added nodes (LinkedIn's infinite-scroll feed) and hides them as they appear. It also re-injects the stylesheet if LinkedIn's SPA navigation removes it.

The popup communicates with the content script via `chrome.runtime.sendMessage`, so toggling the switch takes effect without a page reload.
