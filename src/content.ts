import { catLoader } from "../icons/catLoaded"
// if the extension opened this page, leave a note on this tab
if (window.location.search.includes("insta-search=1")) {//so it only run if opened by extension
  sessionStorage.setItem("insta-search-on", "1");
}
console.log("INSTA SEARCH IS RUNNING");
function wait(ms: number) {
  return new Promise((arg) => setTimeout(arg, ms));
}
async function autoScroll(isStopped: () => boolean) {
  await wait(4000);
  let lastHeight = 0;
  let sameCount = 0;
  while (sameCount < 4 && !isStopped()) {
    window.scrollBy(0, -300);
    await wait(300);
    window.scrollTo(0, document.documentElement.scrollHeight);
    await wait(2000 + Math.random() * 2000);
    const height = document.documentElement.scrollHeight;
    console.log("page height", height);
    if (height === lastHeight) {
      sameCount++;
    } else {
      sameCount = 0;
      lastHeight = height;
    }
  }
  console.log("reached the end");
}
if (sessionStorage.getItem("insta-search-on") === "1") {
  window.addEventListener("load", async () => {
    const overlay = document.createElement("div");
    overlay.innerHTML = `
  <div class="cat-loader-content">
    <div class="cat-loader-progress">
      ${catLoader}
      <p>Collecting posts…</p>
      <button class="cat-loader-stop">Stop scrolling</button>
    </div>

    <div class="cat-loader-confirm" hidden>
      <h2>Keep collecting posts?</h2>
      <p>If you stop, you’ll need to start over to collect more posts.</p>
      <button class="cat-loader-yes">Yes, keep going</button>
      <button class="cat-loader-stop cat-loader-no">No, stop</button>
    </div>
  </div>
`;

    overlay.id = "insta-search-overlay";
    document.body.append(overlay);
    let stopped = false;
    const progress = overlay.querySelector<HTMLElement>(".cat-loader-progress")!;
    const confirm = overlay.querySelector<HTMLElement>(".cat-loader-confirm")!;
    const stop = progress.querySelector<HTMLButtonElement>(".cat-loader-stop")!;
    const yes = confirm.querySelector<HTMLButtonElement>(".cat-loader-yes")!;
    const no = confirm.querySelector<HTMLButtonElement>(".cat-loader-no")!;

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
    stop.onclick=()=>{
      progress.hidden=true;
      confirm.hidden=false;
      yes.focus();
    };
    yes.onclick=()=>{
      confirm.hidden=true;
      progress.hidden=false;
      stop.focus();
    }
    no.onclick=()=>{
      stopped=true;
      no.disabled=true;
      no.textContent="Stopping..."; 
    }
    try {
      await autoScroll(() => stopped);
    }
    finally {
      overlay.remove();
    }
  });

}
function extractPosts(data: any) {
  const username = window.location.pathname.split("/")[1] || "unknown";
  const edges =
    data.data?.xdt_api__v1__feed__user_timeline_graphql_connection?.edges ?? [];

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
    window.postMessage({ type: "INSTAGRAM_POSTS", posts: posts }, window.location.origin);
  }
}


// Watch XHR requests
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
