/* This is the code for popup which opened after clicking extenion and allow to search*/
import { useState } from "react";
import "./style.css";

export default function App() {
  const [username, setUsername] = useState("");

  async function openProfile() {
    const name = username.trim();
    if (!name) return;
    const originalWindow = await chrome.windows.getCurrent();//Can be used for going to this window again.
    const opened = await chrome.runtime.sendMessage({
      type: "OPEN_COLLECTION",
      username: name,
      originalWindowId: originalWindow.id,
    });
    if (!opened) window.alert("Could not open the collection window. Please try again.");//can't open
  }

  function openArchive() {
    chrome.tabs.create({ url: chrome.runtime.getURL("archive.html") });
  }

  return (
    <div className="search-popup">
      <h1 className="search-popup-title">Insta Search</h1>
      <label htmlFor="instagram-username">Instagram username</label>
      <input
        id="instagram-username"
        className="search-popup-input"
        type="text"
        value={username}
        onChange={event => setUsername(event.target.value)}
        placeholder="e.g. cristiano"
      />
      <button className="search-popup-button" onClick={openProfile}>Search</button>
      <button className="search-popup-button show-database" onClick={openArchive}>Show Data</button>
    </div>
  );
}
