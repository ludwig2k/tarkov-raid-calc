import { getBestPrice, formatPrice } from "../api";
import PricePopup from "./PricePopup";

export default function LootList({ items, onUpdateQty, onRemove, onClear }) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">&#x1f4e6;</div>
        <p>
          No items added yet.
          <br />
          Search and add items to calculate your raid value.
        </p>
      </div>
    );
  }

  return (
    <div className="loot-section">
      <div className="loot-header">
        <h2>Raid Loot ({items.reduce((sum, i) => sum + i.qty, 0)} items)</h2>
        <button className="clear-btn" onClick={onClear}>
          Clear All
        </button>
      </div>
      <div className="loot-list">
        {items.map((entry) => {
          const price = getBestPrice(entry.item);
          const total = price * entry.qty;
          return (
            <div key={entry.item.id} className="loot-item">
              <img
                className="loot-item-image"
                src={entry.item.iconLink}
                alt={entry.item.shortName}
                loading="lazy"
              />
              <div className="loot-item-info">
                <div className="loot-item-name">{entry.item.name}</div>
                <div className="loot-item-short">{entry.item.shortName}</div>
              </div>
              <div className="loot-item-price-section">
                <div className="loot-item-unit-price">
                  {formatPrice(price)} &#x20bd;
                </div>
                {entry.qty > 1 && (
                  <div className="loot-item-total-price">
                    = {formatPrice(total)} &#x20bd;
                  </div>
                )}
              </div>
              <PricePopup item={entry.item} />
              <div className="loot-item-controls">
                <button
                  className="qty-btn"
                  onClick={() => onUpdateQty(entry.item.id, -1)}
                >
                  -
                </button>
                <span className="qty-display">{entry.qty}</span>
                <button
                  className="qty-btn"
                  onClick={() => onUpdateQty(entry.item.id, 1)}
                >
                  +
                </button>
                <button
                  className="remove-btn"
                  onClick={() => onRemove(entry.item.id)}
                  title="Remove item"
                >
                  &#x2715;
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
