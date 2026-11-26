import React, { useState, useRef, useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import "./archive.css";

// Makes the image address once per picture and frees it afterwards
function PostImage({ blob }: { blob: Blob | null }) {
    const [src, setSrc] = useState<string | null>(null);

    useEffect(() => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setSrc(url);
        return () => URL.revokeObjectURL(url);
    }, [blob]);

    if (!src) return <div className="noimage" />;
    return <img src={src} alt="Instagram post" loading="lazy" decoding="async" />;
}

function Archive() {
    const [order, setOrder] = useState("newest");
    const [visible, setVisible] = useState(60);
    const [query, setQuery] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [channel, setChannel] = useState("all");

    // handle to the search box, so React does not track every letter
    const inputRef = useRef<HTMLInputElement>(null);

    function runSearch() {
        setQuery(inputRef.current?.value ?? "");
        setVisible(60);
    }

    const channels = useLiveQuery(() => db.posts.orderBy("username").uniqueKeys());

    const posts = useLiveQuery(async () => {
        let list = await db.posts.orderBy("date").toArray();

        if (channel !== "all") {
            list = list.filter(post => post.username === channel);
        }

        if (order === "newest") {
            list.reverse();
        }

        if (fromDate !== "") {
            const start = new Date(fromDate + "T00:00:00").getTime() / 1000;
            list = list.filter(post => post.date >= start);
        }

        if (toDate !== "") {
            const end = new Date(toDate + "T23:59:59").getTime() / 1000;
            list = list.filter(post => post.date <= end);
        }

        if (query !== "") {
            list = list.filter(post =>
                post.caption.toLowerCase().includes(query.toLowerCase())
            );
        }

        return list;
    }, [order, query, fromDate, toDate, channel]);

    if (posts === undefined) {
        return <p>Loading...</p>;
    }

    return (
        <div>
            <div className="toolbar">
                <select
                    value={channel}
                    onChange={e => {
                        setChannel(e.target.value);
                        setVisible(60);
                    }}
                >
                    <option value="all">All accounts</option>
                    {channels?.map(name => (
                        <option key={String(name)} value={String(name)}>
                            {String(name)}
                        </option>
                    ))}
                </select>

                <select
                    value={order}
                    onChange={e => {
                        setOrder(e.target.value);
                        setVisible(60);
                    }}
                >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>

                <input
                    placeholder="Search captions"
                    ref={inputRef}
                    onKeyDown={e => {
                        if (e.key === "Enter") runSearch();
                    }}
                />
                <button onClick={runSearch} title="Search">🔍</button>

                <input
                    type="date"
                    value={fromDate}
                    onChange={e => {
                        setFromDate(e.target.value);
                        setVisible(60);
                    }}
                />
                <input
                    type="date"
                    value={toDate}
                    onChange={e => {
                        setToDate(e.target.value);
                        setVisible(60);
                    }}
                />

                <span>
                    {Math.min(visible, posts.length)} of {posts.length} posts
                </span>
            </div>

            {posts.length === 0 ? (
                <p>No matching posts</p>
            ) : (
                <>
                    <div className="grid">
                        {posts.slice(0, visible).map(post => (
                            <div className="card" key={post.id}>
                                <PostImage blob={post.image} />

                                <div className="info">
                                    <h3>{post.caption}</h3>

                                    <p>
                                        {new Date(post.date * 1000).toLocaleDateString()}
                                    </p>

                                    <a href={post.url} target="_blank" rel="noreferrer">
                                        Open post
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>

                    {visible < posts.length && (
                        <button
                            className="more"
                            onClick={() => setVisible(prev => prev + 60)}
                        >
                            Load more
                        </button>
                    )}
                </>
            )}
        </div>
    );
}

export default Archive;