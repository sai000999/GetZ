import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { http } from "../api/http";
import { useDebounce } from "../hooks/useDebounce";
import { Avatar } from "./Avatar";

export function SearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ users: [], hashtags: [] });
  const debouncedQuery = useDebounce(query, 350);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      return;
    }

    http
      .get("/search", { params: { q: debouncedQuery } })
      .then((response) => setResults(response.data))
      .catch(() => setResults({ users: [], hashtags: [] }));
  }, [debouncedQuery]);

  const visibleResults = debouncedQuery.trim() ? results : { users: [], hashtags: [] };

  return (
    <section className="rounded-[24px] border border-white/10 bg-panel/90 p-5 shadow-card">
      <div className="mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
        <Search className="h-4 w-4 text-neon" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search people or #hashtags"
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-muted"
        />
      </div>

      <div className="space-y-4 text-sm">
        {!!visibleResults.users.length && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted">Users</p>
            {visibleResults.users.map((user) => (
              <Link
                key={user.id}
                to={`/profile/${user.username}`}
                className="block rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 transition hover:border-neon/20 hover:bg-neon/5"
              >
                <div className="flex items-center gap-3">
                  <Avatar user={user} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {user.displayName || user.username}
                    </p>
                    <p className="truncate text-xs text-muted">@{user.username}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-muted">{user.bio}</p>
              </Link>
            ))}
          </div>
        )}

        {!!visibleResults.hashtags.length && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted">Hashtags</p>
            {visibleResults.hashtags.map((tag) => (
              <Link
                key={tag}
                to={`/tag/${tag}`}
                className="block rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 text-neon transition hover:border-neon/20 hover:bg-neon/5"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
