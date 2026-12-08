import { catLoader } from "./catLoader";

export function createOverlay() {
  const overlay = document.createElement("div");
  overlay.innerHTML = `
  <div class="cat-loader-content">
    <div class="cat-loader-progress">
      ${catLoader}
      <h2>Collecting posts…</h2>
      <p class="cat-loader-count">0 posts collected</p>
      <p class="cat-loader-tip">Click “Back to original window” to keep browsing. Leave this window unminimized with Instagram selected so collection can continue.</p>
      <button type="button" class="cat-loader-back">Back to original window</button>
      <p class="cat-loader-window-status" role="status" hidden></p>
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
  const counter = overlay.querySelector<HTMLElement>(".cat-loader-count")!;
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

  return {
    isStopped: () => stopped,
    remove: () => overlay.remove(),
    showCount(collected: number, total: string) {
      counter.textContent = total
        ? `${collected}/${total} posts collected`
        : `${collected} posts collected`;
    },
    showError() {
      progress.hidden = true;
      confirm.hidden = true;
      done.hidden = true;
      error.hidden = false;
      close?.focus();
    },
    showDone(reachedEnd: boolean) {
      if (!reachedEnd) {
        done.querySelector("#insta-search-done-title")!.textContent = "Scrolling finished";
        done.querySelector("#insta-search-done-message")!.textContent =
          "Automatic scrolling stopped because no more posts loaded.";
      }
      progress.hidden = true;
      confirm.hidden = true;
      done.hidden = false;
      continueButton.focus();
    },
  };
}
