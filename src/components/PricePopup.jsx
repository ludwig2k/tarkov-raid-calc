import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "../api";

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

const CURRENCY_SYMBOLS = {
  RUB: "₽",
  USD: "$",
  EUR: "€",
};

export default function PricePopup({ item }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("sell");
  const btnRef = useRef(null);
  const popupRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0, flipUp: false });

  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const popupH = 320;
    const flipUp = r.bottom + popupH + 8 > window.innerHeight;
    setPos({
      top: flipUp ? r.top : r.bottom + 4,
      left: Math.min(r.right, window.innerWidth - 290),
      flipUp,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePos();
    function handleClick(e) {
      if (
        popupRef.current && !popupRef.current.contains(e.target) &&
        btnRef.current && !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, updatePos]);

  const fleaLow = item.low24hPrice || item.lastLowPrice || 0;
  const traderSells = (item.sellFor || []).filter(
    (s) => s.source !== "fleaMarket" && s.price > 0
  );
  const bestSellTrader = traderSells.length > 0
    ? traderSells.reduce((best, cur) => (cur.price > best.price ? cur : best))
    : null;

  const buyOffers = (item.buyFor || []).filter((b) => b.price > 0);
  const fleaBuy = buyOffers.find((b) => b.source === "fleaMarket");
  const traderBuys = buyOffers.filter((b) => b.source !== "fleaMarket");
  const bestBuyTrader = traderBuys.length > 0
    ? traderBuys.reduce((best, cur) => (cur.price < best.price ? cur : best))
    : null;

  return (
    <div className="price-popup-wrapper">
      <button
        className="price-details-btn"
        ref={btnRef}
        onClick={() => setOpen(!open)}
        title="View all prices"
      >
        &#x20bd;
      </button>
      {open && createPortal(
        <div
          className="price-popup price-popup-portal"
          ref={popupRef}
          style={{
            top: pos.flipUp ? "auto" : pos.top,
            bottom: pos.flipUp ? window.innerHeight - pos.top + 4 : "auto",
            left: pos.left,
            transform: "translateX(-100%)",
          }}
        >
          <div className="price-popup-header">{item.shortName} — Prices</div>

          <div className="price-popup-tabs">
            <button
              className={`price-popup-tab ${tab === "sell" ? "active" : ""}`}
              onClick={() => setTab("sell")}
            >
              Sell
            </button>
            <button
              className={`price-popup-tab ${tab === "buy" ? "active" : ""}`}
              onClick={() => setTab("buy")}
            >
              Buy
            </button>
          </div>

          {tab === "sell" ? (
            <>
              <div className="price-popup-section">
                <div className="price-popup-section-label">Flea Market</div>
                {fleaLow > 0 ? (
                  <div className="price-popup-row">
                    <span>Lowest 24h</span>
                    <span className="price-popup-value flea">
                      {formatPrice(fleaLow)} &#x20bd;
                    </span>
                  </div>
                ) : (
                  <div className="price-popup-row muted">
                    <span>Not available on flea</span>
                  </div>
                )}
                {item.avg24hPrice > 0 && (
                  <div className="price-popup-row">
                    <span>Avg 24h</span>
                    <span className="price-popup-value">
                      {formatPrice(item.avg24hPrice)} &#x20bd;
                    </span>
                  </div>
                )}
              </div>

              {traderSells.length > 0 && (
                <div className="price-popup-section">
                  <div className="price-popup-section-label">Traders</div>
                  {traderSells
                    .sort((a, b) => b.price - a.price)
                    .map((s) => (
                      <div
                        key={s.source}
                        className={`price-popup-row ${s === bestSellTrader ? "best" : ""}`}
                      >
                        <span>{SOURCE_LABELS[s.source] || s.source}</span>
                        <span className="price-popup-value">
                          {formatPrice(s.price)}{" "}
                          {CURRENCY_SYMBOLS[s.currency] || s.currency}
                          {s === bestSellTrader && (
                            <span className="best-badge">BEST</span>
                          )}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="price-popup-section">
                <div className="price-popup-section-label">Flea Market</div>
                {fleaBuy ? (
                  <div className="price-popup-row">
                    <span>Current</span>
                    <span className="price-popup-value flea">
                      {formatPrice(fleaBuy.price)}{" "}
                      {CURRENCY_SYMBOLS[fleaBuy.currency] || fleaBuy.currency}
                    </span>
                  </div>
                ) : (
                  <div className="price-popup-row muted">
                    <span>Not available on flea</span>
                  </div>
                )}
              </div>

              {traderBuys.length > 0 && (
                <div className="price-popup-section">
                  <div className="price-popup-section-label">Traders</div>
                  {traderBuys
                    .sort((a, b) => a.price - b.price)
                    .map((b, i) => {
                      const traderName = b.vendor?.trader?.name || SOURCE_LABELS[b.source] || b.source;
                      const level = b.vendor?.minTraderLevel;
                      return (
                        <div
                          key={`${b.source}-${i}`}
                          className={`price-popup-row ${b === bestBuyTrader ? "best" : ""}`}
                        >
                          <span>
                            {traderName}
                            {level && <span className="trader-level">LL{level}</span>}
                          </span>
                          <span className="price-popup-value">
                            {formatPrice(b.price)}{" "}
                            {CURRENCY_SYMBOLS[b.currency] || b.currency}
                            {b === bestBuyTrader && (
                              <span className="best-badge">BEST</span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                </div>
              )}

              {(item.bartersFor || []).length > 0 && (
                <div className="price-popup-section">
                  <div className="price-popup-section-label">Barters</div>
                  {item.bartersFor.map((barter, i) => (
                    <div key={i} className="barter-entry">
                      <div className="barter-header">
                        <span>{barter.trader.name}</span>
                        <span className="trader-level">LL{barter.level}</span>
                      </div>
                      <div className="barter-items">
                        {barter.requiredItems.map((req, j) => (
                          <div key={j} className="barter-item">
                            <img
                              className="barter-item-icon"
                              src={req.item.iconLink}
                              alt={req.item.shortName}
                            />
                            <span className="barter-item-name">{req.item.shortName}</span>
                            <span className="barter-item-count">x{Math.ceil(req.count)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!fleaBuy && traderBuys.length === 0 && (item.bartersFor || []).length === 0 && (
                <div className="price-popup-section">
                  <div className="price-popup-row muted">
                    <span>Not available for purchase</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
