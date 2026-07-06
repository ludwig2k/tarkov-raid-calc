function RouteList({ routes, onEdit, onDelete, onView }) {
  if (routes.length === 0) {
    return (
      <div className="route-list-empty">
        <p>No routes saved for this map yet.</p>
        <p className="route-list-hint">Create one to plan your loot run!</p>
      </div>
    );
  }

  return (
    <div className="route-list">
      {routes.map((route) => (
        <div key={route.id} className="route-card" onClick={() => onView(route)}>
          <div className="route-card-header">
            <h4 className="route-card-name">{route.name}</h4>
            <div className="route-card-actions">
              <button
                className="route-card-btn route-card-edit"
                onClick={(e) => { e.stopPropagation(); onEdit(route); }}
                title="Edit"
              >
                ✎
              </button>
              <button
                className="route-card-btn route-card-delete"
                onClick={(e) => { e.stopPropagation(); onDelete(route); }}
                title="Delete"
              >
                ×
              </button>
            </div>
          </div>
          {route.notes && (
            <p className="route-card-notes">{route.notes}</p>
          )}
          <div className="route-card-meta">
            <span className="route-card-key-count">
              {route.keys ? route.keys.length : 0} keys
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default RouteList;
