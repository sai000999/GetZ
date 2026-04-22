import { useEffect, useState } from "react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { Loader } from "../components/Loader";
import { PostCard } from "../components/PostCard";
import { http } from "../api/http";
import { useRailData } from "../hooks/useRailData";

export function ExplorePage() {
  const [state, setState] = useState({ loading: true, posts: [] });
  const rail = useRailData();

  const replacePost = (updatedPost) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) => (post.id === updatedPost.id ? updatedPost : post)),
    }));
  };

  useEffect(() => {
    http
      .get("/posts/feed", { params: { tab: "global", page: 1 } })
      .then((response) => setState({ loading: false, posts: response.data.posts }))
      .catch(() => setState({ loading: false, posts: [] }));
  }, []);

  return (
    <AppShell
      title="Explore the public pulse"
      description="Trending hashtags surface on the right, while the center stays resolutely text-first. Browse new voices without surrendering to autoplay or algorithmic bait."
      trending={rail.trending}
      suggestions={rail.suggestedUsers}
      onCompose={() => window.location.assign("/")}
    >
      {state.loading && <Loader label="Scanning the global feed" />}
      {!state.loading && !state.posts.length && (
        <EmptyState title="Explore is warming up" body="Once people begin posting, the global feed will land here." />
      )}
      <div className="space-y-5">
        {state.posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={async (postId) => {
              const response = await http.post(`/posts/${postId}/likes`);
              replacePost(response.data.post);
            }}
            onComment={async (postId, content) => {
              const response = await http.post(`/posts/${postId}/comments`, { content });
              replacePost(response.data.post);
            }}
            onDelete={async (postId) => {
              await http.delete(`/posts/${postId}`);
              setState((current) => ({
                ...current,
                posts: current.posts.filter((postItem) => postItem.id !== postId),
              }));
            }}
            onEdit={async (postId, content) => {
              const response = await http.patch(`/posts/${postId}`, { content });
              replacePost(response.data.post);
            }}
          />
        ))}
      </div>
    </AppShell>
  );
}
