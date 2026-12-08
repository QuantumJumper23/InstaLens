import { useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { nextUnindexedPost, indexPost } from "../../semantic/indexer";

export function usePostIndex(enabled: boolean) {
  const post = useLiveQuery(() => enabled ? nextUnindexedPost() : undefined, [enabled]);
  const id = post?.id;
  const caption = post?.caption;

  useEffect(() => {
    if (enabled && id !== undefined && caption) indexPost(id, caption).catch(console.error);
  }, [enabled, id, caption]);
}
