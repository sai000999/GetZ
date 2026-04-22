import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { AppShell } from "../components/AppShell";
import { Avatar } from "../components/Avatar";
import { EmptyState } from "../components/EmptyState";
import { Loader } from "../components/Loader";
import { http } from "../api/http";
import { useRailData } from "../hooks/useRailData";

export function NotificationsPage() {
  const [state, setState] = useState({ loading: true, notifications: [] });
  const rail = useRailData();

  useEffect(() => {
    http
      .get("/notifications")
      .then((response) => {
        setState({ loading: false, notifications: response.data.notifications });
        return http.patch("/notifications/read");
      })
      .catch(() => setState({ loading: false, notifications: [] }));
  }, []);

  return (
    <AppShell
      title="Notifications"
      description="Likes, replies, mentions, and new followers land here in one calm column."
      trending={rail.trending}
      suggestions={rail.suggestedUsers}
      onCompose={() => window.location.assign("/")}
    >
      {state.loading && <Loader label="Checking your notifications" />}
      {!state.loading && !state.notifications.length && (
        <EmptyState title="Nothing new yet" body="When someone interacts with your posts, you will see it here." />
      )}
      <div className="space-y-4">
        {state.notifications.map((item) => (
          <div key={item.id} className="rounded-[24px] border border-white/10 bg-panel/90 p-5 shadow-card">
            <div className="flex items-center gap-3 text-sm text-muted">
              <Avatar
                user={{
                  username: item.actor?.username,
                  displayName: item.actor?.display_name ?? item.actor?.username,
                  profilePic: item.actor?.profile_pic,
                }}
                size="sm"
              />
              <div>
                <Link to={`/profile/${item.actor?.username}`} className="font-semibold text-white">
                  {item.actor?.display_name || item.actor?.username}
                </Link>
                <p>
                  @{item.actor?.username} · {item.message} · {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
            {item.post?.content && <p className="mt-3 text-sm leading-7 text-white/90">{item.post.content}</p>}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
