import Dexie, { type Table } from "dexie";

export interface Post {
  id: string;
  caption: string;
  date: number;
  url: string;
  image: Blob | null;
  imageRevision?: string;
  username: string;
  embedding?: number[];
}

class InstaDatabase extends Dexie {
  posts!: Table<Post, string>;

  constructor() {
    super("InstaSearch");
    this.version(1).stores({
      posts: "id,caption,date",
    });
    this.version(2).stores({ posts: "id,caption,date,username" }).upgrade(tx => {
      return tx.table("posts").toCollection().modify(post => {
        post.username = "unknown";
      });
    });
  }
}

export const db = new InstaDatabase();
