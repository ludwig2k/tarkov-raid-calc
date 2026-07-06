import { useMemo, useState, useRef, useCallback, useEffect } from "react";
import { getMapConfig, gameToMapPercent } from "../mapConfig";

function MapImage({ map, availableKeys, selectedKeyIds, bosses, fullscreen }) {
  const config = getMapConfig(map.normalizedName);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [map.id]);

  const clampPan = useCallback((px, py, z) => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return { x: px, y: py };
    const vw = wrapper.clientWidth;
    const vh = wrapper.clientHeight;
    const cw = content.offsetWidth * z;
    const ch = content.offsetHeight * z;
    const minX = Math.min(0, vw - cw);
    const minY = Math.min(0, vh - ch);
    return {
      x: Math.max(minX, Math.min(0, px)),
      y: Math.max(minY, Math.min(0, py)),
    };
  }, []);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const el = wrapperRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    setZoom((prevZoom) => {
      const next = Math.min(Math.max(prevZoom + (e.deltaY < 0 ? 0.2 : -0.2), 0.5), 5);
      const scale = next / prevZoom;
      setPan((prevPan) => {
        const nx = cursorX - scale * (cursorX - prevPan.x);
        const ny = cursorY - scale * (cursorY - prevPan.y);
        return clampPan(nx, ny, next);
      });
      return next;
    });
  }, [clampPan]);

  const handlePointerDown = useCallback((e) => {
    if (e.button !== 0) return;
    dragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    panStart.current = { ...pan };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, [pan]);

  const handlePointerMove = useCallback((e) => {
    if (!dragging.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan(clampPan(panStart.current.x + dx, panStart.current.y + dy, zoom));
  }, [zoom, clampPan]);

  const handlePointerUp = useCallback(() => {
    dragging.current = false;
  }, []);

  const handleZoomBtn = useCallback((delta) => {
    setZoom((prev) => {
      const next = Math.min(Math.max(prev + delta, 0.5), 5);
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  }, [clampPan]);

  const handleReset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const keyMarkers = useMemo(() => {
    if (!config?.svgUrl || !config.bounds) return [];
    const result = [];
    for (const key of availableKeys) {
      const isSelected = selectedKeyIds.has(key.id);
      for (const pos of key.positions) {
        const pct = gameToMapPercent(pos, config);
        if (!pct) continue;
        if (pct.x < -5 || pct.x > 105 || pct.y < -5 || pct.y > 105) continue;
        result.push({
          id: `key-${key.id}-${pos.x}-${pos.z}`,
          shortName: key.shortName || key.name,
          iconLink: key.iconLink,
          x: pct.x,
          y: pct.y,
          selected: isSelected,
          type: "key",
        });
      }
    }
    return result;
  }, [availableKeys, selectedKeyIds, config]);

  const bossMarkers = useMemo(() => {
    if (!config?.svgUrl || !config.bounds || !bosses) return [];
    const result = [];
    let bossIdx = 0;
    for (const spawn of bosses) {
      for (const loc of spawn.positions) {
        const pct = gameToMapPercent(loc.position, config);
        if (!pct) continue;
        if (pct.x < -5 || pct.x > 105 || pct.y < -5 || pct.y > 105) continue;
        result.push({
          id: `boss-${spawn.boss.normalizedName}-${bossIdx++}`,
          name: spawn.boss.name,
          portrait: spawn.boss.imagePortraitLink,
          spawnChance: spawn.spawnChance,
          locationName: loc.name,
          locationChance: loc.chance,
          x: pct.x,
          y: pct.y,
          type: "boss",
        });
      }
    }
    return result;
  }, [bosses, config]);

  if (!config?.svgUrl) {
    return (
      <div className="map-image-unavailable">
        <p>Map image not available for {map.name}</p>
      </div>
    );
  }

  return (
    <div className={`map-image-container ${fullscreen ? "map-image-fullscreen" : ""}`}>
      <div className="map-zoom-controls">
        <button className="map-zoom-btn" onClick={() => handleZoomBtn(0.25)}>+</button>
        <span className="map-zoom-level">{Math.round(zoom * 100)}%</span>
        <button className="map-zoom-btn" onClick={() => handleZoomBtn(-0.25)}>−</button>
        <button className="map-zoom-btn map-zoom-reset" onClick={handleReset}>Reset</button>
      </div>
      <div
        className="map-image-wrapper"
        ref={wrapperRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div
          className="map-image-scalable"
          ref={contentRef}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          <img
            className="map-image"
            src={config.svgUrl}
            alt={`${map.name} map`}
            draggable={false}
          />
          {keyMarkers.filter((m) => m.selected).map((m) => (
            <div
              key={m.id}
              className="map-marker map-marker-selected"
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
              title={m.shortName}
            >
              <img className="map-marker-icon" src={m.iconLink} alt="" />
              <span className="map-marker-label">{m.shortName}</span>
            </div>
          ))}
          {bossMarkers.map((m) => (
            <div
              key={m.id}
              className="map-marker map-marker-boss"
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
              title={`${m.name} — ${m.locationName} (${Math.round(m.spawnChance * 100)}% spawn, ${Math.round(m.locationChance * 100)}% here)`}
            >
              <img className="map-boss-portrait" src={m.portrait} alt={m.name} />
              <span className="map-boss-label">{m.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MapImage;
