const SIZE = 4;
const STORAGE_KEY = "2048-variant-best-score";

const boardEl = document.getElementById("b");
const scoreValueEl = document.getElementById("scoreValue");
const bestValueEl = document.getElementById("bestValue");
const largestValueEl = document.getElementById("largestValue");
const movesValueEl = document.getElementById("movesValue");
const msgEl = document.getElementById("msg");
const restartBtn = document.getElementById("restartBtn");
const controlButtons = [...document.querySelectorAll("[data-dir]")];

const isEntryMenuOpen = () => document.body.classList.contains("entry-menu-open");

function injectEntryMenuStyles() {
  if (document.getElementById("entryMenuStyles")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "entryMenuStyles";
  style.textContent = `
    body.entry-menu-open {
      overflow: hidden;
    }

    .entry-shell {
      position: fixed;
      inset: 0;
      z-index: 120;
      display: grid;
      place-items: center;
      padding: 16px;
      padding-top: max(16px, env(safe-area-inset-top));
      padding-right: max(16px, env(safe-area-inset-right));
      padding-bottom: max(16px, env(safe-area-inset-bottom));
      padding-left: max(16px, env(safe-area-inset-left));
      background: rgba(2, 8, 23, 0.54);
      backdrop-filter: blur(16px);
      opacity: 1;
      visibility: visible;
      transition: opacity 220ms ease, visibility 220ms ease;
    }

    .entry-shell.is-hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .entry-shell::before,
    .entry-shell::after {
      content: "";
      position: absolute;
      width: clamp(180px, 28vw, 320px);
      aspect-ratio: 1;
      border-radius: 50%;
      filter: blur(10px);
      opacity: 0.22;
      animation: entryFloat 7s ease-in-out infinite;
    }

    .entry-shell::before {
      top: 8%;
      left: 6%;
      background: radial-gradient(circle, var(--accent, #38bdf8), transparent 62%);
    }

    .entry-shell::after {
      right: 8%;
      bottom: 6%;
      animation-delay: -3s;
      background: radial-gradient(circle, rgba(251, 191, 36, 0.9), transparent 62%);
    }

    .entry-panel {
      position: relative;
      width: min(540px, 100%);
      padding: clamp(20px, 4vw, 30px);
      border-radius: 30px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: linear-gradient(180deg, rgba(10, 18, 33, 0.96), rgba(4, 10, 20, 0.96));
      box-shadow: 0 30px 80px rgba(2, 8, 23, 0.46);
      overflow: hidden;
      animation: entryRise 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .entry-panel::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 120px;
      background: radial-gradient(circle at top, rgba(255, 255, 255, 0.12), transparent 70%);
      pointer-events: none;
    }

    .entry-screen {
      position: relative;
      z-index: 1;
      display: none;
      gap: 14px;
    }

    .entry-screen.is-active {
      display: grid;
      animation: entryCopy 0.24s ease;
    }

    .entry-kicker {
      margin: 0;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent, #38bdf8);
    }

    .entry-panel h2 {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.6rem);
      line-height: 1;
      color: var(--text, #f8fafc);
    }

    .entry-copy {
      margin: 0;
      color: var(--muted, #cbd5e1);
      font-weight: 700;
      line-height: 1.6;
    }

    .entry-guide {
      display: grid;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .entry-guide p {
      margin: 0;
      color: var(--muted, #cbd5e1);
      font-weight: 600;
      line-height: 1.55;
    }

    .entry-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 8px;
    }

    .entry-actions button {
      flex: 1 1 180px;
    }

    .entry-secondary {
      background: transparent !important;
      color: var(--text, #f8fafc) !important;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: none !important;
    }

    @media (max-width: 480px) {
      .entry-panel {
        border-radius: 24px;
        padding: 18px;
      }

      .entry-actions button {
        flex-basis: 100%;
      }
    }

    @keyframes entryFloat {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(-14px) scale(1.06); }
    }

    @keyframes entryRise {
      from { transform: translateY(24px) scale(0.98); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    @keyframes entryCopy {
      from { transform: translateY(10px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `;
  document.head.append(style);
}

function createEntryMenu({ title, kicker, description, tutorial, onStart }) {
  injectEntryMenuStyles();

  const shell = document.createElement("section");
  shell.className = "entry-shell is-hidden";
  shell.hidden = true;
  shell.innerHTML = `
    <article class="entry-panel" aria-label="${title} start screen">
      <section class="entry-screen is-active" data-entry-screen="home">
        <p class="entry-kicker">${kicker}</p>
        <h2>${title}</h2>
        <p class="entry-copy">${description}</p>
        <div class="entry-actions">
          <button type="button" data-entry-start>Start New Game</button>
          <button type="button" class="entry-secondary" data-entry-tutorial>Tutorial / Help</button>
        </div>
      </section>
      <section class="entry-screen" data-entry-screen="tutorial" hidden>
        <p class="entry-kicker">Tutorial</p>
        <h2>How To Play</h2>
        <div class="entry-guide">${tutorial.map((item) => `<p>${item}</p>`).join("")}</div>
        <div class="entry-actions">
          <button type="button" class="entry-secondary" data-entry-back>Back</button>
          <button type="button" data-entry-start>Start Game</button>
        </div>
      </section>
    </article>
  `;
  document.body.append(shell);

  const screens = [...shell.querySelectorAll(".entry-screen")];

  const showScreen = (name) => {
    screens.forEach((screen) => {
      const active = screen.dataset.entryScreen === name;
      screen.hidden = !active;
      screen.classList.toggle("is-active", active);
    });
  };

  const close = () => {
    shell.classList.add("is-hidden");
    document.body.classList.remove("entry-menu-open");
    window.setTimeout(() => {
      shell.hidden = true;
    }, 220);
  };

  const open = (screen = "home") => {
    showScreen(screen);
    shell.hidden = false;
    document.body.classList.add("entry-menu-open");
    requestAnimationFrame(() => {
      shell.classList.remove("is-hidden");
    });
  };

  shell.querySelectorAll("[data-entry-start]").forEach((button) => {
    button.addEventListener("click", () => {
      onStart();
      close();
    });
  });
  shell.querySelector("[data-entry-tutorial]").addEventListener("click", () => {
    showScreen("tutorial");
  });
  shell.querySelector("[data-entry-back]").addEventListener("click", () => {
    showScreen("home");
  });

  open();
}

let grid = createGrid();
let score = 0;
let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
let moves = 0;
let hasWon = false;
let gameOver = false;
let touchStart = null;
let comboStreak = 0;

function createGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function getEmptyCells() {
  const cells = [];
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (!grid[row][col]) {
        cells.push({ row, col });
      }
    }
  }
  return cells;
}

function spawnTile() {
  const emptyCells = getEmptyCells();
  if (!emptyCells.length) {
    return false;
  }

  const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const fourChance = Math.min(0.24, 0.1 + comboStreak * 0.025);
  grid[row][col] = Math.random() < fourChance ? 4 : 2;
  return true;
}

function largestTile() {
  return Math.max(...grid.flat());
}

function syncBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem(STORAGE_KEY, String(bestScore));
  }
}

function canMove() {
  if (getEmptyCells().length) {
    return true;
  }

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const value = grid[row][col];
      if (row + 1 < SIZE && grid[row + 1][col] === value) {
        return true;
      }
      if (col + 1 < SIZE && grid[row][col + 1] === value) {
        return true;
      }
    }
  }

  return false;
}

function slideLine(line) {
  const compact = line.filter(Boolean);
  const result = [];
  let gained = 0;
  let merges = 0;
  let biggestMerge = 0;

  for (let index = 0; index < compact.length; index += 1) {
    let value = compact[index];
    if (compact[index + 1] === value) {
      value *= 2;
      gained += value;
      merges += 1;
      biggestMerge = Math.max(biggestMerge, value);
      index += 1;
    }
    result.push(value);
  }

  while (result.length < SIZE) {
    result.push(0);
  }

  return { line: result, gained, merges, biggestMerge };
}

function move(direction) {
  if (gameOver) {
    return;
  }

  const nextGrid = createGrid();
  let moved = false;
  let gained = 0;
  let merges = 0;
  let biggestMerge = 0;

  if (direction === "left" || direction === "right") {
    for (let row = 0; row < SIZE; row += 1) {
      const source = direction === "left" ? [...grid[row]] : [...grid[row]].reverse();
      const { line, gained: lineGain, merges: lineMerges, biggestMerge: lineBiggest } = slideLine(source);
      const finalLine = direction === "left" ? line : line.reverse();
      if (finalLine.some((value, col) => value !== grid[row][col])) {
        moved = true;
      }
      nextGrid[row] = finalLine;
      gained += lineGain;
      merges += lineMerges;
      biggestMerge = Math.max(biggestMerge, lineBiggest);
    }
  }

  if (direction === "up" || direction === "down") {
    for (let col = 0; col < SIZE; col += 1) {
      const source = [];
      for (let row = 0; row < SIZE; row += 1) {
        source.push(direction === "up" ? grid[row][col] : grid[SIZE - 1 - row][col]);
      }
      const { line, gained: lineGain, merges: lineMerges, biggestMerge: lineBiggest } = slideLine(source);
      const finalLine = direction === "up" ? line : line.reverse();
      for (let row = 0; row < SIZE; row += 1) {
        const value = finalLine[row];
        if (value !== grid[row][col]) {
          moved = true;
        }
        nextGrid[row][col] = value;
      }
      gained += lineGain;
      merges += lineMerges;
      biggestMerge = Math.max(biggestMerge, lineBiggest);
    }
  }

  if (!moved) {
    msgEl.textContent = "No shift there. Try another direction.";
    return;
  }

  grid = nextGrid;
  comboStreak = merges ? comboStreak + merges : 0;
  const comboBonus = comboStreak > 2 ? Math.floor(gained * Math.min(0.5, comboStreak * 0.05)) : 0;
  score += gained + comboBonus;
  moves += 1;
  syncBestScore();
  spawnTile();

  if (!hasWon && largestTile() >= 2048) {
    hasWon = true;
    msgEl.textContent = "2048 reached. Endless mode unlocked.";
  } else if (gained) {
    msgEl.textContent =
      comboBonus > 0
        ? `Combo x${comboStreak}. ${gained} merge points + ${comboBonus} bonus.`
        : `Merged ${merges} tile${merges === 1 ? "" : "s"} for ${gained} points.`;
    boardEl.dataset.combo = String(comboStreak);
  } else {
    comboStreak = 0;
    boardEl.dataset.combo = "0";
    msgEl.textContent = "Board shifted.";
  }

  if (!canMove()) {
    gameOver = true;
    msgEl.textContent = "No moves left. Start a new run.";
  }

  render();
}

function tilePalette(value) {
  if (!value) {
    return {
      background: "linear-gradient(180deg, rgba(21, 30, 49, 0.92), rgba(10, 16, 28, 0.92))",
      color: "rgba(203, 213, 225, 0.26)",
    };
  }

  const hue = (Math.log2(value) * 28 + 16) % 360;
  const lightness = Math.max(34, 68 - Math.log2(value) * 3);
  return {
    background: `linear-gradient(180deg, hsl(${hue} 92% ${lightness + 8}%), hsl(${hue} 84% ${lightness}%))`,
    color: lightness > 52 ? "#03202a" : "#f8fafc",
  };
}

function render() {
  boardEl.innerHTML = "";

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const value = grid[row][col];
      const tile = document.createElement("div");
      const palette = tilePalette(value);
      tile.className = "tile";
      if (value && value === largestTile()) {
        tile.classList.add("peak");
      }
      if (value >= 1024) {
        tile.classList.add("elite");
      }
      tile.dataset.value = String(value);
      tile.style.background = palette.background;
      tile.style.color = palette.color;
      tile.textContent = value ? String(value) : "";
      boardEl.append(tile);
    }
  }

  scoreValueEl.textContent = String(score);
  bestValueEl.textContent = String(bestScore);
  largestValueEl.textContent = String(largestTile() || 0);
  movesValueEl.textContent = String(moves);
}

function startNewGame() {
  grid = createGrid();
  score = 0;
  moves = 0;
  comboStreak = 0;
  hasWon = false;
  gameOver = false;
  spawnTile();
  spawnTile();
  msgEl.textContent = "Swipe or use the D-pad to merge matching tiles.";
  render();
}

function handleDirectionInput(direction) {
  move(direction);
}

function handlePointerStart(event) {
  touchStart = { x: event.clientX, y: event.clientY };
}

function handlePointerEnd(event) {
  if (!touchStart) {
    return;
  }

  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  const threshold = 26;
  touchStart = null;

  if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
    return;
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    handleDirectionInput(dx > 0 ? "right" : "left");
  } else {
    handleDirectionInput(dy > 0 ? "down" : "up");
  }
}

addEventListener("keydown", (event) => {
  if (isEntryMenuOpen()) {
    return;
  }
  const directionMap = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    a: "left",
    d: "right",
    w: "up",
    s: "down",
  };
  const direction = directionMap[event.key];
  if (!direction) {
    return;
  }
  event.preventDefault();
  handleDirectionInput(direction);
});

restartBtn.addEventListener("click", startNewGame);
controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirectionInput(button.dataset.dir);
  });
});

boardEl.addEventListener("pointerdown", handlePointerStart);
boardEl.addEventListener("pointerup", handlePointerEnd);
boardEl.addEventListener("pointercancel", () => {
  touchStart = null;
});

startNewGame();
createEntryMenu({
  title: "2048 Variant",
  kicker: "Slide Puzzle",
  description: "Stack clean merges, protect your corner, and chase a higher peak tile every run.",
  tutorial: [
    "Slide the whole board with arrow keys, WASD, swipes, or the D-pad.",
    "Matching numbers merge into a single larger tile and add to your score.",
    "After each valid move, a new tile appears, so wasted moves fill the board quickly.",
    "Reach 2048 to hit the main milestone, then keep pushing in endless mode.",
  ],
  onStart: startNewGame,
});
