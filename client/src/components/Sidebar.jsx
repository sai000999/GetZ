import { NavLink } from "react-router-dom";
import { Plus } from "lucide-react";
import { navigation } from "../data/navigation";
import { useAuth } from "../hooks/useAuth";
import { Avatar } from "./Avatar";

export function Sidebar({ onCompose }) {
  const { user, logout } = useAuth();

  return (
    <aside className="flex flex-col justify-between rounded-[28px] border border-white/10 bg-panel/90 p-5 shadow-card lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-3 rounded-full border border-neon/20 bg-neon/10 px-4 py-2 shadow-neon">
            <span className="font-black tracking-[0.4em] text-neon">GZ</span>
            <span className="text-xs uppercase tracking-[0.3em] text-white/70">Text Only</span>
          </div>
          <p className="mt-4 max-w-[16rem] text-sm leading-6 text-muted">
            Clear thoughts, calm timelines, no algorithmic noise.
          </p>
        </div>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const to = item.dynamicProfile ? `/profile/${user?.username ?? "me"}` : item.to;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={to}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                    isActive
                      ? "border border-neon/30 bg-neon/10 text-white shadow-neon"
                      : "border border-transparent text-white/75 hover:border-white/10 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon className="h-5 w-5 text-neon" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onCompose}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-neon px-4 py-3 font-semibold text-black transition hover:shadow-neon"
        >
          <Plus className="h-4 w-4" />
          Create Post
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
        <div className="flex items-center gap-3">
          <Avatar user={user} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.displayName || user?.username}
            </p>
            <p className="truncate text-xs text-muted">@{user?.username}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">{user?.bio}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-4 text-sm font-medium text-neon transition hover:text-neonSoft"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
