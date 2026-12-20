import Link from "next/link";

export function Pagination({
  page,
  pageCount,
  baseQuery,
}: {
  page: number;
  pageCount: number;
  baseQuery: string;
}) {
  if (pageCount <= 1) return null;

  const href = (p: number) => {
    const params = new URLSearchParams(baseQuery);
    if (p > 1) params.set("page", String(p));
    else params.delete("page");
    const qs = params.toString();
    return qs ? `?${qs}` : "?";
  };

  const pages: (number | "…")[] = [];
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }

  const cls =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium";
  const active = "border-brand-600 bg-brand-600 text-white";
  const normal =
    "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800";

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 && (
        <Link href={href(page - 1)} className={`${cls} ${normal}`} aria-label="Previous page">
          ← Prev
        </Link>
      )}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-2 text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${cls} ${p === page ? active : normal}`}
          >
            {p}
          </Link>
        )
      )}
      {page < pageCount && (
        <Link href={href(page + 1)} className={`${cls} ${normal}`} aria-label="Next page">
          Next →
        </Link>
      )}
    </nav>
  );
}
