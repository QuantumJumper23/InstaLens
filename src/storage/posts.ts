import { applySearch, type SearchQuery } from "../semantic/search";
import { db, type Post } from "./db";
import { downloadImage } from "../api/downloadImage";
import type { TimelinePost } from "../api/timeline";

export async function savePosts(rawPosts: TimelinePost[]) {
  const posts: Post[] = await Promise.all(
    rawPosts.map(async post => ({
      id: String(post.id),
      caption: post.caption ?? "",
      date: post.date,
      url: post.url,
      username: post.username ?? "unknown",
      image: await downloadImage(post.thumbnail),
    }))
  );
  await db.transaction("rw", db.posts, async () => {
    const existingPosts = await db.posts.bulkGet(posts.map(post => post.id));
    posts.forEach((post, index) => {
      const existing = existingPosts[index];
      if (post.image) {
        post.imageRevision = crypto.randomUUID();
      } else if (existing?.image) {
        post.imageRevision = existing.imageRevision;
        post.image = existing.image;
      }
      if (existing?.embedding && existing.caption === post.caption) {
        post.embedding = existing.embedding;
      }
    });
    await db.posts.bulkPut(posts);
  });
  console.log("Saved", posts.length, "posts,", posts.filter(post => post.image).length, "with images");
}

// Delete by username so the removal includes posts hidden by archive filters.
export function deleteAccountPosts(username: string) {
  return db.posts.where("username").equals(username).delete();
}

export function listAccounts() {
  return db.posts.orderBy("username").uniqueKeys();
}

export async function listPosts(filters: {
  order: string;
  fromDate: string;
  toDate: string;
  channel: string;
}, search: SearchQuery, limit: number) {
  const { order, fromDate, toDate, channel } = filters;
  const start = fromDate ? new Date(fromDate + "T00:00:00").getTime() / 1000 : -Infinity;
  const end = toDate ? new Date(toDate + "T23:59:59").getTime() / 1000 : Infinity;
  if (start > end) return { posts: [], total: 0 };

  let query = db.posts.where("date").between(start, end, true, true);
  if (order === "newest") query = query.reverse();
  if (channel) query = query.filter(post => post.username === channel);

  if (search.text) {
    const matches = applySearch(await query.toArray(), search);
    return { posts: matches.slice(0, limit), total: matches.length };
  }

  const total = await query.clone().count();
  const posts = await query.limit(limit).toArray();
  return { posts, total };
}
