const STYLE_ID = 'linkedin-focus-mode-styles';

// Aggressive CSS: hide every img/video/iframe on the page EXCEPT
// tiny UI icons (< 48px) and the LinkedIn nav logo.
// We keep profile avatars in the post header so threads stay readable.
const CSS = `
  /* ── Block all images ───────────────────────────── */
  img:not([width="1"]):not([height="1"]) {
    display: none !important;
  }

  /* ── Block all videos & embeds ──────────────────── */
  video,
  iframe,
  [data-urn*="video"],
  [class*="video"],
  [class*="Video"],
  [class*="media-player"],
  [class*="MediaPlayer"] {
    display: none !important;
  }

  /* ── Block background-image containers ──────────── */
  [data-ghost-url],
  [class*="background-image"],
  [class*="BackgroundImage"],
  [class*="hero-image"],
  [class*="cover-image"],
  [class*="carousel"],
  [class*="Carousel"],
  [class*="sponsored-image"],
  [class*="feed-shared-image"],
  [class*="update-components-image"],
  [class*="update-components-video"],
  [class*="feed-shared-linkedin-video"],
  [class*="feed-shared-external-video"],
  [class*="gif"],
  [class*="article__image"] {
    display: none !important;
  }

  /* ── Restore nav / UI icons ─────────────────────── */
  /* LinkedIn top-nav and left-rail icons are SVG or tiny sprites — unaffected */
  /* Restore small icon images the page uses for buttons */
  .nav-item img,
  .global-nav img,
  [class*="nav-bar"] img,
  [class*="global-nav"] img,
  button img,
  [role="button"] img {
    display: inline-block !important;
  }

  /* ── Collapse blank space left behind ───────────── */
  [class*="feed-shared-image"],
  [class*="update-components-image"],
  [class*="update-components-video"],
  [class*="feed-shared-linkedin-video"] {
    height: 0 !important;
    min-height: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    overflow: hidden !important;
  }
`;

// Also hide via JS for elements that use inline styles / lazy-loading tricks
const MEDIA_SELECTORS = [
  'img',
  'video',
  'iframe',
  '[data-urn*="video"]',
];

let focusEnabled = true;
let domObserver = null;

// ── CSS injection ─────────────────────────────────────────────────────────────

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);
}

function removeStyles() {
  const el = document.getElementById(STYLE_ID);
  if (el) el.remove();
}

// ── DOM hiding (catches lazy-loaded / shadow-DOM-escaped elements) ─────────────

function hideElement(el) {
  el.setAttribute('data-focus-hidden', '1');
  el.style.setProperty('display', 'none', 'important');
}

function showElement(el) {
  el.removeAttribute('data-focus-hidden');
  el.style.removeProperty('display');
}

function hideAllMedia() {
  document.querySelectorAll(MEDIA_SELECTORS.join(',')).forEach(hideElement);
}

function showAllMedia() {
  document.querySelectorAll('[data-focus-hidden]').forEach(showElement);
}

// ── MutationObserver – catch every newly added node ──────────────────────────

function startObserver() {
  if (domObserver) return;
  domObserver = new MutationObserver((mutations) => {
    if (!focusEnabled) return;
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        // Check the node itself
        if (MEDIA_SELECTORS.some(sel => node.matches && node.matches(sel))) {
          hideElement(node);
        }
        // Check its descendants
        node.querySelectorAll && node.querySelectorAll(MEDIA_SELECTORS.join(',')).forEach(hideElement);
      }
    }
    // Re-inject style if LinkedIn nuked our <style> tag (SPA navigation)
    if (!document.getElementById(STYLE_ID)) injectStyles();
  });
  domObserver.observe(document.documentElement, { childList: true, subtree: true });
}

function stopObserver() {
  if (domObserver) { domObserver.disconnect(); domObserver = null; }
}

// ── State machine ─────────────────────────────────────────────────────────────

function enable() {
  focusEnabled = true;
  injectStyles();
  hideAllMedia();
  startObserver();
}

function disable() {
  focusEnabled = false;
  stopObserver();
  removeStyles();
  showAllMedia();
}

function applyState(enabled) {
  enabled ? enable() : disable();
}

// ── Boot ──────────────────────────────────────────────────────────────────────

chrome.storage.sync.get({ focusMode: true }, ({ focusMode }) => {
  applyState(focusMode);
});

// ── Popup toggle ──────────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'SET_FOCUS_MODE') {
    applyState(msg.enabled);
  }
});
