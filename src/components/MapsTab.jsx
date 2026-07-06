import { useState } from "react";
import { useMapData } from "../hooks/useMapData";
import MapCard from "./MapCard";
import MapRouteBuilder from "./MapRouteBuilder";

function MapsTab({ allItems }) {
  const { maps, loading, error } = useMapData();
  const [selectedMap, setSelectedMap] = useState(null);

  if (error) {
    return (
      <div className="loading-overlay">
        <p>Failed to load maps: {error}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="loading-spinner" />
        <p>Loading maps from tarkov.dev...</p>
      </div>
    );
  }

  if (selectedMap) {
    return (
      <MapRouteBuilder
        map={selectedMap}
        allItems={allItems}
        onBack={() => setSelectedMap(null)}
      />
    );
  }

  return (
    <div className="maps-container">
      <div className="maps-grid">
        {maps.map((map) => (
          <MapCard key={map.id} map={map} onClick={setSelectedMap} />
        ))}
      </div>
    </div>
  );
}

export default MapsTab;
