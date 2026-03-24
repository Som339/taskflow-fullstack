export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 shadow-xl p-8">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">{subtitle}</p>
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 text-sm text-slate-600 dark:text-zinc-400">{footer}</div>}
      </div>
    </div>
  );
}
