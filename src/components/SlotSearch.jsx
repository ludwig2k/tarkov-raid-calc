import { useState, useRef, useEffect } from "react";
import { getBuyPrice, formatPrice, itemHasAnyCategory, getItemConflictReason } from "../api";

export default function SlotSearch({ allItems, categories, onSelect, placeholder, loadout, slotKey }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const results = query.length >= 2
    ? allItems
        .filter(
          (item) =>
            itemHasAnyCategory(item, categories) &&
            (item.name.toLowerCase().includes(query.toLowerCase()) ||
              item.shortName.toLowerCase().includes(query.toLowerCase()))
        )
        .map((item) => ({
          item,
          conflictReason: getItemConflictReason(item, slotKey, loadout),
        }))
        .sort((a, b) => {
          if (a.conflictReason && !b.conflictReason) return 1;
          if (!a.conflictReason && b.conflictReason) return -1;
          return 0;
        })
        .slice(0, 20)
    : [];

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(item, conflictReason) {
    if (conflictReason) return;
    onSelect(item);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="slot-search" ref={containerRef}>
      <input
        className="slot-search-input"
        type="text"
        placeholder={placeholder || "Search..."}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(e.target.value.length >= 2);
        }}
        onFocus={() => query.length >= 2 && setOpen(true)}
      />
      {open && results.length > 0 && (
        <div className="search-results slot-search-results">
          {results.map(({ item, conflictReason }) => (
            <div
              key={item.id}
              className={`search-result-item ${conflictReason ? "search-result-disabled" : ""}`}
              onClick={() => handleSelect(item, conflictReason)}
              title={conflictReason || ""}
            >
              <img src={item.iconLink} alt={item.shortName} loading="lazy" />
              <div className="search-result-info">
                <div className="search-result-name">{item.name}</div>
                {conflictReason ? (
                  <div className="search-result-conflict">{conflictReason}</div>
                ) : (
                  <div className="search-result-price">
                    {formatPrice(getBuyPrice(item))} &#x20bd;
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {open && query.length >= 2 && results.length === 0 && (
        <div className="search-results slot-search-results">
          <div className="search-empty">No items found</div>
        </div>
      )}
    </div>
  );
}
