import Dexie, { type Table } from "dexie";

export interface Post {
  id: string;
  caption: string;
  date: number;
  url: string;
  image: Blob | null;
  username:string;
  embedding?:number[];
}

class InstaDatabase extends Dexie {
  posts!: Table<Post, string>;

  constructor() {
    super("InstaSearch");
    this.version(1).stores({
      posts: "id,caption,date", // image Blob hai, index nahi hota
    });
    this.version(2).stores({posts:"id,caption,date,username"}).upgrade((tx)=>{
      return tx.table("posts").toCollection().modify((post)=>{post.username="unknown"})
    });
  }
}

export const db = new InstaDatabase();

export async function addPost(post: Post): Promise<void> {
  await db.posts.put(post); // add() duplicate id pe error deta hai
}