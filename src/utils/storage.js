const SAVE_KEY = 'hill_rush_save_v1';
const SAVE_VERSION = 1;

export function getDefaultSave() {
  return {
    version: SAVE_VERSION,
    coins: 500,
    bestDistance: 0,
    totalDistance: 0,
    selectedVehicle: 'jeep',
    selectedMap: 'green_hills',
    unlockedVehicles: ['jeep'],
    unlockedMaps: ['green_hills'],
    upgrades: {
      jeep: { engine: 0, tires: 0, suspension: 0, fuel: 0 }
    },
    stats: {
      totalCoinsEarned: 500,
      runs: 0,
      totalStunts: 0,
      vehicleUsage: { jeep: 0 }
    },
    settings: {
      masterVolume: 0.8,
      musicVolume: 0.4,
      sfxVolume: 0.8,
      muted: false
    }
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return getDefaultSave();
    const parsed = JSON.parse(raw);
    const defaults = getDefaultSave();
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      ...defaults,
      ...parsed,
      stats: { ...defaults.stats, ...(parsed.stats || {}) },
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      upgrades: parsed.upgrades || defaults.upgrades,
      unlockedVehicles: Array.isArray(parsed.unlockedVehicles) && parsed.unlockedVehicles.length ? parsed.unlockedVehicles : ['jeep'],
      unlockedMaps: Array.isArray(parsed.unlockedMaps) && parsed.unlockedMaps.length ? parsed.unlockedMaps : ['green_hills']
    };
  } catch (e) {
    return getDefaultSave();
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...data, version: SAVE_VERSION }));
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {
    console.warn('Clear save failed:', e);
  }
}
