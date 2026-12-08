import { db, type Post } from "../storage/db";
import { generateEmbedding } from "./embedding";

function needsEmbedding(post: Post) {
  return Boolean(post.caption?.trim()) && !post.embedding?.length;
}

export function nextUnindexedPost() {
  return db.posts.filter(needsEmbedding).first();
}

export async function indexPost(id: string, caption: string) {
  const embedding = await generateEmbedding(caption);
  await db.posts.update(id, post => {
    if (post.caption === caption) post.embedding = embedding;
  });
}

export async function indexPosts() {
  const posts = await db.posts.filter(needsEmbedding).toArray();
  for (const post of posts) {
    await indexPost(post.id, post.caption);
    console.log("Indexed post:", post.id);
  }
  console.log("Indexing complete");
}
