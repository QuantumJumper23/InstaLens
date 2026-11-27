import "./style.css";
import {addPost} from "../db";
import {useState} from "react";
function App()
{   const[val,setVal]=useState("");
    const handleSearch=()=>{
        const username=val.trim();
        if(!username)return;
        window.open(`https://www.instagram.com/${username}/?insta-search=1`, "_blank");
    }
    const openDb=()=>{
        chrome.tabs.create({ url: chrome.runtime.getURL("archive.html") })
    }
    

    
    return(
        
        <div className="search-popup">
            <h1 className="search-popup-title">Insta Search</h1>
            <label htmlFor="instagram-username">Instagram username</label>
            <input
            id="instagram-username"
            className="search-popup-input"
            type="text"
            value={val}
            onChange={(event)=>setVal(event.target.value)}
            placeholder="e.g. cristiano"
            />
           <button className="search-popup-button" onClick={handleSearch}>Search
           </button>
           <button className="show-database" onClick={openDb} >
            Show Data
           </button>
           
            
        </div>
    );
}
export default App;