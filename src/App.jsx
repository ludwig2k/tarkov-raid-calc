import { useState, useCallback } from "react";
import SearchBar from "./components/SearchBar";
import LootList from "./components/LootList";
import TotalBar from "./components/TotalBar";
import LoadoutBuilder from "./components/LoadoutBuilder";
import MapsTab from "./components/MapsTab";
import { useItemSearch } from "./hooks/useItemSearch";
import "./App.css";

function App() {
  const { allItems, loading, error, search } = useItemSearch();
  const [tab, setTab] = useState("loot");
  const [loot, setLoot] = useState([]);

  const handleAdd = useCallback((item) => {
    setLoot((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) =>
          e.item.id === item.id ? { ...e, qty: e.qty + 1 } : e
        );
      }
      return [...prev, { item, qty: 1 }];
    });
  }, []);

  const handleUpdateQty = useCallback((id, delta) => {
    setLoot((prev) =>
      prev
        .map((e) => (e.item.id === id ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
  }, []);

  const handleRemove = useCallback((id) => {
    setLoot((prev) => prev.filter((e) => e.item.id !== id));
  }, []);

  const handleClear = useCallback(() => {
    setLoot([]);
  }, []);

  if (error) {
    return (
      <div className="loading-overlay">
        <p>Failed to load items: {error}</p>
        <p>Check your connection and refresh.</p>
      </div>
    );
  }

  return (
    <>
      <header className="app-header">
        <h1>Tarkov Raid Calculator</h1>
        <p>Search items, build your loot list, see your raid value</p>
      </header>

      <nav className="tab-nav">
        <button
          className={`tab-btn ${tab === "loot" ? "active" : ""}`}
          onClick={() => setTab("loot")}
        >
          Loot Value
        </button>
        <button
          className={`tab-btn ${tab === "loadout" ? "active" : ""}`}
          onClick={() => setTab("loadout")}
        >
          Loadout Builder
        </button>
        <button
          className={`tab-btn ${tab === "maps" ? "active" : ""}`}
          onClick={() => setTab("maps")}
        >
          Map Routes
        </button>
      </nav>

      {loading ? (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <p>Loading item database from tarkov.dev...</p>
        </div>
      ) : tab === "maps" ? (
        <MapsTab allItems={allItems} />
      ) : tab === "loot" ? (
        <>
          <SearchBar onAdd={handleAdd} search={search} loading={loading} />
          <LootList
            items={loot}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemove}
            onClear={handleClear}
          />
          <TotalBar items={loot} />
        </>
      ) : (
        <LoadoutBuilder allItems={allItems} />
      )}
    </>
  );
}

export default App;
