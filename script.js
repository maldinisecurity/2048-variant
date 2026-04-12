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

let grid = createGrid();
let score = 0;
let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
let moves = 0;
let hasWon = false;
let gameOver = false;
let touchStart = null;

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
  grid[row][col] = Math.random() < 0.9 ? 2 : 4;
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

  for (let index = 0; index < compact.length; index += 1) {
    let value = compact[index];
    if (compact[index + 1] === value) {
      value *= 2;
      gained += value;
      index += 1;
    }
    result.push(value);
  }

  while (result.length < SIZE) {
    result.push(0);
  }

  return { line: result, gained };
}

function move(direction) {
  if (gameOver) {
    return;
  }

  const nextGrid = createGrid();
  let moved = false;
  let gained = 0;

  if (direction === "left" || direction === "right") {
    for (let row = 0; row < SIZE; row += 1) {
      const source = direction === "left" ? [...grid[row]] : [...grid[row]].reverse();
      const { line, gained: lineGain } = slideLine(source);
      const finalLine = direction === "left" ? line : line.reverse();
      if (finalLine.some((value, col) => value !== grid[row][col])) {
        moved = true;
      }
      nextGrid[row] = finalLine;
      gained += lineGain;
    }
  }

  if (direction === "up" || direction === "down") {
    for (let col = 0; col < SIZE; col += 1) {
      const source = [];
      for (let row = 0; row < SIZE; row += 1) {
        source.push(direction === "up" ? grid[row][col] : grid[SIZE - 1 - row][col]);
      }
      const { line, gained: lineGain } = slideLine(source);
      const finalLine = direction === "up" ? line : line.reverse();
      for (let row = 0; row < SIZE; row += 1) {
        const value = finalLine[row];
        if (value !== grid[row][col]) {
          moved = true;
        }
        nextGrid[row][col] = value;
      }
      gained += lineGain;
    }
  }

  if (!moved) {
    msgEl.textContent = "No shift there. Try another direction.";
    return;
  }

  grid = nextGrid;
  score += gained;
  moves += 1;
  syncBestScore();
  spawnTile();

  if (!hasWon && largestTile() >= 2048) {
    hasWon = true;
    msgEl.textContent = "2048 reached. Endless mode unlocked.";
  } else if (gained) {
    msgEl.textContent = `Merged for ${gained} points.`;
  } else {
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
