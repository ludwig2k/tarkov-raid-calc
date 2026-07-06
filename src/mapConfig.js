const MAP_CONFIGS = {
  "factory": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Factory.svg",
    bounds: [[77, -64.5], [-65.5, 67.4]],
    coordinateRotation: 90,
  },
  "night-factory": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Factory.svg",
    bounds: [[77, -64.5], [-65.5, 67.4]],
    coordinateRotation: 90,
  },
  "customs": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Customs.svg",
    bounds: [[698, -307], [-372, 237]],
    coordinateRotation: 180,
  },
  "woods": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Woods.svg",
    bounds: [[646, -914], [-761, 442]],
    coordinateRotation: 180,
  },
  "shoreline": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Shoreline.svg",
    bounds: [[504, -415], [-1056, 618]],
    coordinateRotation: 180,
  },
  "interchange": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Interchange.svg",
    bounds: [[598, -442], [-433, 426]],
    coordinateRotation: 180,
  },
  "reserve": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Reserve.svg",
    bounds: [[289, -293], [-303, 244]],
    coordinateRotation: 180,
  },
  "the-lab": {
    svgUrl: null,
    bounds: [[-80, -477], [-287, -193]],
    coordinateRotation: 270,
  },
  "lighthouse": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Lighthouse.svg",
    bounds: [[515, -998], [-545, 725]],
    coordinateRotation: 180,
  },
  "streets-of-tarkov": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/StreetsOfTarkov.svg",
    bounds: [[323, -295], [-280, 532]],
    coordinateRotation: 180,
  },
  "ground-zero": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/GroundZero.svg",
    bounds: [[249, -124], [-99, 364]],
    coordinateRotation: 180,
  },
  "ground-zero-21": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/GroundZero.svg",
    bounds: [[249, -124], [-99, 364]],
    coordinateRotation: 180,
  },
  "terminal": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/Terminal.svg",
    bounds: [[463, -580], [-433, 475]],
    coordinateRotation: 180,
  },
  "icebreaker": {
    svgUrl: null,
    bounds: null,
    coordinateRotation: 0,
  },
  "the-labyrinth": {
    svgUrl: null,
    bounds: null,
    coordinateRotation: 0,
  },
  "ground-zero-tutorial": {
    svgUrl: "https://assets.tarkov.dev/maps/svg/GroundZero.svg",
    bounds: [[249, -124], [-99, 364]],
    coordinateRotation: 180,
  },
};

export function getMapConfig(normalizedName) {
  return MAP_CONFIGS[normalizedName] || null;
}

export function gameToMapPercent(position, config) {
  if (!config || !config.bounds || !position) return null;

  const { bounds, coordinateRotation } = config;
  const rad = (coordinateRotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const x = position.x;
  const z = position.z;

  const rLng = x * cos - z * sin;
  const rLat = x * sin + z * cos;

  const b0Lng = bounds[0][0], b0Lat = bounds[0][1];
  const b1Lng = bounds[1][0], b1Lat = bounds[1][1];

  const rb0Lng = b0Lng * cos - b0Lat * sin;
  const rb0Lat = b0Lng * sin + b0Lat * cos;
  const rb1Lng = b1Lng * cos - b1Lat * sin;
  const rb1Lat = b1Lng * sin + b1Lat * cos;

  const rLngMin = Math.min(rb0Lng, rb1Lng);
  const rLngMax = Math.max(rb0Lng, rb1Lng);
  const rLatMin = Math.min(rb0Lat, rb1Lat);
  const rLatMax = Math.max(rb0Lat, rb1Lat);

  const pctX = ((rLng - rLngMin) / (rLngMax - rLngMin)) * 100;
  const pctY = (1 - (rLat - rLatMin) / (rLatMax - rLatMin)) * 100;

  return { x: pctX, y: pctY };
}
