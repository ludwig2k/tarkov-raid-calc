import { useState, useRef, useEffect } from "react";
import { formatPrice } from "../api";

const CURRENCY_SYMBOLS = {
  RUB: "₽",
  USD: "$",
  EUR: "€",
};

const SOURCE_LABELS = {
  fleaMarket: "Flea Market",
  therapist: "Therapist",
  mechanic: "Mechanic",
  skier: "Skier",
  peacekeeper: "Peacekeeper",
  ragman: "Ragman",
  jaeger: "Jaeger",
  prapor: "Prapor",
  fence: "Fence",
  ref: "Ref",
};

export default function GearPricePopup({ item }) {
  const [open, setOpen] = useState(false);
  const popupRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  const buyOffers = (item.buyFor || []).filter((b) => b.price > 0);
  const traderBuys = buyOffers.filter((b) => b.source !== "fleaMarket");
  const fleaBuy = buyOffers.find((b) => b.source === "fleaMarket");

  const sellOffers = (item.sellFor || []).filter((s) => s.price > 0);
  const traderSells = sellOffers.filter((s) => s.source !== "fleaMarket");

  return (
    <div className="gear-price-popup-wrapper" ref={popupRef}>
      <button
        className="gear-price-btn"
        onClick={() => setOpen(!open)}
        title="View all prices"
      >
        &#x20bd;
      </button>
      {open && (
        <div className="gear-price-popup">
          <div className="price-popup-header">
            {item.shortName} &mdash; Prices
          </div>

          <div className="price-popup-section">
            <div className="price-popup-section-label">Buy From</div>
            {fleaBuy && (
              <div className="price-popup-row">
                <span>Flea Market</span>
                <span className="price-popup-value flea">
                  {formatPrice(fleaBuy.price)} &#x20bd;
                </span>
              </div>
            )}
            {traderBuys.length > 0 ? (
              traderBuys
                .sort((a, b) => a.price - b.price)
                .map((b, i) => {
                  const traderName = b.vendor?.trader?.name || SOURCE_LABELS[b.source] || b.source;
                  const level = b.vendor?.minTraderLevel;
                  return (
                    <div key={i} className={`price-popup-row ${i === 0 ? "best" : ""}`}>
                      <span>
                        {traderName}
                        {level && <span className="trader-level">LL{level}</span>}
                      </span>
                      <span className="price-popup-value">
                        {formatPrice(b.price)} {CURRENCY_SYMBOLS[b.currency] || b.currency}
                        {i === 0 && <span className="best-badge">BEST</span>}
                      </span>
                    </div>
                  );
                })
            ) : (
              !fleaBuy && (
                <div className="price-popup-row muted">
                  <span>Not available for purchase</span>
                </div>
              )
            )}
          </div>

          {traderSells.length > 0 && (
            <div className="price-popup-section">
              <div className="price-popup-section-label">Sell To</div>
              {traderSells
                .sort((a, b) => b.price - a.price)
                .map((s, i) => (
                  <div key={i} className={`price-popup-row ${i === 0 ? "best" : ""}`}>
                    <span>{SOURCE_LABELS[s.source] || s.source}</span>
                    <span className="price-popup-value">
                      {formatPrice(s.price)} {CURRENCY_SYMBOLS[s.currency] || s.currency}
                      {i === 0 && <span className="best-badge">BEST</span>}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
