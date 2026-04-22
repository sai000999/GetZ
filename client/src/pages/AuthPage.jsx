import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

export function AuthPage() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    try {
      if (mode === "login") {
        await login({
          email: form.email,
          password: form.password,
        });
      } else {
        const result = await signup({
          username: form.username,
          email: form.email,
          password: form.password,
        });

        if (result?.pendingConfirmation) {
          setNotice(result.message);
        }
      }
    } catch (requestError) {
      if (!requestError.response) {
        setError(requestError.message || "The API is not reachable. Check your configuration.");
      } else {
        setError(requestError.response?.data?.message ?? "Something went wrong.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-void bg-grid px-4 py-10 text-white">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[32px] border border-white/10 bg-black/50 p-8 shadow-card backdrop-blur">
          <p className="text-xs uppercase tracking-[0.4em] text-neon">Text. Focus. Signal.</p>
          <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-tight">
            A calmer social feed built for ideas, not noise.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-muted">
            GetZ keeps the timeline chronological, text-only, and clear. No reels, no autoplay, no
            endless doom loop. Just posts, replies, follows, and thoughtful conversation.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["Chronological", "No algorithm. Following or global, in order."],
              ["Green Glow", "Cyber minimal visuals without heavy clutter."],
              ["Meaningful Pace", "Pagination, not infinite scroll."],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-panel/70 p-5">
                <p className="text-lg font-semibold">{title}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[32px] border border-white/10 bg-panel/90 p-8 shadow-card">
          <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-1">
            {["login", "signup"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                className={`rounded-full px-4 py-2 text-sm capitalize transition ${
                  mode === item ? "bg-neon text-black" : "text-muted hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {mode === "signup" && (
              <label className="block">
                <span className="mb-2 block text-sm text-muted">Username</span>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 outline-none transition focus:border-neon/40 focus:shadow-neon"
                  placeholder="greenwriter"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-sm text-muted">
                Email
              </span>
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 outline-none transition focus:border-neon/40 focus:shadow-neon"
                placeholder="you@example.com"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-muted">Password</span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 outline-none transition focus:border-neon/40 focus:shadow-neon"
                placeholder="••••••••"
              />
            </label>

            {error && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
            {notice && <p className="rounded-2xl border border-neon/20 bg-neon/10 px-4 py-3 text-sm text-neon">{notice}</p>}

            <p className="text-xs leading-6 text-muted">
              API: <span className="text-white/80">{import.meta.env.VITE_API_URL ?? "http://localhost:4000/api"}</span>
            </p>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-neon px-4 py-3 font-semibold text-black transition hover:shadow-neon disabled:opacity-70"
            >
              {busy ? "Working..." : mode === "login" ? "Login" : "Create Account"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
