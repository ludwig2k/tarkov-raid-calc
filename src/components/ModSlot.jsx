import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { getBuyPrice, formatPrice } from "../api";

export default function ModSlot({
  slot,
  selection,
  onSelect,
  onClear,
  onSubSelectionChange,
  depth,
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        triggerRef.current && !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  const allowedItems = slot.filters?.allowedItems || [];
  const filtered = filter
    ? allowedItems.filter(
        (item) =>
          item.name.toLowerCase().includes(filter.toLowerCase()) ||
          item.shortName.toLowerCase().includes(filter.toLowerCase())
      )
    : allowedItems;

  const selectedItem = selection?.item;
  const subSlots = selectedItem?.properties?.slots || [];

  function handlePick(item) {
    onSelect(item);
    setOpen(false);
    setFilter("");
  }

  function handleClear() {
    onClear();
    setFilter("");
  }

  function handleSubSelect(subSlotId, item) {
    const prev = selection?.subSelections || {};
    onSubSelectionChange({
      ...prev,
      [subSlotId]: { item, subSelections: {} },
    });
  }

  function handleSubClear(subSlotId) {
    const prev = selection?.subSelections || {};
    const next = { ...prev };
    delete next[subSlotId];
    onSubSelectionChange(next);
  }

  function handleSubSubChange(subSlotId, subSubs) {
    const prev = selection?.subSelections || {};
    onSubSelectionChange({
      ...prev,
      [subSlotId]: { ...prev[subSlotId], subSelections: subSubs },
    });
  }

  return (
    <div className={`mod-slot depth-${Math.min(depth, 3)}`}>
      <div className="mod-slot-header">
        <span className="mod-slot-name">
          {slot.name}
          {slot.required && <span className="mod-slot-required">*</span>}
        </span>

        {selectedItem ? (
          <div className="mod-slot-selected" ref={triggerRef}>
            <img
              className="mod-slot-icon"
              src={selectedItem.iconLink}
              alt={selectedItem.shortName}
            />
            <span className="mod-slot-selected-name" title={selectedItem.name}>
              {selectedItem.shortName}
            </span>
            <span className="mod-slot-selected-price">
              {formatPrice(getBuyPrice(selectedItem))} &#x20bd;
            </span>
            <button
              className="mod-slot-change"
              onClick={() => setOpen(!open)}
              title="Change mod"
            >
              &#x21C5;
            </button>
            <button
              className="mod-slot-clear"
              onClick={handleClear}
              title="Remove mod"
            >
              &#x2715;
            </button>
          </div>
        ) : (
          <div className="mod-slot-empty" ref={triggerRef}>
            <button
              className="mod-slot-add"
              onClick={() => setOpen(!open)}
            >
              {allowedItems.length > 0
                ? `Select (${allowedItems.length} options)`
                : "No compatible mods"}
            </button>
          </div>
        )}

        {open && allowedItems.length > 0 && (
          <DropdownPortal triggerRef={triggerRef} dropdownRef={dropdownRef}>
            <ModDropdown
              items={filtered}
              filter={filter}
              onFilter={setFilter}
              onPick={handlePick}
            />
          </DropdownPortal>
        )}
      </div>

      {selectedItem && subSlots.length > 0 && (
        <div className="mod-sub-slots">
          {subSlots.map((subSlot) => (
            <ModSlot
              key={subSlot.id}
              slot={subSlot}
              selection={selection?.subSelections?.[subSlot.id] || null}
              onSelect={(item) => handleSubSelect(subSlot.id, item)}
              onClear={() => handleSubClear(subSlot.id)}
              onSubSelectionChange={(subs) =>
                handleSubSubChange(subSlot.id, subs)
              }
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DropdownPortal({ triggerRef, dropdownRef, children }) {
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  const updatePos = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 340),
      });
    }
  }, [triggerRef]);

  useEffect(() => {
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [updatePos]);

  const maxHeight = Math.max(200, window.innerHeight - pos.top - 20);

  return createPortal(
    <div
      ref={dropdownRef}
      className="mod-dropdown"
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        width: pos.width,
        maxHeight,
      }}
    >
      {children}
    </div>,
    document.body
  );
}

function ModDropdown({ items, filter, onFilter, onPick }) {
  return (
    <>
      <input
        className="mod-dropdown-filter"
        type="text"
        placeholder="Filter mods..."
        value={filter}
        onChange={(e) => onFilter(e.target.value)}
        autoFocus
        onClick={(e) => e.stopPropagation()}
      />
      <div className="mod-dropdown-list">
        {items.length === 0 && (
          <div className="mod-dropdown-empty">No matches</div>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className="mod-dropdown-item"
            onClick={() => onPick(item)}
          >
            <img
              className="mod-dropdown-icon"
              src={item.iconLink}
              alt={item.shortName}
            />
            <div className="mod-dropdown-info">
              <div className="mod-dropdown-name" title={item.name}>
                {item.name}
              </div>
              <div className="mod-dropdown-price">
                {formatPrice(getBuyPrice(item))} &#x20bd;
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
