import { catLoader } from "../icons/catLoaded";

let hasNextPage: boolean | undefined;
let collected = 0;
let total = "";
let counter: HTMLElement | null = null;

// Keep collection enabled across reloads in the tab opened by the extension.
if (window.location.search.includes("insta-search=1")) {
  sessionStorage.setItem("insta-search-on", "1");
}
console.log("INSTA SEARCH IS RUNNING");

if (sessionStorage.getItem("insta-search-on") === "1") {
  window.addEventListener("load", startCollection);
}
watchRequests();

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

// Collection overlay
function showCount() {
  if (!counter) return;
  counter.textContent = total
    ? `${collected}/${total} posts collected`
    : `${collected} posts collected`;
}

function createOverlay() {
  const overlay = document.createElement("div");
  overlay.innerHTML = `
  <div class="cat-loader-content">
    <div class="cat-loader-progress">
      ${catLoader}
      <p>Collecting posts…</p>
      <p class="cat-loader-count">0 posts collected </p>
      <button class="cat-loader-stop">Stop scrolling</button>
    </div>

    <div class="cat-loader-confirm" hidden>
      <h2>Keep collecting posts?</h2>
      <p>If you stop, you’ll need to start over to collect more posts.</p>
      <button class="cat-loader-yes">Yes, keep going</button>
      <button class="cat-loader-stop cat-loader-no">No, stop</button>
    </div>
    <div class="cat-loader-done" role="dialog" aria-labelledby="insta-search-done-title" aria-describedby="insta-search-done-message" hidden>
      <h2 id="insta-search-done-title">You're all set!</h2>
      <p id="insta-search-done-message">Finished collecting posts.</p>
      <p>Open Show Data in the extension to browse your posts.</p>
      <button type="button" class="cat-loader-continue">Continue</button>
    </div>
    <div class="cat-loader-error" hidden>
      <h2>Profile unavailable!</h2>
      <p>The Instagram username may not exist.</p>
      <p>Please check the username and try again.</p>
      <button class="cat-loader-close">Close</button>
    </div>
  </div>
`;
  overlay.id = "insta-search-overlay";
  document.body.append(overlay);
  return overlay;
}

async function startCollection() {
  await wait(3000);
  const profileunavailable=isProfileUnavailable();
  const overlay = createOverlay();
  counter = overlay.querySelector<HTMLElement>(".cat-loader-count");
  const header = document.querySelector<HTMLElement>("main header");
  total = header?.innerText.match(/(?:^|\s)([\d,]+)\s+posts?\b/i)?.[1] ?? "";
  showCount();

  let stopped = false;
  const progress = overlay.querySelector<HTMLElement>(".cat-loader-progress")!;
  const error = overlay.querySelector<HTMLElement>(".cat-loader-error")!;
  const close = overlay.querySelector<HTMLButtonElement>(".cat-loader-close");
  const confirm = overlay.querySelector<HTMLElement>(".cat-loader-confirm")!;
  const stop = progress.querySelector<HTMLButtonElement>(".cat-loader-stop")!;
  const yes = confirm.querySelector<HTMLButtonElement>(".cat-loader-yes")!;
  const no = confirm.querySelector<HTMLButtonElement>(".cat-loader-no")!;
  const done = overlay.querySelector<HTMLElement>(".cat-loader-done")!;
  const continueButton = done.querySelector<HTMLButtonElement>(".cat-loader-continue")!;

  stop.onclick = () => {
    progress.hidden = true;
    confirm.hidden = false;
    yes.focus();
  };

  yes.onclick = () => {
    confirm.hidden = true;
    progress.hidden = false;
    stop.focus();
  };

  no.onclick = () => {
    stopped = true;
    no.disabled = true;
    no.textContent = "Stopping…";
  };
  continueButton.onclick = () => overlay.remove();
  if (close) {
    close.onclick = () => overlay.remove();
  }

  
  if (profileunavailable) {
    progress.hidden = true;
    confirm.hidden = true;
    done.hidden = true;
    error.hidden = false;

    close?.focus();
    return;
  }

  try {
    await autoScroll(() => stopped);
  } catch (error) {
    overlay.remove();
    throw error;
  }

  if (stopped) {
    overlay.remove();
    return;
  }

  if (hasNextPage !== false) {
    done.querySelector("#insta-search-done-title")!.textContent = "Scrolling finished";
    done.querySelector("#insta-search-done-message")!.textContent =
      "Automatic scrolling stopped because no more posts loaded.";
  }
  progress.hidden = true;
  confirm.hidden = true;
  done.hidden = false;
  continueButton.focus();
}

// Instagram timeline responses
function extractPosts(data: any) {
  const connection = data.data?.xdt_api__v1__feed__user_timeline_graphql_connection;
  const nextPage = connection?.page_info?.has_next_page;
  if (typeof nextPage === "boolean") {
    hasNextPage = nextPage;
  }
  const username = window.location.pathname.split("/")[1] || "unknown";
  const edges = connection?.edges ?? [];

  const posts = [];
  for (const edge of edges) {
    const post = edge.node;
    posts.push({
      id: post.id,
      caption: post.caption?.text || "",
      date: post.taken_at,
      url: "https://www.instagram.com/p/" + post.code + "/",
      thumbnail: post.image_versions2?.candidates?.[0]?.url || "",
      username: username,
    });
  }
  return posts;
}

// Send posts to bridge.ts (only if there are any)
function sendPosts(data: any) {
  if (sessionStorage.getItem("insta-search-on") !== "1") return;
  const posts = extractPosts(data);
  if (posts.length > 0) {
    collected += posts.length;
    showCount();
    window.postMessage({ type: "INSTAGRAM_POSTS", posts: posts }, window.location.origin);
  }
}

function watchRequests() {
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...rest: any[]) {
    (this as any).requestUrl = String(url);
    return (originalOpen as any).call(this, method, url, ...rest);
  };

  XMLHttpRequest.prototype.send = function (body?: any) {
    this.addEventListener("load", () => {
      const url = (this as any).requestUrl;
      if (url && url.includes("graphql")) {
        try {
          const data = JSON.parse(this.responseText);
          sendPosts(data);
        } catch (error) {
          // ignore
        }
      }
    });
    return originalSend.call(this, body);
  };
}
