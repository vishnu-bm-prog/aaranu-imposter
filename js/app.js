/**
 * AARANU IMPOSTER? - Main Application Controller
 * Handles UI interactions, screens, modals, animations, and game flow.
 */

(function () {
  'use strict';

  // Access globals provided by dependency scripts
  var GameStorage = window.GameStorage;
  var GameEngine = window.GameEngine;
  var sound = window.sound;
  var confetti = window.confetti;
  var FUNNY_DISCUSSION_PROMPTS = window.FUNNY_DISCUSSION_PROMPTS;
  var FUNNY_REVEAL_MESSAGES = window.FUNNY_REVEAL_MESSAGES;

  // Initialize Game Engine
  var game = new GameEngine(GameStorage);
  window.game = game;

// DOM Elements Cache
const screens = {
  home: document.getElementById("screen-home"),
  players: document.getElementById("screen-players"),
  categories: document.getElementById("screen-categories"),
  settings: document.getElementById("screen-settings"),
  handoff: document.getElementById("screen-handoff"),
  reveal: document.getElementById("screen-reveal"),
  discussion: document.getElementById("screen-discussion"),
  result: document.getElementById("screen-result")
};

const modals = {
  howToPlay: document.getElementById("modal-how-to-play"),
  customWords: document.getElementById("modal-custom-words"),
  appSettings: document.getElementById("modal-app-settings")
};

const toastEl = document.getElementById("toast-notification");
let toastTimeout = null;

function showToast(message, duration = 2500) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("active");
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("active");
  }, duration);
}

// Screen Switcher
function showScreen(screenKey) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  if (screens[screenKey]) {
    screens[screenKey].classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// Modal Handlers
function openModal(modalEl) {
  sound.playClick();
  modalEl.classList.add("active");
}

function closeModal(modalEl) {
  sound.playClick();
  modalEl.classList.remove("active");
}

// =============================================================================
// SCREEN 1: HOME
// =============================================================================
document.getElementById("btn-home-play").addEventListener("click", () => {
  sound.playClick();
  renderPlayersList();
  showScreen("players");
});

document.getElementById("btn-home-how").addEventListener("click", () => {
  openModal(modals.howToPlay);
});

document.getElementById("btn-home-custom-words").addEventListener("click", () => {
  openModal(modals.customWords);
  populateCustomModalCategories();
});

document.getElementById("nav-brand-home").addEventListener("click", () => {
  sound.playClick();
  showScreen("home");
});

document.getElementById("btn-open-how-to-play").addEventListener("click", () => {
  openModal(modals.howToPlay);
});

document.getElementById("btn-close-how-to-play").addEventListener("click", () => {
  closeModal(modals.howToPlay);
});

// Sound Toggle in Nav
const soundToggleBtn = document.getElementById("btn-sound-toggle");
const soundIconSpan = document.getElementById("sound-icon");

function syncSoundIcon() {
  const isEnabled = game.settings.soundEnabled;
  soundIconSpan.textContent = isEnabled ? "🔊" : "🔇";
  soundToggleBtn.classList.toggle("active", isEnabled);
}

soundToggleBtn.addEventListener("click", () => {
  const newSetting = !game.settings.soundEnabled;
  game.updateSettings({ soundEnabled: newSetting });
  syncSoundIcon();
  if (newSetting) sound.playClick();
  showToast(newSetting ? "Sound On 🔊" : "Sound Muted 🔇");
});

// Settings Modal
document.getElementById("btn-open-settings").addEventListener("click", () => {
  openModal(modals.appSettings);
  syncAppSettingsInputs();
});

document.getElementById("btn-close-app-settings").addEventListener("click", () => {
  closeModal(modals.appSettings);
});

function syncAppSettingsInputs() {
  const modalSound = document.getElementById("modal-sound-toggle");
  const modalVibrate = document.getElementById("modal-vibrate-toggle");
  const modalAnim = document.getElementById("modal-anim-toggle");

  if (modalSound) modalSound.checked = game.settings.soundEnabled;
  if (modalVibrate) modalVibrate.checked = game.settings.vibrateEnabled;
  if (modalAnim) modalAnim.checked = game.settings.animationsEnabled;
}

document.getElementById("modal-sound-toggle").addEventListener("change", (e) => {
  game.updateSettings({ soundEnabled: e.target.checked });
  syncSoundIcon();
});

document.getElementById("modal-vibrate-toggle").addEventListener("change", (e) => {
  game.updateSettings({ vibrateEnabled: e.target.checked });
});

document.getElementById("modal-anim-toggle").addEventListener("change", (e) => {
  game.updateSettings({ animationsEnabled: e.target.checked });
});

// =============================================================================
// SCREEN 2: PLAYERS MANAGEMENT
// =============================================================================
const playerInput = document.getElementById("player-name-input");
const playerListContainer = document.getElementById("player-list-container");
const playerCountDisplay = document.getElementById("player-count-display");

function renderPlayersList() {
  playerListContainer.innerHTML = "";
  playerCountDisplay.textContent = `${game.players.length} Player${game.players.length === 1 ? "" : "s"}`;

  game.players.forEach((player, index) => {
    const card = document.createElement("div");
    card.className = "player-card";

    // Player initial or icon
    const initial = player.name.charAt(0).toUpperCase() || (index + 1);

    card.innerHTML = `
      <div class="player-info">
        <div class="player-avatar">${initial}</div>
        <span class="player-name-text">${escapeHtml(player.name)}</span>
      </div>
      <div class="player-actions">
        <button class="btn-action-icon edit-btn" title="Edit Name" data-id="${player.id}">✏️</button>
        <button class="btn-action-icon delete delete-btn" title="Remove" data-id="${player.id}">🗑️</button>
      </div>
    `;

    // Edit handler
    card.querySelector(".edit-btn").addEventListener("click", () => {
      sound.playClick();
      const newName = prompt("Edit player name:", player.name);
      if (newName !== null) {
        const res = game.editPlayer(player.id, newName);
        if (res.success) {
          renderPlayersList();
          showToast(`Name updated to "${res.player.name}"`);
        } else {
          showToast(res.message);
        }
      }
    });

    // Delete handler
    card.querySelector(".delete-btn").addEventListener("click", () => {
      sound.playClick();
      game.removePlayer(player.id);
      renderPlayersList();
      showToast(`${player.name} removed`);
    });

    playerListContainer.appendChild(card);
  });
}

function handleAddPlayer() {
  const name = playerInput.value;
  const res = game.addPlayer(name);
  if (res.success) {
    sound.playClick();
    playerInput.value = "";
    playerInput.focus();
    renderPlayersList();
    showToast(`"${res.player.name}" added! 🎉`);
  } else {
    sound.playClick();
    showToast(res.message);
  }
}

document.getElementById("btn-add-player").addEventListener("click", handleAddPlayer);
playerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAddPlayer();
});

document.getElementById("btn-sample-squad").addEventListener("click", () => {
  sound.playClick();
  const sampleNames = ["Vishnu", "Amal", "Rahul", "Adithya", "Arjun"];
  sampleNames.forEach((n) => game.addPlayer(n));
  renderPlayersList();
  showToast("Sample squad loaded! 🔥");
});

document.getElementById("btn-back-to-home").addEventListener("click", () => {
  sound.playClick();
  showScreen("home");
});

document.getElementById("btn-continue-to-categories").addEventListener("click", () => {
  sound.playClick();
  if (game.players.length < 3) {
    showToast("At least 3 players venam! (Add at least 3 players).");
    return;
  }
  renderCategoriesList();
  showScreen("categories");
});

// =============================================================================
// SCREEN 3: CATEGORIES
// =============================================================================
const categoryListContainer = document.getElementById("category-list-container");
const categorySelectedCount = document.getElementById("category-selected-count");

function renderCategoriesList() {
  categoryListContainer.innerHTML = "";
  const selectedSet = new Set(game.settings.selectedCategoryIds);
  categorySelectedCount.textContent = `${selectedSet.size} selected`;

  game.categories.forEach((cat) => {
    const isSelected = selectedSet.has(cat.id);
    const card = document.createElement("div");
    card.className = `category-card ${isSelected ? "selected" : ""}`;

    card.innerHTML = `
      <div class="category-icon-box">${cat.icon || "📂"}</div>
      <div class="category-details">
        <div class="category-name-row">
          <span class="category-name">${escapeHtml(cat.name)}</span>
          ${cat.isCustom ? '<span class="category-custom-tag">CUSTOM</span>' : ""}
        </div>
        <div class="category-desc">${escapeHtml(cat.description || "")}</div>
        <div class="category-words-count">${cat.words?.length || 0} words available</div>
      </div>
      <div class="category-checkbox">${isSelected ? "✓" : ""}</div>
    `;

    card.addEventListener("click", () => {
      sound.playClick();
      game.toggleCategory(cat.id);
      renderCategoriesList();
    });

    categoryListContainer.appendChild(card);
  });
}

document.getElementById("btn-cat-select-all").addEventListener("click", () => {
  sound.playClick();
  game.selectAllCategories();
  renderCategoriesList();
});

document.getElementById("btn-cat-clear-all").addEventListener("click", () => {
  sound.playClick();
  game.clearAllCategories();
  renderCategoriesList();
});

document.getElementById("btn-manage-custom-cats").addEventListener("click", () => {
  openModal(modals.customWords);
  populateCustomModalCategories();
});

document.getElementById("btn-back-to-players").addEventListener("click", () => {
  sound.playClick();
  renderPlayersList();
  showScreen("players");
});

document.getElementById("btn-continue-to-settings").addEventListener("click", () => {
  sound.playClick();
  if (game.settings.selectedCategoryIds.length === 0) {
    showToast("At least 1 category select cheyyu! 🌶️");
    return;
  }
  syncSettingsScreen();
  showScreen("settings");
});

// =============================================================================
// SCREEN 4: CONFIGURE GAME SETTINGS
// =============================================================================
function syncSettingsScreen() {
  // Imposter count chips
  const imposterChips = document.querySelectorAll("#imposter-count-chips .chip-btn");
  imposterChips.forEach((btn) => {
    const count = Number(btn.getAttribute("data-imposters"));
    btn.classList.toggle("active", game.settings.imposterCount === count);
  });

  const chipImposter2 = document.getElementById("chip-imposter-2");
  const imposterRuleHint = document.getElementById("imposter-rule-hint");

  if (game.players.length < 5) {
    chipImposter2.disabled = true;
    imposterRuleHint.textContent = `1 imposter for ${game.players.length} players. (Need 5+ players for 2 imposters).`;
    if (game.settings.imposterCount > 1) {
      game.updateSettings({ imposterCount: 1 });
    }
  } else {
    chipImposter2.disabled = false;
    imposterRuleHint.textContent = `Choose 1 or 2 imposters for your squad of ${game.players.length}.`;
  }

  // Timer chips
  const timerChips = document.querySelectorAll("#timer-chips .chip-btn");
  timerChips.forEach((btn) => {
    const seconds = Number(btn.getAttribute("data-timer"));
    btn.classList.toggle("active", Number(game.settings.discussionTimer) === seconds);
  });

  // Toggles
  document.getElementById("setting-sound-toggle").checked = game.settings.soundEnabled;
  document.getElementById("setting-vibrate-toggle").checked = game.settings.vibrateEnabled;
  document.getElementById("setting-anim-toggle").checked = game.settings.animationsEnabled;
}

document.querySelectorAll("#imposter-count-chips .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.disabled) return;
    sound.playClick();
    const count = Number(btn.getAttribute("data-imposters"));
    game.updateSettings({ imposterCount: count });
    syncSettingsScreen();
  });
});

document.querySelectorAll("#timer-chips .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sound.playClick();
    const seconds = Number(btn.getAttribute("data-timer"));
    game.updateSettings({ discussionTimer: seconds });
    syncSettingsScreen();
  });
});

document.getElementById("setting-sound-toggle").addEventListener("change", (e) => {
  game.updateSettings({ soundEnabled: e.target.checked });
  syncSoundIcon();
});

document.getElementById("setting-vibrate-toggle").addEventListener("change", (e) => {
  game.updateSettings({ vibrateEnabled: e.target.checked });
});

document.getElementById("setting-anim-toggle").addEventListener("change", (e) => {
  game.updateSettings({ animationsEnabled: e.target.checked });
});

document.getElementById("btn-back-to-categories").addEventListener("click", () => {
  sound.playClick();
  renderCategoriesList();
  showScreen("categories");
});

document.getElementById("btn-start-game-round").addEventListener("click", () => {
  sound.playClick();
  const res = game.startNewRound();
  if (!res.success) {
    showToast(res.message);
    return;
  }
  setupHandoffScreen();
  showScreen("handoff");
});

// =============================================================================
// SCREEN 5: HAND-OFF SCREEN
// =============================================================================
function setupHandoffScreen() {
  const player = game.getCurrentPlayer();
  if (!player) return;

  const total = game.players.length;
  const currentIdx = game.round.currentRevealIndex + 1;

  document.getElementById("handoff-turn-indicator").textContent = `Player ${currentIdx} of ${total}`;
  document.getElementById("handoff-name-display").textContent = player.name;
  document.getElementById("handoff-name-confirm").textContent = player.name;
}

document.getElementById("btn-ready-to-reveal").addEventListener("click", () => {
  sound.playClick();
  setupRevealScreen();
  showScreen("reveal");
});

// =============================================================================
// SCREEN 6: ROLE REVEAL SCREEN
// =============================================================================
const privacyCard = document.getElementById("privacy-card");
const cardFaceBack = document.getElementById("card-face-back");
const roleContentNormal = document.getElementById("role-content-normal");
const roleContentImposter = document.getElementById("role-content-imposter");
const btnHideAndContinue = document.getElementById("btn-hide-and-continue");

function setupRevealScreen() {
  const player = game.getCurrentPlayer();
  if (!player) return;

  document.getElementById("reveal-player-tag").textContent = `${player.name.toUpperCase()}'S TURN`;

  // Reset card state (unflipped, hidden contents)
  privacyCard.classList.remove("flipped");
  btnHideAndContinue.style.display = "none";
  roleContentNormal.style.display = "none";
  roleContentImposter.style.display = "none";
  cardFaceBack.className = "card-face card-face-back";

  // Ensure any stray category elements in cardFaceBack are wiped/removed
  const strayCategoryTags = cardFaceBack.querySelectorAll(".category-tag-pill, [id*='category']");
  strayCategoryTags.forEach((el) => el.remove());

  // Pre-load content for this player
  const isImposter = game.isCurrentPlayerImposter();

  if (isImposter) {
    cardFaceBack.classList.remove("role-normal");
    cardFaceBack.classList.add("role-imposter");
    roleContentNormal.style.display = "none";
    roleContentImposter.style.display = "block";
  } else {
    cardFaceBack.classList.remove("role-imposter");
    cardFaceBack.classList.add("role-normal");
    document.getElementById("normal-secret-word").textContent = game.round.secretWord;
    roleContentImposter.style.display = "none";
    roleContentNormal.style.display = "block";
  }
}

// Card Click / Tap to Flip
privacyCard.addEventListener("click", () => {
  if (privacyCard.classList.contains("flipped")) return; // already flipped

  sound.playCardFlip();
  privacyCard.classList.add("flipped");
  btnHideAndContinue.style.display = "block";

  setTimeout(() => sound.playRoleChime(), 250);
});

// Hide & Continue Button
btnHideAndContinue.addEventListener("click", () => {
  sound.playClick();

  // Instant privacy blank-out to prevent peeking
  privacyCard.classList.remove("flipped");
  roleContentNormal.style.display = "none";
  roleContentImposter.style.display = "none";

  game.advanceToNextPlayer();

  if (game.round.phase === "DISCUSSION") {
    setupDiscussionScreen();
    showScreen("discussion");
  } else {
    setupHandoffScreen();
    showScreen("handoff");
  }
});

// =============================================================================
// SCREEN 7: DISCUSSION PHASE
// =============================================================================
const timerContainerCircle = document.getElementById("timer-container-circle");
const timerDisplayNum = document.getElementById("timer-display-num");
const discussionTimerBlock = document.getElementById("discussion-timer-block");
const btnTimerToggle = document.getElementById("btn-timer-toggle");
const btnTimerReset = document.getElementById("btn-timer-reset");
const discussionPromptText = document.getElementById("discussion-prompt-text");
let timerRunning = false;

function setupDiscussionScreen() {
  const timerSeconds = Number(game.settings.discussionTimer) || 0;

  if (timerSeconds > 0) {
    discussionTimerBlock.style.display = "block";
    timerDisplayNum.textContent = timerSeconds;
    timerContainerCircle.classList.remove("urgent");
    btnTimerToggle.textContent = "Start ▶️";
    timerRunning = false;
  } else {
    discussionTimerBlock.style.display = "none";
  }

  // Load random discussion prompt
  rotateDiscussionPrompt();
}

function rotateDiscussionPrompt() {
  const randomPrompt = FUNNY_DISCUSSION_PROMPTS[Math.floor(Math.random() * FUNNY_DISCUSSION_PROMPTS.length)];
  discussionPromptText.textContent = randomPrompt;
}

document.getElementById("btn-get-new-prompt").addEventListener("click", () => {
  sound.playClick();
  rotateDiscussionPrompt();
});

// Timer Controls
btnTimerToggle.addEventListener("click", () => {
  sound.playClick();
  if (timerRunning) {
    game.pauseDiscussionTimer();
    btnTimerToggle.textContent = "Resume ▶️";
    timerRunning = false;
  } else {
    timerRunning = true;
    btnTimerToggle.textContent = "Pause ⏸️";
    game.startDiscussionTimer(
      (timeLeft) => {
        timerDisplayNum.textContent = timeLeft;
        if (timeLeft <= 5) {
          timerContainerCircle.classList.add("urgent");
        }
      },
      () => {
        timerDisplayNum.textContent = "0";
        btnTimerToggle.textContent = "Ended 🔔";
        timerRunning = false;
        showToast("Time's up! Discuss & catch the imposter!");
      }
    );
  }
});

btnTimerReset.addEventListener("click", () => {
  sound.playClick();
  game.initDiscussionTimer();
  timerRunning = false;
  timerDisplayNum.textContent = game.settings.discussionTimer;
  timerContainerCircle.classList.remove("urgent");
  btnTimerToggle.textContent = "Start ▶️";
});

// =============================================================================
// SCREEN 8: FINAL SUSPENSE & IMPOSTER REVEAL
// =============================================================================
const suspenseOverlay = document.getElementById("suspense-overlay");
const suspenseCounter = document.getElementById("suspense-counter");
const appContainer = document.getElementById("app-container");

document.getElementById("btn-trigger-imposter-reveal").addEventListener("click", () => {
  game.stopTimer();

  // 1. Play heartbeat tension & show suspense overlay
  sound.playHeartbeat();
  suspenseOverlay.classList.add("active");
  suspenseCounter.textContent = "3";

  let count = 3;
  const countdownInterval = setInterval(() => {
    count--;
    if (count > 0) {
      sound.playHeartbeat();
      suspenseCounter.textContent = count;
    } else {
      clearInterval(countdownInterval);

      // 2. Climax reveal
      suspenseOverlay.classList.remove("active");

      if (game.settings.animationsEnabled) {
        appContainer.classList.add("shake-it");
        setTimeout(() => appContainer.classList.remove("shake-it"), 600);
      }

      sound.playDramaticReveal();
      setTimeout(() => {
        sound.playVictory();
        if (game.settings.animationsEnabled) {
          confetti.burst(150);
        }
      }, 500);

      setupResultScreen();
      showScreen("result");
    }
  }, 900);
});

let currentImposterNameForDialogues = "Kallan";

function getRandomDialogue(imposterName) {
  const template = FUNNY_REVEAL_MESSAGES[Math.floor(Math.random() * FUNNY_REVEAL_MESSAGES.length)];
  return template.replace(/\{name\}/g, imposterName);
}

function updatePunchlineText(imposterName) {
  const punchlineEl = document.getElementById("result-punchline-text");
  if (!punchlineEl) return;
  punchlineEl.style.opacity = "0";
  setTimeout(() => {
    punchlineEl.textContent = getRandomDialogue(imposterName);
    punchlineEl.style.opacity = "1";
  }, 120);
}

function setupResultScreen() {
  const imposters = game.getImposters();
  const imposterNames = imposters.map((p) => p.name).join(" & ");
  currentImposterNameForDialogues = imposterNames || "Kallan";

  document.getElementById("result-imposter-name").textContent = imposterNames + " 💀";

  // Personalized funny Malayalam dialogue
  updatePunchlineText(currentImposterNameForDialogues);

  document.getElementById("result-secret-word").textContent = game.round.secretWord;
  document.getElementById("result-category-name").textContent = `${game.round.category.name} ${game.round.category.icon}`;
  document.getElementById("result-players-count").textContent = game.players.length;
}

// "Another Dialogue" Button
document.getElementById("btn-more-dialogue").addEventListener("click", () => {
  sound.playClick();
  updatePunchlineText(currentImposterNameForDialogues);
});

// Result Screen Action Buttons
document.getElementById("btn-play-again-same").addEventListener("click", () => {
  sound.playClick();
  const res = game.startNewRound();
  if (!res.success) {
    showToast(res.message);
    return;
  }
  setupHandoffScreen();
  showScreen("handoff");
});

document.getElementById("btn-result-change-categories").addEventListener("click", () => {
  sound.playClick();
  renderCategoriesList();
  showScreen("categories");
});

document.getElementById("btn-result-change-players").addEventListener("click", () => {
  sound.playClick();
  renderPlayersList();
  showScreen("players");
});

document.getElementById("btn-result-home").addEventListener("click", () => {
  sound.playClick();
  showScreen("home");
});

// =============================================================================
// MODAL: CUSTOM WORDS & CATEGORIES MANAGEMENT
// =============================================================================
const customCatSelector = document.getElementById("custom-cat-selector");
const newWordInput = document.getElementById("new-word-input");
const wordTagsList = document.getElementById("word-tags-list");
const selectedCatWordCount = document.getElementById("selected-cat-word-count");

function populateCustomModalCategories() {
  customCatSelector.innerHTML = "";
  game.categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = `${cat.icon || "📂"} ${cat.name} (${cat.words?.length || 0} words)${cat.isCustom ? " [Custom]" : ""}`;
    customCatSelector.appendChild(opt);
  });
  renderSelectedCategoryWords();
}

function renderSelectedCategoryWords() {
  const catId = customCatSelector.value;
  const cat = game.categories.find((c) => c.id === catId);
  wordTagsList.innerHTML = "";

  if (!cat) return;
  selectedCatWordCount.textContent = cat.words?.length || 0;

  cat.words.forEach((word, idx) => {
    const tag = document.createElement("div");
    tag.className = "word-tag-item";
    tag.innerHTML = `
      <span>${escapeHtml(word)}</span>
      <button class="word-tag-delete" title="Delete word" data-index="${idx}">✕</button>
    `;

    tag.querySelector(".word-tag-delete").addEventListener("click", () => {
      sound.playClick();
      game.deleteWordFromCategory(catId, idx);
      populateCustomModalCategories();
    });

    wordTagsList.appendChild(tag);
  });
}

customCatSelector.addEventListener("change", () => {
  sound.playClick();
  renderSelectedCategoryWords();
});

document.getElementById("btn-add-word-to-cat").addEventListener("click", () => {
  const word = newWordInput.value;
  const catId = customCatSelector.value;
  const res = game.addWordToCategory(catId, word);

  if (res.success) {
    sound.playClick();
    newWordInput.value = "";
    populateCustomModalCategories();
    showToast(`"${word.trim()}" added! ✍️`);
  } else {
    sound.playClick();
    showToast(res.message);
  }
});

newWordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.getElementById("btn-add-word-to-cat").click();
  }
});

// Create Brand New Custom Category
document.getElementById("btn-create-custom-category").addEventListener("click", () => {
  const emoji = document.getElementById("new-cat-emoji").value;
  const name = document.getElementById("new-cat-name").value;

  if (!name.trim()) {
    showToast("Category name is required!");
    return;
  }

  sound.playClick();
  const newCat = game.addCustomCategory(name, name, emoji || "⭐", "Squad custom category");
  document.getElementById("new-cat-emoji").value = "";
  document.getElementById("new-cat-name").value = "";

  populateCustomModalCategories();
  customCatSelector.value = newCat.id;
  renderSelectedCategoryWords();
  showToast(`"${newCat.name}" created! Now add your words! 🎉`);
});

// Reset Categories to PRD Defaults
document.getElementById("btn-reset-categories-default").addEventListener("click", () => {
  if (confirm("Reset all word categories back to original defaults? Any custom added words will be cleared.")) {
    sound.playClick();
    game.categories = game.storage.resetCategoriesToDefault();
    populateCustomModalCategories();
    showToast("Categories reset to default!");
  }
});

document.getElementById("btn-close-custom-words").addEventListener("click", () => {
  closeModal(modals.customWords);
  if (screens.categories.classList.contains("active")) {
    renderCategoriesList();
  }
});

// Helper: Escape HTML
function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Register Service Worker for Offline PWA (when hosted over HTTP/HTTPS)
if ("serviceWorker" in navigator && (window.location.protocol === "http:" || window.location.protocol === "https:")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => console.log("Aaranu Imposter PWA Service Worker Registered!"))
      .catch((err) => console.warn("SW registration error:", err));
  });
}

// Initialize on Load
syncSoundIcon();
renderPlayersList();

})(); // end IIFE
