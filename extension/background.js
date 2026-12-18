// Background service worker
// Gère le raccourci clavier Alt+Shift+M

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-extension') {
    const { enabled = true } = await chrome.storage.local.get('enabled');
    await chrome.storage.local.set({ enabled: !enabled });
  }
});
