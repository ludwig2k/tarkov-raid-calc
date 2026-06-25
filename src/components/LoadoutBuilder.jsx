import { useState, useCallback, useMemo } from "react";
import SlotSearch from "./SlotSearch";
import WeaponBuilder from "./WeaponBuilder";
import PmcSilhouette from "./PmcSilhouette";
import { LOADOUT_SLOTS, getBuyPrice, formatPrice, getConflicts } from "../api";

const EMPTY_LOADOUT = {};
LOADOUT_SLOTS.forEach((s) => {
  EMPTY_LOADOUT[s.key] = null;
});

export default function LoadoutBuilder({ allItems }) {
  const [loadout, setLoadout] = useState({ ...EMPTY_LOADOUT });
  const [weaponCosts, setWeaponCosts] = useState({ primary: 0, secondary: 0 });

  const setSlot = useCallback((key, item) => {
    setLoadout((prev) => ({ ...prev, [key]: item }));
  }, []);

  const clearSlot = useCallback((key) => {
    setLoadout((prev) => ({ ...prev, [key]: null }));
    if (key === "primary" || key === "secondary") {
      setWeaponCosts((prev) => ({ ...prev, [key]: 0 }));
    }
  }, []);

  const clearAll = useCallback(() => {
    setLoadout({ ...EMPTY_LOADOUT });
    setWeaponCosts({ primary: 0, secondary: 0 });
  }, []);

  const gearCost = LOADOUT_SLOTS.filter((s) => !s.allowMods).reduce(
    (sum, slot) => {
      const item = loadout[slot.key];
      return item ? sum + getBuyPrice(item) : sum;
    },
    0
  );

  const totalCost = gearCost + weaponCosts.primary + weaponCosts.secondary;
  const filledSlots = LOADOUT_SLOTS.filter((s) => loadout[s.key]).length;
  const weaponSlots = LOADOUT_SLOTS.filter((s) => s.allowMods);
  const gearSlots = LOADOUT_SLOTS.filter((s) => !s.allowMods);
  const conflicts = useMemo(() => getConflicts(loadout), [loadout]);

  return (
    <div className="loadout-builder">
      <div className="loadout-section">
        <h3 className="loadout-section-title">Weapons</h3>
        {weaponSlots.map((slot) => (
          <div key={slot.key} className="loadout-slot">
            <div className="loadout-slot-label">{slot.label}</div>
            {loadout[slot.key] ? (
              <WeaponBuilder
                weapon={loadout[slot.key]}
                onRemoveWeapon={() => clearSlot(slot.key)}
                onCostChange={(cost) =>
                  setWeaponCosts((prev) => ({ ...prev, [slot.key]: cost }))
                }
              />
            ) : (
              <SlotSearch
                allItems={allItems}
                categories={slot.categories}
                onSelect={(item) => setSlot(slot.key, item)}
                placeholder={`Search ${slot.label.toLowerCase()}...`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="loadout-section">
        <h3 className="loadout-section-title">Gear</h3>
        <PmcSilhouette
          loadout={loadout}
          allItems={allItems}
          onSetSlot={setSlot}
          onClearSlot={clearSlot}
          gearSlots={gearSlots}
          conflicts={conflicts}
        />
      </div>

      {filledSlots > 0 && (
        <div className="loadout-footer">
          <button className="clear-btn" onClick={clearAll}>
            Clear Loadout
          </button>
        </div>
      )}

      {totalCost > 0 && (
        <div className="total-bar">
          <div className="total-bar-inner">
            <div>
              <div className="total-label">Estimated Loadout Cost</div>
              <div className="total-item-count">
                {filledSlots} slot{filledSlots !== 1 ? "s" : ""} equipped
              </div>
            </div>
            <div className="total-value">
              {formatPrice(totalCost)}
              <span>&#x20bd;</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
