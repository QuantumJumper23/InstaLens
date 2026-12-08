interface TimelineNode {
  id: string | number;
  caption?: { text: string };
  taken_at: number;
  code: string;
  image_versions2?: { candidates?: { url: string }[] };
}

function extractPosts(connection: { edges?: { node: TimelineNode }[] }) {
  const username = window.location.pathname.split("/")[1] || "unknown";
  const edges = connection.edges ?? [];

  const posts = [];
  for (const edge of edges) {
    const post = edge.node;
    posts.push({
      id: post.id,
      caption: post.caption?.text || "",
      date: post.taken_at,
      url: "https://www.instagram.com/p/" + post.code + "/",
      thumbnail: post.image_versions2?.candidates?.[0]?.url || "",
      username,
    });
  }
  return posts;
}

export type TimelinePost = ReturnType<typeof extractPosts>[number];

export function watchTimeline(onPage: (posts: TimelinePost[], nextPage?: boolean) => void) {
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...rest: any[]) {
    (this as any).requestUrl = String(url);
    return (originalOpen as any).call(this, method, url, ...rest);
  };

  XMLHttpRequest.prototype.send = function (body?: any) {
    this.addEventListener("load", () => {
      const url = (this as any).requestUrl;
      if (url && url.includes("graphql")) {
        try {
          const data = JSON.parse(this.responseText);
          if (sessionStorage.getItem("insta-search-on") !== "1") return;
          const connection = data?.data?.xdt_api__v1__feed__user_timeline_graphql_connection;
          if (!connection) return;
          onPage(extractPosts(connection), connection.page_info?.has_next_page);
        } catch {
          // Some GraphQL responses contain no timeline data.
        }
      }
    });
    return originalSend.call(this, body);
  };
}
