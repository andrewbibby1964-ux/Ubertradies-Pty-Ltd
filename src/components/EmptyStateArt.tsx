export function EmptyStateArt({ title, body }: { title: string; body: string }) {
  return (
    <div className="notice grid gap-3 justify-items-start">
      <svg width="72" height="72" viewBox="0 0 72 72" role="img" aria-label={title}>
        <rect x="8" y="16" width="56" height="40" rx="8" fill="#efe4d2" stroke="#1b5e45" strokeWidth="3" />
        <path d="M20 36h32M20 46h20" stroke="#1b5e45" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <h2 className="text-2xl">{title}</h2>
      <p className="leading-7">{body}</p>
    </div>
  );
}
