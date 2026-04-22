import { useEffect, useState } from "react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { Loader } from "../components/Loader";
import { PostCard } from "../components/PostCard";
import { PostComposer } from "../components/PostComposer";
import { http } from "../api/http";
import { useRailData } from "../hooks/useRailData";

export function HomePage() {
  const [tab, setTab] = useState("global");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [commentBusyId, setCommentBusyId] = useState("");
  const rail = useRailData();

  const loadFeed = async (nextPage = 1, append = false) => {
    setLoading(!append);
    const response = await http.get("/posts/feed", { params: { tab, page: nextPage } });
    setPosts((current) => (append ? [...current, ...response.data.posts] : response.data.posts));
    setPage(nextPage);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    const fetchFeed = async () => {
      try {
        const response = await http.get("/posts/feed", { params: { tab, page: 1 } });
        if (!active) {
          return;
        }

        setPosts(response.data.posts);
        setPage(1);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchFeed();

    return () => {
      active = false;
    };
  }, [tab]);

  const upsertPost = (updatedPost) => {
    setPosts((current) => current.map((post) => (post.id === updatedPost.id ? updatedPost : post)));
  };

  return (
    <AppShell
      title="Your timeline, without the chaos"
      description="Switch between the full public stream and the people you follow. The feed is chronological, the visuals stay restrained, and pagination keeps the experience intentional."
      trending={rail.trending}
      suggestions={rail.suggestedUsers}
      onCompose={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <PostComposer
        busy={busy}
        onSubmit={async (content) => {
          setBusy(true);
          try {
            const response = await http.post("/posts", { content });
            setPosts((current) => [response.data.post, ...current]);
          } finally {
            setBusy(false);
          }
        }}
      />

      <div className="flex flex-wrap items-center gap-3">
        {["global", "following"].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setLoading(true);
              setTab(item);
            }}
            className={`rounded-full px-4 py-2 text-sm capitalize transition ${
              tab === item
                ? "bg-neon text-black shadow-neon"
                : "border border-white/10 bg-panel text-muted hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {loading && <Loader label="Fetching the latest posts" />}
        {!loading && !posts.length && (
          <EmptyState
            title={tab === "following" ? "Your following feed is quiet" : "No posts yet"}
            body="Start the conversation with a short post and invite the first signal into the timeline."
          />
        )}
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            commentBusy={commentBusyId === post.id}
            onLike={async (postId) => {
              const response = await http.post(`/posts/${postId}/likes`);
              upsertPost(response.data.post);
            }}
            onComment={async (postId, content) => {
              setCommentBusyId(postId);
              try {
                const response = await http.post(`/posts/${postId}/comments`, { content });
                upsertPost(response.data.post);
              } finally {
                setCommentBusyId("");
              }
            }}
            onDelete={async (postId) => {
              await http.delete(`/posts/${postId}`);
              setPosts((current) => current.filter((postItem) => postItem.id !== postId));
            }}
            onEdit={async (postId, content) => {
              const response = await http.patch(`/posts/${postId}`, { content });
              upsertPost(response.data.post);
            }}
          />
        ))}
      </div>

      {!!posts.length && (
        <button
          type="button"
          onClick={() => loadFeed(page + 1, true)}
          className="w-full rounded-[24px] border border-neon/20 bg-neon/10 px-4 py-3 font-medium text-neon transition hover:shadow-neon"
        >
          Load More
        </button>
      )}
    </AppShell>
  );
}
