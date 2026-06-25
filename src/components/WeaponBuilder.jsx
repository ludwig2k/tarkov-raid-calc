import { useState, useEffect } from "react";
import { fetchWeaponSlots, getBuyPrice, formatPrice } from "../api";
import ModSlot from "./ModSlot";

export default function WeaponBuilder({ weapon, onRemoveWeapon, onCostChange }) {
  const [slots, setSlots] = useState([]);
  const [slotSelections, setSlotSelections] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setSlotSelections({});
    fetchWeaponSlots(weapon.id).then((s) => {
      setSlots(s);
      setLoading(false);
    });
  }, [weapon.id]);

  useEffect(() => {
    const modsCost = calcTotalModsCost(slotSelections);
    onCostChange(getBuyPrice(weapon) + modsCost);
  }, [slotSelections, weapon, onCostChange]);

  function calcTotalModsCost(selections) {
    let total = 0;
    for (const key of Object.keys(selections)) {
      const sel = selections[key];
      if (!sel) continue;
      total += getBuyPrice(sel.item);
      if (sel.subSelections) {
        total += calcTotalModsCost(sel.subSelections);
      }
    }
    return total;
  }

  function handleSelectMod(slotId, item) {
    setSlotSelections((prev) => ({
      ...prev,
      [slotId]: { item, subSelections: {} },
    }));
  }

  function handleClearMod(slotId) {
    setSlotSelections((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
  }

  function handleSubSelectionChange(slotId, subSelections) {
    setSlotSelections((prev) => ({
      ...prev,
      [slotId]: { ...prev[slotId], subSelections },
    }));
  }

  const weaponPrice = getBuyPrice(weapon);
  const modsCost = calcTotalModsCost(slotSelections);

  return (
    <div className="weapon-build">
      <div className="weapon-build-main">
        <img
          className="weapon-build-image"
          src={weapon.iconLink}
          alt={weapon.shortName}
        />
        <div className="weapon-build-info">
          <div className="weapon-build-name">{weapon.name}</div>
          <div className="weapon-build-short">{weapon.shortName}</div>
        </div>
        <div className="weapon-build-price">
          {formatPrice(weaponPrice)} &#x20bd;
        </div>
        <button
          className="remove-btn"
          onClick={onRemoveWeapon}
          title="Remove weapon"
        >
          &#x2715;
        </button>
      </div>

      <div className="weapon-slots">
        {loading ? (
          <div className="weapon-slots-loading">
            <div className="loading-spinner small" />
            Loading mod slots...
          </div>
        ) : slots.length === 0 ? (
          <div className="weapon-slots-loading">No mod slots available</div>
        ) : (
          slots.map((slot) => (
            <ModSlot
              key={slot.id}
              slot={slot}
              selection={slotSelections[slot.id] || null}
              onSelect={(item) => handleSelectMod(slot.id, item)}
              onClear={() => handleClearMod(slot.id)}
              onSubSelectionChange={(subs) =>
                handleSubSelectionChange(slot.id, subs)
              }
              depth={0}
            />
          ))
        )}
      </div>

      <div className="weapon-build-footer">
        <div className="weapon-build-total-label">Build Total</div>
        <div className="weapon-build-total">
          {formatPrice(weaponPrice + modsCost)} &#x20bd;
        </div>
      </div>
    </div>
  );
}
