import { Sidebar } from "./Sidebar";
import { RightSidebar } from "./RightSidebar";

export function AppShell({ title, description, children, trending, suggestions, onCompose }) {
  return (
    <div className="min-h-screen bg-void bg-grid px-4 py-6 text-white md:px-6 xl:px-8">
      <div className="mx-auto grid max-w-[1480px] gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_320px]">
        <Sidebar onCompose={onCompose} />

        <main className="space-y-5">
          <header className="rounded-[28px] border border-white/10 bg-black/50 p-6 shadow-card backdrop-blur">
            <p className="text-xs uppercase tracking-[0.35em] text-neon">GetZ</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{description}</p>
          </header>
          {children}
        </main>

        <RightSidebar trending={trending} suggestions={suggestions} />
      </div>
    </div>
  );
}
