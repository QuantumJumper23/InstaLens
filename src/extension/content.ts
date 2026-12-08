import { watchTimeline } from "../api/timeline";
import { createOverlay } from "../ui/overlay/overlay";

let hasNextPage: boolean | undefined;
let collected = 0;
let total = "";
let overlay: ReturnType<typeof createOverlay> | undefined;

// Keep collection enabled across reloads in the tab opened by the extension.
if (window.location.search.includes("insta-search=1")) {
  sessionStorage.setItem("insta-search-on", "1");
}
console.log("INSTA SEARCH IS RUNNING");

if (sessionStorage.getItem("insta-search-on") === "1") {
  window.addEventListener("load", startCollection);
}
watchTimeline((posts, nextPage) => {
  if (typeof nextPage === "boolean") hasNextPage = nextPage;
  if (!posts.length) return;
  collected += posts.length;
  overlay?.showCount(collected, total);
  window.postMessage({ type: "INSTAGRAM_POSTS", posts }, window.location.origin);
});

function wait(ms: number) {
  return new Promise((arg) => setTimeout(arg, ms));
}

function isProfileUnavailable(): boolean {
  const text = document.body.innerText.toLowerCase();

  return (
    text.includes("sorry, this page isn't available") ||
    text.includes("this profile is unavailable") ||
    text.includes("this page isn't available")
  );
}

async function autoScroll(isStopped: () => boolean) {
  const shouldStop = () => isStopped() || hasNextPage === false;
  if (shouldStop()) return;

  await wait(4000);
  let lastHeight = 0;
  let sameCount = 0;
  while (!shouldStop() && sameCount < 4) {
    if (document.hidden) {
      await wait(1000);
      continue;
    }
    window.scrollBy(0, -300);
    await wait(300);
    if (shouldStop()) break;
    if (document.hidden) continue;
    window.scrollTo(0, document.documentElement.scrollHeight);
    await wait(2000 + Math.random() * 2000);
    if (document.hidden) continue;
    const height = document.documentElement.scrollHeight;
    console.log("page height", height);
    if (height !== lastHeight) {
      sameCount = 0;
    } else {
      sameCount++;
    }

    lastHeight = height;
  }
  console.log("reached the end");
}

async function startCollection() {
  await wait(3000);
  const unavailable = isProfileUnavailable();
  overlay = createOverlay();
  const header = document.querySelector<HTMLElement>("main header");
  total = header?.innerText.match(/(?:^|\s)([\d,]+)\s+posts?\b/i)?.[1] ?? "";
  overlay.showCount(collected, total);
  if (unavailable) {
    overlay.showError();
    return;
  }

  const pausedTitle = "Paused · Return to Instagram to resume";
  let previousTitle = document.title;
  function updateTabTitle() {
    if (document.hidden && document.title !== pausedTitle) {
      previousTitle = document.title;
      document.title = pausedTitle;
    } else if (!document.hidden && document.title === pausedTitle) {
      document.title = previousTitle;
    }
  }

  document.addEventListener("visibilitychange", updateTabTitle);
  updateTabTitle();
  try {
    await autoScroll(overlay.isStopped);
  } catch (error) {
    overlay.remove();
    throw error;
  } finally {
    document.removeEventListener("visibilitychange", updateTabTitle);
    if (document.title === pausedTitle) document.title = previousTitle;
  }

  if (overlay.isStopped()) {
    overlay.remove();
  } else {
    overlay.showDone(hasNextPage === false);
  }
}
