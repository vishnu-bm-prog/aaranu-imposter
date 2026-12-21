/**
 * AARANU IMPOSTER? - Core Game Engine
 * Handles round state, secret word pick, imposter assignment, and step navigation.
 */

class GameEngine {
  constructor(storage) {
    this.storage = storage || (typeof window !== "undefined" ? window.GameStorage : null);
    this.players = this.storage.getPlayers();
    this.categories = this.storage.getCategories();
    this.settings = this.storage.getSettings();

    // Round runtime state
    this.round = null;
    this.timerInterval = null;
    this.timerTimeLeft = 0;
  }

  // --- Players Management ---
  addPlayer(name) {
    const trimmed = name.trim();
    if (!trimmed) return { success: false, message: "Per enthaanu mone? Enter a name!" };

    // Prevent exact duplicates
    const exists = this.players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      return { success: false, message: `"${trimmed}" already undallo! Add another name.` };
    }

    const newPlayer = {
      id: "p_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name: trimmed
    };
    this.players.push(newPlayer);
    this.storage.savePlayers(this.players);
    return { success: true, player: newPlayer };
  }

  editPlayer(id, newName) {
    const trimmed = newName.trim();
    if (!trimmed) return { success: false, message: "Name cannot be empty!" };

    const player = this.players.find((p) => p.id === id);
    if (!player) return { success: false, message: "Player not found!" };

    const exists = this.players.some((p) => p.id !== id && p.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      return { success: false, message: `"${trimmed}" already undallo!` };
    }

    player.name = trimmed;
    this.storage.savePlayers(this.players);
    return { success: true, player };
  }

  removePlayer(id) {
    this.players = this.players.filter((p) => p.id !== id);
    this.storage.savePlayers(this.players);

    // Auto-adjust imposter count if player count drops below 5
    if (this.players.length < 5 && this.settings.imposterCount > 1) {
      this.settings.imposterCount = 1;
      this.storage.saveSettings(this.settings);
    }
    return { success: true };
  }

  // --- Category Selection ---
  toggleCategory(categoryId) {
    const set = new Set(this.settings.selectedCategoryIds);
    if (set.has(categoryId)) {
      set.delete(categoryId);
    } else {
      set.add(categoryId);
    }
    this.settings.selectedCategoryIds = Array.from(set);
    this.storage.saveSettings(this.settings);
  }

  selectAllCategories() {
    this.settings.selectedCategoryIds = this.categories.map((c) => c.id);
    this.storage.saveSettings(this.settings);
  }

  clearAllCategories() {
    this.settings.selectedCategoryIds = [];
    this.storage.saveSettings(this.settings);
  }

  // --- Custom Categories & Custom Words ---
  addCustomCategory(name, malayalamName, icon, description) {
    const id = "custom_" + Date.now();
    const newCat = {
      id,
      name: name.trim(),
      malayalamName: malayalamName ? malayalamName.trim() : name.trim(),
      icon: icon.trim() || "⭐",
      description: description ? description.trim() : "Custom squad category",
      isCustom: true,
      words: []
    };
    this.categories.push(newCat);
    this.storage.saveCategories(this.categories);
    return newCat;
  }

  deleteCustomCategory(categoryId) {
    this.categories = this.categories.filter((c) => c.id !== categoryId);
    this.settings.selectedCategoryIds = this.settings.selectedCategoryIds.filter((id) => id !== categoryId);
    this.storage.saveCategories(this.categories);
    this.storage.saveSettings(this.settings);
  }

  addWordToCategory(categoryId, word) {
    const trimmed = word.trim();
    if (!trimmed) return { success: false, message: "Word cannot be empty!" };

    const cat = this.categories.find((c) => c.id === categoryId);
    if (!cat) return { success: false, message: "Category not found!" };

    const exists = cat.words.some((w) => w.toLowerCase() === trimmed.toLowerCase());
    if (exists) return { success: false, message: `"${trimmed}" already undallo!` };

    cat.words.push(trimmed);
    this.storage.saveCategories(this.categories);
    return { success: true };
  }

  deleteWordFromCategory(categoryId, wordIndex) {
    const cat = this.categories.find((c) => c.id === categoryId);
    if (!cat || !cat.words[wordIndex]) return { success: false };

    cat.words.splice(wordIndex, 1);
    this.storage.saveCategories(this.categories);
    return { success: true };
  }

  // --- Settings ---
  updateSettings(partial) {
    this.settings = { ...this.settings, ...partial };
    this.storage.saveSettings(this.settings);
    const snd = (typeof window !== "undefined" && window.sound);
    if (snd) {
      snd.setEnabled(this.settings.soundEnabled);
      snd.setVibrateEnabled(this.settings.vibrateEnabled);
    }
  }

  // --- Game Validation & Initialization ---
  validateStart() {
    if (this.players.length < 3) {
      return {
        valid: false,
        message: "Kuranjathu 3 chankukal venam! (Minimum 3 players required to start)."
      };
    }

    if (this.settings.selectedCategoryIds.length === 0) {
      return {
        valid: false,
        message: "At least oru category engilum select cheyyu! (Select at least 1 category)."
      };
    }

    // Check total word pool
    const selectedCats = this.categories.filter((c) => this.settings.selectedCategoryIds.includes(c.id));
    const totalWords = selectedCats.reduce((acc, cat) => acc + (cat.words?.length || 0), 0);

    if (totalWords === 0) {
      return {
        valid: false,
        message: "Selected categoriesil words onnumilla! Add some words first."
      };
    }

    // Validate imposter count
    const maxImposters = Math.max(1, Math.floor(this.players.length / 2) - 1);
    if (this.settings.imposterCount > maxImposters) {
      this.settings.imposterCount = Math.max(1, maxImposters);
    }

    return { valid: true };
  }

  startNewRound() {
    const validation = this.validateStart();
    if (!validation.valid) {
      return { success: false, message: validation.message };
    }

    // 1. Pick a category and word
    const selectedCats = this.categories.filter((c) =>
      this.settings.selectedCategoryIds.includes(c.id) && c.words && c.words.length > 0
    );

    if (selectedCats.length === 0) {
      return { success: false, message: "Selected categoriesil words onnumilla!" };
    }

    // Randomly pick a category from chosen ones
    const chosenCategory = selectedCats[Math.floor(Math.random() * selectedCats.length)];
    // Randomly pick a word from that category
    const secretWord = chosenCategory.words[Math.floor(Math.random() * chosenCategory.words.length)];

    // 2. Assign imposters randomly
    const shuffledPlayerIndices = this.players.map((_, i) => i);
    for (let i = shuffledPlayerIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledPlayerIndices[i], shuffledPlayerIndices[j]] = [shuffledPlayerIndices[j], shuffledPlayerIndices[i]];
    }

    const imposterIndices = shuffledPlayerIndices.slice(0, this.settings.imposterCount);
    const imposterIds = new Set(imposterIndices.map((idx) => this.players[idx].id));

    // Funny reveal punchline
    const msgs = (typeof window !== "undefined" && window.FUNNY_REVEAL_MESSAGES) || [];
    const funnyPunchline = msgs.length > 0 ? msgs[Math.floor(Math.random() * msgs.length)] : "ninte abhinayam kollam!";

    this.round = {
      secretWord,
      category: {
        id: chosenCategory.id,
        name: chosenCategory.name,
        malayalamName: chosenCategory.malayalamName,
        icon: chosenCategory.icon
      },
      imposterIds,
      currentRevealIndex: 0,
      phase: "REVEAL_PASS", // REVEAL_PASS -> REVEAL_VIEW -> (repeats) -> DISCUSSION -> REVEAL_SUSPENSE -> ROUND_RESULT
      funnyPunchline,
      revealedCount: 0
    };

    this.stopTimer();
    return { success: true };
  }

  getCurrentPlayer() {
    if (!this.round || this.round.currentRevealIndex >= this.players.length) {
      return null;
    }
    return this.players[this.round.currentRevealIndex];
  }

  isCurrentPlayerImposter() {
    const player = this.getCurrentPlayer();
    if (!player || !this.round) return false;
    return this.round.imposterIds.has(player.id);
  }

  advanceToNextPlayer() {
    if (!this.round) return;
    this.round.currentRevealIndex++;
    if (this.round.currentRevealIndex >= this.players.length) {
      this.round.phase = "DISCUSSION";
      this.initDiscussionTimer();
    } else {
      this.round.phase = "REVEAL_PASS";
    }
  }

  // --- Discussion Timer ---
  initDiscussionTimer() {
    this.stopTimer();
    const seconds = Number(this.settings.discussionTimer) || 0;
    this.timerTimeLeft = seconds;
  }

  startDiscussionTimer(onTick, onComplete) {
    if (this.timerTimeLeft <= 0) return;
    this.stopTimer();

    this.timerInterval = setInterval(() => {
      this.timerTimeLeft--;
      if (typeof onTick === "function") onTick(this.timerTimeLeft);

      const snd = (typeof window !== "undefined" && window.sound);
      if (this.timerTimeLeft <= 5 && this.timerTimeLeft > 0 && snd) {
        snd.playTick();
      }

      if (this.timerTimeLeft <= 0) {
        this.stopTimer();
        if (snd) snd.playBuzzer();
        if (typeof onComplete === "function") onComplete();
      }
    }, 1000);
  }

  pauseDiscussionTimer() {
    this.stopTimer();
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  // --- Imposter Reveal Data ---
  getImposters() {
    if (!this.round) return [];
    return this.players.filter((p) => this.round.imposterIds.has(p.id));
  }
}

if (typeof window !== "undefined") {
  window.GameEngine = GameEngine;
}
