import Link from "next/link";

type PaginationProps = {
  basePath: string;
  currentPage: number;
  totalPages: number;
  query?: Record<string, string | undefined>;
};

function getPageHref(
  basePath: string,
  page: number,
  query?: Record<string, string | undefined>
) {
  const params = new URLSearchParams();
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, value);
    }
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function buildPageNumbers(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push("ellipsis");

  pages.push(totalPages);
  return pages;
}

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
  query,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const pages = buildPageNumbers(currentPage, safeTotalPages);

  return (
    <nav className="c-pagination" aria-label="ページネーション">
      <ul className="c-pagination__list">
        <li className="c-pagination__item">
          {currentPage > 1 ? (
            <Link
              href={getPageHref(basePath, currentPage - 1, query)}
              className="c-pagination__link c-pagination__link--prev"
              aria-label="前のページへ"
            >
              ‹
            </Link>
          ) : (
            <span
              className="c-pagination__link c-pagination__link--disabled"
              aria-hidden="true"
            >
              ‹
            </span>
          )}
        </li>

        {pages.map((p, index) =>
          p === "ellipsis" ? (
            <li key={`ellipsis-${index}`} className="c-pagination__item">
              <span className="c-pagination__ellipsis" aria-hidden="true">
                …
              </span>
            </li>
          ) : (
            <li key={p} className="c-pagination__item">
              {p === currentPage ? (
                <span
                  className="c-pagination__link is-current"
                  aria-current="page"
                >
                  {p}
                </span>
              ) : (
                <Link
                  href={getPageHref(basePath, p, query)}
                  className="c-pagination__link"
                >
                  {p}
                </Link>
              )}
            </li>
          )
        )}

        <li className="c-pagination__item">
          {currentPage < safeTotalPages ? (
            <Link
              href={getPageHref(basePath, currentPage + 1, query)}
              className="c-pagination__link c-pagination__link--next"
              aria-label="次のページへ"
            >
              ›
            </Link>
          ) : (
            <span
              className="c-pagination__link c-pagination__link--disabled"
              aria-hidden="true"
            >
              ›
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
