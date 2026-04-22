import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { Avatar } from "../components/Avatar";
import { EmptyState } from "../components/EmptyState";
import { Loader } from "../components/Loader";
import { PostCard } from "../components/PostCard";
import { http } from "../api/http";
import { useAuth } from "../hooks/useAuth";
import { useRailData } from "../hooks/useRailData";
import { supabase } from "../lib/supabase";

const PROFILE_PICTURE_BUCKET = "profile-pictures";
const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024;

export function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const profileName = username === "me" ? user?.username : username;
  const [state, setState] = useState({
    loading: true,
    profile: null,
    posts: [],
    relationship: { following: false, isSelf: false },
  });
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    bio: "",
    profilePic: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const rail = useRailData();

  useEffect(() => {
    if (!profileName) {
      return;
    }

    http
      .get(`/users/${profileName}`)
      .then((response) => {
        setState({ loading: false, ...response.data });
        setForm({
          username: response.data.profile.username ?? "",
          displayName: response.data.profile.displayName ?? response.data.profile.username ?? "",
          bio: response.data.profile.bio ?? "",
          profilePic: response.data.profile.profilePic ?? "",
        });
      })
      .catch(() =>
        setState({
          loading: false,
          profile: null,
          posts: [],
          relationship: { following: false, isSelf: false },
        }),
      );
  }, [profileName]);

  const replacePost = (updatedPost) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) => (post.id === updatedPost.id ? updatedPost : post)),
    }));
  };

  const uploadProfilePicture = async (file) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      setError("Profile picture must be smaller than 2 MB.");
      return;
    }

    setError("");
    setUploading(true);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${user.id}/${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(PROFILE_PICTURE_BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage.from(PROFILE_PICTURE_BUCKET).getPublicUrl(path);
      setForm((current) => ({ ...current, profilePic: data.publicUrl }));
    } catch (uploadError) {
      setError(uploadError.message || "Could not upload that image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppShell
      title={state.profile ? `@${state.profile.username}` : "Profile"}
      description="Profiles stay intentionally simple: a bio, a quiet identity, and the posts that matter."
      trending={rail.trending}
      suggestions={rail.suggestedUsers}
      onCompose={() => window.location.assign("/")}
    >
      {state.loading && <Loader label="Loading profile" />}
      {!state.loading && !state.profile && (
        <EmptyState title="Profile not found" body="That username is not available in the current network." />
      )}
      {!state.loading && state.profile && (
        <>
          <section className="rounded-[28px] border border-white/10 bg-panel/90 p-6 shadow-card">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-neon">Profile</p>
                <div className="mt-4 flex items-center gap-4">
                  <Avatar user={state.profile} size="lg" />
                  <div>
                    <h2 className="text-3xl font-semibold text-white">
                      {state.profile.displayName || state.profile.username}
                    </h2>
                    <p className="mt-1 text-sm text-muted">@{state.profile.username}</p>
                  </div>
                </div>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{state.profile.bio}</p>
                <div className="mt-4 flex flex-wrap gap-5 text-sm text-muted">
                  <span>{state.profile.followersCount} followers</span>
                  <span>{state.profile.followingCount} following</span>
                </div>
              </div>

              {!state.relationship.isSelf ? (
                <button
                  type="button"
                  onClick={async () => {
                    const response = await http.post(`/users/${state.profile.username}/follow`);
                    setState((current) => ({
                      ...current,
                      profile: {
                        ...current.profile,
                        followersCount: current.profile.followersCount + (response.data.following ? 1 : -1),
                      },
                      relationship: { ...current.relationship, following: response.data.following },
                    }));
                  }}
                  className="rounded-2xl bg-neon px-4 py-3 font-semibold text-black transition hover:shadow-neon"
                >
                  {state.relationship.following ? "Unfollow" : "Follow"}
                </button>
              ) : (
                <form
                  onSubmit={async (event) => {
                    event.preventDefault();
                    setSaving(true);
                    setError("");
                    try {
                      const previousUsername = state.profile.username;
                      const nextUser = await updateProfile(form);
                      setState((current) => ({
                        ...current,
                        profile: { ...current.profile, ...nextUser },
                      }));
                      setForm({
                        username: nextUser.username ?? "",
                        displayName: nextUser.displayName ?? nextUser.username ?? "",
                        bio: nextUser.bio ?? "",
                        profilePic: nextUser.profilePic ?? "",
                      });
                      if (previousUsername !== nextUser.username) {
                        navigate(`/profile/${nextUser.username}`, { replace: true });
                      }
                    } catch (requestError) {
                      setError(requestError.response?.data?.message ?? "Could not update profile.");
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="w-full max-w-md space-y-3"
                >
                  <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
                    <Avatar
                      user={{
                        username: form.username,
                        displayName: form.displayName,
                        profilePic: form.profilePic,
                      }}
                      size="lg"
                    />
                    <div className="space-y-2">
                      <label className="inline-flex cursor-pointer rounded-2xl border border-neon/20 bg-neon/10 px-4 py-2 text-sm font-semibold text-neon transition hover:shadow-neon">
                        {uploading ? "Uploading..." : "Upload From Files"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(event) => uploadProfilePicture(event.target.files?.[0])}
                          className="hidden"
                          disabled={uploading}
                        />
                      </label>
                      <p className="text-xs leading-5 text-muted">
                        Choose PNG, JPG, WEBP, or GIF up to 2 MB.
                      </p>
                    </div>
                  </div>
                  <input
                    value={form.displayName}
                    onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value.slice(0, 40) }))}
                    placeholder="Display name"
                    className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition focus:border-neon/40 focus:shadow-neon"
                  />
                  <input
                    value={form.username}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        username: event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24),
                      }))
                    }
                    placeholder="Username"
                    className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition focus:border-neon/40 focus:shadow-neon"
                  />
                  <input
                    value={form.profilePic}
                    onChange={(event) => setForm((current) => ({ ...current, profilePic: event.target.value }))}
                    placeholder="Profile picture URL or upload above"
                    className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition focus:border-neon/40 focus:shadow-neon"
                  />
                  <textarea
                    value={form.bio}
                    onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value.slice(0, 160) }))}
                    className="min-h-[120px] w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-sm text-white outline-none transition focus:border-neon/40 focus:shadow-neon"
                  />
                  {error && (
                    <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="rounded-2xl border border-neon/20 bg-neon/10 px-4 py-2.5 text-sm font-semibold text-neon transition hover:shadow-neon"
                  >
                    {saving ? "Saving..." : "Update Profile"}
                  </button>
                </form>
              )}
            </div>
          </section>

          <div className="space-y-5">
            {!state.posts.length && (
              <EmptyState title="No posts yet" body="This profile has not posted anything to the feed yet." />
            )}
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
        </>
      )}
    </AppShell>
  );
}
