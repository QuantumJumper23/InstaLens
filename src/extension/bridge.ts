window.addEventListener("message", (event: MessageEvent) => {
  if (event.source !== window) return;
  const msg = event.data;
  if (msg?.type !== "INSTAGRAM_POSTS") return;
  if (!Array.isArray(msg.posts) || msg.posts.length === 0) return;

  chrome.runtime.sendMessage({ type: "SAVE_POSTS", posts: msg.posts });
});

// Handle the button in the isolated script, where the extension API is available.
window.addEventListener("click", async event => {
  if (!event.isTrusted || !(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>("#insta-search-overlay .cat-loader-back");
  if (!button) return;
  const focused = await chrome.runtime.sendMessage({ type: "FOCUS_ORIGINAL_WINDOW" }).catch(() => false);
  if (!focused) {
    const status = button.parentElement?.querySelector<HTMLElement>(".cat-loader-window-status");
    if (status) {
      status.textContent = "Your original window is unavailable.";
      status.hidden = false;
    }
  }
}, { capture: true });
