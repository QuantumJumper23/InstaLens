window.addEventListener("message", (event: MessageEvent) => {
  if (event.source !== window) return;
  const msg = event.data;
  if (msg?.type !== "INSTAGRAM_POSTS") return;
  if (!Array.isArray(msg.posts) || msg.posts.length === 0) return;

  chrome.runtime.sendMessage({ type: "SAVE_POSTS", posts: msg.posts });
});