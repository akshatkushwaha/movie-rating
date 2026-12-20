import { useCallback, useEffect, useState } from "react";

export function usePaginatedFetch(fetcher, deps, errorMessage) {
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    fetcher()
      .then((data) => {
        if (ignore) return;
        setItems(data?.results || []);
        setTotalPages(data?.total_pages || 0);
        setTotalResults(data?.total_results || 0);
        setLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch((err) => {
        if (ignore) return;
        console.error(errorMessage, err);
        setError(errorMessage);
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, retryCount]);

  return { items, totalPages, totalResults, loading, error, retry };
}
