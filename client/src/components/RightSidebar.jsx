import { Link } from "react-router-dom";
import { Avatar } from "./Avatar";
import { SearchPanel } from "./SearchPanel";

export function RightSidebar({ trending = [], suggestions = [] }) {
  return (
    <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] space-y-5 overflow-y-auto xl:block">
      <SearchPanel />

      <section className="rounded-[24px] border border-white/10 bg-panel/90 p-5 shadow-card">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Trending</p>
        <div className="mt-4 space-y-3">
          {trending.map((item) => (
            <Link
              key={item.tag}
              to={`/tag/${item.tag}`}
              className="block rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 transition hover:border-neon/20 hover:bg-neon/5"
            >
              <p className="font-semibold text-neon">#{item.tag}</p>
              <p className="mt-1 text-sm text-muted">{item.count} posts</p>
            </Link>
          ))}
          {!trending.length && <p className="text-sm text-muted">Hashtags heat up as people post.</p>}
        </div>
      </section>

      <section className="rounded-[24px] border border-white/10 bg-panel/90 p-5 shadow-card">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Suggested</p>
        <div className="mt-4 space-y-3">
          {suggestions.map((user) => (
            <Link
              key={user.id}
              to={`/profile/${user.username}`}
              className="block rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 transition hover:border-neon/20 hover:bg-neon/5"
            >
              <div className="flex items-center gap-3">
                <Avatar user={user} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">
                    {user.displayName || user.username}
                  </p>
                  <p className="truncate text-xs text-muted">@{user.username}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-muted">{user.bio}</p>
            </Link>
          ))}
          {!suggestions.length && <p className="text-sm text-muted">Suggestions appear as the network grows.</p>}
        </div>
      </section>
    </aside>
  );
}
