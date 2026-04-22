import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { Loader } from "../components/Loader";
import { PostCard } from "../components/PostCard";
import { http } from "../api/http";
import { useRailData } from "../hooks/useRailData";

export function HashtagPage() {
  const { tag } = useParams();
  const [state, setState] = useState({ loading: true, posts: [] });
  const rail = useRailData();

  useEffect(() => {
    http
      .get(`/posts/hashtags/${tag}`)
      .then((response) => setState({ loading: false, posts: response.data.posts }))
      .catch(() => setState({ loading: false, posts: [] }));
  }, [tag]);

  const replacePost = (updatedPost) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) => (post.id === updatedPost.id ? updatedPost : post)),
    }));
  };

  return (
    <AppShell
      title={`#${tag}`}
      description="Hashtag feeds stay text-first too. Every result is a post that explicitly chose this topic."
      trending={rail.trending}
      suggestions={rail.suggestedUsers}
      onCompose={() => window.location.assign("/")}
    >
      {state.loading && <Loader label={`Collecting #${tag} posts`} />}
      {!state.loading && !state.posts.length && (
        <EmptyState title="No posts for this tag yet" body="Be the first person to start the thread." />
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
