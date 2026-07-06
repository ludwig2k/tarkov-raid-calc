import { getMapKeys } from "../api";

function MapCard({ map, onClick }) {
  const keys = getMapKeys(map);

  return (
    <button className="map-card" onClick={() => onClick(map)}>
      <h3 className="map-card-name">{map.name}</h3>
      <div className="map-card-details">
        <span className="map-card-stat">
          <span className="map-card-label">Players</span>
          <span className="map-card-value">{map.players || "?"}</span>
        </span>
        <span className="map-card-stat">
          <span className="map-card-label">Duration</span>
          <span className="map-card-value">{map.raidDuration ? `${map.raidDuration}m` : "?"}</span>
        </span>
        <span className="map-card-stat">
          <span className="map-card-label">Keys</span>
          <span className="map-card-value map-card-keys">{keys.length}</span>
        </span>
      </div>
      {map.enemies && map.enemies.length > 0 && (
        <div className="map-card-enemies">
          {map.enemies.slice(0, 3).join(", ")}
          {map.enemies.length > 3 && ` +${map.enemies.length - 3}`}
        </div>
      )}
    </button>
  );
}

export default MapCard;
