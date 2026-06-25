import { getBestPrice, formatPrice } from "../api";

export default function TotalBar({ items }) {
  if (items.length === 0) return null;

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const totalValue = items.reduce(
    (sum, i) => sum + getBestPrice(i.item) * i.qty,
    0
  );

  return (
    <div className="total-bar">
      <div className="total-bar-inner">
        <div>
          <div className="total-label">Total Raid Value</div>
          <div className="total-item-count">
            {totalQty} item{totalQty !== 1 ? "s" : ""} &middot;{" "}
            {items.length} unique
          </div>
        </div>
        <div className="total-value">
          {formatPrice(totalValue)}
          <span>&#x20bd;</span>
        </div>
      </div>
    </div>
  );
}
