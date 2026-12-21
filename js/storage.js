/**
 * LocalStorage Manager for Players, Categories, Custom Words & Settings
 * Named GameStorage to avoid collision with native Web API window.Storage
 */

const STORAGE_KEYS = {
  PLAYERS: "aaranu_imposter_players",
  CATEGORIES: "aaranu_imposter_categories_v2",
  SETTINGS: "aaranu_imposter_settings_v2"
};

const DEFAULT_PLAYERS = [
  { id: "p1", name: "Vishnu" },
  { id: "p2", name: "Amal" },
  { id: "p3", name: "Rahul" },
  { id: "p4", name: "Adithya" },
  { id: "p5", name: "Arjun" }
];

const DEFAULT_SETTINGS = {
  selectedCategoryIds: [
    "double-meaning-sus",
    "relationship-love-failure",
    "collage",
    "kitchen",
    "malayalam-actors",
    "random-home-things"
  ],
  imposterCount: 1,
  discussionTimer: 0, // 0 = disabled, 30, 60, 90, 120
  soundEnabled: true,
  vibrateEnabled: true,
  animationsEnabled: true
};

const GameStorage = {
  // --- Players ---
  getPlayers() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PLAYERS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Error reading players from localStorage", e);
    }
    return [...DEFAULT_PLAYERS];
  },

  savePlayers(players) {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
    } catch (e) {
      console.warn("Error saving players to localStorage", e);
    }
  },

  // --- Categories & Words ---
  getCategories() {
    const defaultCats = (typeof window !== "undefined" && window.DEFAULT_CATEGORIES) || [];
    try {
      localStorage.removeItem("aaranu_imposter_categories");
      const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Error reading categories from localStorage", e);
    }
    // Return cloned defaults
    return JSON.parse(JSON.stringify(defaultCats));
  },

  saveCategories(categories) {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.warn("Error saving categories to localStorage", e);
    }
  },

  resetCategoriesToDefault() {
    try {
      localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    } catch (_) {}
    return this.getCategories();
  },

  // --- Settings ---
  getSettings() {
    const defaultCats = (typeof window !== "undefined" && window.DEFAULT_CATEGORIES) || [];
    try {
      localStorage.removeItem("aaranu_imposter_settings");
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) {
        const parsed = JSON.parse(data);
        // Ensure selectedCategoryIds only contain valid categories
        const validIds = new Set(defaultCats.map((c) => c.id));
        const filteredSelected = (parsed.selectedCategoryIds || []).filter((id) =>
          validIds.has(id) || id.startsWith("custom_")
        );
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          selectedCategoryIds:
            filteredSelected.length > 0 ? filteredSelected : [...DEFAULT_SETTINGS.selectedCategoryIds]
        };
      }
    } catch (e) {
      console.warn("Error reading settings", e);
    }
    return { ...DEFAULT_SETTINGS };
  },

  saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.warn("Error saving settings", e);
    }
  }
};

if (typeof window !== "undefined") {
  window.GameStorage = GameStorage;
}
