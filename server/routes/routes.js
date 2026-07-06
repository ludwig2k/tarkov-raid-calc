import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const { map_id } = req.query;
  let routes;
  if (map_id) {
    routes = db.prepare("SELECT * FROM routes WHERE map_id = ? ORDER BY updated_at DESC").all(map_id);
  } else {
    routes = db.prepare("SELECT * FROM routes ORDER BY updated_at DESC").all();
  }
  res.json(routes);
});

router.get("/:id", (req, res) => {
  const route = db.prepare("SELECT * FROM routes WHERE id = ?").get(req.params.id);
  if (!route) return res.status(404).json({ error: "Route not found" });

  const keys = db.prepare("SELECT * FROM route_keys WHERE route_id = ? ORDER BY sort_order").all(route.id);
  res.json({ ...route, keys });
});

const upsertRoute = db.transaction((id, { name, map_id, map_name, notes, keys }) => {
  if (id) {
    db.prepare("UPDATE routes SET name = ?, map_id = ?, map_name = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
      .run(name, map_id, map_name, notes || "", id);
    db.prepare("DELETE FROM route_keys WHERE route_id = ?").run(id);
  } else {
    const result = db.prepare("INSERT INTO routes (name, map_id, map_name, notes) VALUES (?, ?, ?, ?)")
      .run(name, map_id, map_name, notes || "");
    id = result.lastInsertRowid;
  }

  const insertKey = db.prepare(
    "INSERT INTO route_keys (route_id, key_id, key_name, key_short_name, key_icon_link, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    insertKey.run(id, k.key_id, k.key_name, k.key_short_name || "", k.key_icon_link || "", i);
  }

  return id;
});

router.post("/", (req, res) => {
  const { name, map_id, map_name, keys } = req.body;
  if (!name || !map_id || !map_name || !Array.isArray(keys)) {
    return res.status(400).json({ error: "name, map_id, map_name, and keys[] are required" });
  }

  const id = upsertRoute(null, req.body);
  const route = db.prepare("SELECT * FROM routes WHERE id = ?").get(id);
  const routeKeys = db.prepare("SELECT * FROM route_keys WHERE route_id = ? ORDER BY sort_order").all(id);
  res.status(201).json({ ...route, keys: routeKeys });
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM routes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Route not found" });

  const { name, map_id, map_name, keys } = req.body;
  if (!name || !map_id || !map_name || !Array.isArray(keys)) {
    return res.status(400).json({ error: "name, map_id, map_name, and keys[] are required" });
  }

  upsertRoute(Number(req.params.id), req.body);
  const route = db.prepare("SELECT * FROM routes WHERE id = ?").get(req.params.id);
  const routeKeys = db.prepare("SELECT * FROM route_keys WHERE route_id = ? ORDER BY sort_order").all(route.id);
  res.json({ ...route, keys: routeKeys });
});

router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM routes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Route not found" });

  db.prepare("DELETE FROM routes WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
