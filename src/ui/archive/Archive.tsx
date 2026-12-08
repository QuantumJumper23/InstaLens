import { useEffect, useState, memo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { deleteAccountPosts, listAccounts, listPosts } from "../../storage/posts";
import { ArchiveSearch } from "./ArchiveSearch";
import type { SearchQuery } from "../../semantic/search";
import "./archive.css";

const PAGE_SIZE = 60;

// IndexedDB returns a fresh Blob object on each read, even for an unchanged image.
const PostImage = memo(function PostImage({ blob }: { blob: Blob | null; revision?: string }) {
    const [src, setSrc] = useState<string | null>(null);

    useEffect(() => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setSrc(url);
        return () => URL.revokeObjectURL(url);
    }, [blob]);

    if (!blob || !src) return <div className="noimage">No preview</div>;
    return <img src={src} alt="Instagram post" loading="lazy" decoding="async" />;
}, (previous, next) => previous.revision === next.revision && Boolean(previous.blob) === Boolean(next.blob));

function Archive() {
    const [order, setOrder] = useState("newest");
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [search, setSearch] = useState<SearchQuery>({ text: "", embedding: null });
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [channel, setChannel] = useState("");
    const [deleting, setDeleting] = useState(false);
    const channels = useLiveQuery(listAccounts);
    const page = useLiveQuery(
        () => listPosts({ order, fromDate, toDate, channel }, search, visible),
        [order, fromDate, toDate, channel, search, visible]
    );
    const posts = page?.posts;
    const total = page?.total ?? 0;

    const activeFilters = [Boolean(channel), Boolean(fromDate), Boolean(toDate)]
        .filter(Boolean).length;
    const hasSearchOrFilters = search.text !== "" || activeFilters > 0;

    // Ask for confirmation before permanently deleting the selected account's saved posts.
    async function deleteSelectedAccount() {
        if (!channel || deleting) return;
        if (!window.confirm(`Delete all saved posts from @${channel}, including posts hidden by filters? This cannot be undone.`)) return;

        setDeleting(true);
        try {
            await deleteAccountPosts(channel);
            setChannel("");
            setVisible(PAGE_SIZE);
        } catch {
            window.alert(`Could not delete posts from @${channel}. Please try again.`);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <main className="archive">
            <header className="archive-header">
                <h1>Post archive</h1>
                <p className="result-count" role="status">
                    {posts === undefined
                        ? "Loading posts…"
                        : `${posts.length} of ${total} ${total === 1 ? "post" : "posts"}`}
                </p>
            </header>

            <div className="archive-controls">
                <div className="toolbar">
                    <ArchiveSearch onSearch={nextSearch => {
                        setSearch(nextSearch);
                        setVisible(PAGE_SIZE);
                    }} />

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
                        <div className="account-filter">
                            <label htmlFor="archive-account">Account</label>
                            <div className="account-actions">
                                <select
                                    id="archive-account"
                                    disabled={deleting}
                                    value={channel}
                                    onChange={e => {
                                        setChannel(e.target.value);
                                        setVisible(PAGE_SIZE);
                                    }}
                                >
                                    <option value="">All accounts</option>
                                    {channels?.map(name => (
                                        <option key={String(name)} value={String(name)}>
                                            {String(name)}
                                        </option>
                                    ))}
                                </select>
                                {/* Show the trash icon only when a single account is selected. */}
                                {channel && (
                                    <button
                                        type="button"
                                        className="delete-account"
                                        aria-label={`Delete all saved posts from @${channel}`}
                                        title={`Delete posts from @${channel}`}
                                        disabled={deleting}
                                        onClick={deleteSelectedAccount}
                                    >
                                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
                                            fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                                            <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>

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
                        {posts.map(post => (
                            <article className="card" key={post.id}>
                                <PostImage blob={post.image} revision={post.imageRevision} />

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

                    {visible < total && (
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
