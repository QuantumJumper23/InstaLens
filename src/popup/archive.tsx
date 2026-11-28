import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import { indexPosts } from "../semantic/indexer";
import "./archive.css";

indexPosts().catch(error => console.error("Post indexing failed:", error));

const PAGE_SIZE = 60;

function PostImage({ blob }: { blob: Blob | null }) {
    const [src, setSrc] = useState<string | null>(null);

    useEffect(() => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setSrc(url);
        return () => URL.revokeObjectURL(url);
    }, [blob]);

    if (!src) return <div className="noimage">No preview</div>;
    return <img src={src} alt="Instagram post" loading="lazy" decoding="async" />;
}

function Archive() {
    const [order, setOrder] = useState("newest");
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [query, setQuery] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [channel, setChannel] = useState("all");

    const inputRef = useRef<HTMLInputElement>(null);

    function runSearch() {
        setQuery(inputRef.current?.value ?? "");
        setVisible(PAGE_SIZE);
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

    const activeFilters = [channel !== "all", Boolean(fromDate), Boolean(toDate)]
        .filter(Boolean).length;
    const hasSearchOrFilters = query !== "" || activeFilters > 0;

    return (
        <main className="archive">
            <header className="archive-header">
                <h1>Post archive</h1>
                <p className="result-count" role="status">
                    {posts === undefined
                        ? "Loading posts…"
                        : `${Math.min(visible, posts.length)} of ${posts.length} ${posts.length === 1 ? "post" : "posts"}`}
                </p>
            </header>

            <div className="archive-controls">
                <div className="toolbar">
                    <form
                        className="caption-search"
                        role="search"
                        onSubmit={e => {
                            e.preventDefault();
                            runSearch();
                        }}
                    >
                        <input
                            type="search"
                            aria-label="Search captions"
                            placeholder="Search captions"
                            ref={inputRef}
                            onChange={e => {
                                if (e.currentTarget.value === "") runSearch();
                            }}
                        />
                        <button type="submit">Search</button>
                    </form>

                    <select
                        aria-label="Sort posts"
                        value={order}
                        onChange={e => {
                            setOrder(e.target.value);
                            setVisible(PAGE_SIZE);
                        }}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                    </select>
                </div>

                <details className="archive-filters">
                    <summary>Filters{activeFilters > 0 && ` (${activeFilters})`}</summary>
                    <div className="filter-fields">
                        <label>
                            Account
                            <select
                                value={channel}
                                onChange={e => {
                                    setChannel(e.target.value);
                                    setVisible(PAGE_SIZE);
                                }}
                            >
                                <option value="all">All accounts</option>
                                {channels?.map(name => (
                                    <option key={String(name)} value={String(name)}>
                                        {String(name)}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            From date
                            <input
                                type="date"
                                value={fromDate}
                                onChange={e => {
                                    setFromDate(e.target.value);
                                    setVisible(PAGE_SIZE);
                                }}
                            />
                        </label>

                        <label>
                            To date
                            <input
                                type="date"
                                value={toDate}
                                onChange={e => {
                                    setToDate(e.target.value);
                                    setVisible(PAGE_SIZE);
                                }}
                            />
                        </label>
                    </div>
                </details>
            </div>

            {posts === undefined ? null : posts.length === 0 ? (
                <p className="empty-state">
                    {hasSearchOrFilters ? "No posts match your search or filters." : "No saved posts yet."}
                </p>
            ) : (
                <>
                    <div className="grid">
                        {posts.slice(0, visible).map(post => (
                            <article className="card" key={post.id}>
                                <PostImage blob={post.image} />

                                <div className="info">
                                    <p className="caption">{post.caption}</p>
                                    <div className="post-meta">
                                        <span>{new Date(post.date * 1000).toLocaleDateString()}</span>
                                        <a href={post.url} target="_blank" rel="noreferrer">
                                            Open post <span aria-hidden="true">↗</span>
                                        </a>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    {visible < posts.length && (
                        <button
                            className="more"
                            onClick={() => setVisible(prev => prev + PAGE_SIZE)}
                        >
                            Load more
                        </button>
                    )}
                </>
            )}
        </main>
    );
}

export default Archive;
