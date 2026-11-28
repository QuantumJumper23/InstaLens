import { db } from "../db";
import { generateEmbedding } from "./embedding";

export async function indexPosts() {
    const posts = await db.posts
        .filter(post => Boolean(post.caption?.trim()) && !post.embedding?.length)
        .limit(5)
        .toArray();

    for (const post of posts) {
        const embedding = await generateEmbedding(post.caption);

        // The post may have been saved or indexed again while inference ran.
        const updated = await db.posts
            .where("id")
            .equals(post.id)
            .and(current => current.caption === post.caption && !current.embedding?.length)
            .modify({ embedding });

        if (updated) {
            console.log("Indexed post:", post.id);
        }
    }
    console.log("Indexing complete");
}
