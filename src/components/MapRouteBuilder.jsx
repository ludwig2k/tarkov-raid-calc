import { useState, useEffect, useCallback, useMemo } from "react";
import {
  getMapKeys,
  getMapBosses,
  fetchRoutes,
  fetchRoute,
  createRoute,
  updateRoute,
  deleteRoute,
} from "../api";
import RouteList from "./RouteList";
import RouteKeyPicker from "./RouteKeyPicker";
import MapImage from "./MapImage";

function MapRouteBuilder({ map, allItems, onBack }) {
  const availableKeys = getMapKeys(map);
  const bosses = useMemo(() => getMapBosses(map), [map]);
  const keyItemMap = useMemo(() => {
    const m = new Map();
    if (!allItems) return m;
    const keyIds = new Set(availableKeys.map((k) => k.id));
    for (const item of allItems) {
      if (keyIds.has(item.id)) m.set(item.id, item);
    }
    return m;
  }, [allItems, availableKeys]);
  const [routes, setRoutes] = useState([]);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [routeName, setRouteName] = useState("");
  const [routeNotes, setRouteNotes] = useState("");
  const [routeKeys, setRouteKeys] = useState([]);
  const [viewing, setViewing] = useState(null);

  const loadRoutes = useCallback(async () => {
    setLoadingRoutes(true);
    const data = await fetchRoutes(map.id);
    const routesWithKeys = await Promise.all(
      data.map((r) => fetchRoute(r.id))
    );
    setRoutes(routesWithKeys);
    setLoadingRoutes(false);
  }, [map.id]);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  const handleNew = () => {
    setEditing(true);
    setEditingId(null);
    setRouteName("");
    setRouteNotes("");
    setRouteKeys([]);
    setViewing(null);
  };

  const handleEdit = async (route) => {
    const full = route.keys ? route : await fetchRoute(route.id);
    setEditing(true);
    setEditingId(full.id);
    setRouteName(full.name);
    setRouteNotes(full.notes || "");
    setRouteKeys(
      (full.keys || []).map((k) => ({
        key_id: k.key_id,
        key_name: k.key_name,
        key_short_name: k.key_short_name,
        key_icon_link: k.key_icon_link,
      }))
    );
    setViewing(null);
  };

  const handleDelete = async (route) => {
    await deleteRoute(route.id);
    if (viewing?.id === route.id) setViewing(null);
    loadRoutes();
  };

  const handleView = async (route) => {
    const full = route.keys ? route : await fetchRoute(route.id);
    setViewing(full);
    setEditing(false);
  };

  const handleSave = async () => {
    if (!routeName.trim()) return;
    const data = {
      name: routeName.trim(),
      map_id: map.id,
      map_name: map.name,
      notes: routeNotes.trim(),
      keys: routeKeys,
    };
    if (editingId) {
      await updateRoute(editingId, data);
    } else {
      await createRoute(data);
    }
    setEditing(false);
    setEditingId(null);
    loadRoutes();
  };

  const handleCancel = () => {
    setEditing(false);
    setEditingId(null);
  };

  const handleAddKey = (key) => {
    setRouteKeys((prev) => [
      ...prev,
      {
        key_id: key.id,
        key_name: key.name,
        key_short_name: key.shortName,
        key_icon_link: key.iconLink,
      },
    ]);
  };

  const handleRemoveKey = (index) => {
    setRouteKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    setRouteKeys((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index) => {
    setRouteKeys((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const selectedKeyIds = useMemo(() => {
    if (editing) return new Set(routeKeys.map((k) => k.key_id));
    if (viewing?.keys) return new Set(viewing.keys.map((k) => k.key_id));
    return new Set();
  }, [editing, routeKeys, viewing]);

  if (editing) {
    return (
      <div className="route-fullscreen">
        <div className="route-fullscreen-map">
          <MapImage
            map={map}
            availableKeys={availableKeys}
            selectedKeyIds={selectedKeyIds}
            bosses={bosses}
            fullscreen
          />
        </div>
        <div className="route-fullscreen-sidebar">
          <div className="route-sidebar-header">
            <h3>{editingId ? "Edit Route" : "New Route"}</h3>
            <span className="route-sidebar-map-name">{map.name}</span>
          </div>
          <div className="route-editor-form">
            <input
              className="route-editor-input"
              type="text"
              placeholder="Route name..."
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              autoFocus
            />
            <textarea
              className="route-editor-textarea"
              placeholder="Notes (optional)..."
              value={routeNotes}
              onChange={(e) => setRouteNotes(e.target.value)}
              rows={2}
            />
          </div>
          <div className="route-sidebar-scroll">
            <RouteKeyPicker
              availableKeys={availableKeys}
              routeKeys={routeKeys}
              keyItemMap={keyItemMap}
              onAdd={handleAddKey}
              onRemove={handleRemoveKey}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
            />
          </div>
          <div className="route-sidebar-actions">
            <button className="route-editor-save" onClick={handleSave} disabled={!routeName.trim()}>
              {editingId ? "Save Changes" : "Create Route"}
            </button>
            <button className="route-editor-cancel" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="map-route-builder">
      <div className="map-route-header">
        <button className="map-route-back" onClick={onBack}>
          ← Back to Maps
        </button>
        <h2 className="map-route-title">{map.name}</h2>
        <div className="map-route-info">
          <span>{map.players} players</span>
          <span>{map.raidDuration}m raid</span>
          <span>{availableKeys.length} keys</span>
        </div>
      </div>

      <MapImage
        map={map}
        availableKeys={availableKeys}
        selectedKeyIds={selectedKeyIds}
        bosses={bosses}
      />

      {!viewing && (
        <>
          <div className="map-route-toolbar">
            <h3>Saved Routes</h3>
            <button className="map-route-new-btn" onClick={handleNew}>
              + New Route
            </button>
          </div>
          {loadingRoutes ? (
            <div className="loading-overlay">
              <div className="loading-spinner" />
              <p>Loading routes...</p>
            </div>
          ) : (
            <RouteList
              routes={routes}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={handleView}
            />
          )}
        </>
      )}

      {viewing && (
        <div className="route-view">
          <div className="route-view-header">
            <h3>{viewing.name}</h3>
            <div className="route-view-actions">
              <button className="map-route-new-btn" onClick={() => handleEdit(viewing)}>
                Edit
              </button>
              <button className="route-view-close" onClick={() => setViewing(null)}>
                ← Back
              </button>
            </div>
          </div>
          {viewing.notes && <p className="route-view-notes">{viewing.notes}</p>}
          <div className="route-view-keys">
            {(viewing.keys || []).map((key, i) => (
              <div key={`${key.key_id}-${i}`} className="route-key-item">
                <span className="route-key-order">{i + 1}</span>
                <img className="route-key-icon" src={key.key_icon_link} alt="" loading="lazy" />
                <span className="route-key-name">{key.key_short_name || key.key_name}</span>
              </div>
            ))}
            {(!viewing.keys || viewing.keys.length === 0) && (
              <p className="route-key-picker-empty">No keys in this route</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MapRouteBuilder;
