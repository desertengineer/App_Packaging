/* ==========================================================================
   ENBLOCKS 2026 — MAGIC BLOCK BLITZ ENGINE (VERIFIED & PATCHED)
   ========================================================================== */

const BOARD_SIZE = 9;
const MAX_ADVENTURE_LEVELS = 10;

const JEWEL_COLORS = [
  'linear-gradient(145deg, #ff6b81, #ee5253)', // Ruby Red
  'linear-gradient(145deg, #ffbe76, #f0932b)', // Amber Orange
  'linear-gradient(145deg, #ffeaa7, #fdcb6e)', // Topaz Gold
  'linear-gradient(145deg, #55efc4, #00b894)', // Emerald Green
  'linear-gradient(145deg, #74b9ff, #0984e3)', // Sapphire Blue
  'linear-gradient(145deg, #a29bfe, #6c5ce7)', // Amethyst Purple
  'linear-gradient(145deg, #fd79a8, #e84393)'  // Rose Quartz
];

const PIECE_SHAPES = [
  [[1]],
  [[1, 1]],
  [[1], [1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1], [1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0], [1, 0], [1, 1]],
  [[0, 1], [0, 1], [1, 1]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1, 1], [0, 0, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 1, 1]],
  [[1], [1], [1], [1]],
  [[1, 1, 1], [1, 1, 1], [1, 1, 1]]
];

const LEVEL_TARGETS =  new Array(1000, 2000, 3200, 4500, 6000, 7500, 9200, 11000, 13000, 15000);

const MOD_DEFINITIONS = [
  { id: 'classic', name: 'Classic Zen', icon: 'fa-infinity', desc: 'Endless jewel puzzle' },
  { id: 'blitz60', name: '60s Time Blitz', icon: 'fa-stopwatch', desc: 'Beat the 60s clock' },
  { id: 'ice', name: 'Frost Breaker', icon: 'fa-snowflake', desc: 'Shatter frozen tiles' },
  { id: 'bomb', name: 'Bomb Defusal', icon: 'fa-bomb', desc: 'Clear bombs before 0' }
];

let currentMode = 'classic';
let currentAdventureLevel = 1;
let currentScore = 0;
let highScore = 0;
let shufflesRemaining = 1;
let isGameEnded = false;
let isRescueModalOpen = false;
let timerInterval = null;
let timeLeft = 60;

let boardMeta = [];
let boardCells = [];
let dockPieces = [null, null, null];

// Drag State
let dragState = {
  active: false,
  slotIndex: -1,
  piece: null,
  ghostEl: null,
  isVs: false,
  hoverRow: -1,
  hoverCol: -1
};

// VS Robot State
let isVsMode = false;
let vsDifficulty = 'easy';
let vsPlayerScore = 0;
let vsRobotScore = 0;
let vsPlayerMeta = [];
let vsRobotMeta = [];
let vsPlayerCells = [];
let vsRobotCells = [];
let vsPlayerDock = [null, null, null];
let vsRobotDock = [null, null, null];
let robotTurnTimeout = null;

function createEmptyMeta() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ color: null, type: 'normal', timer: 0, iceHp: 0 }))
  );
}

function initBlockBlitzEngine() {
  highScore = AppState.bestScore || 0;
  currentAdventureLevel = AppState.level || 1;
  buildBoardDOM('game-board', boardCells);
  buildBoardDOM('vs-player-board', vsPlayerCells);
  buildBoardDOM('vs-robot-board', vsRobotCells);
  renderModsGrid();
  bindBlockBlitzSettingsSliders();
  bindGlobalPointerDragEvents();
}

function buildBoardDOM(boardId, cellCache) {
  const boardEl = document.getElementById(boardId);
  if (!boardEl) return;
  boardEl.innerHTML = '';
  cellCache.length = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    const rowArr = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;
      boardEl.appendChild(cell);
      rowArr.push(cell);
    }
    cellCache.push(rowArr);
  }
}

function renderBoard(boardEl, metaGrid, cellCache) {
  if (!boardEl || !cellCache.length) return;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = cellCache[r][c];
      const data = metaGrid[r][c];
      cell.innerHTML = '';
      cell.classList.remove('line-clear-preview');
      if (data && data.color) {
        const blk = document.createElement('div');
        blk.className = 'block';
        blk.style.background = data.color;
        if (data.type === 'ice') {
          blk.classList.add('block-ice');
          if (data.iceHp === 1) blk.classList.add('block-ice-cracked');
        } else if (data.type === 'bomb') {
          blk.classList.add('block-bomb');
          blk.innerHTML = `<span class="bomb-counter">${data.timer}</span>`;
        }
        cell.appendChild(blk);
      }
    }
  }
}

function generateSmartPiece(metaGrid, favorFit = true) {
  const color = JEWEL_COLORS[Math.floor(Math.random() * JEWEL_COLORS.length)];
  const shuffled = [...PIECE_SHAPES].sort(() => Math.random() - 0.5);
  if (favorFit && metaGrid) {
    for (const shape of shuffled) {
      const candidate = { shape, color };
      if (canPieceFitAnywhere(metaGrid, candidate)) return candidate;
    }
  }
  return { shape: shuffled[0], color };
}

function fillDock(slotPrefix, dockArray, isVs = false) {
  for (let i = 0; i < 3; i++) {
    const slot = document.getElementById(`${slotPrefix}-${i}`);
    if (!slot) continue;
    slot.innerHTML = '';
    slot.classList.remove('hidden-piece');
    const piece = dockArray[i];
    if (!piece) continue;

    const rows = piece.shape.length;
    const cols = piece.shape[0].length;
    const container = document.createElement('div');
    container.className = 'piece-container';
    container.style.gridTemplateColumns = `repeat(${cols}, 18px)`;
    container.style.gridTemplateRows = `repeat(${rows}, 18px)`;

    const targetMeta = isVs ? vsPlayerMeta : boardMeta;
    if (!canPieceFitAnywhere(targetMeta, piece)) {
      container.classList.add('piece-unplayable');
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('div');
        if (piece.shape[r][c]) {
          cell.className = 'block';
          cell.style.background = piece.color;
        } else {
          cell.className = 'piece-cell empty';
        }
        container.appendChild(cell);
      }
    }

    container.addEventListener('pointerdown', e => startPieceDrag(e, i, piece, isVs));
    slot.appendChild(container);
  }
}

function canPlaceOnData(metaGrid, piece, startR, startC) {
  if (!piece) return false;
  const rows = piece.shape.length;
  const cols = piece.shape[0].length;
  if (startR < 0 || startC < 0 || startR + rows > BOARD_SIZE || startC + cols > BOARD_SIZE) return false;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (piece.shape[r][c] && metaGrid[startR + r][startC + c].color !== null) {
        return false;
      }
    }
  }
  return true;
}

function canPieceFitAnywhere(metaGrid, piece) {
  if (!piece) return false;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (canPlaceOnData(metaGrid, piece, r, c)) return true;
    }
  }
  return false;
}

function startPieceDrag(e, slotIndex, piece, isVs) {
  if (isGameEnded || isRescueModalOpen) return;
  initAudio();
  e.preventDefault();
  playTone(480, 'sine', 0.08);

  const slotEl = document.getElementById(`${isVs ? 'vs-slot' : 'slot'}-${slotIndex}`);
  if (slotEl) slotEl.classList.add('hidden-piece');

  const boardEl = document.getElementById(isVs ? 'vs-player-board' : 'game-board');
  const rect = boardEl.getBoundingClientRect();
  const cellPx = Math.floor((rect.width - 16) / BOARD_SIZE);

  const ghost = document.createElement('div');
  ghost.className = 'piece-container piece-pickup-anim';
  ghost.style.position = 'fixed';
  ghost.style.pointerEvents = 'none';
  ghost.style.zIndex = '9999';
  ghost.style.gridTemplateColumns = `repeat(${piece.shape[0].length}, ${cellPx}px)`;
  ghost.style.gridTemplateRows = `repeat(${piece.shape.length}, ${cellPx}px)`;

  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[0].length; c++) {
      const cell = document.createElement('div');
      if (piece.shape[r][c]) {
        cell.className = 'block';
        cell.style.background = piece.color;
      } else {
        cell.className = 'piece-cell empty';
      }
      ghost.appendChild(cell);
    }
  }

  document.body.appendChild(ghost);
  dragState = {
    active: true,
    slotIndex,
    piece,
    ghostEl: ghost,
    isVs,
    hoverRow: -1,
    hoverCol: -1
  };
  updateDragPosition(e.clientX, e.clientY);
}

function bindGlobalPointerDragEvents() {
  window.addEventListener('pointermove', e => {
    if (!dragState.active) return;
    updateDragPosition(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', () => {
    if (!dragState.active) return;
    finishPieceDrag();
  });
}

function updateDragPosition(clientX, clientY) {
  const ghost = dragState.ghostEl;
  if (!ghost) return;
  const gRect = ghost.getBoundingClientRect();
  const offsetY = 58;
  ghost.style.left = `${clientX - gRect.width / 2}px`;
  ghost.style.top = `${clientY - gRect.height / 2 - offsetY}px`;

  const boardEl = document.getElementById(dragState.isVs ? 'vs-player-board' : 'game-board');
  const cellCache = dragState.isVs ? vsPlayerCells : boardCells;
  const metaGrid = dragState.isVs ? vsPlayerMeta : boardMeta;

  clearHoverPreviews(cellCache);

  const bRect = boardEl.getBoundingClientRect();
  const cellStep = bRect.width / BOARD_SIZE;
  const topLeftX = clientX - gRect.width / 2 + cellStep * 0.5;
  const topLeftY = clientY - gRect.height / 2 - offsetY + cellStep * 0.5;

  const col = Math.floor((topLeftX - bRect.left) / cellStep);
  const row = Math.floor((topLeftY - bRect.top) / cellStep);

  if (canPlaceOnData(metaGrid, dragState.piece, row, col)) {
    dragState.hoverRow = row;
    dragState.hoverCol = col;
    for (let r = 0; r < dragState.piece.shape.length; r++) {
      for (let c = 0; c < dragState.piece.shape[0].length; c++) {
        if (dragState.piece.shape[r][c]) {
          cellCache[row + r][col + c].classList.add('line-clear-preview');
        }
      }
    }
  } else {
    dragState.hoverRow = -1;
    dragState.hoverCol = -1;
  }
}

function clearHoverPreviews(cellCache) {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (cellCache[r] && cellCache[r][c]) {
        cellCache[r][c].classList.remove('line-clear-preview');
      }
    }
  }
}

function resetDragState() {
  if (dragState.ghostEl && dragState.ghostEl.parentNode) {
    dragState.ghostEl.parentNode.removeChild(dragState.ghostEl);
  }
  clearHoverPreviews(boardCells);
  clearHoverPreviews(vsPlayerCells);
  dragState = { active: false, slotIndex: -1, piece: null, ghostEl: null, isVs: false, hoverRow: -1, hoverCol: -1 };
}

function finishPieceDrag() {
  const { slotIndex, piece, isVs, hoverRow, hoverCol } = dragState;
  resetDragState();
  const slotEl = document.getElementById(`${isVs ? 'vs-slot' : 'slot'}-${slotIndex}`);
  if (hoverRow === -1 || hoverCol === -1) {
    if (slotEl) slotEl.classList.remove('hidden-piece');
    return;
  }
  playTone(620, 'triangle', 0.11);
  if (isVs) {
    placePieceOnBoard(vsPlayerMeta, piece, hoverRow, hoverCol);
    vsPlayerDock[slotIndex] = null;
    const gained = evaluateAndClearLines(vsPlayerMeta, vsPlayerCells, true);
    vsPlayerScore += gained;
    updateVsScores();
    renderBoard(document.getElementById('vs-player-board'), vsPlayerMeta, vsPlayerCells);
    if (vsPlayerDock.every(p => p === null)) {
      vsPlayerDock = [generateSmartPiece(vsPlayerMeta, true), generateSmartPiece(vsPlayerMeta, true), generateSmartPiece(vsPlayerMeta, true)];
    }
    fillDock('vs-slot', vsPlayerDock, true);
    if (vsPlayerScore >= 5000) {
      endVsGame('You Win!', vsPlayerScore, 'green');
    } else {
      checkGameOverVsPlayer();
    }
  } else {
    placePieceOnBoard(boardMeta, piece, hoverRow, hoverCol);
    dockPieces[slotIndex] = null;
    const gained = evaluateAndClearLines(boardMeta, boardCells, false);
    addSingleScore(gained);
    renderBoard(document.getElementById('game-board'), boardMeta, boardCells);
    if (dockPieces.every(p => p === null)) {
      dockPieces = [generateSmartPiece(boardMeta, true), generateSmartPiece(boardMeta, true), generateSmartPiece(boardMeta, true)];
    }
    fillDock('slot', dockPieces, false);
    checkAdventureCompletionOrGameOver();
  }
}

function placePieceOnBoard(metaGrid, piece, startR, startC) {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[0].length; c++) {
      if (piece.shape[r][c]) {
        metaGrid[startR + r][startC + c] = { color: piece.color, type: 'normal', timer: 0, iceHp: 0 };
      }
    }
  }
}

function evaluateAndClearLines(metaGrid, cellCache, isVs) {
  let blockCount = 0;
  const fullRows = [];
  const fullCols = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    if (metaGrid[r].every(cell => cell.color !== null)) fullRows.push(r);
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (metaGrid[r][c].color === null) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(c);
  }
  const linesCount = fullRows.length + fullCols.length;
  if (linesCount > 0) {
    playTone(780 + linesCount * 90, 'sine', 0.22);
    const toClear = new Set();
    fullRows.forEach(r => {
      for (let c = 0; c < BOARD_SIZE; c++) toClear.add(`${r},${c}`);
    });
    fullCols.forEach(c => {
      for (let r = 0; r < BOARD_SIZE; r++) toClear.add(`${r},${c}`);
    });
    toClear.forEach(key => {
      const [r, c] = key.split(',').map(Number);
      const targetCell = cellCache[r]?.[c];
      if (targetCell) {
        const rect = targetCell.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, metaGrid[r][c].color || '#fbbf24');
      }
      if (metaGrid[r][c].type === 'ice' && metaGrid[r][c].iceHp > 1) {
        metaGrid[r][c].iceHp = 1;
      } else {
        metaGrid[r][c] = { color: null, type: 'normal', timer: 0, iceHp: 0 };
      }
      blockCount += 15;
    });
    if (!isVs) {
      AppState.linesCleared = (AppState.linesCleared || 0) + linesCount;
      saveShellState();
    }
    const comboLabel = linesCount >= 3 ? `MEGA x${linesCount}!` : linesCount === 2 ? 'SUPER x2!' : 'GOOD!';
    const comboClass = linesCount >= 3 ? 'txt-mega' : linesCount === 2 ? 'txt-super' : 'txt-good';
    showFloatingText(comboLabel, window.innerWidth / 2, window.innerHeight * 0.42, comboClass);
  }

  // Decrement bombs if in bomb mod
  if (!isVs && currentMode === 'bomb') {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (metaGrid[r][c].type === 'bomb') {
          metaGrid[r][c].timer -= 1;
          if (metaGrid[r][c].timer <= 0) {
            triggerSingleGameOver('Bomb Exploded!');
            return 0;
          }
        }
      }
    }
  }
  return 25 + blockCount * Math.max(1, linesCount);
}

/* ==========================================================================
   ENBLOCKS 2026 — MAGIC BLOCK BLITZ ENGINE (MODES, AI & PROGRESSION)
   ========================================================================== */

function addSingleScore(points) {
  if (!points || points <= 0) return;
  currentScore += points;
  AppState.score = (AppState.score || 0) + points;

  if (currentScore > highScore) {
    highScore = currentScore;
  }
  if (AppState.score > (AppState.bestScore || 0)) {
    AppState.bestScore = AppState.score;
  }
  if (currentScore > (AppState.bestScore || 0)) {
    AppState.bestScore = currentScore;
  }

  const computedUnlock = Math.min(MAX_ADVENTURE_LEVELS, Math.floor(AppState.score / 1000) + 1);
  if (computedUnlock > AppState.maxLevel) {
    AppState.maxLevel = computedUnlock;
    showToast(`💎 Level Pack ${computedUnlock} Unlocked!`);
  }

  const scoreEl = document.getElementById('current-score');
  const bestEl = document.getElementById('high-score');
  if (scoreEl) {
    scoreEl.innerText = currentScore.toLocaleString();
    scoreEl.classList.remove('score-shake');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('score-shake');
  }
  if (bestEl) bestEl.innerText = Math.max(highScore, AppState.bestScore).toLocaleString();

  saveShellState();
}

function checkAdventureCompletionOrGameOver() {
  if (currentMode === 'adventure') {
    const target = LEVEL_TARGETS[Math.min(MAX_ADVENTURE_LEVELS - 1, currentAdventureLevel - 1)] || 1000;
    if (currentScore >= target) {
      isGameEnded = true;
      clearInterval(timerInterval);
      playTone(880, 'triangle', 0.35);

      if (currentAdventureLevel < MAX_ADVENTURE_LEVELS) {
        AppState.level = Math.min(MAX_ADVENTURE_LEVELS, currentAdventureLevel + 1);
        AppState.maxLevel = Math.max(AppState.maxLevel, AppState.level);
      } else {
        AppState.level = MAX_ADVENTURE_LEVELS;
        AppState.maxLevel = MAX_ADVENTURE_LEVELS;
      }
      saveShellState();

      const lvlFinal = document.getElementById('level-final-score');
      if (lvlFinal) lvlFinal.innerText = currentScore.toLocaleString();
      document.getElementById('level-complete-screen')?.classList.remove('hidden-screen');
      return;
    }
  }

  const remaining = dockPieces.filter(p => p !== null);
  const anyFits = remaining.some(p => canPieceFitAnywhere(boardMeta, p));
  if (!anyFits && remaining.length > 0) {
    openRescueModal();
  }
}

function openRescueModal() {
  isRescueModalOpen = true;
  resetDragState();
  playTone(260, 'sawtooth', 0.2);

  const countSpan = document.getElementById('modal-shuffle-count');
  const shuffleBtn = document.getElementById('modal-shuffle-btn');
  if (countSpan) countSpan.innerText = shufflesRemaining;
  if (shuffleBtn) {
    shuffleBtn.disabled = shufflesRemaining <= 0;
    shuffleBtn.style.opacity = shufflesRemaining > 0 ? '1' : '0.45';
  }

  document.getElementById('ad-progress-box')?.classList.add('hidden');
  document.getElementById('rescue-actions')?.classList.remove('hidden');
  document.getElementById('no-moves-modal')?.classList.remove('hidden-screen');
}

function rescueWithFreeShuffle() {
  if (shufflesRemaining <= 0) return;
  shufflesRemaining--;
  updateShuffleBadge();
  isRescueModalOpen = false;
  document.getElementById('no-moves-modal')?.classList.add('hidden-screen');
  dockPieces = [
    generateSmartPiece(boardMeta, true),
    generateSmartPiece(boardMeta, true),
    generateSmartPiece(boardMeta, true)
  ];
  fillDock('slot', dockPieces, false);
  playTone(720, 'triangle', 0.18);
}

function rescueWithVideoAd() {
  const actions = document.getElementById('rescue-actions');
  const box = document.getElementById('ad-progress-box');
  const statusText = document.getElementById('ad-status-text');
  const fill = document.getElementById('ad-progress-fill');

  actions?.classList.add('hidden');
  box?.classList.remove('hidden');

  let sec = 3;
  if (statusText) statusText.innerText = `Watching Rewarded Video... ${sec}s`;
  if (fill) fill.style.width = '15%';

  const iv = setInterval(() => {
    sec--;
    if (fill) fill.style.width = `${(3 - sec) * 33}%`;
    if (sec > 0) {
      if (statusText) statusText.innerText = `Watching Rewarded Video... ${sec}s`;
    } else {
      clearInterval(iv);
      isRescueModalOpen = false;
      document.getElementById('no-moves-modal')?.classList.add('hidden-screen');
      dockPieces = [
        generateSmartPiece(boardMeta, true),
        generateSmartPiece(boardMeta, true),
        generateSmartPiece(boardMeta, true)
      ];
      fillDock('slot', dockPieces, false);
      playTone(840, 'triangle', 0.2);
      showToast('✨ Fresh Jewel Blocks Granted!');
    }
  }, 850);
}

function declineRescueAndEnd() {
  isRescueModalOpen = false;
  document.getElementById('no-moves-modal')?.classList.add('hidden-screen');
  triggerSingleGameOver('No Space Left!');
}

function useHeaderShuffle() {
  if (isGameEnded || isVsMode || shufflesRemaining <= 0) {
    showToast('No free shuffles left this round');
    return;
  }
  shufflesRemaining--;
  updateShuffleBadge();
  dockPieces = [
    generateSmartPiece(boardMeta, true),
    generateSmartPiece(boardMeta, true),
    generateSmartPiece(boardMeta, true)
  ];
  fillDock('slot', dockPieces, false);
  playTone(700, 'triangle', 0.15);
  showToast('🔀 Blocks Shuffled!');
}

function updateShuffleBadge() {
  const badge = document.getElementById('shuffle-badge');
  if (badge) badge.innerText = shufflesRemaining;
}

function triggerSingleGameOver(titleText = 'Game Over!') {
  isGameEnded = true;
  clearInterval(timerInterval);
  playTone(190, 'sawtooth', 0.35);

  const titleEl = document.getElementById('game-over-title');
  const finalEl = document.getElementById('final-score');
  if (titleEl) titleEl.innerText = titleText;
  if (finalEl) finalEl.innerText = currentScore.toLocaleString();
  document.getElementById('game-over-screen')?.classList.remove('hidden-screen');
}

function hideAllBlockBlitzOverlays() {
  [
    'start-screen',
    'robot-menu',
    'levels-screen',
    'mods-screen',
    'countdown-screen',
    'settings-screen',
    'reset-confirm-screen',
    'level-complete-screen',
    'game-over-screen',
    'no-moves-modal'
  ].forEach(id => document.getElementById(id)?.classList.add('hidden-screen'));
}

function startGame(mode = 'classic', advLevel = 1) {
  initAudio();
  isVsMode = false;
  isGameEnded = false;
  isRescueModalOpen = false;
  currentMode = mode;
  currentAdventureLevel = Math.min(MAX_ADVENTURE_LEVELS, Math.max(1, advLevel));
  currentScore = 0;
  shufflesRemaining = 1;
  clearInterval(timerInterval);
  clearTimeout(robotTurnTimeout);

  hideAllBlockBlitzOverlays();

  const gameUi = document.getElementById('game-ui');
  const vsUi = document.getElementById('vs-game-ui');
  vsUi?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  gameUi?.classList.remove('hidden', 'opacity-0', 'pointer-events-none');

  boardMeta = createEmptyMeta();
  seedModeObstacles(mode, currentAdventureLevel);

  const scoreEl = document.getElementById('current-score');
  const bestEl = document.getElementById('high-score');
  const bestLabel = document.getElementById('high-score-label');
  if (scoreEl) scoreEl.innerText = '0';
  if (bestEl) {
    if (mode === 'adventure') {
      const target = LEVEL_TARGETS[currentAdventureLevel - 1] || 1000;
      bestEl.innerText = target.toLocaleString();
      if (bestLabel) bestLabel.innerText = `Lv.${currentAdventureLevel} Goal`;
    } else {
      bestEl.innerText = Math.max(highScore, AppState.bestScore).toLocaleString();
      if (bestLabel) bestLabel.innerText = 'Best Score';
    }
  }

  updateShuffleBadge();
  renderBoard(document.getElementById('game-board'), boardMeta, boardCells);

  dockPieces = [
    generateSmartPiece(boardMeta, true),
    generateSmartPiece(boardMeta, true),
    generateSmartPiece(boardMeta, true)
  ];
  fillDock('slot', dockPieces, false);

  const timerUi = document.getElementById('timer-ui');
  if (mode === 'blitz60') {
    timeLeft = 60;
    timerUi?.classList.remove('hidden');
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      if (isGameEnded || isRescueModalOpen) return;
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        triggerSingleGameOver("Time's Up!");
      }
    }, 1000);
  } else {
    timerUi?.classList.add('hidden');
  }
}

function seedModeObstacles(mode, lvl) {
  if (mode === 'ice' || (mode === 'adventure' && lvl % 3 === 0)) {
    for (let i = 0; i < 6; i++) {
      const r = Math.floor(Math.random() * BOARD_SIZE);
      const c = Math.floor(Math.random() * BOARD_SIZE);
      boardMeta[r][c] = {
        color: JEWEL_COLORS[Math.floor(Math.random() * JEWEL_COLORS.length)],
        type: 'ice',
        timer: 0,
        iceHp: 2
      };
    }
  } else if (mode === 'bomb' || (mode === 'adventure' && lvl % 4 === 0)) {
    for (let i = 0; i < 2; i++) {
      const r = Math.floor(Math.random() * BOARD_SIZE);
      const c = Math.floor(Math.random() * BOARD_SIZE);
      boardMeta[r][c] = {
        color: JEWEL_COLORS[Math.floor(Math.random() * JEWEL_COLORS.length)],
        type: 'bomb',
        timer: 12,
        iceHp: 0
      };
    }
  }
}

function updateTimerDisplay() {
  const el = document.getElementById('time-left');
  if (el) el.innerText = `⏱ ${timeLeft}s`;
}

function startAdventureLevel(lvl) {
  const safeLvl = Math.min(MAX_ADVENTURE_LEVELS, Math.max(1, lvl));
  AppState.level = safeLvl;
  saveShellState();
  startGame('adventure', safeLvl);
}

function startNextLevel() {
  const nextLvl = Math.min(MAX_ADVENTURE_LEVELS, currentAdventureLevel + 1);
  startAdventureLevel(nextLvl);
}

function retryCurrentMode() {
  if (isVsMode) {
    startVsMode(vsDifficulty);
  } else if (currentMode === 'adventure') {
    startAdventureLevel(currentAdventureLevel);
  } else {
    startGame(currentMode);
  }
}

function returnToMenu() {
  isGameEnded = true;
  isVsMode = false;
  resetDragState();
  clearInterval(timerInterval);
  clearTimeout(robotTurnTimeout);
  hideAllBlockBlitzOverlays();
  document.getElementById('game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  document.getElementById('vs-game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  document.getElementById('start-screen')?.classList.remove('hidden-screen');
}

function openLevelsMenu() {
  initAudio();
  playTone(600, 'triangle', 0.1);
  hideAllBlockBlitzOverlays();
  const container = document.getElementById('levels-chain-container');
  const countEl = document.getElementById('unlocked-count');
  if (countEl) countEl.innerText = AppState.maxLevel;
  if (container) {
    container.innerHTML = '';
    for (let lvl = 1; lvl <= MAX_ADVENTURE_LEVELS; lvl++) {
      const unlocked = lvl <= AppState.maxLevel;
      const target = LEVEL_TARGETS[lvl - 1] || 1000;
      const row = document.createElement('div');
      row.className = 'level-node-row';
      const btn = document.createElement('button');
      btn.className = `level-node-btn ${unlocked ? '' : 'locked'}`;
      btn.innerHTML = `<span>${unlocked ? '💎' : '🔒'} Level ${lvl}</span> <span style="font-size:0.78rem; color:#fef08a;">Goal: ${target}</span>`;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          playTone(220, 'sawtooth', 0.15);
          showToast(`🔒 Complete Level ${lvl - 1} first!`);
          return;
        }
        startAdventureLevel(lvl);
      });
      row.appendChild(btn);
      container.appendChild(row);
    }
  }
  document.getElementById('levels-screen')?.classList.remove('hidden-screen');
}

function returnToMenuFromLevels() {
  returnToMenu();
}

function openModsMenu() {
  initAudio();
  playTone(600, 'triangle', 0.1);
  hideAllBlockBlitzOverlays();
  document.getElementById('mods-screen')?.classList.remove('hidden-screen');
}

function closeModsMenu() {
  returnToMenu();
}

function renderModsGrid() {
  const grid = document.getElementById('mods-grid-container');
  if (!grid) return;
  grid.innerHTML = '';
  MOD_DEFINITIONS.forEach(mod => {
    const btn = document.createElement('button');
    btn.className = 'mod-card-btn';
    btn.innerHTML = `<i class="fa-solid ${mod.icon} text-2xl text-amber-300"></i> <strong class="text-sm">${mod.name}</strong> <span class="text-xs text-indigo-200">${mod.desc}</span>`;
    btn.addEventListener('click', () => startGame(mod.id));
    grid.appendChild(btn);
  });
}

function openRobotMenu() {
  initAudio();
  playTone(600, 'triangle', 0.1);
  hideAllBlockBlitzOverlays();
  document.getElementById('robot-menu')?.classList.remove('hidden-screen');
}

function closeRobotMenu() {
  returnToMenu();
}

function startVsMode(difficulty = 'easy') {
  initAudio();
  isVsMode = true;
  isGameEnded = false;
  vsDifficulty = difficulty;
  vsPlayerScore = 0;
  vsRobotScore = 0;
  clearInterval(timerInterval);
  clearTimeout(robotTurnTimeout);
  hideAllBlockBlitzOverlays();
  document.getElementById('game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  const vsUi = document.getElementById('vs-game-ui');
  vsUi?.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  vsPlayerMeta = createEmptyMeta();
  vsRobotMeta = createEmptyMeta();
  renderBoard(document.getElementById('vs-player-board'), vsPlayerMeta, vsPlayerCells);
  renderBoard(document.getElementById('vs-robot-board'), vsRobotMeta, vsRobotCells);
  vsPlayerDock = [generateSmartPiece(vsPlayerMeta, true), generateSmartPiece(vsPlayerMeta, true), generateSmartPiece(vsPlayerMeta, true)];
  vsRobotDock = [generateSmartPiece(vsRobotMeta, true), generateSmartPiece(vsRobotMeta, true), generateSmartPiece(vsRobotMeta, true)];
  fillDock('vs-slot', vsPlayerDock, true);
  updateVsScores();
  scheduleRobotTurn();
}

function updateVsScores() {
  const pEl = document.getElementById('top-player-score');
  const rEl = document.getElementById('top-robot-score');
  const pBar = document.getElementById('player-progress');
  const rBar = document.getElementById('robot-progress');
  if (pEl) pEl.innerText = vsPlayerScore.toLocaleString();
  if (rEl) rEl.innerText = vsRobotScore.toLocaleString();
  if (pBar) pBar.style.width = `${Math.min(100, (vsPlayerScore / 5000) * 100)}%`;
  if (rBar) rBar.style.width = `${Math.min(100, (vsRobotScore / 5000) * 100)}%`;
}

function scheduleRobotTurn() {
  if (!isVsMode || isGameEnded) return;
  const delays = { easy: 2600, medium: 1900, pro: 1350, hacker: 900 };
  const delay = delays[vsDifficulty] || 2000;
  robotTurnTimeout = setTimeout(() => {
    if (!isVsMode || isGameEnded) return;
    let moved = false;
    for (let i = 0; i < 3; i++) {
      const piece = vsRobotDock[i];
      if (!piece) continue;
      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (canPlaceOnData(vsRobotMeta, piece, r, c)) {
            placePieceOnBoard(vsRobotMeta, piece, r, c);
            vsRobotDock[i] = null;
            const gained = evaluateAndClearLines(vsRobotMeta, vsRobotCells, true);
            vsRobotScore += gained;
            moved = true;
            break;
          }
        }
        if (moved) break;
      }
      if (moved) break;
    }
    if (!moved) {
      vsRobotMeta = createEmptyMeta();
      vsRobotDock = [generateSmartPiece(vsRobotMeta, true), generateSmartPiece(vsRobotMeta, true), generateSmartPiece(vsRobotMeta, true)];
    } else if (vsRobotDock.every(p => p === null)) {
      vsRobotDock = [generateSmartPiece(vsRobotMeta, true), generateSmartPiece(vsRobotMeta, true), generateSmartPiece(vsRobotMeta, true)];
    }
    renderBoard(document.getElementById('vs-robot-board'), vsRobotMeta, vsRobotCells);
    updateVsScores();
    if (vsRobotScore >= 5000) {
      endVsGame('Robot Wins!', vsRobotScore, 'red');
    } else {
      scheduleRobotTurn();
    }
  }, delay);
}

function checkGameOverVsPlayer() {
  const rem = vsPlayerDock.filter(p => p !== null);
  const canFit = rem.some(p => canPieceFitAnywhere(vsPlayerMeta, p));
  if (!canFit && rem.length > 0) {
    vsPlayerMeta = createEmptyMeta();
    renderBoard(document.getElementById('vs-player-board'), vsPlayerMeta, vsPlayerCells);
    showToast('🔄 Board Refreshed!');
  }
}

function endVsGame(titleText, scoreVal, themeColor) {
  isGameEnded = true;
  clearTimeout(robotTurnTimeout);
  if (titleText === 'You Win!') {
    addSingleScore(500);
  }
  const titleEl = document.getElementById('game-over-title');
  const finalEl = document.getElementById('final-score');
  if (titleEl) {
    titleEl.innerText = titleText;
    titleEl.className = `text-5xl bold-stroke mb-2 ${themeColor === 'green' ? 'text-emerald-400' : 'text-rose-500'}`;
  }
  if (finalEl) finalEl.innerText = scoreVal.toLocaleString();
  document.getElementById('game-over-screen')?.classList.remove('hidden-screen');
}

function openSettings() {
  syncAudioControlsUI();
  document.getElementById('settings-screen')?.classList.remove('hidden-screen');
}

function closeSettings() {
  document.getElementById('settings-screen')?.classList.add('hidden-screen');
}

function bindBlockBlitzSettingsSliders() {
  document.getElementById('music-slider')?.addEventListener('input', e => {
    initAudio();
    AppState.ambientVolume = Number(e.target.value) / 100;
    AppState.ambientMuted = AppState.ambientVolume === 0;
    syncAudioControlsUI();
    saveShellState();
  });
  document.getElementById('sfx-slider')?.addEventListener('input', e => {
    initAudio();
    AppState.sfxVolume = Number(e.target.value) / 100;
    AppState.sfxMuted = AppState.sfxVolume === 0;
    syncAudioControlsUI();
    saveShellState();
  });
}

function confirmReset() {
  document.getElementById('reset-confirm-screen')?.classList.remove('hidden-screen');
}

function cancelReset() {
  document.getElementById('reset-confirm-screen')?.classList.add('hidden-screen');
}

function executeReset() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(BB_STORAGE_KEY);
  AppState = {
    lang: AppState.lang,
    level: 1,
    maxLevel: 1,
    score: 0,
    bestScore: 0,
    linesCleared: 0,
    sfxMuted: false,
    sfxVolume: 0.80,
    ambientMuted: false,
    ambientVolume: 0.45,
    selectedPack: 1
  };
  highScore = 0;
  currentScore = 0;
  currentAdventureLevel = 1;
  saveShellState();
  syncAudioControlsUI();
  renderLeaderboard();
  document.getElementById('reset-confirm-screen')?.classList.add('hidden-screen');
  document.getElementById('settings-screen')?.classList.add('hidden-screen');
  showToast('🗑️ All Progress Reset!');
}

function showFloatingText(text, x, y, typeClass = 'txt-good') {
  const el = document.createElement('div');
  el.className = `floating-text ${typeClass}`;
  el.innerText = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 1150);
}

function spawnSparkles(x, y, bgColor) {
  for (let i = 0; i < 6; i++) {
    const dot = document.createElement('div');
    dot.style.position = 'fixed';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.width = '7px';
    dot.style.height = '7px';
    dot.style.borderRadius = '50%';
    dot.style.background = '#fef08a';
    dot.style.boxShadow = '0 0 8px #fbbf24';
    dot.style.pointerEvents = 'none';
    dot.style.zIndex = '9999';
    const angle = (Math.PI * 2 * i) / 6;
    const dist = 22 + Math.random() * 24;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    dot.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
      ],
      { duration: 420, easing: 'ease-out' }
    );
    document.body.appendChild(dot);
    setTimeout(() => {
      if (dot.parentNode) dot.parentNode.removeChild(dot);
    }, 430);
  }
}

function updateBoardMeasurements() {
  if (!isGameEnded && dockPieces.some(p => p !== null)) {
    fillDock('slot', dockPieces, false);
  }
}