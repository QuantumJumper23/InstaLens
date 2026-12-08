import { savePosts } from "../storage/posts";

// Chrome keeps the reply channel open when a listener returns true.
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  switch (message?.type) {
    case "OPEN_COLLECTION":
      if (sender.url !== chrome.runtime.getURL("popup.html")) return;
      openCollection(message.username, message.originalWindowId).then(reply, () => reply(false));
      return true;

    case "SAVE_POSTS":
      savePosts(message.posts).catch(error => console.error("Save failed", error));
      return;

    case "FOCUS_ORIGINAL_WINDOW":
      if (sender.tab?.windowId === undefined) return;
      focusOriginalWindow(sender.tab.windowId).then(reply, () => reply(false));
      return true;
  }
});

async function openCollection(username: string, originalWindowId: number) {
  const collection = await chrome.windows.create({
    url: `https://www.instagram.com/${encodeURIComponent(username)}/?insta-search=1`,
    type: "normal",
    state: "maximized",
  });
  if (collection?.id === undefined) return false;
  // Remember where to go when the user clicks “Back to original window”.
  const key = originKey(collection.id);
  await chrome.storage.session.set({ [key]: originalWindowId });
  return true;
}

async function focusOriginalWindow(collectionWindowId: number) {
  const original = await findOriginalWindow(collectionWindowId);
  if (original?.id === undefined || original.id === collectionWindowId) return false;
  if (original.state === "minimized") {
    await chrome.windows.update(original.id, { state: "normal" });
  }
  const updated = await chrome.windows.update(original.id, { focused: true });
  return updated?.focused === true;
}

async function findOriginalWindow(collectionWindowId: number) {
  const key = originKey(collectionWindowId);
  const stored = await chrome.storage.session.get(key);
  const originalWindowId = stored[key];

  if (typeof originalWindowId === "number") {
    return chrome.windows.get(originalWindowId);
  }

  // After an extension reload, use the other window only if there is exactly one.
  const windows = await chrome.windows.getAll({ windowTypes: ["normal"] });
  const others = windows.filter(window => window.id !== collectionWindowId);
  if (others.length === 1) return others[0];
}

function originKey(collectionWindowId: number) {
  return `collection-origin-${collectionWindowId}`;
}

chrome.windows.onRemoved.addListener(id => {
  void chrome.storage.session.remove(originKey(id));
2});
