import { db, type Post } from "./db";
async function downloadImage(url:string):Promise<Blob|null>{
  if(!url)return null;
  try{
    const res=await fetch(url);
    if(!res.ok)return null;
    return await res.blob();

  }
  catch{
    return null;
  }
}
db.posts.count().then((n) => console.log("posts in DB:", n));
async function savePosts(rawPosts: any[]) {
  const posts: Post[] = await Promise.all(
    rawPosts.map(async (p: any) => ({
      id: String(p.id),
      caption: p.caption ?? "",
      date: p.date,
      url: p.url,
      username:p.username??"unknown",
      image: await downloadImage(p.thumbnail),
    }))
  );
  await db.transaction("rw", db.posts, async () => {
    const existingPosts = await db.posts.bulkGet(posts.map(post => post.id));
    posts.forEach((post, index) => {
      const existing = existingPosts[index];
      if (existing?.embedding && existing.caption === post.caption) {
        post.embedding = existing.embedding;
      }
    });
    await db.posts.bulkPut(posts);
  });
  console.log("Saved", posts.length, "posts,", posts.filter((p) => p.image).length, "with images");
}
chrome.runtime.onMessage.addListener((msg) => {
if(msg?.type!=="SAVE_POSTS")return;
savePosts(msg.posts).catch((e)=>console.error("Save failed",e));
});
