import { useState, useEffect, useRef, useCallback } from "react";
import { fetchAllItems, buildHelmetMountedIndex } from "../api";

export function useItemSearch() {
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchAllItems()
      .then((items) => {
        if (!cancelled) {
          buildHelmetMountedIndex(items);
          setAllItems(items);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, []);

  const search = useCallback(
    (query) => {
      if (!query || query.length < 2) return [];
      const lower = query.toLowerCase();
      return allItems
        .filter(
          (item) =>
            item.name.toLowerCase().includes(lower) ||
            item.shortName.toLowerCase().includes(lower)
        )
        .slice(0, 20);
    },
    [allItems]
  );

  return { allItems, loading, error, search };
}
