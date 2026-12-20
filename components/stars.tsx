export function Stars({ rating, count }: { rating: number; count?: number }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rated ${rating} out of 5`}>
      <span className="flex text-amber-400" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <svg
            key={i}
            className={`h-3.5 w-3.5 ${i < full ? "fill-current" : "fill-gray-300 dark:fill-gray-600"}`}
            viewBox="0 0 20 20"
          >
            <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
          </svg>
        ))}
      </span>
      <span className="text-xs text-gray-500 dark:text-gray-400">
        {rating.toFixed(1)}
        {count != null && ` (${count.toLocaleString("en-IN")})`}
      </span>
    </span>
  );
}
