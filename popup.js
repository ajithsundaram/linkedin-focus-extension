const toggle = document.getElementById('toggle');
const status = document.getElementById('status');

chrome.storage.sync.get({ focusMode: true }, ({ focusMode }) => {
  toggle.checked = focusMode;
  updateStatus(focusMode);
});

toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  chrome.storage.sync.set({ focusMode: enabled });
  updateStatus(enabled);

  // Tell the active LinkedIn tab immediately
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'SET_FOCUS_MODE', enabled });
    }
  });
});

function updateStatus(enabled) {
  status.innerHTML = enabled
    ? 'Focus mode is <span>ON</span> — media hidden'
    : 'Focus mode is <span style="color:#999">OFF</span> — media visible';
}
