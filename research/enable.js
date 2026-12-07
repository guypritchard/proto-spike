chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["overlay/discussion.js"]
    });
  } catch {
    await chrome.action.setTitle({
      tabId: tab.id,
      title: "Open an ordinary application page to enable UX notes"
    });
  }
});
