const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const energyValue = document.getElementById("energy-value");
const energyFill = document.querySelector(".energy-fill");
const energyMeter = document.querySelector(".meter");
const gameMessage = document.getElementById("game-message");
const healthHearts = document.getElementById("health-hearts");
const healthCaption = document.getElementById("health-caption");
const scoreValue = document.getElementById("score-value");
const bestScoreValue = document.getElementById("best-score");
const bridgeCountValue = document.getElementById("bridge-count");
const gameStateLabel = document.getElementById("game-state-label");
const gameStateIndicator = document.getElementById("game-state-indicator");
const energyCard = document.querySelector(".energy-card");
const soundToggle = document.getElementById("sound-toggle");
const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-game");
const levelSelectScreen = document.getElementById("level-select-screen");
const levelPlayButtons = document.querySelectorAll("[data-level-play]");
const backToTitleButton = document.getElementById("back-to-title");
const levelLabel = document.getElementById("level-label");
const tutorialHint = document.getElementById("tutorial-hint");
const levelTimerCard = document.getElementById("level-timer-card");
const levelTimerValue = document.getElementById("level-timer");
const touchControlButtons = document.querySelectorAll("[data-touch-action]");
const pauseOverlay = document.getElementById("pause-overlay");
const resumeButton = document.getElementById("resume-game");
const restartButton = document.getElementById("restart-game");
const resultOverlay = document.getElementById("result-overlay");
const resultCard = document.getElementById("result-card");
const resultTitle = document.getElementById("result-title");
const resultDescription = document.getElementById("result-description");
const resultScoreValue = document.getElementById("result-score");
const resultBestScoreValue = document.getElementById("result-best-score");
const nextLevelButton = document.getElementById("next-level");
const resultRestartButton = document.getElementById("result-restart");
const mainMenuButton = document.getElementById("main-menu");

const sceneWidth = 1000;
const sceneHeight = 562.5;
const startingPosition = { x: 183, y: 426 };
const maxHealth = 3;
const respawnDuration = 1.1;
const bestScoreStorageKey = "magicalBridgeBestScore";
const unlockedLevelStorageKey = "magicalBridgeUnlockedLevel";
const levelTimerWarningThreshold = 15;
const pointsPerIsland = 100;
const finalIslandBonus = 500;
const maxSpellEnergy = 100;
const spellEnergyRegenerationRate = 6;
const bridgeFadeDuration = 3;
const disappearingPlatformCycle = 24;
const disappearingPlatformWarningDuration = 3;
const disappearingPlatformHiddenDuration = 5;
const levelDefinitions = [
  {
    number: 1,
    title: "Magical Bridge Training",
    bridgeLifetime: 24
  },
  {
    number: 2,
    title: "Shifting Islands",
    bridgeLifetime: 24,
    timeLimit: 90
  },
  {
    number: 3,
    title: "Disappearing Bridges",
    bridgeLifetime: 10,
    timeLimit: 120
  }
];
const tutorialHints = {
  move: "MOVE: Use ← / → or A / D to reach the edge, then jump with SPACE or ↑ to the floating island.",
  jump: "NICE JUMP! Keep moving right and land on the small floating island.",
  bridge: "BRIDGE: From the floating island, press E to weave a bridge. It uses energy, which regenerates over time.",
  portal: "CROSS THE BRIDGE, then move to the glowing portal on the final island."
};
const soundEffects = {
  jump: [
    { startFrequency: 390, endFrequency: 650, duration: 0.12, peakGain: 0.07 }
  ],
  bridge: [
    { startFrequency: 330, endFrequency: 520, duration: 0.2, peakGain: 0.07 },
    { startFrequency: 520, endFrequency: 780, duration: 0.24, delay: 0.07, peakGain: 0.065 }
  ],
  expire: [
    { startFrequency: 560, endFrequency: 250, duration: 0.2, peakGain: 0.055 }
  ],
  win: [
    { startFrequency: 440, endFrequency: 590, duration: 0.2, peakGain: 0.07 },
    { startFrequency: 590, endFrequency: 880, duration: 0.3, delay: 0.1, peakGain: 0.07 }
  ],
  lose: [
    { startFrequency: 320, endFrequency: 130, duration: 0.36, peakGain: 0.07 }
  ]
};
let spellEnergy = 100;
let health = maxHealth;
let messageTimeoutId = null;
let energyEffectTimeoutId = null;
let respawnTimeRemaining = 0;
let fallHandled = false;
let tutorialStep = "";
let gameOver = false;
let gameWon = false;
let gameTimedOut = false;
let currentLevel = 1;
let highestUnlockedLevel = 1;
let score = 0;
let bestScore = 0;
let bridgesCreated = 0;
let gameStarted = false;
let gameState = "";
let soundEnabled = true;
let audioContext = null;
let audioMasterGain = null;
let pauseMenuOpen = false;
let gamePaused = document.hidden || !document.hasFocus();
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const player = {
  x: startingPosition.x,
  y: startingPosition.y,
  width: 72,
  height: 96,
  collisionWidth: 44,
  collisionHeight: 80,
  speed: 300,
  velocityY: 0,
  grounded: true,
  jumpSpeed: 560
};
const pressedKeys = new Set();
const activeTouchPointers = new Map();
const movementKeys = new Set(["arrowleft", "arrowright", "a", "d"]);
const jumpKeys = new Set([" ", "arrowup"]);
const gravity = 1300;
const finalIsland = { x: 759, y: 397, width: 295, height: 95 };
const startingIsland = { x: -35, y: 426, width: 315, height: 97 };
const finalPortalX = finalIsland.x + 185;
const finalPortalRadius = 38;
const islandPlatforms = [
  { x: 869, y: 278, width: 105, height: 57 },
  { x: 342, y: 292, width: 112, height: 55 },
  { x: 45, y: 319, width: 115, height: 55 },
  { x: 572, y: 328, width: 130, height: 64 },
  finalIsland,
  startingIsland
];
const levelThreeBridgeRoute = [
  startingIsland,
  islandPlatforms[2],
  islandPlatforms[1],
  islandPlatforms[3],
  finalIsland
];
const trainingIsland = islandPlatforms[1];
const defaultIslandPositions = islandPlatforms.map(function (island) {
  return { x: island.x, y: island.y };
});
const defaultIslandSizes = islandPlatforms.map(function (island) {
  return { width: island.width, height: island.height };
});
const activeIslandPlatforms = [startingIsland, trainingIsland, finalIsland];
const shiftingIslands = [
  {
    platform: islandPlatforms[0],
    baseX: islandPlatforms[0].x,
    baseY: islandPlatforms[0].y,
    amplitudeX: 18,
    horizontalPhase: 1.1,
    amplitude: 13,
    phase: 0.4
  },
  {
    platform: islandPlatforms[1],
    baseX: islandPlatforms[1].x,
    baseY: islandPlatforms[1].y,
    amplitudeX: 20,
    horizontalPhase: 2.5,
    amplitude: 16,
    phase: 2.1
  },
  {
    platform: islandPlatforms[2],
    baseX: islandPlatforms[2].x,
    baseY: islandPlatforms[2].y,
    amplitudeX: 16,
    horizontalPhase: 4.2,
    amplitude: 12,
    phase: 3.5
  },
  {
    platform: islandPlatforms[3],
    baseX: islandPlatforms[3].x,
    baseY: islandPlatforms[3].y,
    amplitudeX: 20,
    horizontalPhase: 5.7,
    amplitude: 15,
    phase: 5.2
  }
];
const disappearingPlatforms = [
  { platform: islandPlatforms[2], phaseOffset: 0, warning: false, hidden: false },
  { platform: islandPlatforms[1], phaseOffset: 4, warning: false, hidden: false },
  { platform: islandPlatforms[3], phaseOffset: 8, warning: false, hidden: false },
  { platform: islandPlatforms[0], phaseOffset: 12, warning: false, hidden: false }
];
const islandTopColors = ["#75648c", "#6b6589", "#66788a", "#63778a", "#65507f", "#63517f"];
const visitedIslands = new Set([startingIsland]);
const platforms = activeIslandPlatforms.slice();
// Level-two motion invalidates cached bounds whenever it changes platform geometry.
const platformBoundsCache = new WeakMap();
const bridges = [];
const effectParticles = [];
const maximumBridgeGap = 520;
const maximumBridgeHeightDifference = 100;
const maximumBridgeSlope = 0.75;
const maximumStepHeight = 8;
let animationFrameId = null;
let previousTimestamp = 0;
let gameTime = 0;
let levelTimeRemaining = 0;
let levelTimerWarningShown = false;

function updateEnergyHud() {
  spellEnergy = Math.max(0, Math.min(maxSpellEnergy, spellEnergy));
  const displayedEnergy = String(Math.floor(spellEnergy));
  if (energyValue.textContent !== displayedEnergy) {
    energyValue.textContent = displayedEnergy;
    energyMeter.setAttribute("aria-valuenow", displayedEnergy);
  }
  energyFill.style.width = `${(spellEnergy / maxSpellEnergy) * 100}%`;
}

function triggerEnergyConsumptionEffect() {
  if (energyEffectTimeoutId !== null) {
    window.clearTimeout(energyEffectTimeoutId);
  }
  energyCard.classList.remove("is-consuming");
  window.requestAnimationFrame(function () {
    energyCard.classList.add("is-consuming");
    energyEffectTimeoutId = window.setTimeout(function () {
      energyCard.classList.remove("is-consuming");
      energyEffectTimeoutId = null;
    }, 560);
  });
}

function updateHealthHud() {
  const hearts = healthHearts.querySelectorAll("span");
  hearts.forEach(function (heart, index) {
    heart.classList.toggle("is-depleted", index >= health);
  });
  healthHearts.setAttribute("aria-label", `${health} of ${maxHealth} health`);
  healthCaption.textContent = health === 0
    ? "GAME OVER"
    : health === 1
      ? "ONE HEART LEFT"
      : "ALL IS WELL";
}

function formatScore(value) {
  return String(value).padStart(4, "0");
}

function updateScoreHud() {
  scoreValue.textContent = formatScore(score);
  bestScoreValue.textContent = formatScore(bestScore);
}

function updateBridgeHud() {
  bridgeCountValue.textContent = String(bridgesCreated);
  bridgeCountValue.setAttribute(
    "aria-label",
    `${bridgesCreated} bridges created`
  );
}

function updateLevelLabel() {
  const level = levelDefinitions[currentLevel - 1];
  levelLabel.textContent = `LEVEL ${level.number} · ${level.title.toUpperCase()}`;
}

function updateLevelTimerHud() {
  const totalSeconds = Math.max(0, Math.ceil(levelTimeRemaining));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const visible = (currentLevel === 2 || currentLevel === 3) && gameStarted;
  const display =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const ariaLabel = `${totalSeconds} seconds remaining`;

  if (levelTimerCard.hidden === visible) {
    levelTimerCard.hidden = !visible;
  }
  if (levelTimerValue.textContent !== display) {
    levelTimerValue.textContent = display;
  }
  if (levelTimerValue.getAttribute("aria-label") !== ariaLabel) {
    levelTimerValue.setAttribute("aria-label", ariaLabel);
  }
  levelTimerCard.classList.toggle(
    "is-urgent",
    visible && totalSeconds > 0 && totalSeconds <= levelTimerWarningThreshold
  );
}

function updateLevelTimer(deltaTime) {
  if ((currentLevel !== 2 && currentLevel !== 3) || !gameStarted || gameOver) {
    return;
  }

  levelTimeRemaining = Math.max(0, levelTimeRemaining - deltaTime);
  updateLevelTimerHud();

  if (
    !levelTimerWarningShown &&
    levelTimeRemaining > 0 &&
    levelTimeRemaining <= levelTimerWarningThreshold
  ) {
    levelTimerWarningShown = true;
    showGameMessage("15 SECONDS LEFT! Reach the glowing portal!");
  }

  if (levelTimeRemaining === 0) {
    finishGame("timeout");
  }
}

function updateTutorialHint(step) {
  tutorialStep = step;
  const hint = currentLevel === 1 ? tutorialHints[step] || "" : "";
  if (tutorialHint.textContent !== hint) {
    tutorialHint.textContent = hint;
  }
  if (tutorialHint.hidden !== !hint) {
    tutorialHint.hidden = !hint;
  }
}

function configureLevelLayout() {
  for (const disappearing of disappearingPlatforms) {
    disappearing.warning = false;
    disappearing.hidden = false;
  }

  for (let index = 0; index < islandPlatforms.length; index += 1) {
    const island = islandPlatforms[index];
    island.x = defaultIslandPositions[index].x;
    island.y = defaultIslandPositions[index].y;
    island.width = defaultIslandSizes[index].width;
    island.height = defaultIslandSizes[index].height;
    platformBoundsCache.delete(island);
  }

  activeIslandPlatforms.length = 0;
  if (currentLevel === 1) {
    trainingIsland.x = 310;
    trainingIsland.y = 390;
    trainingIsland.width = 220;
    activeIslandPlatforms.push(startingIsland, trainingIsland, finalIsland);
    return;
  }

  if (currentLevel === 3) {
    islandPlatforms[0].x = 850;
    islandPlatforms[0].y = 250;
    islandPlatforms[1].x = 600;
    islandPlatforms[1].y = 300;
    islandPlatforms[2].x = 410;
    islandPlatforms[2].y = 350;
    islandPlatforms[3].x = 770;
    islandPlatforms[3].y = 340;
  }

  activeIslandPlatforms.push(...islandPlatforms);
}

function updateLevelCards() {
  levelPlayButtons.forEach(function (button) {
    const levelNumber = Number(button.dataset.levelPlay);
    const unlocked = levelNumber <= highestUnlockedLevel;
    const level = levelDefinitions[levelNumber - 1];
    const card = button.closest("[data-level-card]");
    const status = card.querySelector(".level-unlock-status");

    card.classList.toggle("is-locked", !unlocked);
    status.textContent = unlocked ? "UNLOCKED" : "LOCKED";
    button.disabled = !unlocked;
    button.textContent = unlocked ? "PLAY" : "LOCKED";
    button.setAttribute(
      "aria-label",
      unlocked ? `Play level ${levelNumber}: ${level.title}` : `${level.title} is locked`
    );
  });
}

function isTouchActionActive(action) {
  for (const activeAction of activeTouchPointers.values()) {
    if (activeAction === action) {
      return true;
    }
  }
  return false;
}

function hasTouchMovementInput() {
  return isTouchActionActive("left") || isTouchActionActive("right");
}

function clearTouchInputs() {
  activeTouchPointers.clear();
}

function updateGameStateHud() {
  let nextState = "playing";
  if (gameWon) {
    nextState = "victory";
  } else if (gameTimedOut) {
    nextState = currentLevel === 3 ? "game-over" : "timeout";
  } else if (gameOver) {
    nextState = "game-over";
  } else if (!gameStarted) {
    nextState = "ready";
  } else if (gamePaused) {
    nextState = "paused";
  } else if (respawnTimeRemaining > 0) {
    nextState = "respawning";
  }

  if (nextState === gameState) {
    return;
  }

  gameState = nextState;
  gameStateLabel.textContent = nextState === "game-over"
    ? "GAME OVER"
    : nextState === "timeout"
      ? "TIME UP"
      : nextState.toUpperCase();
  gameStateIndicator.parentElement.dataset.state = nextState;
}

function updateSoundToggle() {
  soundToggle.textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
  soundToggle.setAttribute("aria-pressed", String(!soundEnabled));
  soundToggle.setAttribute(
    "aria-label",
    soundEnabled ? "Mute sound effects" : "Unmute sound effects"
  );
}

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    console.error("Web Audio API is unavailable; sound effects were disabled.");
    soundEnabled = false;
    updateSoundToggle();
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextConstructor();
    audioMasterGain = audioContext.createGain();
    audioMasterGain.gain.value = soundEnabled ? 0.32 : 0;
    audioMasterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(function (error) {
      console.error("Unable to resume the sound effects audio context.", error);
    });
  }

  return audioContext;
}

function playSoundEffect(name) {
  if (!soundEnabled) {
    return;
  }

  const notes = soundEffects[name];
  if (!notes) {
    return;
  }

  try {
    const audio = getAudioContext();
    if (!audio) {
      return;
    }

    const startTime = audio.currentTime;
    for (const note of notes) {
      const noteStart = startTime + (note.delay || 0);
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(note.startFrequency, noteStart);
      oscillator.frequency.exponentialRampToValueAtTime(
        note.endFrequency,
        noteStart + note.duration
      );
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(note.peakGain, noteStart + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        noteStart + note.duration
      );
      oscillator.connect(gain);
      gain.connect(audioMasterGain);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + note.duration + 0.01);
    }
  } catch (error) {
    console.error("Unable to play a sound effect.", error);
    soundEnabled = false;
    updateSoundToggle();
  }
}

function openLevelSelect() {
  if (gameStarted) {
    return;
  }

  startScreen.classList.add("is-hidden");
  startScreen.setAttribute("aria-hidden", "true");
  startScreen.setAttribute("inert", "");
  levelSelectScreen.classList.remove("is-hidden");
  levelSelectScreen.setAttribute("aria-hidden", "false");
  levelSelectScreen.removeAttribute("inert");
  updateLevelCards();
  levelPlayButtons[0].focus();
}

function returnToTitle() {
  levelSelectScreen.classList.add("is-hidden");
  levelSelectScreen.setAttribute("aria-hidden", "true");
  levelSelectScreen.setAttribute("inert", "");
  startScreen.classList.remove("is-hidden");
  startScreen.setAttribute("aria-hidden", "false");
  startScreen.removeAttribute("inert");
  startButton.focus();
}

function startSelectedLevel(levelNumber) {
  if (
    !Number.isInteger(levelNumber) ||
    levelNumber < 1 ||
    levelNumber > highestUnlockedLevel
  ) {
    return;
  }

  currentLevel = levelNumber;
  updateLevelLabel();
  startScreen.classList.add("is-hidden");
  startScreen.setAttribute("aria-hidden", "true");
  startScreen.setAttribute("inert", "");
  levelSelectScreen.classList.add("is-hidden");
  levelSelectScreen.setAttribute("aria-hidden", "true");
  levelSelectScreen.setAttribute("inert", "");
  document.querySelector(".game-shell").removeAttribute("inert");
  restartGame();
}

function pauseGame() {
  if (!gameStarted || gameOver || pauseMenuOpen) {
    return;
  }

  pauseMenuOpen = true;
  pauseOverlay.classList.add("is-visible");
  pauseOverlay.setAttribute("aria-hidden", "false");
  pauseOverlay.removeAttribute("inert");
  document.querySelector(".game-shell").setAttribute("inert", "");
  pauseGameplay();
  resumeButton.focus();
}

function resumeGame() {
  if (!pauseMenuOpen) {
    return;
  }

  pauseMenuOpen = false;
  pauseOverlay.classList.remove("is-visible");
  pauseOverlay.setAttribute("aria-hidden", "true");
  pauseOverlay.setAttribute("inert", "");
  document.querySelector(".game-shell").removeAttribute("inert");
  gamePaused = document.hidden || !document.hasFocus();
  previousTimestamp = 0;
  updateGameStateHud();

  if (!gamePaused) {
    canvas.focus({ preventScroll: true });
    requestGameFrame();
  }
}

function restartGame() {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (messageTimeoutId !== null) {
    window.clearTimeout(messageTimeoutId);
    messageTimeoutId = null;
  }
  if (energyEffectTimeoutId !== null) {
    window.clearTimeout(energyEffectTimeoutId);
    energyEffectTimeoutId = null;
  }

  bridges.length = 0;
  resetShiftingIslands();
  configureLevelLayout();
  platforms.length = 0;
  platforms.push(...activeIslandPlatforms);
  effectParticles.length = 0;
  visitedIslands.clear();
  visitedIslands.add(startingIsland);
  pressedKeys.clear();
  clearTouchInputs();
  spellEnergy = maxSpellEnergy;
  health = maxHealth;
  score = 0;
  bridgesCreated = 0;
  player.x = startingPosition.x;
  player.y = startingPosition.y;
  player.velocityY = 0;
  player.grounded = true;
  respawnTimeRemaining = 0;
  fallHandled = false;
  gameOver = false;
  gameWon = false;
  gameTimedOut = false;
  gameStarted = true;
  gameTime = 0;
  levelTimeRemaining = levelDefinitions[currentLevel - 1].timeLimit || 0;
  levelTimerWarningShown = false;
  previousTimestamp = 0;
  pauseMenuOpen = false;
  gamePaused = document.hidden || !document.hasFocus();

  energyCard.classList.remove("is-consuming");
  gameMessage.classList.remove("is-visible");
  gameMessage.textContent = "";
  nextLevelButton.hidden = true;
  pauseOverlay.classList.remove("is-visible");
  pauseOverlay.setAttribute("aria-hidden", "true");
  pauseOverlay.setAttribute("inert", "");
  resultOverlay.classList.remove("is-visible");
  resultOverlay.setAttribute("aria-hidden", "true");
  resultOverlay.setAttribute("inert", "");
  document.querySelector(".game-shell").removeAttribute("inert");
  updateLevelLabel();
  updateLevelTimerHud();
  updateTutorialHint(currentLevel === 1 ? "move" : "");
  updateEnergyHud();
  updateHealthHud();
  updateScoreHud();
  updateBridgeHud();
  updateGameStateHud();
  resizeCanvas();

  if (!gamePaused) {
    canvas.focus({ preventScroll: true });
    requestGameFrame();
  }
}

function loadBestScore() {
  try {
    const storedScore = window.localStorage.getItem(bestScoreStorageKey);
    const parsedScore = Number(storedScore);
    if (
      storedScore !== null &&
      Number.isSafeInteger(parsedScore) &&
      parsedScore >= 0
    ) {
      bestScore = parsedScore;
    }
  } catch (error) {
    console.error("Unable to load the best score from local storage.", error);
  }
}

function saveBestScore() {
  try {
    window.localStorage.setItem(bestScoreStorageKey, String(bestScore));
  } catch (error) {
    console.error("Unable to save the best score to local storage.", error);
  }
}

function loadUnlockedLevel() {
  try {
    const storedLevel = window.localStorage.getItem(unlockedLevelStorageKey);
    const parsedLevel = Number(storedLevel);
    if (
      storedLevel !== null &&
      Number.isSafeInteger(parsedLevel) &&
      parsedLevel >= 1 &&
      parsedLevel <= levelDefinitions.length
    ) {
      highestUnlockedLevel = parsedLevel;
    }
  } catch (error) {
    console.error("Unable to load unlocked levels from local storage.", error);
  }
}

function saveUnlockedLevel() {
  try {
    window.localStorage.setItem(
      unlockedLevelStorageKey,
      String(highestUnlockedLevel)
    );
  } catch (error) {
    console.error("Unable to save unlocked levels to local storage.", error);
  }
}

function unlockFollowingLevel() {
  if (
    currentLevel < levelDefinitions.length &&
    highestUnlockedLevel < currentLevel + 1
  ) {
    highestUnlockedLevel = currentLevel + 1;
    saveUnlockedLevel();
  }
  updateLevelCards();
}

function awardReachedIsland() {
  if (!player.grounded || gameOver) {
    return;
  }

  const playerBounds = getPlayerBounds();
  const reachedIsland = activeIslandPlatforms.find(function (island) {
    if (!platforms.includes(island)) {
      return false;
    }
    const islandBounds = getPlatformBounds(island);
    return (
      Math.abs(player.y - island.y) < 1 &&
      playerBounds.left < islandBounds.right &&
      playerBounds.right > islandBounds.left
    );
  });

  if (!reachedIsland) {
    return;
  }

  const reachedFinalIsland = reachedIsland === finalIsland;
  if (!visitedIslands.has(reachedIsland)) {
    visitedIslands.add(reachedIsland);
    score += pointsPerIsland;
    if (reachedFinalIsland) {
      score += finalIslandBonus;
    }

    if (score > bestScore) {
      bestScore = score;
      saveBestScore();
    }
    updateScoreHud();
  }

  if (
    currentLevel === 1 &&
    reachedIsland === trainingIsland &&
    tutorialStep !== "bridge" &&
    tutorialStep !== "portal"
  ) {
    updateTutorialHint("bridge");
  }

  const reachedPortal = Math.abs(player.x - finalPortalX) <= finalPortalRadius;
  if (reachedFinalIsland && reachedPortal) {
    updateTutorialHint("");
    finishGame("victory");
  }
}

function finishGame(outcome) {
  if (gameOver) {
    return;
  }

  gameOver = true;
  gameWon = outcome === "victory";
  gameTimedOut = outcome === "timeout";
  gamePaused = true;
  pauseMenuOpen = false;
  pressedKeys.clear();
  clearTouchInputs();

  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (messageTimeoutId !== null) {
    window.clearTimeout(messageTimeoutId);
    messageTimeoutId = null;
  }

  gameMessage.classList.remove("is-visible");
  gameMessage.textContent = "";
  updateTutorialHint("");
  pauseOverlay.classList.remove("is-visible");
  pauseOverlay.setAttribute("aria-hidden", "true");
  pauseOverlay.setAttribute("inert", "");
  document.querySelector(".game-shell").setAttribute("inert", "");

  resultCard.dataset.outcome = gameWon
    ? "victory"
    : gameTimedOut && currentLevel !== 3 ? "timeout" : "game-over";
  resultTitle.textContent = gameWon
    ? currentLevel === 1
      ? "LEVEL 1 COMPLETED!"
      : currentLevel === 3 ? "LEVEL 3 COMPLETED!" : "VICTORY!"
    : gameTimedOut && currentLevel !== 3 ? "TIME UP!" : "GAME OVER";
  if (gameWon) {
    unlockFollowingLevel();
    const nextLevel = levelDefinitions[currentLevel];
    nextLevelButton.hidden = !nextLevel;
    if (nextLevel) {
      nextLevelButton.textContent = `PLAY LEVEL ${nextLevel.number}`;
      resultDescription.textContent =
        `You completed ${levelDefinitions[currentLevel - 1].title}. ${nextLevel.title} is now unlocked.`;
    } else {
      resultDescription.textContent =
        "You completed every challenge and brought light to the Starfall Isles.";
    }
  } else if (gameTimedOut) {
    nextLevelButton.hidden = true;
    resultDescription.textContent = currentLevel === 3
      ? "The 120-second challenge has ended. Restart and try again!"
      : "The 90-second challenge has ended. Restart and try again!";
  } else {
    nextLevelButton.hidden = true;
    resultDescription.textContent =
      "Your journey ends here. The Starfall Isles await another attempt.";
  }
  resultScoreValue.textContent = formatScore(score);
  resultBestScoreValue.textContent = formatScore(bestScore);
  resultOverlay.classList.add("is-visible");
  resultOverlay.setAttribute("aria-hidden", "false");
  resultOverlay.removeAttribute("inert");
  updateGameStateHud();
  playSoundEffect(gameWon ? "win" : "lose");
  resultRestartButton.focus();
}

function handlePlayerFall() {
  if (fallHandled || gameOver) {
    return;
  }

  fallHandled = true;
  health = Math.max(0, health - 1);
  updateHealthHud();
  pressedKeys.clear();
  clearTouchInputs();

  if (health === 0) {
    finishGame("game-over");
    return;
  }

  player.x = startingPosition.x;
  player.y = startingPosition.y;
  player.velocityY = 0;
  player.grounded = true;
  respawnTimeRemaining = respawnDuration;
  updateGameStateHud();
  showGameMessage("A heart was lost - returning to the starting isle");
}

function regenerateSpellEnergy(deltaTime) {
  if (gamePaused || spellEnergy >= maxSpellEnergy || deltaTime <= 0) {
    return;
  }

  const previousEnergy = spellEnergy;
  spellEnergy = Math.min(
    maxSpellEnergy,
    spellEnergy + spellEnergyRegenerationRate * deltaTime
  );
  if (spellEnergy !== previousEnergy) {
    updateEnergyHud();
  }
}

function showGameMessage(message) {
  gameMessage.textContent = message;
  gameMessage.classList.add("is-visible");

  if (messageTimeoutId !== null) {
    window.clearTimeout(messageTimeoutId);
  }

  messageTimeoutId = window.setTimeout(function () {
    gameMessage.classList.remove("is-visible");
    messageTimeoutId = null;
  }, 1800);
}

const wizardSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="96" height="128" viewBox="0 0 96 128">
    <defs>
      <linearGradient id="robe" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#df9cff"/>
        <stop offset="1" stop-color="#6846a7"/>
      </linearGradient>
      <linearGradient id="hat" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#7654bb"/>
        <stop offset="1" stop-color="#30264f"/>
      </linearGradient>
      <radialGradient id="orb">
        <stop stop-color="#fff5c7"/>
        <stop offset=".45" stop-color="#9bf1ff"/>
        <stop offset="1" stop-color="#9bf1ff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path d="M76 45v72" stroke="#d4b68e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="76" cy="40" r="13" fill="url(#orb)"/>
    <path d="M76 32v16M68 40h16" stroke="#f4edff" stroke-width="2" stroke-linecap="round"/>
    <path d="M37 69 21 116q25 12 50 0L58 69Z" fill="#49336e"/>
    <path d="M37 72q11-8 23 0l11 45q-22 8-44 0Z" fill="url(#robe)" stroke="#efc1ff" stroke-width="2"/>
    <path d="m47 76 5 0 4 43-12 0Z" fill="#453365"/>
    <path d="M34 87q13 8 29 1" fill="none" stroke="#f8d58a" stroke-width="4"/>
    <circle cx="51" cy="91" r="3" fill="#fff1b0"/>
    <path d="M36 116q-9 4-10 10h19l4-9M54 117l5 9h18q-3-7-12-10" fill="#292541"/>
    <path d="M39 59q-4 5-5 12l8 6 8-8-2-9Z" fill="#f3c7b5"/>
    <path d="M48 65q10-2 16 6l-5 8-11-3Z" fill="#c294ff"/>
    <ellipse cx="46" cy="58" rx="12" ry="14" fill="#f4cbb8"/>
    <path d="M35 58q0-16 13-16 11 0 12 13l-5-5-6 2-5-4-7 10Z" fill="#533c61"/>
    <circle cx="42" cy="59" r="1.2" fill="#302543"/>
    <circle cx="51" cy="59" r="1.2" fill="#302543"/>
    <path d="M44 65q3 2 6 0" fill="none" stroke="#bd7186" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M32 52q-4-13-3-28l10 7L52 9l8 18 12 12 1 11q-20-5-41 2Z" fill="url(#hat)" stroke="#c99dff" stroke-width="2" stroke-linejoin="round"/>
    <path d="M28 49q23-8 47 0l4 7q-25 9-54 0Z" fill="#382650" stroke="#d9b2ff" stroke-width="2"/>
    <path d="M36 45q16-4 31 0" fill="none" stroke="#f2c579" stroke-width="3"/>
    <path d="m51 27 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="#a5f4ff"/>
    <circle cx="26" cy="42" r="2" fill="#ffe59a"/>
    <circle cx="68" cy="32" r="2" fill="#a5f4ff"/>
  </svg>
`;

const wizardSprite = new Image();
wizardSprite.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(wizardSvg)}`;
wizardSprite.addEventListener("load", function () {
  if (prefersReducedMotion) {
    drawScene(0, gameTime);
  }
});

const particles = Array.from({ length: 42 }, (_, index) => ({
  x: (index * 239 + 37) % sceneWidth,
  y: 120 + ((index * 137 + 19) % 360),
  size: 1 + (index % 3) * 0.55,
  phase: index * 0.73,
  color: index % 3 === 0 ? "#ffc6ec" : index % 3 === 1 ? "#9deaff" : "#d6b3ff"
}));

function createBridgeParticles(bridge) {
  for (let index = 0; index < 24; index += 1) {
    const progress = (index + 0.5) / 24;
    const angle = index * 2.399963;
    const speed = 20 + (index % 5) * 7;
    effectParticles.push({
      x: bridge.startX + (bridge.endX - bridge.startX) * progress,
      y: bridge.startY + (bridge.endY - bridge.startY) * progress - 8,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - 10,
      createdAt: gameTime,
      duration: 0.65 + (index % 4) * 0.08,
      size: 1.5 + (index % 3),
      color: index % 2 === 0 ? "#a5f4ff" : "#ffd5ff"
    });
  }
}

function createPlatformDissolveParticles(platform) {
  for (let index = 0; index < 20; index += 1) {
    const progress = (index + 0.5) / 20;
    const angle = index * 2.399963;
    const speed = 24 + (index % 4) * 8;
    effectParticles.push({
      x: platform.x + platform.width * progress,
      y: platform.y + (index % 3) * 5,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - 14,
      createdAt: gameTime,
      duration: 0.55 + (index % 3) * 0.1,
      size: 2 + (index % 3),
      color: index % 2 === 0 ? "#c9a2ff" : "#a5f4ff"
    });
  }
}

function drawBackground(time) {
  const sky = context.createLinearGradient(0, 0, 0, sceneHeight);
  sky.addColorStop(0, "#11152d");
  sky.addColorStop(0.48, "#28264d");
  sky.addColorStop(0.78, "#514071");
  sky.addColorStop(1, "#22213e");
  context.fillStyle = sky;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  const horizon = context.createRadialGradient(495, 374, 20, 495, 374, 480);
  horizon.addColorStop(0, "rgba(214, 125, 201, 0.22)");
  horizon.addColorStop(1, "rgba(91, 83, 169, 0)");
  context.fillStyle = horizon;
  context.fillRect(0, 120, sceneWidth, 440);

  context.save();
  context.globalAlpha = 0.11 + Math.sin(time * 0.3) * 0.025;
  const aurora = context.createLinearGradient(0, 100, 0, 250);
  aurora.addColorStop(0, "rgba(107, 218, 255, 0)");
  aurora.addColorStop(0.5, "rgba(116, 196, 255, 0.5)");
  aurora.addColorStop(1, "rgba(207, 123, 255, 0)");
  context.fillStyle = aurora;
  context.beginPath();
  context.moveTo(0, 169);
  context.bezierCurveTo(190, 96, 330, 224, 505, 153);
  context.bezierCurveTo(692, 78, 829, 198, 1000, 120);
  context.lineTo(1000, 231);
  context.bezierCurveTo(800, 293, 650, 191, 493, 249);
  context.bezierCurveTo(313, 311, 171, 191, 0, 278);
  context.closePath();
  context.fill();
  context.restore();

  const moonGlow = context.createRadialGradient(747, 174, 8, 747, 174, 180);
  moonGlow.addColorStop(0, "rgba(204, 189, 255, 0.22)");
  moonGlow.addColorStop(1, "rgba(132, 112, 218, 0)");
  context.fillStyle = moonGlow;
  context.fillRect(560, 0, 380, 360);

  context.beginPath();
  context.arc(747, 174, 43, 0, Math.PI * 2);
  context.fillStyle = "#e3ddff";
  context.shadowColor = "rgba(200, 185, 255, 0.75)";
  context.shadowBlur = 32;
  context.fill();
  context.shadowBlur = 0;

  context.beginPath();
  context.arc(765, 160, 39, 0, Math.PI * 2);
  context.fillStyle = "#292547";
  context.fill();
}

function drawStars(time) {
  for (let index = 0; index < 92; index += 1) {
    const x = (index * 137 + 41) % sceneWidth;
    const y = (index * 79 + 23) % 315;
    const twinkle = 0.55 + Math.sin(time * 1.4 + index) * 0.3;
    const radius = index % 11 === 0 ? 1.8 : 0.8;

    context.globalAlpha = twinkle;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = index % 4 === 0 ? "#e7c7ff" : "#c5e9ff";
    context.fill();

    if (index % 11 === 0) {
      context.fillRect(x - 4, y - 0.5, 8, 1);
      context.fillRect(x - 0.5, y - 4, 1, 8);
    }
  }
  context.globalAlpha = 1;
}

function drawCloud(x, y, width, opacity, time, speed) {
  const drift = ((time * speed) % (sceneWidth + width)) - width / 2;
  const cloudX = (x + drift + sceneWidth + width) % (sceneWidth + width) - width / 2;

  context.save();
  context.globalAlpha = opacity;
  context.fillStyle = "#9c93c5";
  context.beginPath();
  context.ellipse(cloudX, y, width * 0.5, 13, 0, 0, Math.PI * 2);
  context.ellipse(cloudX - width * 0.2, y - 8, width * 0.25, 16, 0, 0, Math.PI * 2);
  context.ellipse(cloudX + width * 0.16, y - 6, width * 0.29, 19, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawIsland(x, y, width, height, topColor) {
  context.save();
  context.shadowColor = "rgba(152, 114, 255, 0.38)";
  context.shadowBlur = 20;

  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + width, y);
  context.lineTo(x + width * 0.86, y + height * 0.28);
  context.lineTo(x + width * 0.65, y + height * 0.62);
  context.lineTo(x + width * 0.46, y + height);
  context.lineTo(x + width * 0.27, y + height * 0.65);
  context.lineTo(x + width * 0.1, y + height * 0.34);
  context.closePath();

  const rock = context.createLinearGradient(0, y, 0, y + height);
  rock.addColorStop(0, "#554768");
  rock.addColorStop(0.45, "#39334f");
  rock.addColorStop(1, "#1a1b31");
  context.fillStyle = rock;
  context.fill();
  context.shadowBlur = 0;

  context.save();
  context.clip();
  for (let index = 0; index < 11; index += 1) {
    const stoneX = x + ((index * 71 + 24) % Math.max(width, 1));
    const stoneY = y + 17 + ((index * 29 + 10) % Math.max(height - 16, 1));
    context.strokeStyle = index % 2 === 0
      ? "rgba(198, 180, 226, 0.2)"
      : "rgba(13, 15, 34, 0.3)";
    context.lineWidth = index % 3 === 0 ? 2 : 1;
    context.beginPath();
    context.moveTo(stoneX, stoneY);
    context.lineTo(stoneX + 9 + (index % 4) * 3, stoneY - 3);
    context.lineTo(stoneX + 15 + (index % 3) * 2, stoneY + 2);
    context.stroke();
  }
  context.restore();

  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width * 0.5, y - 15, x + width, y);
  context.quadraticCurveTo(x + width * 0.52, y + 16, x, y);
  context.closePath();
  context.fillStyle = topColor;
  context.fill();

  context.save();
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width * 0.5, y - 15, x + width, y);
  context.quadraticCurveTo(x + width * 0.52, y + 16, x, y);
  context.closePath();
  context.clip();

  const grass = context.createLinearGradient(0, y - 10, 0, y + 11);
  grass.addColorStop(0, "rgba(180, 255, 215, 0.45)");
  grass.addColorStop(1, "rgba(71, 139, 128, 0.08)");
  context.fillStyle = grass;
  context.fillRect(x, y - 15, width, 27);

  for (let index = 0; index < 15; index += 1) {
    const tuftX = x + 9 + index * (width - 18) / 14;
    const edgeDistance = Math.abs(tuftX - (x + width / 2)) / (width / 2);
    const tuftY = y - 10 * (1 - edgeDistance) + 1;
    context.strokeStyle = index % 2 === 0 ? "#b4f1c5" : "#88d6ac";
    context.lineWidth = 1.3;
    context.beginPath();
    context.moveTo(tuftX, tuftY + 4);
    context.lineTo(tuftX - 2, tuftY);
    context.moveTo(tuftX, tuftY + 4);
    context.lineTo(tuftX + 2, tuftY - 1);
    context.stroke();
  }
  context.restore();
  context.restore();
}

function drawPlatform(x, y, width) {
  context.save();
  context.shadowColor = "rgba(112, 213, 255, 0.72)";
  context.shadowBlur = 15;
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width / 2, y - 10, x + width, y);
  context.lineTo(x + width - 8, y + 15);
  context.lineTo(x + 8, y + 15);
  context.closePath();

  const stone = context.createLinearGradient(0, y, 0, y + 16);
  stone.addColorStop(0, "#9feaff");
  stone.addColorStop(0.34, "#7187da");
  stone.addColorStop(1, "#393857");
  context.fillStyle = stone;
  context.fill();
  context.restore();

  context.save();
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width / 2, y - 10, x + width, y);
  context.lineTo(x + width - 8, y + 15);
  context.lineTo(x + 8, y + 15);
  context.closePath();
  context.clip();

  context.strokeStyle = "rgba(37, 43, 78, 0.62)";
  context.lineWidth = 1.2;
  context.beginPath();
  context.moveTo(x + width * 0.38, y + 7);
  context.lineTo(x + width * 0.45, y + 11);
  context.lineTo(x + width * 0.42, y + 15);
  context.moveTo(x + width * 0.72, y + 4);
  context.lineTo(x + width * 0.66, y + 9);
  context.stroke();

  context.strokeStyle = "rgba(196, 255, 211, 0.9)";
  context.lineWidth = 1.4;
  for (let index = 0; index < 4; index += 1) {
    const grassX = x + 8 + index * (width - 16) / 3;
    context.beginPath();
    context.moveTo(grassX, y + 2);
    context.lineTo(grassX - 2, y - 3);
    context.moveTo(grassX, y + 2);
    context.lineTo(grassX + 2, y - 4);
    context.stroke();
  }
  context.restore();
}

function drawBridgeSparkle(x, y, size, opacity) {
  context.save();
  context.globalAlpha = opacity;
  context.fillStyle = "#f4d8ff";
  context.shadowColor = "#d4a0ff";
  context.shadowBlur = 12;
  context.beginPath();
  context.moveTo(x, y - size);
  context.lineTo(x + size * 0.35, y - size * 0.35);
  context.lineTo(x + size, y);
  context.lineTo(x + size * 0.35, y + size * 0.35);
  context.lineTo(x, y + size);
  context.lineTo(x - size * 0.35, y + size * 0.35);
  context.lineTo(x - size, y);
  context.lineTo(x - size * 0.35, y - size * 0.35);
  context.closePath();
  context.fill();
  context.restore();
}

function drawBridge(bridge, time, effectTime) {
  const timeRemaining = bridge.expiresAt - effectTime;
  const fade = Math.max(0, Math.min(1, timeRemaining / bridgeFadeDuration));
  const glow = context.createLinearGradient(
    bridge.startX,
    bridge.startY,
    bridge.endX,
    bridge.endY
  );
  glow.addColorStop(0, "rgba(198, 129, 255, 0.8)");
  glow.addColorStop(0.5, "rgba(133, 211, 255, 0.9)");
  glow.addColorStop(1, "rgba(232, 150, 255, 0.8)");

  context.save();
  context.strokeStyle = glow;
  context.globalAlpha = fade * (0.85 + Math.sin(time * 4) * 0.15);
  context.lineWidth = 5;
  context.shadowColor = "#ba78ff";
  context.shadowBlur = 18;
  context.beginPath();
  context.moveTo(bridge.startX, bridge.startY - 3);
  context.quadraticCurveTo(
    (bridge.startX + bridge.endX) / 2,
    (bridge.startY + bridge.endY) / 2 - 10,
    bridge.endX,
    bridge.endY - 3
  );
  context.stroke();
  context.restore();

  context.save();
  context.globalAlpha = fade;
  for (const segment of bridge.platforms) {
    drawPlatform(segment.x, segment.y + 5, segment.width);
  }
  context.restore();

  const age = effectTime - bridge.createdAt;
  if (age >= 0 && age < 0.8) {
    const opacity = 1 - age / 0.8;
    for (let index = 0; index < 5; index += 1) {
      const progress = index / 4;
      const x = bridge.startX + (bridge.endX - bridge.startX) * progress;
      const y = bridge.startY + (bridge.endY - bridge.startY) * progress;
      const twinkle = 0.6 + Math.sin(age * 18 + index) * 0.4;
      drawBridgeSparkle(x, y - 4, 4 + twinkle * 3, opacity * twinkle * fade);
    }
  }

  if (timeRemaining <= bridgeFadeDuration) {
    const midpointX = (bridge.startX + bridge.endX) / 2;
    const midpointY = (bridge.startY + bridge.endY) / 2;
    const label = `${Math.ceil(timeRemaining)}s`;

    context.save();
    context.globalAlpha = fade;
    context.font = "12px Consolas, monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "rgba(19, 14, 39, 0.88)";
    context.fillRect(midpointX - 18, midpointY - 31, 36, 20);
    context.fillStyle = "#f4d8ff";
    context.shadowColor = "#d4a0ff";
    context.shadowBlur = 8;
    context.fillText(label, midpointX, midpointY - 21);
    context.restore();
  }
}

function drawTree(x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = "#342c4c";
  context.fillRect(-3, -28, 6, 32);
  context.fillStyle = "#5b497d";
  context.beginPath();
  context.moveTo(0, -72);
  context.lineTo(-19, -35);
  context.lineTo(19, -35);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(0, -56);
  context.lineTo(-24, -23);
  context.lineTo(24, -23);
  context.closePath();
  context.fillStyle = "#453765";
  context.fill();
  context.restore();
}

function drawPortal(time) {
  const pulse = prefersReducedMotion
    ? 0.5
    : 0.5 + (Math.sin(time * 3) + 1) * 0.2;
  const top = finalIsland.y - 78;
  const base = finalIsland.y + 2;
  const left = finalPortalX - 30;
  const right = finalPortalX + 30;

  context.save();
  context.shadowColor = "#8ff7ff";
  context.shadowBlur = 18 + pulse * 12;
  context.fillStyle = "rgba(91, 188, 255, 0.24)";
  context.strokeStyle = "#a9f5ff";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(left, base);
  context.lineTo(left, top + 31);
  context.quadraticCurveTo(left, top, finalPortalX, top);
  context.quadraticCurveTo(right, top, right, top + 31);
  context.lineTo(right, base);
  context.closePath();
  context.fill();
  context.stroke();

  context.shadowBlur = 0;
  context.strokeStyle = `rgba(222, 251, 255, ${0.55 + pulse * 0.35})`;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(left + 7, base);
  context.lineTo(left + 7, top + 32);
  context.quadraticCurveTo(left + 7, top + 8, finalPortalX, top + 8);
  context.quadraticCurveTo(right - 7, top + 8, right - 7, top + 32);
  context.lineTo(right - 7, base);
  context.stroke();
  context.restore();

  drawBridgeSparkle(finalPortalX, top + 21, 4 + pulse * 2, pulse);
}

function drawFallbackWizard() {
  context.fillStyle = "#423260";
  context.beginPath();
  context.moveTo(-20, -48);
  context.lineTo(-25, -2);
  context.quadraticCurveTo(0, 9, 25, -2);
  context.lineTo(18, -48);
  context.closePath();
  context.fill();

  const robe = context.createLinearGradient(-18, -48, 18, 0);
  robe.addColorStop(0, "#e5a5ff");
  robe.addColorStop(1, "#7954bd");
  context.fillStyle = robe;
  context.beginPath();
  context.moveTo(-13, -49);
  context.quadraticCurveTo(0, -56, 13, -49);
  context.lineTo(20, -3);
  context.quadraticCurveTo(0, 5, -20, -3);
  context.closePath();
  context.fill();

  context.strokeStyle = "#f4d28c";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-15, -29);
  context.quadraticCurveTo(0, -23, 16, -29);
  context.stroke();
  context.fillStyle = "#fff1b0";
  context.beginPath();
  context.arc(1, -28, 3, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#292541";
  context.fillRect(-18, -3, 13, 5);
  context.fillRect(6, -3, 13, 5);

  context.fillStyle = "#f1c8b7";
  context.beginPath();
  context.arc(0, -65, 12, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#533c61";
  context.beginPath();
  context.arc(0, -68, 13, Math.PI, Math.PI * 2);
  context.lineTo(12, -63);
  context.lineTo(-12, -63);
  context.closePath();
  context.fill();

  context.fillStyle = "#7654bb";
  context.beginPath();
  context.moveTo(-15, -71);
  context.lineTo(-12, -94);
  context.lineTo(-5, -88);
  context.lineTo(4, -110);
  context.lineTo(11, -88);
  context.lineTo(20, -77);
  context.lineTo(21, -71);
  context.closePath();
  context.fill();
  context.fillStyle = "#382650";
  context.beginPath();
  context.ellipse(2, -71, 23, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#d9b2ff";
  context.lineWidth = 2;
  context.stroke();

  context.strokeStyle = "#d4b68e";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(25, -2);
  context.lineTo(25, -78);
  context.stroke();
  context.fillStyle = "#9bf1ff";
  context.shadowColor = "#9bf1ff";
  context.shadowBlur = 12;
  context.beginPath();
  context.arc(25, -84, 5, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
}

function drawPlayer(time) {
  const x = Math.max(player.width / 2, Math.min(sceneWidth - player.width / 2, player.x));
  const groundY = player.y;
  const bob = player.grounded ? Math.sin(time * 2.2) * 2 : 0;
  const left = x - player.width / 2;
  const top = groundY - player.height + bob;
  const respawnProgress = respawnTimeRemaining > 0
    ? 1 - respawnTimeRemaining / respawnDuration
    : 1;
  const respawnScale = 0.88 + 0.12 * respawnProgress;

  context.save();
  context.globalAlpha = respawnProgress;
  context.translate(x, groundY + bob);
  context.scale(respawnScale, respawnScale);
  context.translate(-x, -(groundY + bob));
  context.shadowColor = "rgba(196, 146, 255, 0.9)";
  context.shadowBlur = 16;

  if (wizardSprite.complete && wizardSprite.naturalWidth > 0) {
    context.drawImage(wizardSprite, left, top, player.width, player.height);
  } else {
    context.translate(x, groundY + bob);
    context.scale(player.width / 72, player.height / 112);
    drawFallbackWizard();
  }

  context.restore();
}

function getPlayerBounds(x = player.x, y = player.y) {
  return {
    left: x - player.collisionWidth / 2,
    right: x + player.collisionWidth / 2,
    top: y - player.collisionHeight,
    bottom: y
  };
}

function getPlatformBounds(platform) {
  let bounds = platformBoundsCache.get(platform);
  if (bounds) {
    return bounds;
  }

  bounds = {
    left: platform.x,
    right: platform.x + platform.width,
    top: platform.y,
    bottom: platform.y + platform.height
  };
  platformBoundsCache.set(platform, bounds);
  return bounds;
}

function rectanglesOverlap(first, second) {
  return (
    first.left < second.right &&
    first.right > second.left &&
    first.top < second.bottom &&
    first.bottom > second.top
  );
}

function isPlayerSupported() {
  const playerBounds = getPlayerBounds();
  const isOnPlatform = platforms.some(function (platform) {
    const platformBounds = getPlatformBounds(platform);
    const overlapsHorizontally =
      playerBounds.left < platformBounds.right &&
      playerBounds.right > platformBounds.left;
    return overlapsHorizontally && Math.abs(playerBounds.bottom - platformBounds.top) < 1;
  });
  return isOnPlatform || player.y >= sceneHeight - 2;
}

function findNearbyPlatformSupport(maxVerticalDistance, bridgesOnly = false) {
  const playerBounds = getPlayerBounds();
  let closestPlatform = null;
  let closestDistance = maxVerticalDistance + 1;

  for (const platform of platforms) {
    if (bridgesOnly && !platform.isBridge) {
      continue;
    }

    const platformBounds = getPlatformBounds(platform);
    const overlapsHorizontally =
      playerBounds.left < platformBounds.right &&
      playerBounds.right > platformBounds.left;
    const verticalDistance = Math.abs(player.y - platformBounds.top);

    if (
      overlapsHorizontally &&
      verticalDistance <= maxVerticalDistance &&
      verticalDistance < closestDistance
    ) {
      closestPlatform = platform;
      closestDistance = verticalDistance;
    }
  }

  return closestPlatform;
}

function findBridgeConnection(origin) {
  let bestConnection = null;

  for (const candidate of activeIslandPlatforms) {
    if (candidate === origin || !platforms.includes(candidate)) {
      continue;
    }
    if (currentLevel === 3) {
      const originRouteIndex = levelThreeBridgeRoute.indexOf(origin);
      const candidateRouteIndex = levelThreeBridgeRoute.indexOf(candidate);
      if (
        originRouteIndex === -1 ||
        candidateRouteIndex === -1 ||
        Math.abs(originRouteIndex - candidateRouteIndex) !== 1
      ) {
        continue;
      }
    }

    const leftIsland = origin.x < candidate.x ? origin : candidate;
    const rightIsland = origin.x < candidate.x ? candidate : origin;
    const gap = rightIsland.x - (leftIsland.x + leftIsland.width);
    const heightDifference = Math.abs(leftIsland.y - rightIsland.y);

    if (
      gap < 24 ||
      gap > maximumBridgeGap ||
      heightDifference > maximumBridgeHeightDifference ||
      heightDifference / gap > maximumBridgeSlope
    ) {
      continue;
    }

    const alreadyConnected = bridges.some(function (bridge) {
      return bridge.leftIsland === leftIsland && bridge.rightIsland === rightIsland;
    });
    if (alreadyConnected) {
      continue;
    }

    const distance = Math.hypot(gap, heightDifference);
    if (!bestConnection || distance < bestConnection.distance) {
      bestConnection = { leftIsland, rightIsland, gap, distance };
    }
  }

  return bestConnection;
}

function removeExpiredBridges(time) {
  let removedBridge = false;

  for (let bridgeIndex = bridges.length - 1; bridgeIndex >= 0; bridgeIndex -= 1) {
    const bridge = bridges[bridgeIndex];
    if (time < bridge.expiresAt) {
      continue;
    }

    for (const segment of bridge.platforms) {
      const platformIndex = platforms.indexOf(segment);
      if (platformIndex !== -1) {
        platforms.splice(platformIndex, 1);
      }
    }
    if (currentLevel === 3) {
      createBridgeParticles(bridge);
    }
    bridges.splice(bridgeIndex, 1);
    playSoundEffect("expire");
    removedBridge = true;
  }

  return removedBridge;
}

function createMagicalBridge() {
  if (removeExpiredBridges(gameTime)) {
    requestGameFrame();
  }

  if (!player.grounded) {
    showGameMessage("Land on an island to weave a bridge.");
    return false;
  }

  const playerBounds = getPlayerBounds();
  const currentIsland = activeIslandPlatforms.find(function (island) {
    const islandBounds = getPlatformBounds(island);
    return (
      Math.abs(player.y - island.y) < 1 &&
      playerBounds.left < islandBounds.right &&
      playerBounds.right > islandBounds.left
    );
  });

  if (!currentIsland) {
    showGameMessage("Stand on an island to weave a bridge.");
    return false;
  }

  if (currentLevel === 1 && currentIsland !== trainingIsland) {
    showGameMessage(
      tutorialStep === "move" || tutorialStep === "jump"
        ? "Jump to the floating island before weaving a bridge."
        : "Stand on the floating island to create your bridge."
    );
    return false;
  }

  if (
    currentLevel === 1 &&
    tutorialStep !== "bridge" &&
    tutorialStep !== "portal"
  ) {
    showGameMessage("Reach the floating island first.");
    return false;
  }

  const connection = findBridgeConnection(currentIsland);
  if (!connection) {
    showGameMessage("No suitable island nearby.");
    return false;
  }

  const energyCost = Math.max(10, Math.ceil(connection.distance / 12));
  if (spellEnergy < energyCost) {
    showGameMessage(`Not enough energy. Need ${energyCost}.`);
    return false;
  }

  const { leftIsland, rightIsland, gap } = connection;
  const heightDifference = Math.abs(leftIsland.y - rightIsland.y);
  const segmentCount = Math.max(
    3,
    Math.ceil(gap / 48),
    Math.ceil(heightDifference / 5)
  );
  const segmentSpacing = gap / segmentCount;
  const bridge = {
    leftIsland,
    rightIsland,
    startX: leftIsland.x + leftIsland.width,
    startY: leftIsland.y,
    endX: rightIsland.x,
    endY: rightIsland.y,
    createdAt: gameTime,
    expiresAt: gameTime + levelDefinitions[currentLevel - 1].bridgeLifetime,
    platforms: []
  };

  for (let index = 0; index < segmentCount; index += 1) {
    const progress = (index + 0.5) / segmentCount;
    bridge.platforms.push({
      x: bridge.startX + index * segmentSpacing,
      y: bridge.startY + (bridge.endY - bridge.startY) * progress,
      width: segmentSpacing + 1,
      height: 20,
      isBridge: true
    });
  }

  platforms.push(...bridge.platforms);
  bridges.push(bridge);
  createBridgeParticles(bridge);
  bridgesCreated += 1;
  updateBridgeHud();
  spellEnergy -= energyCost;
  updateEnergyHud();
  triggerEnergyConsumptionEffect();
  playSoundEffect("bridge");
  if (currentLevel === 1 && tutorialStep === "bridge") {
    updateTutorialHint("portal");
  }
  showGameMessage(`Bridge woven! -${energyCost} energy`);
  return true;
}

function resetShiftingIslands() {
  for (const motion of shiftingIslands) {
    motion.platform.x = motion.baseX;
    motion.platform.y = motion.baseY;
    platformBoundsCache.delete(motion.platform);
  }
}

function updateDisappearingPlatforms() {
  const warningStart =
    disappearingPlatformCycle -
    disappearingPlatformHiddenDuration -
    disappearingPlatformWarningDuration;
  const hiddenStart = warningStart + disappearingPlatformWarningDuration;

  for (const disappearing of disappearingPlatforms) {
    const phase =
      (gameTime + disappearing.phaseOffset) % disappearingPlatformCycle;
    const shouldBeHidden = phase >= hiddenStart;
    if (shouldBeHidden !== disappearing.hidden) {
      const platformIndex = platforms.indexOf(disappearing.platform);
      if (shouldBeHidden && platformIndex !== -1) {
        platforms.splice(platformIndex, 1);
      } else if (!shouldBeHidden && platformIndex === -1) {
        platforms.push(disappearing.platform);
      }
      platformBoundsCache.delete(disappearing.platform);
      createPlatformDissolveParticles(disappearing.platform);
      disappearing.hidden = shouldBeHidden;
    }

    disappearing.warning =
      !shouldBeHidden && phase >= warningStart;
    disappearing.warningTimeRemaining = disappearing.warning
      ? hiddenStart - phase
      : 0;
  }
}

function updateLevelMechanics() {
  if (currentLevel === 3) {
    updateDisappearingPlatforms();
    return;
  }
  if (currentLevel !== 2) {
    return;
  }

  const playerBounds = getPlayerBounds();
  const playerWasOnIsland = player.grounded && activeIslandPlatforms.some(function (island) {
    return (
      Math.abs(playerBounds.bottom - island.y) < 1 &&
      playerBounds.left < island.x + island.width &&
      playerBounds.right > island.x
    );
  });

  for (const motion of shiftingIslands) {
    const previousX = motion.platform.x;
    const previousY = motion.platform.y;
    const nextX = motion.baseX +
      Math.sin(gameTime * 0.6 + motion.horizontalPhase) * motion.amplitudeX;
    const nextY = motion.baseY + Math.sin(gameTime * 0.8 + motion.phase) * motion.amplitude;
    const playerWasOnPlatform =
      player.grounded &&
      Math.abs(playerBounds.bottom - previousY) < 1 &&
      playerBounds.left < previousX + motion.platform.width &&
      playerBounds.right > previousX;

    if (playerWasOnPlatform) {
      player.x += nextX - previousX;
      player.y += nextY - previousY;
    }

    if (motion.platform.x !== nextX || motion.platform.y !== nextY) {
      motion.platform.x = nextX;
      motion.platform.y = nextY;
      platformBoundsCache.delete(motion.platform);
    }
  }

  for (const bridge of bridges) {
    bridge.startX = bridge.leftIsland.x + bridge.leftIsland.width;
    bridge.endX = bridge.rightIsland.x;
    bridge.startY = bridge.leftIsland.y;
    bridge.endY = bridge.rightIsland.y;
    const segmentCount = bridge.platforms.length;
    const segmentSpacing = (bridge.endX - bridge.startX) / segmentCount;
    for (let index = 0; index < segmentCount; index += 1) {
      const progress = (index + 0.5) / segmentCount;
      const segment = bridge.platforms[index];
      const previousX = segment.x;
      const previousY = segment.y;
      const nextX = bridge.startX + index * segmentSpacing;
      const nextY = bridge.startY + (bridge.endY - bridge.startY) * progress;
      const nextWidth = segmentSpacing + 1;
      const playerWasOnSegment =
        player.grounded &&
        !playerWasOnIsland &&
        Math.abs(playerBounds.bottom - previousY) < 1 &&
        playerBounds.left < previousX + segment.width &&
        playerBounds.right > previousX;

      if (playerWasOnSegment) {
        player.x += nextX - previousX;
        player.y += nextY - previousY;
      }

      if (
        segment.x !== nextX ||
        segment.y !== nextY ||
        segment.width !== nextWidth
      ) {
        segment.x = nextX;
        segment.y = nextY;
        segment.width = nextWidth;
        platformBoundsCache.delete(segment);
      }
    }
  }
}

function updatePlayer(deltaTime) {
  if (gameOver) {
    return;
  }

  if (respawnTimeRemaining > 0) {
    respawnTimeRemaining = Math.max(0, respawnTimeRemaining - deltaTime);
    if (respawnTimeRemaining === 0) {
      fallHandled = false;
      updateGameStateHud();
    }
    return;
  }

  const movingLeft =
    pressedKeys.has("arrowleft") ||
    pressedKeys.has("a") ||
    isTouchActionActive("left");
  const movingRight =
    pressedKeys.has("arrowright") ||
    pressedKeys.has("d") ||
    isTouchActionActive("right");
  const direction = (movingRight ? 1 : 0) - (movingLeft ? 1 : 0);
  const previousBounds = getPlayerBounds();

  player.x += direction * player.speed * deltaTime;
  player.x = Math.max(
    player.width / 2,
    Math.min(sceneWidth - player.width / 2, player.x)
  );

  const nearbyBridgeSupport = player.grounded
    ? findNearbyPlatformSupport(maximumStepHeight, true)
    : null;
  let playerBounds = getPlayerBounds();
  for (const platform of platforms) {
    const platformBounds = getPlatformBounds(platform);
    if (!rectanglesOverlap(playerBounds, platformBounds)) {
      continue;
    }

    if (player.grounded && nearbyBridgeSupport) {
      const bridgeSupportBounds = getPlatformBounds(nearbyBridgeSupport);
      if (
        platform.isBridge ||
        Math.abs(platformBounds.top - bridgeSupportBounds.top) <= maximumStepHeight
      ) {
        continue;
      }
    }

    if (direction > 0 && previousBounds.right <= platformBounds.left) {
      player.x = platformBounds.left - player.collisionWidth / 2;
    } else if (direction < 0 && previousBounds.left >= platformBounds.right) {
      player.x = platformBounds.right + player.collisionWidth / 2;
    }
    playerBounds = getPlayerBounds();
  }

  player.x = Math.max(
    player.width / 2,
    Math.min(sceneWidth - player.width / 2, player.x)
  );

  if (player.grounded) {
    const support = findNearbyPlatformSupport(maximumStepHeight);
    if (support) {
      player.y = support.y;
      player.velocityY = 0;
    }
  }

  if (player.grounded && !isPlayerSupported()) {
    player.grounded = false;
  }

  if (!player.grounded) {
    player.velocityY += gravity * deltaTime;
    player.y += player.velocityY * deltaTime;

    playerBounds = getPlayerBounds();
    let verticalCollision = null;

    if (player.velocityY >= 0) {
      for (const platform of platforms) {
        const platformBounds = getPlatformBounds(platform);
        const overlapsHorizontally =
          playerBounds.left < platformBounds.right &&
          playerBounds.right > platformBounds.left;
        const crossedTop =
          previousBounds.bottom <= platformBounds.top &&
          playerBounds.bottom >= platformBounds.top;

        if (
          overlapsHorizontally &&
          crossedTop &&
          (!verticalCollision || platformBounds.top < verticalCollision.top)
        ) {
          verticalCollision = platformBounds;
        }
      }

      if (verticalCollision) {
        player.y = verticalCollision.top;
        player.velocityY = 0;
        player.grounded = true;
      }
    } else {
      for (const platform of platforms) {
        const platformBounds = getPlatformBounds(platform);
        const overlapsHorizontally =
          playerBounds.left < platformBounds.right &&
          playerBounds.right > platformBounds.left;
        const crossedBottom =
          previousBounds.top >= platformBounds.bottom &&
          playerBounds.top <= platformBounds.bottom;

        if (
          overlapsHorizontally &&
          crossedBottom &&
          (!verticalCollision || platformBounds.bottom > verticalCollision.bottom)
        ) {
          verticalCollision = platformBounds;
        }
      }

      if (verticalCollision) {
        player.y = verticalCollision.bottom + player.collisionHeight;
        player.velocityY = 0;
      }
    }

    if (!verticalCollision) {
      for (const platform of platforms) {
        const platformBounds = getPlatformBounds(platform);
        if (!rectanglesOverlap(playerBounds, platformBounds)) {
          continue;
        }

        const overlapLeft = playerBounds.right - platformBounds.left;
        const overlapRight = platformBounds.right - playerBounds.left;
        const overlapTop = playerBounds.bottom - platformBounds.top;
        const overlapBottom = platformBounds.bottom - playerBounds.top;
        const horizontalOverlap = Math.min(overlapLeft, overlapRight);
        const verticalOverlap = Math.min(overlapTop, overlapBottom);

        if (verticalOverlap < horizontalOverlap) {
          if (player.velocityY >= 0) {
            player.y = platformBounds.top;
            player.grounded = true;
          } else {
            player.y = platformBounds.bottom + player.collisionHeight;
            player.grounded = false;
          }
          player.velocityY = 0;
        } else {
          const platformCenter = (platformBounds.left + platformBounds.right) / 2;
          player.x = player.x < platformCenter
            ? platformBounds.left - player.collisionWidth / 2
            : platformBounds.right + player.collisionWidth / 2;
        }

        playerBounds = getPlayerBounds();
      }
    }

  }

  if (player.y - player.collisionHeight > sceneHeight) {
    handlePlayerFall();
  }

  awardReachedIsland();
}

function drawParticles(time) {
  for (const particle of particles) {
    const drift = Math.sin(time * 0.45 + particle.phase) * 9;
    const float = Math.sin(time * 1.2 + particle.phase) * 8;
    const glow = 0.45 + (Math.sin(time * 2 + particle.phase) + 1) * 0.25;

    context.save();
    context.globalAlpha = glow;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 11;
    context.beginPath();
    context.arc(particle.x + drift, particle.y + float, particle.size, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function drawEffectParticles(time) {
  for (let index = effectParticles.length - 1; index >= 0; index -= 1) {
    const particle = effectParticles[index];
    const age = time - particle.createdAt;
    if (age >= particle.duration) {
      effectParticles.splice(index, 1);
      continue;
    }

    const progress = age / particle.duration;
    context.save();
    context.globalAlpha = 1 - progress;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 12;
    context.beginPath();
    context.arc(
      particle.x + particle.velocityX * age,
      particle.y + particle.velocityY * age,
      particle.size * (1 - progress * 0.45),
      0,
      Math.PI * 2
    );
    context.fill();
    context.restore();
  }
}

function drawPlayerSparkles(time) {
  for (let index = 0; index < 3; index += 1) {
    const angle = prefersReducedMotion
      ? index * Math.PI * 2 / 3
      : time * 1.8 + index * Math.PI * 2 / 3;
    const x = player.x + Math.cos(angle) * 42;
    const y = player.y - player.height * 0.55 + Math.sin(angle) * 34;
    const twinkle = prefersReducedMotion
      ? 0.65
      : 0.35 + (Math.sin(time * 5 + index) + 1) * 0.25;
    drawBridgeSparkle(x, y, 2 + twinkle, twinkle);
  }
}

function drawScene(time = 0, effectTime = time) {
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  drawBackground(time);
  drawStars(time);

  drawCloud(125, 278, 152, 0.2, time, 2.2);
  drawCloud(481, 236, 132, 0.16, time, 1.3);
  drawCloud(861, 298, 184, 0.2, time, 1.7);

  for (const island of activeIslandPlatforms) {
    const islandIndex = islandPlatforms.indexOf(island);
    const disappearing = currentLevel === 3
      ? disappearingPlatforms.find(function (entry) {
          return entry.platform === island;
        })
      : null;
    if (disappearing && disappearing.hidden) {
      continue;
    }

    if (disappearing && disappearing.warning) {
      context.save();
      context.globalAlpha = 0.72 + Math.sin(time * 10) * 0.18;
    }
    drawIsland(
      island.x,
      island.y + 7,
      island.width,
      island.height - 7,
      islandTopColors[islandIndex]
    );
    if (disappearing && disappearing.warning) {
      context.restore();

      const label = `FADING ${Math.ceil(disappearing.warningTimeRemaining)}s`;
      context.save();
      context.font = "700 10px Consolas, monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      const labelWidth = context.measureText(label).width + 16;
      context.fillStyle = "rgba(42, 25, 68, 0.9)";
      context.strokeStyle = "rgba(229, 199, 255, 0.8)";
      context.lineWidth = 1;
      context.fillRect(
        island.x + island.width / 2 - labelWidth / 2,
        island.y - 27,
        labelWidth,
        18
      );
      context.strokeRect(
        island.x + island.width / 2 - labelWidth / 2,
        island.y - 27,
        labelWidth,
        18
      );
      context.fillStyle = "#f4d8ff";
      context.fillText(
        label,
        island.x + island.width / 2,
        island.y - 18
      );
      context.restore();
    }
  }

  for (const bridge of bridges) {
    drawBridge(bridge, time, effectTime);
  }

  drawTree(83, startingIsland.y + 2, 0.78);
  drawTree(275, startingIsland.y + 2, 0.58);
  drawTree(finalIsland.x + 72, finalIsland.y + 3, 0.72);
  const mist = context.createLinearGradient(0, 420, 0, sceneHeight);
  mist.addColorStop(0, "rgba(135, 118, 207, 0)");
  mist.addColorStop(1, "rgba(106, 98, 160, 0.18)");
  context.fillStyle = mist;
  context.fillRect(0, 420, sceneWidth, sceneHeight - 420);

  if (currentLevel === 1) {
    drawTree(trainingIsland.x + 51, trainingIsland.y + 1, 0.37);
  } else {
    drawTree(islandPlatforms[1].x + 51, islandPlatforms[1].y + 1, 0.37);
    drawTree(islandPlatforms[3].x + 56, islandPlatforms[3].y, 0.4);
  }
  drawPortal(time);
  drawPlayer(time);
  drawPlayerSparkles(time);
  drawEffectParticles(effectTime);
  drawParticles(time);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(
    canvas.width / sceneWidth,
    0,
    0,
    canvas.height / sceneHeight,
    0,
    0
  );
  drawScene(prefersReducedMotion ? 0 : gameTime, gameTime);
}

function requestGameFrame() {
  if (gameStarted && !gamePaused && !gameOver && animationFrameId === null) {
    animationFrameId = window.requestAnimationFrame(animate);
  }
}

function pauseGameplay() {
  gamePaused = true;
  updateGameStateHud();
  pressedKeys.clear();
  clearTouchInputs();
  previousTimestamp = 0;

  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function resumeGameplay() {
  gamePaused = pauseMenuOpen || document.hidden || !document.hasFocus();
  previousTimestamp = 0;
  updateGameStateHud();

  if (!gamePaused && gameStarted) {
    requestGameFrame();
  }
}

function animate(timestamp) {
  animationFrameId = null;
  if (gamePaused || !gameStarted) {
    previousTimestamp = 0;
    return;
  }

  const deltaTime = previousTimestamp
    ? Math.min((timestamp - previousTimestamp) / 1000, 0.05)
    : 0;
  previousTimestamp = timestamp;
  gameTime += deltaTime;

  updateLevelMechanics();
  removeExpiredBridges(gameTime);
  updatePlayer(deltaTime);
  updateLevelTimer(deltaTime);
  if (gameOver) {
    return;
  }

  regenerateSpellEnergy(deltaTime);
  drawScene(prefersReducedMotion ? 0 : gameTime, gameTime);
  const bridgeEffectActive = bridges.some(function (bridge) {
    return gameTime - bridge.createdAt < 0.8;
  });

  if (
    !gameOver &&
    (
      !prefersReducedMotion ||
      pressedKeys.size > 0 ||
      hasTouchMovementInput() ||
      levelTimeRemaining > 0 ||
      !player.grounded ||
      spellEnergy < maxSpellEnergy ||
      bridges.length > 0 ||
      bridgeEffectActive ||
      respawnTimeRemaining > 0
    )
  ) {
    requestGameFrame();
  } else {
    previousTimestamp = 0;
  }
}

function jumpPlayer(shouldJump = true) {
  if (player.grounded && !isPlayerSupported()) {
    player.grounded = false;
  }

  if (shouldJump && player.grounded) {
    player.velocityY = -player.jumpSpeed;
    player.grounded = false;
    playSoundEffect("jump");
    if (currentLevel === 1 && tutorialStep === "move") {
      updateTutorialHint("jump");
    }
  }

  requestGameFrame();
}

function releaseTouchPointer(event) {
  activeTouchPointers.delete(event.pointerId);
}

touchControlButtons.forEach(function (button) {
  button.addEventListener("pointerdown", function (event) {
    if (
      event.button !== 0 ||
      !gameStarted ||
      gamePaused ||
      gameOver
    ) {
      return;
    }

    event.preventDefault();
    const action = button.dataset.touchAction;
    if (action === "left" || action === "right") {
      activeTouchPointers.set(event.pointerId, action);
      requestGameFrame();
      return;
    }

    if (action === "jump") {
      jumpPlayer();
    } else if (action === "bridge" && createMagicalBridge()) {
      requestGameFrame();
    }
  });
});

window.addEventListener("pointerup", releaseTouchPointer);
window.addEventListener("pointercancel", releaseTouchPointer);

window.addEventListener("keydown", function (event) {
  const key = event.key.toLowerCase();

  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }

  if (key === "p" || key === "escape") {
    if (!event.repeat && gameStarted && !gameOver) {
      event.preventDefault();
      if (pauseMenuOpen) {
        resumeGame();
      } else if (!gamePaused) {
        pauseGame();
      }
    }
    return;
  }

  if (!gameStarted || gamePaused || gameOver) {
    return;
  }

  if (jumpKeys.has(key) || event.code === "Space") {
    event.preventDefault();
    jumpPlayer(!event.repeat);
    return;
  }

  if (key === "e") {
    event.preventDefault();
    if (!event.repeat && createMagicalBridge()) {
      requestGameFrame();
    }
    return;
  }

  if (!movementKeys.has(key)) {
    return;
  }

  event.preventDefault();
  pressedKeys.add(key);
  requestGameFrame();
});

window.addEventListener("keyup", function (event) {
  pressedKeys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", pauseGameplay);
window.addEventListener("focus", resumeGameplay);
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    pauseGameplay();
  } else {
    resumeGameplay();
  }
});

soundToggle.addEventListener("click", function () {
  soundEnabled = !soundEnabled;
  updateSoundToggle();

  if (soundEnabled) {
    getAudioContext();
  }

  if (audioContext && audioMasterGain) {
    const now = audioContext.currentTime;
    audioMasterGain.gain.cancelScheduledValues(now);
    audioMasterGain.gain.setTargetAtTime(soundEnabled ? 0.32 : 0, now, 0.015);
  }
});

startButton.addEventListener("click", openLevelSelect);
backToTitleButton.addEventListener("click", returnToTitle);
levelPlayButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    startSelectedLevel(Number(button.dataset.levelPlay));
  });
});
resumeButton.addEventListener("click", resumeGame);
restartButton.addEventListener("click", restartGame);
nextLevelButton.addEventListener("click", function () {
  if (gameWon) {
    startSelectedLevel(currentLevel + 1);
  }
});
resultRestartButton.addEventListener("click", restartGame);
mainMenuButton.addEventListener("click", function () {
  window.location.reload();
});

window.addEventListener("resize", resizeCanvas);
updateEnergyHud();
updateHealthHud();
loadBestScore();
loadUnlockedLevel();
updateScoreHud();
updateBridgeHud();
updateGameStateHud();
updateLevelCards();
updateLevelLabel();
updateLevelTimerHud();
updateSoundToggle();
configureLevelLayout();
platforms.length = 0;
platforms.push(...activeIslandPlatforms);
resizeCanvas();
startButton.focus();

if (gameStarted && !gamePaused && !prefersReducedMotion) {
  requestGameFrame();
}
