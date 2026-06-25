import { useState, useRef, useEffect } from "react";
import { getBestPrice, formatPrice } from "../api";

export default function SearchBar({ onAdd, search, loading }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (query.length >= 2) {
      const matches = search(query);
      setResults(matches);
      setOpen(true);
    } else {
      setResults([]);
      setOpen(false);
    }
  }, [query, search]);

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(item) {
    onAdd(item);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="search-container" ref={containerRef}>
      <input
        className="search-input"
        type="text"
        placeholder={loading ? "Loading item database..." : "Search for items... (e.g. GPU, Ledx, Bitcoin)"}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.length >= 2 && setOpen(true)}
        disabled={loading}
      />
      {open && (
        <div className="search-results">
          {results.length === 0 && query.length >= 2 && (
            <div className="search-empty">No items found for "{query}"</div>
          )}
          {results.map((item) => (
            <div
              key={item.id}
              className="search-result-item"
              onClick={() => handleSelect(item)}
            >
              <img src={item.iconLink} alt={item.shortName} loading="lazy" />
              <div className="search-result-info">
                <div className="search-result-name">{item.name}</div>
                <div className="search-result-price">
                  {getBestPrice(item) > 0
                    ? `${formatPrice(getBestPrice(item))} ₽`
                    : "No flea price"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
