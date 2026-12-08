import type { Post } from "../storage/db";
import { cosineSimilarity } from "./similarity";

export interface SearchQuery {
    text: string;
    embedding: number[] | null;
}

export function applySearch(posts: Post[], { text, embedding }: SearchQuery): Post[] {
    if (!text) return posts;
    if (embedding === null) {
        const term = text.toLowerCase();
        return posts.filter(post => post.caption.toLowerCase().includes(term));
    }
    if (!embedding.length) return [];

    const matches = [];
    for (const post of posts) {
        if (post.embedding?.length !== embedding.length) continue;
        const score = cosineSimilarity(embedding, post.embedding);
        if (score >= 0.25) matches.push({ post, score });
    }
    return matches.sort((a, b) => b.score - a.score).map(match => match.post);
}
