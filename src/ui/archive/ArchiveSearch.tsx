import { useRef, useState } from "react";
import type { SearchQuery } from "../../semantic/search";
import { generateEmbedding } from "../../semantic/embedding";
import { usePostIndex } from "./usePostIndex";

export function ArchiveSearch({ onSearch }: { onSearch: (query: SearchQuery) => void }) {
    const [aiMode, setAiMode] = useState(false);
    usePostIndex(aiMode);
    const inputRef = useRef<HTMLInputElement>(null);
    const requestId = useRef(0);

    async function search(text: string) {
        const id = ++requestId.current;
        if (!aiMode || !text) {
            onSearch({ text, embedding: null });
            return;
        }

        onSearch({ text, embedding: [] });
        try {
            const embedding = await generateEmbedding(text);
            if (id === requestId.current) onSearch({ text, embedding });
        } catch (error) {
            console.error("AI search failed:", error);
        }
    }

    return (
        <form className="caption-search" role="search" onSubmit={event => {
            event.preventDefault();
            void search(inputRef.current?.value.trim() ?? "");
        }}>
            <div className={`search-wrapper ${aiMode ? "ai-active" : ""}`}>
                <input
                    type="search"
                    aria-label="Search captions"
                    placeholder={aiMode ? "Describe a post..." : "Search captions"}
                    ref={inputRef}
                    onChange={event => {
                        if (!event.currentTarget.value) void search("");
                    }}
                />
                <button
                    type="button"
                    className="ai-toggle"
                    aria-label="AI search"
                    aria-pressed={aiMode}
                    title="AI search finds captions with a similar meaning, even when they use different words. For example, “Ronaldo promoting an app” could match a caption about his new fitness app."
                    onClick={() => {
                        setAiMode(!aiMode);
                        void search("");
                    }}
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                        <defs>
                            <linearGradient id="ai-sparkle" x2="1" y2="1" gradientUnits="objectBoundingBox">
                                <stop stopColor="#2167d5" />
                                <stop offset=".55" stopColor="#7655bc" />
                                <stop offset="1" stopColor="#bd5368" />
                            </linearGradient>
                        </defs>
                        <path fill={aiMode ? "white" : "url(#ai-sparkle)"}
                            d="M12 1C13.5 7.4 16.6 10.5 23 12c-6.4 1.5-9.5 4.6-11 11C10.5 16.6 7.4 13.5 1 12 7.4 10.5 10.5 7.4 12 1Z" />
                    </svg>
                </button>
            </div>
            <button type="submit">Search</button>
        </form>
    );
}
