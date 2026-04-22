import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Avatar } from "./Avatar";

function RichText({ content }) {
  const nodes = useMemo(() => {
    return content.split(/(\s+)/).map((chunk, index) => {
      if (/^#[a-z0-9_]+$/i.test(chunk)) {
        return (
          <Link key={`${chunk}-${index}`} to={`/tag/${chunk.slice(1)}`} className="text-neon">
            {chunk}
          </Link>
        );
      }

      if (/^@[a-z0-9_]+$/i.test(chunk)) {
        return (
          <Link
            key={`${chunk}-${index}`}
            to={`/profile/${chunk.slice(1)}`}
            className="text-emerald-300"
          >
            {chunk}
          </Link>
        );
      }

      return <span key={`${chunk}-${index}`}>{chunk}</span>;
    });
  }, [content]);

  return <p className="mt-4 whitespace-pre-wrap text-[15px] leading-7 text-white">{nodes}</p>;
}

export function PostCard({
  post,
  onLike,
  onComment,
  onDelete,
  onEdit,
  commentBusy = false,
  actionBusy = false,
}) {
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);

  const handleComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) {
      return;
    }

    await onComment(post.id, comment.trim());
    setComment("");
  };

  const handleEdit = async (event) => {
    event.preventDefault();
    await onEdit(post.id, draft);
    setEditing(false);
  };

  return (
    <article className="rounded-[28px] border border-white/10 bg-panel/90 p-5 shadow-card transition hover:border-neon/20 hover:shadow-neon">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Avatar user={post.author} size="sm" />
          <div>
            <Link to={`/profile/${post.author.username}`} className="text-base font-semibold text-white">
              {post.author.displayName || post.author.username}
            </Link>
            <p className="mt-1 text-sm text-muted">
              @{post.author.username} · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>

        {user?.id === post.author.id && (
          <div className="flex items-center gap-2 text-muted">
            <button type="button" onClick={() => setEditing((value) => !value)} className="rounded-xl p-2 transition hover:bg-white/5 hover:text-neon">
              <Pencil className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => onDelete(post.id)} className="rounded-xl p-2 transition hover:bg-white/5 hover:text-rose-400">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleEdit} className="mt-4 space-y-3">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value.slice(0, 280))}
            className="min-h-[120px] w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-white outline-none transition focus:border-neon/40 focus:shadow-neon"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-muted transition hover:border-white/20 hover:text-white">
              Cancel
            </button>
            <button type="submit" className="rounded-2xl bg-neon px-4 py-2 text-sm font-semibold text-black transition hover:shadow-neon">
              Save
            </button>
          </div>
        </form>
      ) : (
        <RichText content={post.content} />
      )}

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onLike(post.id)}
          disabled={actionBusy}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition ${
            post.likedByViewer
              ? "border-neon/30 bg-neon/10 text-neon"
              : "border-white/10 text-muted hover:border-neon/20 hover:text-white"
          }`}
        >
          <Heart className={`h-4 w-4 ${post.likedByViewer ? "fill-current" : ""}`} />
          {post.likeCount}
        </button>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm text-muted">
          <MessageCircle className="h-4 w-4" />
          {post.commentCount}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {post.comments.map((item) => (
          <div key={item.id} className="rounded-2xl border border-white/5 bg-black/30 px-4 py-3">
            <div className="flex items-center gap-3 text-sm">
              <Avatar user={item.author} size="sm" />
              <div>
                <Link to={`/profile/${item.author.username}`} className="font-medium text-white">
                  {item.author.displayName || item.author.username}
                </Link>
                <p className="text-muted">
                  @{item.author.username} · {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
            <RichText content={item.content} />
          </div>
        ))}
      </div>

      <form onSubmit={handleComment} className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-3">
        <input
          value={comment}
          onChange={(event) => setComment(event.target.value.slice(0, 280))}
          placeholder="Write a comment..."
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={commentBusy || !comment.trim()}
          className="rounded-xl bg-neon px-3 py-2 text-sm font-semibold text-black transition hover:shadow-neon disabled:opacity-60"
        >
          Reply
        </button>
      </form>
    </article>
  );
}
