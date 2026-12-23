"use client";

import { useEffect, useState } from "react";

// Shared hook for fetching async data with loading, error, and manual retry states
export default function useAsyncData(fetcher, dependencyKey = "default") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const result = await fetcher();
        if (!isMounted) return;
        setData(result);
        setError("");
      } catch {
        if (!isMounted) return;
        setError("Failed to load data. Please try again.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
    // fetcher is intentionally driven by dependencyKey and reloadTick
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dependencyKey, reloadTick]);

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadTick((prev) => prev + 1);
  };

  return { data, loading, error, retry };
}

