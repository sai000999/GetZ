import { useState } from "react";

export function PostComposer({ onSubmit, busy = false }) {
  const [content, setContent] = useState("");
  const remaining = 280 - content.length;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) {
      return;
    }

    await onSubmit(content.trim());
    setContent("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[28px] border border-white/10 bg-panel/90 p-5 shadow-card"
    >
      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value.slice(0, 280))}
        placeholder="What’s worth saying today?"
        className="min-h-[132px] w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-base text-white outline-none transition focus:border-neon/40 focus:shadow-neon"
      />
      <div className="mt-4 flex items-center justify-between">
        <p className={`text-sm ${remaining < 25 ? "text-rose-400" : "text-muted"}`}>
          {remaining} characters left
        </p>
        <button
          type="submit"
          disabled={busy || !content.trim()}
          className="rounded-2xl bg-neon px-4 py-2.5 font-semibold text-black transition hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
