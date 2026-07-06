import PricePopup from "./PricePopup";
import { formatPrice, getBestPrice } from "../api";

function RouteKeyPicker({ availableKeys, routeKeys, keyItemMap, onAdd, onRemove, onMoveUp, onMoveDown }) {
  const routeKeyIds = new Set(routeKeys.map((k) => k.key_id));

  return (
    <div className="route-key-picker">
      <div className="route-key-picker-section">
        <h4 className="route-key-picker-title">Route Order</h4>
        {routeKeys.length === 0 ? (
          <p className="route-key-picker-empty">Add keys from the list below</p>
        ) : (
          <div className="route-key-list">
            {routeKeys.map((key, index) => {
              const item = keyItemMap?.get(key.key_id);
              return (
                <div key={`${key.key_id}-${index}`} className="route-key-item">
                  <span className="route-key-order">{index + 1}</span>
                  <img
                    className="route-key-icon"
                    src={key.key_icon_link}
                    alt=""
                    loading="lazy"
                  />
                  <span className="route-key-name">{key.key_short_name || key.key_name}</span>
                  {item && (
                    <span className="route-key-price">
                      {formatPrice(getBestPrice(item))} &#x20bd;
                      <PricePopup item={item} />
                    </span>
                  )}
                  <div className="route-key-controls">
                    <button
                      className="route-key-btn"
                      onClick={() => onMoveUp(index)}
                      disabled={index === 0}
                      title="Move up"
                    >
                      ▲
                    </button>
                    <button
                      className="route-key-btn"
                      onClick={() => onMoveDown(index)}
                      disabled={index === routeKeys.length - 1}
                      title="Move down"
                    >
                      ▼
                    </button>
                    <button
                      className="route-key-btn route-key-remove"
                      onClick={() => onRemove(index)}
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="route-key-picker-section">
        <h4 className="route-key-picker-title">Available Keys</h4>
        <div className="route-key-available">
          {availableKeys.map((key) => {
            const inRoute = routeKeyIds.has(key.id);
            const item = keyItemMap?.get(key.id);
            return (
              <div key={key.id} className="route-key-available-row">
                <button
                  className={`route-key-available-item ${inRoute ? "route-key-added" : ""}`}
                  onClick={() => !inRoute && onAdd(key)}
                  disabled={inRoute}
                >
                  <img
                    className="route-key-icon"
                    src={key.iconLink}
                    alt=""
                    loading="lazy"
                  />
                  <span className="route-key-name">{key.shortName || key.name}</span>
                  {item && (
                    <span className="route-key-price">
                      {formatPrice(getBestPrice(item))} &#x20bd;
                    </span>
                  )}
                  {inRoute && <span className="route-key-badge">Added</span>}
                </button>
                {item && <PricePopup item={item} />}
              </div>
            );
          })}
          {availableKeys.length === 0 && (
            <p className="route-key-picker-empty">No keys available for this map</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default RouteKeyPicker;
