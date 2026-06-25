import SlotSearch from "./SlotSearch";
import GearPricePopup from "./GearPricePopup";
import { getBuyPrice, formatPrice, LOADOUT_SLOTS } from "../api";
import pmcImage from "../assets/pmc.png";

const OVERLAY_POSITIONS = {
  helmet:     { top: "0%",   left: "28%", w: 44, h: 44 },
  earpiece:   { top: "8%",   left: "60%", w: 28, h: 28 },
  eyewear:    { top: "14%",  left: "22%", w: 36, h: 18 },
  faceCover:  { top: "18%",  left: "18%", w: 42, h: 30 },
  armor:      { top: "38%",  left: "22%", w: 60, h: 60 },
  rig:        { top: "36%",  left: "18%", w: 65, h: 55 },
  backpack:   { top: "30%",  left: "55%", w: 55, h: 60 },
  armband:    { top: "50%",  left: "0%",  w: 26, h: 26 },
  melee:      { top: "75%",  left: "55%", w: 30, h: 30 },
  armorPlate1:{ top: "42%",  left: "20%", w: 22, h: 30 },
  armorPlate2:{ top: "42%",  left: "38%", w: 22, h: 30 },
  armorPlate3:{ top: "42%",  left: "56%", w: 22, h: 30 },
};

const SLOT_LABELS = {};
LOADOUT_SLOTS.forEach((s) => { SLOT_LABELS[s.key] = s.label; });

export default function PmcSilhouette({ loadout, allItems, onSetSlot, onClearSlot, gearSlots, conflicts }) {
  return (
    <div className="pmc-layout">
      <div className="pmc-silhouette-container">
        <div className="pmc-image-wrapper">
          <img src={pmcImage} alt="PMC" className="pmc-character-image" />
          {Object.entries(OVERLAY_POSITIONS).map(([key, pos]) => {
            const item = loadout[key];
            if (!item) return null;
            const hasConflict = conflicts[key] && conflicts[key].length > 0;
            return (
              <div
                key={key}
                className={`pmc-overlay-item ${hasConflict ? "conflict" : ""}`}
                style={{
                  top: pos.top,
                  left: pos.left,
                  width: pos.w,
                  height: pos.h,
                }}
              >
                <img
                  src={item.iconLink}
                  alt={item.shortName}
                  className="pmc-overlay-icon"
                />
                {hasConflict && <span className="pmc-overlay-conflict-dot" />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="pmc-gear-slots">
        <div className="pmc-slots-column left">
          {renderSlot("earpiece", "Earpiece", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("faceCover", "Face Cover", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("rig", "Tactical Rig", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("armorPlate1", "Armor Plate 1", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("melee", "Melee", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
        </div>

        <div className="pmc-slots-column center">
          {renderSlot("helmet", "Helmet", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("armor", "Armor Vest", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("armorPlate2", "Armor Plate 2", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
        </div>

        <div className="pmc-slots-column right">
          {renderSlot("eyewear", "Eyewear", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("armband", "Armband", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("backpack", "Backpack", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
          {renderSlot("armorPlate3", "Armor Plate 3", loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts)}
        </div>
      </div>
    </div>
  );
}

function renderSlot(key, label, loadout, allItems, gearSlots, onSetSlot, onClearSlot, conflicts) {
  const slotDef = gearSlots.find((s) => s.key === key);
  if (!slotDef) return null;
  const item = loadout[key];
  const slotConflicts = conflicts[key] || [];
  const hasConflict = slotConflicts.length > 0;

  return (
    <div className={`pmc-slot ${hasConflict ? "pmc-slot-conflict" : ""}`} key={key}>
      <div className="pmc-slot-label">{label}</div>
      {item ? (
        <>
          <div className="pmc-slot-filled">
            <img className="pmc-slot-image" src={item.iconLink} alt={item.shortName} />
            <div className="pmc-slot-info">
              <div className="pmc-slot-name">{item.shortName}</div>
              <div className="pmc-slot-price">{formatPrice(getBuyPrice(item))} &#x20bd;</div>
            </div>
            <GearPricePopup item={item} />
            <button className="mod-slot-clear" onClick={() => onClearSlot(key)} title="Remove">&#x2715;</button>
          </div>
          {hasConflict && (
            <div className="conflict-warning">
              {slotConflicts[0].reason || (
                <>Conflicts with: {slotConflicts.map((c) => (
                  <span key={c.slot} className="conflict-item-name">
                    {c.item.shortName} ({SLOT_LABELS[c.slot] || c.slot})
                  </span>
                ))}</>
              )}
            </div>
          )}
        </>
      ) : (
        <SlotSearch
          allItems={allItems}
          categories={slotDef.categories}
          onSelect={(i) => onSetSlot(key, i)}
          placeholder={`Search...`}
          loadout={loadout}
          slotKey={key}
        />
      )}
    </div>
  );
}
