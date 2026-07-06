import { useState, useEffect } from "react";
import { fetchMaps } from "../api";

export function useMapData() {
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchMaps()
      .then((data) => {
        if (!cancelled) {
          setMaps(data);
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

  return { maps, loading, error };
}
