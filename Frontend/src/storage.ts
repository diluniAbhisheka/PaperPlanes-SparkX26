/**
 * Versioned localStorage helpers for HoneyHive home-baker data.
 *
 * Uses explicit *_v1 keys so future schema changes can migrate cleanly
 * without breaking previously saved browser data.
 */

export const STORAGE_KEYS = {
  ingredients: "honeyhive_ingredients_v1",
  recipes: "honeyhive_recipes_v1",
  customers: "honeyhive_customers_v1",
  equipment: "honeyhive_equipment_v1",
  history: "honeyhive_history_v1",
} as const;

const LEGACY_KEYS = [
  "honeyhive-ingredients",
  "honeyhive-recipes",
  "honeyhive-customers",
  "honeyhive-equipment",
  "honeyhive-assessments",
] as const;

/**
 * Load an array from localStorage, falling back to `fallback` if the key is
 * missing, unreadable, corrupted JSON, or not a valid array.
 */
export function loadListFromStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw.trim() === "") {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return fallback;
    }
    return parsed as T[];
  } catch {
    return fallback;
  }
}

/**
 * Persist an array to localStorage safely. Returns false if storage is
 * unavailable or full instead of throwing.
 */
export function saveListToStorage<T>(key: string, items: T[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

/**
 * Remove all persisted HoneyHive versioned (and legacy) keys so the app
 * cleanly restores its original sample dataset.
 */
export function clearAllDemoStorage(): void {
  try {
    for (const key of Object.values(STORAGE_KEYS)) {
      localStorage.removeItem(key);
    }
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
}
