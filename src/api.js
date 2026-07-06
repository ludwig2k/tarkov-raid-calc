const API_URL = "https://api.tarkov.dev/graphql";

const ALL_ITEMS_QUERY = `
  query {
    items {
      id
      name
      shortName
      avg24hPrice
      low24hPrice
      lastLowPrice
      basePrice
      iconLink
      image512pxLink
      width
      height
      blocksHeadphones
      conflictingItems {
        id
      }
      categories {
        name
      }
      properties {
        __typename
        ... on ItemPropertiesChestRig {
          class
          armorType
        }
        ... on ItemPropertiesHelmet {
          slots {
            name
            filters {
              allowedItems {
                id
              }
            }
          }
        }
      }
      sellFor {
        price
        currency
        source
      }
      buyFor {
        price
        currency
        source
        vendor {
          ... on TraderOffer {
            trader { name }
            minTraderLevel
          }
        }
      }
      bartersFor {
        trader {
          name
        }
        level
        requiredItems {
          item {
            name
            shortName
            iconLink
          }
          count
        }
      }
    }
  }
`;

const MOD_SLOTS_FRAGMENT = `
  id
  name
  shortName
  iconLink
  avg24hPrice
  lastLowPrice
  basePrice
  buyFor {
    price
    currency
    source
  }
`;

const WEAPON_SLOTS_QUERY = `
  query GetWeaponSlots($id: [ID]!) {
    items(ids: $id) {
      id
      properties {
        __typename
        ... on ItemPropertiesWeapon {
          slots {
            id
            name
            required
            filters {
              allowedItems {
                ${MOD_SLOTS_FRAGMENT}
                properties {
                  __typename
                  ... on ItemPropertiesWeaponMod {
                    slots {
                      id
                      name
                      required
                      filters {
                        allowedItems {
                          ${MOD_SLOTS_FRAGMENT}
                          properties {
                            __typename
                            ... on ItemPropertiesWeaponMod {
                              slots {
                                id
                                name
                                required
                                filters {
                                  allowedItems {
                                    ${MOD_SLOTS_FRAGMENT}
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export async function fetchAllItems() {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: ALL_ITEMS_QUERY }),
  });
  const json = await res.json();
  return json.data.items;
}

export async function fetchWeaponSlots(weaponId) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: WEAPON_SLOTS_QUERY,
      variables: { id: [weaponId] },
    }),
  });
  const json = await res.json();
  const item = json.data.items[0];
  if (!item?.properties?.slots) return [];
  return item.properties.slots;
}

export function getBestPrice(item) {
  if (item.avg24hPrice > 0) return item.avg24hPrice;
  if (item.lastLowPrice > 0) return item.lastLowPrice;
  return item.basePrice;
}

export function getCheapestBuy(item) {
  const buys = (item.buyFor || []).filter((b) => b.price > 0);
  if (buys.length === 0) return null;
  return buys.reduce((best, cur) => {
    const bestNorm = best.currency === "USD" ? best.price * 143 : best.currency === "EUR" ? best.price * 157 : best.price;
    const curNorm = cur.currency === "USD" ? cur.price * 143 : cur.currency === "EUR" ? cur.price * 157 : cur.price;
    return curNorm < bestNorm ? cur : best;
  });
}

export function getBuyPrice(item) {
  const cheapest = getCheapestBuy(item);
  if (!cheapest) return getBestPrice(item);
  if (cheapest.currency === "USD") return cheapest.price * 143;
  if (cheapest.currency === "EUR") return cheapest.price * 157;
  return cheapest.price;
}

export function formatPrice(price) {
  return new Intl.NumberFormat("en-US").format(Math.round(price));
}

const MAPS_QUERY = `
  query {
    maps {
      id
      name
      normalizedName
      description
      raidDuration
      players
      enemies
      accessKeys { id name shortName iconLink }
      locks {
        lockType
        needsPower
        position { x y z }
        key { id name shortName iconLink }
      }
      bosses {
        boss {
          name
          normalizedName
          imagePortraitLink
        }
        spawnChance
        spawnLocations {
          spawnKey
          name
          chance
        }
      }
      spawns {
        zoneName
        position { x y z }
        categories
      }
    }
  }
`;

export async function fetchMaps() {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: MAPS_QUERY }),
  });
  const json = await res.json();
  return json.data.maps;
}

export function getMapKeys(map) {
  const keyMap = new Map();
  for (const lock of map.locks || []) {
    if (!lock.key) continue;
    const existing = keyMap.get(lock.key.id);
    if (existing) {
      if (lock.position) existing.positions.push(lock.position);
    } else {
      keyMap.set(lock.key.id, {
        ...lock.key,
        positions: lock.position ? [lock.position] : [],
      });
    }
  }
  for (const key of map.accessKeys || []) {
    if (!keyMap.has(key.id)) {
      keyMap.set(key.id, { ...key, positions: [] });
    }
  }
  return Array.from(keyMap.values());
}

export function getMapBosses(map) {
  const zonePositions = new Map();
  for (const spawn of map.spawns || []) {
    if (spawn.zoneName && !zonePositions.has(spawn.zoneName)) {
      zonePositions.set(spawn.zoneName, spawn.position);
    }
  }

  const result = [];
  for (const bossSpawn of map.bosses || []) {
    const positions = [];
    for (const loc of bossSpawn.spawnLocations) {
      const pos = zonePositions.get(loc.spawnKey);
      if (pos) {
        positions.push({ position: pos, name: loc.name, chance: loc.chance });
      }
    }
    if (positions.length > 0) {
      result.push({
        boss: bossSpawn.boss,
        spawnChance: bossSpawn.spawnChance,
        positions,
      });
    }
  }
  return result;
}

const ROUTES_API = "/api/routes";

export async function fetchRoutes(mapId) {
  const url = mapId ? `${ROUTES_API}?map_id=${encodeURIComponent(mapId)}` : ROUTES_API;
  const res = await fetch(url);
  return res.json();
}

export async function fetchRoute(routeId) {
  const res = await fetch(`${ROUTES_API}/${routeId}`);
  return res.json();
}

export async function createRoute(data) {
  const res = await fetch(ROUTES_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateRoute(routeId, data) {
  const res = await fetch(`${ROUTES_API}/${routeId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteRoute(routeId) {
  const res = await fetch(`${ROUTES_API}/${routeId}`, { method: "DELETE" });
  return res.json();
}

export function itemHasCategory(item, categoryName) {
  return (item.categories || []).some((c) => c.name === categoryName);
}

export function itemHasAnyCategory(item, categoryNames) {
  return categoryNames.some((name) => itemHasCategory(item, name));
}

function isArmoredRig(item) {
  return item.properties?.__typename === "ItemPropertiesChestRig"
    && item.properties.class != null
    && item.properties.class > 0;
}

function helmetAllowsHeadset(helmet, headsetId) {
  const slots = helmet.properties?.slots || [];
  for (const slot of slots) {
    const allowed = slot.filters?.allowedItems || [];
    if (allowed.some((a) => a.id === headsetId)) return true;
  }
  return false;
}

let _helmetMountedHeadsetIds = null;

export function buildHelmetMountedIndex(allItems) {
  _helmetMountedHeadsetIds = new Set();
  for (const item of allItems) {
    if (item.properties?.__typename !== "ItemPropertiesHelmet") continue;
    const slots = item.properties.slots || [];
    for (const slot of slots) {
      const allowed = slot.filters?.allowedItems || [];
      for (const a of allowed) {
        _helmetMountedHeadsetIds.add(a.id);
      }
    }
  }
}

function isHelmetMountedHeadset(headset) {
  if (!_helmetMountedHeadsetIds) return false;
  return _helmetMountedHeadsetIds.has(headset.id);
}

export function getConflicts(loadout) {
  const conflicts = {};
  const equippedItems = Object.entries(loadout).filter(([, item]) => item);

  function addConflict(slotA, itemA, slotB, itemB, reason) {
    if (!conflicts[slotA]) conflicts[slotA] = [];
    if (!conflicts[slotA].some((c) => c.slot === slotB)) {
      conflicts[slotA].push({ slot: slotB, item: itemB, reason });
    }
    if (!conflicts[slotB]) conflicts[slotB] = [];
    if (!conflicts[slotB].some((c) => c.slot === slotA)) {
      conflicts[slotB].push({ slot: slotA, item: itemA, reason });
    }
  }

  for (const [slotKey, item] of equippedItems) {
    const conflictIds = new Set((item.conflictingItems || []).map((c) => c.id));

    for (const [otherKey, otherItem] of equippedItems) {
      if (slotKey >= otherKey) continue;

      if (conflictIds.has(otherItem.id)) {
        addConflict(slotKey, item, otherKey, otherItem);
        continue;
      }
      const otherConflictIds = new Set((otherItem.conflictingItems || []).map((c) => c.id));
      if (otherConflictIds.has(item.id)) {
        addConflict(slotKey, item, otherKey, otherItem);
        continue;
      }
    }
  }

  const armor = loadout.armor;
  const rig = loadout.rig;
  if (armor && rig && isArmoredRig(rig)) {
    addConflict("armor", armor, "rig", rig, "Armored rigs cannot be worn with armor vests");
  }

  const helmet = loadout.helmet;
  const earpiece = loadout.earpiece;
  if (helmet && earpiece && isHelmetMountedHeadset(earpiece)) {
    if (!helmetAllowsHeadset(helmet, earpiece.id)) {
      addConflict("helmet", helmet, "earpiece", earpiece,
        `${earpiece.shortName} is not compatible with ${helmet.shortName}`);
    }
  }

  return conflicts;
}

export function getItemConflictReason(item, slotKey, loadout) {
  if (!loadout) return null;

  const itemConflictIds = new Set((item.conflictingItems || []).map((c) => c.id));
  for (const [otherKey, equipped] of Object.entries(loadout)) {
    if (!equipped || otherKey === slotKey) continue;
    if (itemConflictIds.has(equipped.id)) {
      return `Conflicts with ${equipped.shortName}`;
    }
    const equippedConflictIds = new Set((equipped.conflictingItems || []).map((c) => c.id));
    if (equippedConflictIds.has(item.id)) {
      return `Conflicts with ${equipped.shortName}`;
    }
  }

  if (slotKey === "rig" && loadout.armor && isArmoredRig(item)) {
    return "Armored rig conflicts with equipped armor vest";
  }
  if (slotKey === "armor" && loadout.rig && isArmoredRig(loadout.rig)) {
    return `Conflicts with ${loadout.rig.shortName} (armored rig)`;
  }

  if (slotKey === "earpiece" && loadout.helmet) {
    if (isHelmetMountedHeadset(item) && !helmetAllowsHeadset(loadout.helmet, item.id)) {
      return `Not compatible with ${loadout.helmet.shortName}`;
    }
  }
  if (slotKey === "helmet" && loadout.earpiece) {
    if (isHelmetMountedHeadset(loadout.earpiece) && !helmetAllowsHeadset(item, loadout.earpiece.id)) {
      return `Not compatible with ${loadout.earpiece.shortName}`;
    }
  }

  return null;
}

export const LOADOUT_SLOTS = [
  { key: "primary", label: "Primary Weapon", categories: ["Assault rifle", "Assault carbine", "SMG", "Shotgun", "Sniper rifle", "Marksman rifle", "Machinegun", "Grenade launcher", "Rocket Launcher"], allowMods: true },
  { key: "secondary", label: "Secondary Weapon", categories: ["Handgun", "Revolver"], allowMods: true },
  { key: "melee", label: "Melee Weapon", categories: ["Knife"], allowMods: false },
  { key: "helmet", label: "Helmet", categories: ["Headwear"], allowMods: false },
  { key: "armor", label: "Armor Vest", categories: ["Armor"], allowMods: false },
  { key: "armorPlate1", label: "Armor Plate 1", categories: ["Armor Plate"], allowMods: false },
  { key: "armorPlate2", label: "Armor Plate 2", categories: ["Armor Plate"], allowMods: false },
  { key: "armorPlate3", label: "Armor Plate 3", categories: ["Armor Plate"], allowMods: false },
  { key: "rig", label: "Tactical Rig", categories: ["Chest rig"], allowMods: false },
  { key: "backpack", label: "Backpack", categories: ["Backpack"], allowMods: false },
  { key: "earpiece", label: "Earpiece", categories: ["Headphones"], allowMods: false },
  { key: "faceCover", label: "Face Cover", categories: ["Face Cover"], allowMods: false },
  { key: "eyewear", label: "Eyewear", categories: ["Vis. observ. device"], allowMods: false },
  { key: "armband", label: "Armband", categories: ["Arm Band"], allowMods: false },
];
