/* ==========================================================================
   JEWEL BLOCKS PUZZLE 2026 — APP SHELL + PUZZLE ENGINE
   ========================================================================== */

const STORAGE_KEY = 'ENBLOCKS_2026_STATE_V1';
const BB_STORAGE_KEY = 'BLOCK_BLITZ_2026_V1';
const TRIVIA_DATA_BASE = 'https://raw.githubusercontent.com/3worksmoulay-lab/TriviaData/main/';
const MAX_ADVENTURE_LEVELS = 10;

const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', dir: 'ltr', flag: 'https://flagcdn.com/w40/gb.png' },
  { code: 'ar', label: 'العربية', dir: 'rtl', flag: 'https://flagcdn.com/w40/sa.png' },
  { code: 'es', label: 'Español', dir: 'ltr', flag: 'https://flagcdn.com/w40/es.png' },
  { code: 'fr', label: 'Français', dir: 'ltr', flag: 'https://flagcdn.com/w40/fr.png' },
  { code: 'de', label: 'Deutsch', dir: 'ltr', flag: 'https://flagcdn.com/w40/de.png' },
  { code: 'pt', label: 'Português', dir: 'ltr', flag: 'https://flagcdn.com/w40/pt.png' }
];

const FALLBACK_LABELS = {
  appTitle: 'Jewel Blocks Puzzle 2026',
  settingsTitle: 'SETTINGS & INFO',
  selectLanguage: 'Select Language',
  notifications: 'NOTIFICATIONS',
  notificationsMute: 'Notifications',
  noNotifications: 'No new notifications right now.',
  sfxMute: 'SFX Audio',
  sfxVolume: 'SFX Volume',
  ambientMute: 'Ambient Music',
  ambientVolume: 'Ambient Volume',
  ourGames: 'Our Games',
  aboutUs: 'About Us',
  privacyPolicy: 'Privacy Policy',
  level: 'LEVEL',
  score: 'SCORE',
  levelPacksTitle: 'LEVEL PACKS',
  packLabel: 'Level Pack',
  unlockedLabel: 'Unlocked • Tap to Open',
  collectToUnlock: 'Collect {score} pts to unlock',
  levelProgress: 'Level {level}: {current}/{total}',
  levelClearedBonus: '🏆 Level {level} Cleared! +{bonus} bonus {score}',
  levelCompletedAllTopics: 'Level {level} completed across all topics!',
  missionCompleteToast: '🎯 Mission reward claimed (+100 pts)!',
  packUnlockedToast: '💎 Level Pack {level} Unlocked!',
  completePrevLevelToast: '🔒 Complete Level {level} first!',
  unlockPackToast: '🔒 Collect {score} pts to unlock Pack {pack}!',
  noShufflesToast: 'No free shuffles left',
  footer: 'Bekeirat Software - 2026'
};

function sanitizePlaceholderToken(val, fallback = '') {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed || /\{\{[A-Z0-9_]+\}\}/.test(trimmed)) return fallback;
  return trimmed;
}

const DEFAULT_APP_CONFIG = {
  appId: 'ENBLOCKS',
  storageKey: 'ENBLOCKS_2026_STATE_V2',
  appName: 'Jewel Blocks Puzzle 2026',
  version: '2.0',
  defaultLanguage: 'en',
  maxAdventureLevels: MAX_ADVENTURE_LEVELS,
  boardSize: 9,
  directories: {
    commons: 'Commons',
    audio: 'Commons/Audio',
    backgrounds: 'Commons/Backgrounds',
    langFlags: 'Commons/LangFlags',
    levelIcons: 'Commons/LevelIcons',
    adventureLevelIcons: 'Commons/LevelIcons',
    levelPacksIcons: 'Commons/LevelPacksIcons',
    bonusGamesIcons: 'Commons/BonusGamesIcons',
    missionsIcons: 'Commons/MissionsIcons',
    rewards: 'Commons/RewardIcons',
    rewardIcons: 'Commons/RewardIcons'
  },
  assets: {
    appIcon: 'app-icon.png',
    favIcon: 'favicon.png',
    ambientMusic: 'ambient1.mp3',
    flyingIcons: ['💎', '🧩', '⭐', '👑', '🔷', '🔶']
  },
  selectedTopics: ['landmarks', 'flags', 'capitals']
};

function cloneDefaultConfig() {
  try {
    if (typeof structuredClone === 'function') return structuredClone(DEFAULT_APP_CONFIG);
  } catch (_) {}
  return JSON.parse(JSON.stringify(DEFAULT_APP_CONFIG));
}

function normalizeAppConfig(raw) {
  const base = cloneDefaultConfig();
  const src = raw && typeof raw === 'object' ? raw : {};
  const dirs = { ...base.directories, ...(src.directories || {}) };

  const resolvedLevelIcons =
    sanitizePlaceholderToken(dirs.levelIcons) ||
    sanitizePlaceholderToken(dirs.adventureLevelIcons) ||
    'Commons/LevelIcons';
  dirs.levelIcons = resolvedLevelIcons;
  dirs.adventureLevelIcons = resolvedLevelIcons;

  const resolvedRewards =
    sanitizePlaceholderToken(dirs.rewards) ||
    sanitizePlaceholderToken(dirs.rewardIcons) ||
    'Commons/Rewards';
  dirs.rewards = resolvedRewards;
  dirs.rewardIcons = resolvedRewards;
  dirs.audio = sanitizePlaceholderToken(dirs.audio) || 'Commons/Audio';

  const assets = { ...base.assets, ...(src.assets || {}) };
  assets.ambientMusic = sanitizePlaceholderToken(assets.ambientMusic) || 'ambient1.mp3';

  const rawTopics = Array.isArray(src.selectedTopics) ? src.selectedTopics : base.selectedTopics;
  const cleanTopics = rawTopics
    .map(t => sanitizePlaceholderToken(String(t || ''), ''))
    .filter(Boolean);
  const selectedTopics = cleanTopics.length ? cleanTopics : base.selectedTopics.slice();

  return {
    ...base,
    ...src,
    appName: sanitizePlaceholderToken(src.appName, base.appName),
    directories: dirs,
    assets,
    selectedTopics
  };
}

function loadShellState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {
    lang: 'en',
    level: 1,
    maxLevel: 1,
    score: 0,
    bestScore: 0,
    linesCleared: 0,
    sfxMuted: false,
    sfxVolume: 0.8,
    ambientMuted: false,
    ambientVolume: 0.45,
    notificationsMuted: false,
    readNotificationIds: [],
    selectedPack: 1,
    claimedMissions: []
  };
}

let AppState = loadShellState();
let AppConfigDB = cloneDefaultConfig();
let StringsDB = {};
let MissionsDB = [];
let LevelPackGamesDB = {};
let BonusGamesDB = [];
let NotificationsDB = [];
let ringOffset = 0;

function t(key) {
  const code = AppState.lang || 'en';
  const dict =
    StringsDB[code] ||
    StringsDB[code.toUpperCase()] ||
    StringsDB[code.charAt(0).toUpperCase() + code.slice(1)] ||
    {};
  return dict[key] ?? FALLBACK_LABELS[key] ?? key;
}

function tf(key, params = {}) {
  let template = String(t(key));
  Object.entries(params).forEach(([k, v]) => {
    template = template.replaceAll(`{${k}}`, String(v));
  });
  return template;
}

function saveShellState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(AppState)); } catch (_) {}
  const pl = document.getElementById('play-level');
  const pcs = document.getElementById('packs-current-score');
  if (pl) pl.innerText = AppState.level;
  if (pcs) pcs.innerText = AppState.score.toLocaleString();
}

function showToast(msg) {
  if (AppState.notificationsMuted) return;
  const el = document.getElementById('toast-banner');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

/* ==========================================================================
   WEBAUDIO API (SFX + AMBIENT)
   ========================================================================== */
let audioCtx = null;
const ambientAudio = new Audio();
ambientAudio.loop = true;

function getCommonsAudioUrl(fileName = 'ambient1.mp3') {
  const audioDir = AppConfigDB.directories?.audio || 'Commons/Audio';
  const cleanDir = String(audioDir).replace(/^\/+|\/+$/g, '');
  const cleanFile = String(fileName || 'ambient1.mp3').replace(/^\/+/, '');
  return `${TRIVIA_DATA_BASE}${cleanDir}/${encodeURIComponent(cleanFile)}`;
}

function syncAmbientAudio() {
  const fileName = AppConfigDB.assets?.ambientMusic || 'ambient1.mp3';
  const targetSrc = getCommonsAudioUrl(fileName);
  if (!ambientAudio.src.endsWith(targetSrc.replace(/^\.\//, ''))) {
    ambientAudio.src = targetSrc;
  }
  ambientAudio.muted = Boolean(AppState.ambientMuted);
  ambientAudio.volume = Math.max(0, Math.min(1, Number(AppState.ambientVolume ?? 0.45)));
  if (!AppState.ambientMuted && ambientAudio.volume > 0) {
    ambientAudio.play().catch(() => {});
  } else {
    ambientAudio.pause();
  }
}

function initAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  syncAmbientAudio();
}

function playTone(freq = 520, type = 'sine', duration = 0.12) {
  if (AppState.sfxMuted || AppState.sfxVolume <= 0 || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(AppState.sfxVolume * 0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

function syncAudioControlsUI() {
  const sfxBtn = document.getElementById('sfx-mute-btn');
  const ambBtn = document.getElementById('ambient-mute-btn');
  const notifBtn = document.getElementById('notif-mute-btn');
  const sfxSl = document.getElementById('sfx-volume-slider');
  const ambSl = document.getElementById('ambient-volume-slider');
  const sfxVal = document.getElementById('sfx-volume-val');
  const ambVal = document.getElementById('ambient-volume-val');
  if (sfxBtn) { sfxBtn.textContent = AppState.sfxMuted ? 'MUTED' : 'ON'; sfxBtn.classList.toggle('muted', AppState.sfxMuted); }
  if (ambBtn) { ambBtn.textContent = AppState.ambientMuted ? 'MUTED' : 'ON'; ambBtn.classList.toggle('muted', AppState.ambientMuted); }
  if (notifBtn) {
    const muted = Boolean(AppState.notificationsMuted);
    notifBtn.textContent = muted ? 'MUTED' : 'ON';
    notifBtn.classList.toggle('muted', muted);
    notifBtn.setAttribute('aria-pressed', String(muted));
  }
  if (sfxSl) sfxSl.value = Math.round(AppState.sfxVolume * 100);
  if (ambSl) ambSl.value = Math.round(AppState.ambientVolume * 100);
  if (sfxVal) sfxVal.textContent = `${Math.round(AppState.sfxVolume * 100)}%`;
  if (ambVal) ambVal.textContent = `${Math.round(AppState.ambientVolume * 100)}%`;
  syncAmbientAudio();
  updateNotifDot();
}

/* ==========================================================================
   SINGLE CANONICAL CLOSED LOCK SVG (LARGE PACK LOCK + COMPACT ICON)
   ========================================================================== */
function createClosedLockSvg(variant = 'compact') {
  const isLarge = variant === 'large';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', isLarge ? '2.1' : '2.3');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', isLarge ? 'pack-lock-svg' : 'compact-lock-svg');
  if (!isLarge) {
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
  }

  const body = document.createElementNS(svgNS, 'rect');
  body.setAttribute('x', '4');
  body.setAttribute('y', '11');
  body.setAttribute('width', '16');
  body.setAttribute('height', '10');
  body.setAttribute('rx', '2');
  body.setAttribute('fill', 'rgba(254, 240, 138, 0.25)');

  const shackle = document.createElementNS(svgNS, 'path');
  shackle.setAttribute('d', 'M8 11V7a4 4 0 0 1 8 0v4');

  const keyhole = document.createElementNS(svgNS, 'circle');
  keyhole.setAttribute('cx', '12');
  keyhole.setAttribute('cy', '16');
  keyhole.setAttribute('r', '1.3');
  keyhole.setAttribute('fill', 'currentColor');

  svg.appendChild(shackle);
  svg.appendChild(body);
  svg.appendChild(keyhole);
  return svg;
}

/* ==========================================================================
   NOTIFICATIONS FEED (#notif-list)
   ========================================================================== */
function getActiveNotifications() {
  const now = Date.now();
  return (NotificationsDB || []).filter(n => {
    if (!n?.expiresAt) return true;
    const exp = Date.parse(n.expiresAt);
    return Number.isNaN(exp) || exp > now;
  });
}

function updateNotifDot() {
  const dot = document.querySelector('#open-notif-btn .notif-dot');
  if (!dot) return;
  if (AppState.notificationsMuted) {
    dot.classList.add('hidden');
    return;
  }
  const readSet = new Set(AppState.readNotificationIds || []);
  const active = getActiveNotifications();
  const hasUnread = active.some((n, idx) => !readSet.has(n.id || `notif-${idx}`));
  dot.classList.toggle('hidden', !hasUnread && active.length === 0);
}

function renderNotificationsModal() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  const active = getActiveNotifications();
  if (!active.length) {
    list.innerHTML = `<div class="notif-item">${t('noNotifications')}</div>`;
    return;
  }
  const readSet = new Set(AppState.readNotificationIds || []);
  list.innerHTML = '';
  active.forEach((n, idx) => {
    const id = n.id || `notif-${idx}`;
    readSet.add(id);
    const title = resolveLocalizedValue(n.title, AppState.lang, '');
    const msg = resolveLocalizedValue(n.message, AppState.lang, '');
    const item = document.createElement('div');
    item.className = 'notif-item';
    item.innerHTML = title ? `<strong>${title}</strong><div>${msg}</div>` : `<div>${msg}</div>`;
    if (n.url) {
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => window.open(n.url, '_blank', 'noopener'));
    }
    list.appendChild(item);
  });
  AppState.readNotificationIds = Array.from(readSet);
  saveShellState();
  updateNotifDot();
}

/* ==========================================================================
   NAVIGATION
   ========================================================================== */
function navigateTo(screenId) {
  try {
    initAudio();
    playTone(460, 'sine', 0.08);
  } catch (_) {}

  document.querySelectorAll('.screen').forEach(s => {
    s.classList.add('hidden');
    s.classList.remove('active');
  });

  const target = document.getElementById(screenId);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
  }

  if (screenId === 'screen-home') {
    document.body.classList.add('landing-light-mode');
    document.body.classList.remove('subscreen-mode');
  } else {
    document.body.classList.remove('landing-light-mode');
    document.body.classList.add('subscreen-mode');
  }

  if (screenId === 'screen-play') {
    const gameUi = document.getElementById('game-ui');
    const vsUi = document.getElementById('vs-game-ui');
    const hasActiveGame =
      (gameUi && !gameUi.classList.contains('hidden')) ||
      (vsUi && !vsUi.classList.contains('hidden'));
    if (!hasActiveGame) {
      hideAllBlockBlitzOverlays();
      document.getElementById('start-screen')?.classList.remove('hidden-screen');
    }
  }

  if (screenId === 'screen-bonus') renderBonusGames();
  if (screenId === 'screen-missions') renderMissions();
  if (screenId === 'screen-leaderboard') renderLeaderboard();
  if (screenId === 'screen-level-packs') renderLevelPacks();
}

function setDrawerOpen(open) {
  const drawer = document.getElementById('side-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  if (!drawer || !backdrop) return;
  drawer.classList.toggle('open', open);
  backdrop.classList.toggle('hidden', !open);
}

function openLanguageModal() {
  const modal = document.getElementById('language-modal');
  const list = document.getElementById('language-options-list');
  const titleEl = document.getElementById('lang-modal-title');
  if (!modal || !list) return;
  if (titleEl) titleEl.textContent = t('selectLanguage');
  list.innerHTML = SUPPORTED_LANGUAGES.map(
    l => `<button type="button" class="lang-choice-btn" data-lang="${l.code}"><img src="${l.flag}" alt="${l.label}" /><span>${l.label}</span></button>`
  ).join('');
  list.querySelectorAll('button').forEach(b => {
    b.addEventListener('click', () => {
      applyLanguage(b.dataset.lang);
      modal.classList.add('hidden');
    });
  });
  modal.classList.remove('hidden');
}

function bindDelegatedShellEvents() {
  if (window.__enblocksShellBound) return;
  window.__enblocksShellBound = true;

  document.addEventListener('click', event => {
    const navBtn = event.target.closest('[data-nav]');
    if (navBtn) {
      event.preventDefault();
      const targetScreen = navBtn.getAttribute('data-nav');
      if (targetScreen) navigateTo(targetScreen);
      return;
    }

    if (event.target.closest('#open-drawer-btn')) {
      event.preventDefault();
      setDrawerOpen(true);
      return;
    }

    if (event.target.closest('#close-drawer-btn') || event.target.id === 'drawer-backdrop') {
      event.preventDefault();
      setDrawerOpen(false);
      return;
    }

    if (event.target.closest('#lang-flag-btn')) {
      event.preventDefault();
      openLanguageModal();
      return;
    }

    if (event.target.closest('#close-lang-btn')) {
      document.getElementById('language-modal')?.classList.add('hidden');
      return;
    }

    if (event.target.closest('#open-notif-btn')) {
      event.preventDefault();
      renderNotificationsModal();
      document.getElementById('notifications-modal')?.classList.remove('hidden');
      return;
    }

    if (event.target.closest('#close-notif-btn')) {
      document.getElementById('notifications-modal')?.classList.add('hidden');
      return;
    }

    if (event.target.closest('#open-level-packs-btn')) {
      event.preventDefault();
      navigateTo('screen-level-packs');
      return;
    }

    if (event.target.closest('#play-level-counter-btn')) {
      event.preventDefault();
      openLevelsMenu();
      return;
    }

    if (event.target.closest('#reset-scores-btn')) {
      event.preventDefault();
      navigateTo('screen-play');
      openSettings();
      return;
    }

    const extBtn = event.target.closest('[data-external-url]');
    if (extBtn) {
      event.preventDefault();
      const url = sanitizePlaceholderToken(extBtn.getAttribute('data-external-url'), 'https://bekeiratsoftwares.com');
      window.open(url, '_blank', 'noopener');
    }
  });
}

function applyLanguage(code) {
  const meta = SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
  AppState.lang = meta.code;
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (val) el.textContent = val;
  });

  const drawerTitle = document.getElementById('drawer-title');
  const langTitle = document.getElementById('lang-modal-title');
  if (drawerTitle) drawerTitle.textContent = t('settingsTitle');
  if (langTitle) langTitle.textContent = t('selectLanguage');

  const flagImg = document.getElementById('active-lang-flag-img');
  const codeSpan = document.getElementById('active-lang-code');
  if (flagImg) flagImg.src = meta.flag;
  if (codeSpan) codeSpan.textContent = meta.code.toUpperCase();

  if (!document.getElementById('notifications-modal')?.classList.contains('hidden')) {
    renderNotificationsModal();
  }
  saveShellState();
}

function resolveLocalizedValue(val, lang = AppState.lang, fallback = '') {
  if (!val) return fallback;
  if (typeof val === 'string') return sanitizePlaceholderToken(val, fallback);
  const capKey = lang.charAt(0).toUpperCase() + lang.slice(1);
  const raw = val[lang] || val[capKey] || val[lang.toUpperCase()] || val.en || val.En || Object.values(val)[0] || fallback;
  return sanitizePlaceholderToken(String(raw || ''), fallback);
}

function getAdventureLevelIconUrl(levelNum, ext = 'png') {
  const levelsDir =
    AppConfigDB.directories?.levelIcons ||
    AppConfigDB.directories?.adventureLevelIcons ||
    'Commons/LevelIcons';
  const cleanDir = String(levelsDir).replace(/^\/+|\/+$/g, '');
  return `${TRIVIA_DATA_BASE}${cleanDir}/level_${levelNum}.${ext}`;
}

function renderMissions() {
  const list = document.getElementById('missions-list');
  const badge = document.getElementById('missions-progress-badge');
  if (!list) return;
  const claimed = new Set(AppState.claimedMissions || []);
  const missions = Array.isArray(MissionsDB) && MissionsDB.length ? MissionsDB : [
    { id: 'm1', type: 'score', target: 500, reward: '+100 pts', targetScreen: 'screen-play', title: 'First Sparkle', description: 'Score 500 total points.' },
    { id: 'm2', type: 'lines', target: 5, reward: '+150 pts', targetScreen: 'screen-play', title: 'Line Sweeper', description: 'Clear 5 full rows or columns.' }
  ];
  let doneCount = 0;
  const missionsDir = AppConfigDB.directories?.missionsIcons || 'Commons/MissionsIcons';
  const cleanMissionsDir = String(missionsDir).replace(/^\/+|\/+$/g, '');
  list.innerHTML = '';
  missions.forEach((m, idx) => {
    const id = m.id || `m-${idx + 1}`;
    const current = m.type === 'lines' ? AppState.linesCleared : m.type === 'level' ? AppState.maxLevel : AppState.score;
    const isDone = current >= (m.target || 1);
    const isClaimed = claimed.has(id);
    if (isDone) doneCount++;
    const title = resolveLocalizedValue(m.title, AppState.lang, `Mission ${idx + 1}`);
    const desc = resolveLocalizedValue(m.description, AppState.lang, '');
    const row = document.createElement('div');
    row.className = 'mission-strip';
    row.innerHTML = `<div><strong>${title}</strong><div><small>${desc}</small></div><small>${Math.min(current, m.target || 1)} / ${m.target || 1} • ${m.reward || ''}</small></div>`;
    const iconImg = document.createElement('img');
    iconImg.className = 'mission-icon';
    iconImg.src = `${TRIVIA_DATA_BASE}${cleanMissionsDir}/mission_${idx + 1}.png`;
    iconImg.alt = '';
    iconImg.onerror = () => { iconImg.style.display = 'none'; };
    row.insertBefore(iconImg, row.firstChild);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mission-action-btn ${isClaimed ? 'completed' : ''}`;
    btn.textContent = isClaimed ? 'CLAIMED' : isDone ? 'CLAIM' : 'GO';
    btn.onclick = () => {
      if (isDone && !isClaimed) {
        claimed.add(id);
        AppState.claimedMissions = Array.from(claimed);
        AppState.score += 100;
        AppState.bestScore = Math.max(AppState.bestScore, AppState.score);
        saveShellState();
        showToast(t('missionCompleteToast'));
        renderMissions();
      } else {
        navigateTo(m.targetScreen || 'screen-play');
      }
    };
    row.appendChild(btn);
    list.appendChild(row);
  });
  if (badge) badge.textContent = `${doneCount} / ${missions.length}`;
}

function renderLeaderboard() {
  const bestEl = document.getElementById('lb-personal-best');
  const maxEl = document.getElementById('lb-max-level');
  const list = document.getElementById('leaderboard-list');
  if (bestEl) bestEl.textContent = AppState.bestScore.toLocaleString();
  if (maxEl) maxEl.textContent = AppState.maxLevel;
  if (!list) return;
  const entries = [
    { name: 'You', score: AppState.bestScore, level: AppState.maxLevel, isPlayer: true },
    { name: 'RoyalBot AI', score: 4200, level: 5 },
    { name: 'JewelMaster', score: 2950, level: 4 },
    { name: 'GridRunner', score: 1600, level: 2 }
  ].sort((a, b) => b.score - a.score);
  list.innerHTML = entries.map((e, i) => `
    <div class="lb-row ${e.isPlayer ? 'player-row' : ''}">
      <strong>#${i + 1} ${e.name}</strong>
      <span>${t('level')} ${e.level} • ${e.score.toLocaleString()}</span>
    </div>
  `).join('');
}

function renderBonusGames() {
  const grid = document.getElementById('bonus-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const items = Array.isArray(BonusGamesDB) && BonusGamesDB.length ? BonusGamesDB.slice(0, 12) : [];
  const iconsDir = AppConfigDB.directories?.bonusGamesIcons || 'Commons/BonusGamesIcons';
  const topics = AppConfigDB.selectedTopics || ['landmarks', 'flags', 'capitals'];
  for (let i = 0; i < 12; i++) {
    const g = items[i] || {
      id: `bonus-${i + 1}`,
      title: `Bonus Game ${i + 1}`,
      description: `Puzzle & arcade challenge (${topics[i % topics.length]}).`,
      image: '',
      url: 'https://bekeiratsoftwares.com'
    };
    const title = resolveLocalizedValue(g.title, AppState.lang, `Bonus Game ${i + 1}`);
    const desc = resolveLocalizedValue(g.description, AppState.lang, 'Tap to play this bonus challenge.');
    const rawImg = g.image || '';
    const imgSrc = /^https?:\/\//i.test(rawImg) || rawImg.startsWith('./')
      ? rawImg
      : rawImg
        ? `./${iconsDir.replace(/^\/+/, '')}/${rawImg}`
        : `https://placehold.co/120x120/1e293b/fde047?text=B${i + 1}`;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'bonus-card';
    card.innerHTML = `
      <div class="bonus-card-top">
        <div class="bonus-card-img-box"><img src="${imgSrc}" alt="${title}" /></div>
        <div class="bonus-card-desc-box">${desc}</div>
      </div>
      <div class="bonus-card-title-bar">${title}</div>
    `;
    const imgEl = card.querySelector('img');
    if (imgEl) imgEl.onerror = () => { imgEl.src = `https://placehold.co/120x120/1e293b/fde047?text=B${i + 1}`; };
    card.addEventListener('click', () => {
      if (g.url) window.open(g.url, '_blank', 'noopener');
    });
    grid.appendChild(card);
  }
}

function renderLevelPacks() {
  const grid = document.getElementById('level-packs-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const packsDir = AppConfigDB.directories?.levelPacksIcons || 'Commons/LevelPacksIcons';
  for (let p = 1; p <= MAX_ADVENTURE_LEVELS; p++) {
    const reqScore = (p - 1) * 500;
    const unlocked = p === 1 || AppState.bestScore >= reqScore || p <= AppState.maxLevel;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `pack-card ${unlocked ? 'unlocked' : 'locked'}`;

    const titleEl = document.createElement('strong');
    titleEl.textContent = `${t('packLabel')} ${p}`;
    card.appendChild(titleEl);

    if (unlocked) {
      const iconUrl = `${TRIVIA_DATA_BASE}${packsDir.replace(/^\/+|\/+$/g, '')}/LevelPack_${p}.png`;
      const imgEl = document.createElement('img');
      imgEl.className = 'pack-icon-img';
      imgEl.src = iconUrl;
      imgEl.alt = `${t('packLabel')} ${p}`;
      imgEl.onerror = () => {
        imgEl.src = './assets/app-icon-1024×1024.png';
      };
      card.appendChild(imgEl);
    } else {
      const lockSlot = document.createElement('div');
      lockSlot.className = 'pack-lock-slot';
      lockSlot.appendChild(createClosedLockSvg('large'));
      card.appendChild(lockSlot);
    }

    const statusEl = document.createElement('small');
    statusEl.className = 'pack-card-status';
    statusEl.textContent = unlocked
      ? t('unlockedLabel')
      : tf('collectToUnlock', { score: reqScore });
    card.appendChild(statusEl);

    card.addEventListener('click', () => {
      if (!unlocked) {
        showToast(tf('unlockPackToast', { score: reqScore, pack: p }));
        return;
      }
      renderPackGames(p);
      navigateTo('screen-pack-games');
    });
    grid.appendChild(card);
  }
}

function renderPackGames(packNum) {
  const heading = document.getElementById('pack-games-heading');
  const grid = document.getElementById('pack-games-grid');
  if (heading) heading.textContent = `${t('packLabel').toUpperCase()} ${packNum}`;
  if (!grid) return;
  const rawList = Array.isArray(LevelPackGamesDB)
    ? LevelPackGamesDB.filter(g => Number(g['Level Pack'] ?? g.levelPack ?? g.pack) === Number(packNum))
    : LevelPackGamesDB[`pack_${packNum}`] || [];
  grid.innerHTML = '';
  rawList.forEach(st => {
    const title = (st.Title || st.title || 'Game').replace(/&mdash;/g, '—');
    const category = st.Category || st.category || 'Arcade';
    const image = st.Image || st.image || `https://placehold.co/320x200/0f172a/fde047?text=${encodeURIComponent(title)}`;
    const url = st.Url || st.url || '';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'pack-game-card';
    card.innerHTML = `
      <img class="pack-game-thumb" src="${image}" alt="${title}" />
      <div class="pack-game-meta">
        <span class="pack-game-category">${category}</span>
        <strong>${title}</strong>
      </div>
    `;
    const imgEl = card.querySelector('img');
    if (imgEl) imgEl.onerror = () => { imgEl.src = `https://placehold.co/320x200/0f172a/fde047?text=Game`; };
    card.addEventListener('click', () => {
      if (url) { window.open(url, '_blank', 'noopener'); return; }
      navigateTo('screen-play');
      const mode = st.mode || 'classic';
      if (mode === 'adventure') startAdventureLevel(st.level || 1);
      else if (mode === 'vs') startVsMode(st.difficulty || 'easy');
      else startGame(mode);
    });
    grid.appendChild(card);
  });
}

/* ==========================================================================
   120 FPS COAXIAL CIRCLES + FLYING ICONS CANVAS
   ========================================================================== */
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas?.getContext('2d');
let flyingIcons = [];

function resizeBgCanvas() {
  if (!bgCanvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  bgCanvas.width = Math.floor(window.innerWidth * dpr);
  bgCanvas.height = Math.floor(window.innerHeight * dpr);
  if (bgCtx) bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

async function fetchJsonWithFallback(paths, fallback) {
  for (const p of paths) {
    try {
      const res = await fetch(p, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch (_) {}
  }
  return fallback;
}

function initFlyingIcons() {
  const icons = Array.isArray(AppConfigDB.assets?.flyingIcons) && AppConfigDB.assets.flyingIcons.length
    ? AppConfigDB.assets.flyingIcons
    : DEFAULT_APP_CONFIG.assets.flyingIcons;
  flyingIcons = Array.from({ length: 12 }, (_, i) => ({
    s: icons[i % icons.length],
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2
  }));
}

function animateBg() {
  if (bgCtx) {
    const w = window.innerWidth, h = window.innerHeight;
    const isLight = document.body.classList.contains('landing-light-mode');
    bgCtx.clearRect(0, 0, w, h);
    ringOffset = (ringOffset + 1.1) % 88;
    const maxR = Math.hypot(w * 0.5, h * 0.5);
    bgCtx.lineWidth = 1.6;
    for (let r = maxR - ringOffset; r > 26; r -= 88) {
      bgCtx.beginPath();
      bgCtx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
      bgCtx.strokeStyle = isLight ? `rgba(2,132,199,${(1 - r / maxR) * 0.24})` : `rgba(56,189,248,${(1 - r / maxR) * 0.2})`;
      bgCtx.stroke();
    }
    flyingIcons.forEach(ic => {
      ic.x = (ic.x + ic.vx + w) % w;
      ic.y = (ic.y + ic.vy + h) % h;
      bgCtx.globalAlpha = isLight ? 0.35 : 0.2;
      bgCtx.font = '24px sans-serif';
      bgCtx.fillText(ic.s, ic.x, ic.y);
    });
    bgCtx.globalAlpha = 1;
  }
  requestAnimationFrame(animateBg);
}

/* ==========================================================================
   MAGIC BLOCK BLITZ 2026 ENGINE (9x9 BOARD, DRAG, MODES, VS ROBOT)
   ========================================================================== */
const BOARD_SIZE = 9;
const JEWEL_COLORS = [
  'linear-gradient(145deg, #ff6b81, #ee5253)',
  'linear-gradient(145deg, #ffbe76, #f0932b)',
  'linear-gradient(145deg, #ffeaa7, #fdcb6e)',
  'linear-gradient(145deg, #55efc4, #00b894)',
  'linear-gradient(145deg, #74b9ff, #0984e3)',
  'linear-gradient(145deg, #a29bfe, #6c5ce7)',
  'linear-gradient(145deg, #fd79a8, #e84393)'
];
const PIECE_SHAPES = [
  [[1]], [[1, 1]], [[1], [1]], [[1, 1, 1]], [[1], [1], [1]],
  [[1, 1], [1, 1]], [[1, 1, 1], [0, 1, 0]], [[0, 1, 0], [1, 1, 1]],
  [[1, 0], [1, 0], [1, 1]], [[0, 1], [0, 1], [1, 1]],
  [[1, 1, 1], [1, 0, 0]], [[1, 1, 1], [0, 0, 1]],
  [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 1, 1]], [[1], [1], [1], [1]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]]
];
const LEVEL_TARGETS = [1000, 2000, 3200, 4500, 6000, 7500, 9200, 11000, 13000, 15000];
const ICON_SVGS = {
  infinity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 12c-1.9 0-3.5-1.3-3.5-3s1.6-3 3.5-3c2.8 0 4.7 6 7.5 6 1.9 0 3.5-1.3 3.5-3s-1.6-3-3.5-3c-2.8 0-4.7 6-7.5 6z"/></svg>',
  stopwatch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/></svg>',
  snowflake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4 6l16 12M20 6L4 18M12 5L9 2M12 5l3-3M12 19l-3 3M12 19l3 3"/></svg>',
  bomb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="15" r="6"/><path d="M14 11l3-3M16 4v3M20 6h-3M19 2l-1.5 1.5"/></svg>'
};
const MOD_DEFINITIONS = [
  { id: 'classic', name: 'Classic Zen', icon: 'infinity', desc: 'Endless jewel puzzle' },
  { id: 'blitz60', name: '60s Time Blitz', icon: 'stopwatch', desc: 'Beat the 60s clock' },
  { id: 'ice', name: 'Frost Breaker', icon: 'snowflake', desc: 'Shatter frozen tiles' },
  { id: 'bomb', name: 'Bomb Defusal', icon: 'bomb', desc: 'Clear bombs before 0' }
];

let currentMode = 'classic', currentAdventureLevel = 1, currentScore = 0, highScore = 0;
let shufflesRemaining = 1, isGameEnded = false, isRescueModalOpen = false, timerInterval = null, timeLeft = 60;
let boardMeta = [], boardCells = [], dockPieces = [null, null, null];
let dragState = { active: false, slotIndex: -1, piece: null, ghostEl: null, isVs: false, hoverRow: -1, hoverCol: -1 };
let isVsMode = false, vsDifficulty = 'easy', vsPlayerScore = 0, vsRobotScore = 0;
let vsPlayerMeta = [], vsRobotMeta = [], vsPlayerCells = [], vsRobotCells = [];
let vsPlayerDock = [null, null, null], vsRobotDock = [null, null, null], robotTurnTimeout = null;

function createEmptyMeta() {
  return Array.from({ length: BOARD_SIZE }, () => Array.from({ length: BOARD_SIZE }, () => ({ color: null, type: 'normal', timer: 0, iceHp: 0 })));
}

function buildBoardDOM(id, cache) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = ''; cache.length = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    const row = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      el.appendChild(cell); row.push(cell);
    }
    cache.push(row);
  }
}

function renderBoard(el, meta, cache) {
  if (!el || !cache.length) return;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = cache[r][c], d = meta[r][c];
      cell.innerHTML = ''; cell.classList.remove('line-clear-preview');
      if (d && d.color) {
        const b = document.createElement('div');
        b.className = 'block'; b.style.background = d.color;
        if (d.type === 'ice') b.classList.add('block-ice');
        if (d.type === 'bomb') { b.classList.add('block-bomb'); b.innerHTML = `<span class="bomb-counter">${d.timer}</span>`; }
        cell.appendChild(b);
      }
    }
  }
}

function canPlaceOnData(meta, piece, sr, sc) {
  if (!piece || sr < 0 || sc < 0 || sr + piece.shape.length > BOARD_SIZE || sc + piece.shape[0].length > BOARD_SIZE) return false;
  for (let r = 0; r < piece.shape.length; r++)
    for (let c = 0; c < piece.shape[0].length; c++)
      if (piece.shape[r][c] && meta[sr + r][sc + c].color !== null) return false;
  return true;
}

function canPieceFitAnywhere(meta, piece) {
  for (let r = 0; r < BOARD_SIZE; r++)
    for (let c = 0; c < BOARD_SIZE; c++)
      if (canPlaceOnData(meta, piece, r, c)) return true;
  return false;
}

function generateSmartPiece(meta, favorFit = true) {
  const color = JEWEL_COLORS[Math.floor(Math.random() * JEWEL_COLORS.length)];
  const shuffled = [...PIECE_SHAPES].sort(() => Math.random() - 0.5);
  if (favorFit) for (const shape of shuffled) if (canPieceFitAnywhere(meta, { shape, color })) return { shape, color };
  return { shape: shuffled[0], color };
}

function fillDock(prefix, arr, isVs = false) {
  for (let i = 0; i < 3; i++) {
    const slot = document.getElementById(`${prefix}-${i}`);
    if (!slot) continue;
    slot.innerHTML = ''; slot.classList.remove('hidden-piece');
    const piece = arr[i]; if (!piece) continue;
    const container = document.createElement('div');
    container.className = 'piece-container';
    container.style.gridTemplateColumns = `repeat(${piece.shape[0].length}, 18px)`;
    container.style.gridTemplateRows = `repeat(${piece.shape.length}, 18px)`;
    if (!canPieceFitAnywhere(isVs ? vsPlayerMeta : boardMeta, piece)) container.classList.add('piece-unplayable');
    piece.shape.forEach(row => row.forEach(v => {
      const cell = document.createElement('div');
      if (v) { cell.className = 'block'; cell.style.background = piece.color; } else cell.className = 'piece-cell empty';
      container.appendChild(cell);
    }));
    container.addEventListener('pointerdown', e => startPieceDrag(e, i, piece, isVs));
    slot.appendChild(container);
  }
}

function startPieceDrag(e, slotIndex, piece, isVs) {
  if (isGameEnded || isRescueModalOpen) return;
  initAudio(); e.preventDefault(); playTone(480, 'sine', 0.08);
  document.getElementById(`${isVs ? 'vs-slot' : 'slot'}-${slotIndex}`)?.classList.add('hidden-piece');
  const rect = document.getElementById(isVs ? 'vs-player-board' : 'game-board').getBoundingClientRect();
  const cellPx = Math.floor((rect.width - 16) / BOARD_SIZE);
  const ghost = document.createElement('div');
  ghost.className = 'piece-container';
  ghost.style.cssText = `position:fixed;pointer-events:none;z-index:9999;grid-template-columns:repeat(${piece.shape[0].length},${cellPx}px);grid-template-rows:repeat(${piece.shape.length},${cellPx}px);`;
  piece.shape.forEach(row => row.forEach(v => {
    const c = document.createElement('div');
    if (v) { c.className = 'block'; c.style.background = piece.color; } else c.className = 'piece-cell empty';
    ghost.appendChild(c);
  }));
  document.body.appendChild(ghost);
  dragState = { active: true, slotIndex, piece, ghostEl: ghost, isVs, hoverRow: -1, hoverCol: -1 };
  updateDragPosition(e.clientX, e.clientY);
}

function clearHoverPreviews(cache) {
  cache.forEach(row => row.forEach(c => c.classList.remove('line-clear-preview')));
}

function updateDragPosition(x, y) {
  const g = dragState.ghostEl; if (!g) return;
  const gRect = g.getBoundingClientRect(), offsetY = 58;
  g.style.left = `${x - gRect.width / 2}px`; g.style.top = `${y - gRect.height / 2 - offsetY}px`;
  const cache = dragState.isVs ? vsPlayerCells : boardCells;
  const meta = dragState.isVs ? vsPlayerMeta : boardMeta;
  clearHoverPreviews(cache);
  const bRect = document.getElementById(dragState.isVs ? 'vs-player-board' : 'game-board').getBoundingClientRect();
  const step = bRect.width / BOARD_SIZE;
  const col = Math.floor((x - gRect.width / 2 + step * 0.5 - bRect.left) / step);
  const row = Math.floor((y - gRect.height / 2 - offsetY + step * 0.5 - bRect.top) / step);
  if (canPlaceOnData(meta, dragState.piece, row, col)) {
    dragState.hoverRow = row; dragState.hoverCol = col;
    dragState.piece.shape.forEach((rw, r) => rw.forEach((v, c) => { if (v) cache[row + r][col + c].classList.add('line-clear-preview'); }));
  } else { dragState.hoverRow = -1; dragState.hoverCol = -1; }
}

function placePieceOnBoard(meta, piece, sr, sc) {
  piece.shape.forEach((rw, r) => rw.forEach((v, c) => { if (v) meta[sr + r][sc + c] = { color: piece.color, type: 'normal', timer: 0, iceHp: 0 }; }));
}

function evaluateAndClearLines(meta, isVs) {
  const fullRows = [], fullCols = [];
  for (let r = 0; r < BOARD_SIZE; r++) if (meta[r].every(c => c.color !== null)) fullRows.push(r);
  for (let c = 0; c < BOARD_SIZE; c++) if (meta.every(row => row[c].color !== null)) fullCols.push(c);
  const lines = fullRows.length + fullCols.length;
  let pts = 25;
  if (lines > 0) {
    playTone(780 + lines * 80, 'sine', 0.2);
    const set = new Set();
    fullRows.forEach(r => { for (let c = 0; c < BOARD_SIZE; c++) set.add(`${r},${c}`); });
    fullCols.forEach(c => { for (let r = 0; r < BOARD_SIZE; r++) set.add(`${r},${c}`); });
    set.forEach(k => {
      const [r, c] = k.split(',').map(Number);
      meta[r][c] = { color: null, type: 'normal', timer: 0, iceHp: 0 };
      pts += 15;
    });
    if (!isVs) { AppState.linesCleared += lines; saveShellState(); }
    const el = document.createElement('div');
    el.className = `floating-text ${lines >= 3 ? 'txt-mega' : lines === 2 ? 'txt-super' : 'txt-good'}`;
    el.textContent = lines >= 3 ? `MEGA x${lines}!` : lines === 2 ? 'SUPER x2!' : 'GOOD!';
    el.style.left = `${window.innerWidth / 2}px`; el.style.top = `${window.innerHeight * 0.42}px`;
    document.body.appendChild(el); setTimeout(() => el.remove(), 1100);
  }
  return pts * Math.max(1, lines);
}

function finishPieceDrag() {
  const { slotIndex, piece, isVs, hoverRow, hoverCol, ghostEl } = dragState;
  ghostEl?.remove();
  clearHoverPreviews(boardCells); clearHoverPreviews(vsPlayerCells);
  dragState = { active: false, slotIndex: -1, piece: null, ghostEl: null, isVs: false, hoverRow: -1, hoverCol: -1 };
  if (hoverRow === -1 || hoverCol === -1) {
    document.getElementById(`${isVs ? 'vs-slot' : 'slot'}-${slotIndex}`)?.classList.remove('hidden-piece');
    return;
  }
  playTone(620, 'triangle', 0.1);
  if (isVs) {
    placePieceOnBoard(vsPlayerMeta, piece, hoverRow, hoverCol); vsPlayerDock[slotIndex] = null;
    vsPlayerScore += evaluateAndClearLines(vsPlayerMeta, true); updateVsScores();
    renderBoard(document.getElementById('vs-player-board'), vsPlayerMeta, vsPlayerCells);
    if (vsPlayerDock.every(p => !p)) vsPlayerDock = [0,1,2].map(() => generateSmartPiece(vsPlayerMeta, true));
    fillDock('vs-slot', vsPlayerDock, true);
    if (vsPlayerScore >= 5000) endVsGame('You Win!', vsPlayerScore, 'green');
  } else {
    placePieceOnBoard(boardMeta, piece, hoverRow, hoverCol); dockPieces[slotIndex] = null;
    addSingleScore(evaluateAndClearLines(boardMeta, false));
    renderBoard(document.getElementById('game-board'), boardMeta, boardCells);
    if (dockPieces.every(p => !p)) dockPieces = [0,1,2].map(() => generateSmartPiece(boardMeta, true));
    fillDock('slot', dockPieces, false);
    if (currentMode === 'adventure' && checkAdventureProgress()) return;
    const rem = dockPieces.filter(Boolean);
    if (rem.length && !rem.some(p => canPieceFitAnywhere(boardMeta, p))) openRescueModal();
  }
}

function addSingleScore(pts) {
  currentScore += pts; AppState.score += pts;
  highScore = Math.max(highScore, currentScore); AppState.bestScore = Math.max(AppState.bestScore, AppState.score, currentScore);
  const unlock = Math.min(MAX_ADVENTURE_LEVELS, Math.floor(AppState.score / 1000) + 1);
  if (unlock > AppState.maxLevel) {
    AppState.maxLevel = unlock;
    showToast(tf('packUnlockedToast', { level: unlock }));
  }
  const sEl = document.getElementById('current-score'), bEl = document.getElementById('high-score');
  if (sEl) sEl.innerText = currentScore.toLocaleString();
  if (bEl && currentMode !== 'adventure') bEl.innerText = AppState.bestScore.toLocaleString();
  saveShellState();
}

function hideAllBlockBlitzOverlays() {
  ['start-screen','robot-menu','levels-screen','mods-screen','countdown-screen','settings-screen','reset-confirm-screen','level-complete-screen','game-over-screen','no-moves-modal']
    .forEach(id => document.getElementById(id)?.classList.add('hidden-screen'));
}

function startGame(mode = 'classic', advLevel = 1) {
  initAudio(); isVsMode = false; isGameEnded = false; isRescueModalOpen = false;
  currentMode = mode; currentAdventureLevel = advLevel; currentScore = 0; shufflesRemaining = 1;
  clearInterval(timerInterval); clearTimeout(robotTurnTimeout);
  hideAllBlockBlitzOverlays();
  document.getElementById('vs-game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  document.getElementById('game-ui')?.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  boardMeta = createEmptyMeta();
  document.getElementById('current-score').innerText = '0';
  document.getElementById('high-score').innerText = mode === 'adventure' ? (LEVEL_TARGETS[advLevel - 1] || 1000).toLocaleString() : AppState.bestScore.toLocaleString();
  document.getElementById('shuffle-badge').innerText = shufflesRemaining;
  renderBoard(document.getElementById('game-board'), boardMeta, boardCells);
  dockPieces = [0,1,2].map(() => generateSmartPiece(boardMeta, true));
  fillDock('slot', dockPieces, false);
  const timerUi = document.getElementById('timer-ui');
  if (mode === 'blitz60') {
    timeLeft = 60; timerUi?.classList.remove('hidden');
    document.getElementById('time-left').innerText = `⏱ ${timeLeft}s`;
    timerInterval = setInterval(() => {
      if (isGameEnded || isRescueModalOpen) return;
      timeLeft--; document.getElementById('time-left').innerText = `⏱ ${timeLeft}s`;
      if (timeLeft <= 0) triggerSingleGameOver("Time's Up!");
    }, 1000);
  } else timerUi?.classList.add('hidden');
}

function checkAdventureProgress() {
  if (isGameEnded || currentMode !== 'adventure') return false;
  const target = LEVEL_TARGETS[currentAdventureLevel - 1] || 1000;
  if (currentScore < target) return false;
  completeAdventureLevel();
  return true;
}
function completeAdventureLevel() {
  isGameEnded = true;
  clearInterval(timerInterval);
  const bonus = 150 * currentAdventureLevel;
  AppState.score += bonus;
  AppState.bestScore = Math.max(AppState.bestScore, AppState.score);
  AppState.maxLevel = Math.max(AppState.maxLevel, Math.min(MAX_ADVENTURE_LEVELS, currentAdventureLevel + 1));
  saveShellState();
  showToast(tf('levelClearedBonus', { level: currentAdventureLevel, bonus, score: t('score') }));
  document.getElementById('level-complete-screen')?.classList.remove('hidden-screen');
}
function startAdventureLevel(lvl) {
  const clamped = Math.min(MAX_ADVENTURE_LEVELS, Math.max(1, lvl));
  AppState.level = clamped;
  saveShellState();
  startGame('adventure', clamped);
}
function startNextLevel() {
  if (currentAdventureLevel >= MAX_ADVENTURE_LEVELS) { returnToMenu(); return; }
  startAdventureLevel(currentAdventureLevel + 1);
}
function retryCurrentMode() { isVsMode ? startVsMode(vsDifficulty) : currentMode === 'adventure' ? startAdventureLevel(currentAdventureLevel) : startGame(currentMode); }
function returnToMenu() {
  isGameEnded = true; isVsMode = false; clearInterval(timerInterval); clearTimeout(robotTurnTimeout);
  hideAllBlockBlitzOverlays();
  document.getElementById('game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  document.getElementById('vs-game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  document.getElementById('start-screen')?.classList.remove('hidden-screen');
}
function openLevelsMenu() {
  hideAllBlockBlitzOverlays();
  const c = document.getElementById('levels-chain-container');
  document.getElementById('unlocked-count').innerText = AppState.maxLevel;
  c.innerHTML = '';
  for (let lvl = 1; lvl <= MAX_ADVENTURE_LEVELS; lvl++) {
    const unlocked = lvl <= AppState.maxLevel;
    const btn = document.createElement('button');
    btn.className = `level-node-btn ${unlocked ? '' : 'locked'}`;

    const leftWrap = document.createElement('span');
    leftWrap.className = 'level-node-left';

    const iconImg = document.createElement('img');
    iconImg.className = 'level-node-icon';
    iconImg.alt = `${t('level')} ${lvl}`;
    iconImg.loading = 'eager';
    iconImg.decoding = 'async';
    iconImg.dataset.extStage = 'png';
    iconImg.onerror = () => {
      if (iconImg.dataset.extStage === 'png') {
        iconImg.dataset.extStage = 'jpg';
        iconImg.src = getAdventureLevelIconUrl(lvl, 'jpg');
      } else if (iconImg.dataset.extStage === 'jpg') {
        iconImg.dataset.extStage = 'webp';
        iconImg.src = getAdventureLevelIconUrl(lvl, 'webp');
      } else {
        const ph = document.createElement('span');
        ph.className = 'level-node-icon level-icon-fallback';
        ph.textContent = '💎';
        iconImg.replaceWith(ph);
      }
    };
    iconImg.src = getAdventureLevelIconUrl(lvl, 'png');

    const labelSpan = document.createElement('span');
    labelSpan.textContent = tf('levelProgress', { level: lvl, current: unlocked ? 1 : 0, total: 1 });

    leftWrap.appendChild(iconImg);
    if (!unlocked) {
      const lockWrap = document.createElement('span');
      lockWrap.className = 'level-node-lock';
      lockWrap.appendChild(createClosedLockSvg('compact'));
      leftWrap.appendChild(lockWrap);
    }
    leftWrap.appendChild(labelSpan);

    const goalSpan = document.createElement('span');
    goalSpan.textContent = `${t('score')}: ${LEVEL_TARGETS[lvl - 1]}`;

    btn.appendChild(leftWrap);
    btn.appendChild(goalSpan);
    btn.onclick = () => (unlocked ? startAdventureLevel(lvl) : showToast(tf('completePrevLevelToast', { level: lvl - 1 })));

    const row = document.createElement('div');
    row.className = 'level-node-row';
    row.appendChild(btn);
    c.appendChild(row);
  }
  document.getElementById('levels-screen')?.classList.remove('hidden-screen');
}
function returnToMenuFromLevels() { returnToMenu(); }
function openModsMenu() { hideAllBlockBlitzOverlays(); document.getElementById('mods-screen')?.classList.remove('hidden-screen'); }
function closeModsMenu() { returnToMenu(); }
function openRobotMenu() { hideAllBlockBlitzOverlays(); document.getElementById('robot-menu')?.classList.remove('hidden-screen'); }
function closeRobotMenu() { returnToMenu(); }

function startVsMode(difficulty = 'easy') {
  isVsMode = true; isGameEnded = false; vsDifficulty = difficulty; vsPlayerScore = 0; vsRobotScore = 0;
  clearInterval(timerInterval); clearTimeout(robotTurnTimeout); hideAllBlockBlitzOverlays();
  document.getElementById('game-ui')?.classList.add('hidden', 'opacity-0', 'pointer-events-none');
  document.getElementById('vs-game-ui')?.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  vsPlayerMeta = createEmptyMeta(); vsRobotMeta = createEmptyMeta();
  renderBoard(document.getElementById('vs-player-board'), vsPlayerMeta, vsPlayerCells);
  renderBoard(document.getElementById('vs-robot-board'), vsRobotMeta, vsRobotCells);
  vsPlayerDock = [0,1,2].map(() => generateSmartPiece(vsPlayerMeta, true));
  vsRobotDock = [0,1,2].map(() => generateSmartPiece(vsRobotMeta, true));
  fillDock('vs-slot', vsPlayerDock, true); updateVsScores(); scheduleRobotTurn();
}

function updateVsScores() {
  document.getElementById('top-player-score').innerText = vsPlayerScore.toLocaleString();
  document.getElementById('top-robot-score').innerText = vsRobotScore.toLocaleString();
  document.getElementById('player-progress').style.width = `${Math.min(100, (vsPlayerScore / 5000) * 100)}%`;
  document.getElementById('robot-progress').style.width = `${Math.min(100, (vsRobotScore / 5000) * 100)}%`;
}

function scheduleRobotTurn() {
  if (!isVsMode || isGameEnded) return;
  const delays = { easy: 2600, medium: 1900, pro: 1350, hacker: 900 };
  robotTurnTimeout = setTimeout(() => {
    if (!isVsMode || isGameEnded) return;
    let moved = false;
    for (let i = 0; i < 3 && !moved; i++) {
      const p = vsRobotDock[i]; if (!p) continue;
      for (let r = 0; r < BOARD_SIZE && !moved; r++)
        for (let c = 0; c < BOARD_SIZE && !moved; c++)
          if (canPlaceOnData(vsRobotMeta, p, r, c)) {
            placePieceOnBoard(vsRobotMeta, p, r, c); vsRobotDock[i] = null;
            vsRobotScore += evaluateAndClearLines(vsRobotMeta, true); moved = true;
          }
    }
    if (!moved) vsRobotMeta = createEmptyMeta();
    if (!moved || vsRobotDock.every(p => !p)) vsRobotDock = [0,1,2].map(() => generateSmartPiece(vsRobotMeta, true));
    renderBoard(document.getElementById('vs-robot-board'), vsRobotMeta, vsRobotCells); updateVsScores();
    vsRobotScore >= 5000 ? endVsGame('Robot Wins!', vsRobotScore, 'red') : scheduleRobotTurn();
  }, delays[vsDifficulty] || 2000);
}

function endVsGame(title, score, color) {
  isGameEnded = true; clearTimeout(robotTurnTimeout);
  if (title === 'You Win!') addSingleScore(500);
  const tEl = document.getElementById('game-over-title');
  tEl.innerText = title; tEl.className = `bb-title ${color === 'green' ? 'text-emerald-400' : 'text-rose-500'}`;
  document.getElementById('final-score').innerText = score.toLocaleString();
  document.getElementById('game-over-screen')?.classList.remove('hidden-screen');
}

function openRescueModal() { isRescueModalOpen = true; document.getElementById('modal-shuffle-count').innerText = shufflesRemaining; document.getElementById('no-moves-modal')?.classList.remove('hidden-screen'); }
function rescueWithFreeShuffle() { if (shufflesRemaining <= 0) return; shufflesRemaining--; document.getElementById('shuffle-badge').innerText = shufflesRemaining; isRescueModalOpen = false; document.getElementById('no-moves-modal')?.classList.add('hidden-screen'); dockPieces = [0,1,2].map(() => generateSmartPiece(boardMeta, true)); fillDock('slot', dockPieces, false); }
function rescueWithVideoAd() { document.getElementById('rescue-actions')?.classList.add('hidden'); document.getElementById('ad-progress-box')?.classList.remove('hidden'); setTimeout(() => { isRescueModalOpen = false; document.getElementById('ad-progress-box')?.classList.add('hidden'); document.getElementById('rescue-actions')?.classList.remove('hidden'); document.getElementById('no-moves-modal')?.classList.add('hidden-screen'); dockPieces = [0,1,2].map(() => generateSmartPiece(boardMeta, true)); fillDock('slot', dockPieces, false); }, 1800); }
function declineRescueAndEnd() { isRescueModalOpen = false; document.getElementById('no-moves-modal')?.classList.add('hidden-screen'); triggerSingleGameOver('No Space Left!'); }
function useHeaderShuffle() { if (shufflesRemaining <= 0) return showToast(t('noShufflesToast')); shufflesRemaining--; document.getElementById('shuffle-badge').innerText = shufflesRemaining; dockPieces = [0,1,2].map(() => generateSmartPiece(boardMeta, true)); fillDock('slot', dockPieces, false); }
function triggerSingleGameOver(msg) { isGameEnded = true; clearInterval(timerInterval); document.getElementById('game-over-title').innerText = msg; document.getElementById('final-score').innerText = currentScore.toLocaleString(); document.getElementById('game-over-screen')?.classList.remove('hidden-screen'); }
function openSettings() { syncAudioControlsUI(); document.getElementById('settings-screen')?.classList.remove('hidden-screen'); }
function closeSettings() { document.getElementById('settings-screen')?.classList.add('hidden-screen'); }
function confirmReset() { document.getElementById('reset-confirm-screen')?.classList.remove('hidden-screen'); }
function cancelReset() { document.getElementById('reset-confirm-screen')?.classList.add('hidden-screen'); }
function executeReset() { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(BB_STORAGE_KEY); location.reload(); }

/* ==========================================================================
   BOOT
   ========================================================================== */
window.addEventListener('DOMContentLoaded', async () => {
  bindDelegatedShellEvents();
  resizeBgCanvas(); initFlyingIcons(); animateBg();
  window.addEventListener('resize', resizeBgCanvas);

  buildBoardDOM('game-board', boardCells);
  buildBoardDOM('vs-player-board', vsPlayerCells);
  buildBoardDOM('vs-robot-board', vsRobotCells);

  const modsGrid = document.getElementById('mods-grid-container');
  if (modsGrid) {
    MOD_DEFINITIONS.forEach(m => {
      const b = document.createElement('button'); b.className = 'mod-card-btn';
      b.innerHTML = `<span class="mod-card-icon">${ICON_SVGS[m.icon]}</span><strong>${m.name}</strong><small>${m.desc}</small>`;
      b.onclick = () => startGame(m.id); modsGrid.appendChild(b);
    });
  }

  window.addEventListener('pointermove', e => { if (dragState.active) updateDragPosition(e.clientX, e.clientY); });
  window.addEventListener('pointerup', () => { if (dragState.active) finishPieceDrag(); });

  document.getElementById('notif-mute-btn')?.addEventListener('click', () => { AppState.notificationsMuted = !AppState.notificationsMuted; syncAudioControlsUI(); saveShellState(); });
  document.getElementById('sfx-mute-btn')?.addEventListener('click', () => { AppState.sfxMuted = !AppState.sfxMuted; syncAudioControlsUI(); saveShellState(); });
  document.getElementById('ambient-mute-btn')?.addEventListener('click', () => { AppState.ambientMuted = !AppState.ambientMuted; syncAudioControlsUI(); saveShellState(); });
  document.getElementById('sfx-volume-slider')?.addEventListener('input', e => { AppState.sfxVolume = e.target.value / 100; syncAudioControlsUI(); saveShellState(); });
  document.getElementById('ambient-volume-slider')?.addEventListener('input', e => { AppState.ambientVolume = e.target.value / 100; syncAudioControlsUI(); saveShellState(); });

  try {
    const [cfg, s, m, lp, bg, notif] = await Promise.all([
      fetchJsonWithFallback(['./jsons/app.json', './app.json'], DEFAULT_APP_CONFIG),
      fetchJsonWithFallback(['./jsons/strings.json', './strings.json'], {}),
      fetchJsonWithFallback(['./jsons/missions.json', './missions.json'], []),
      fetchJsonWithFallback(['./jsons/LevelPackGames.json', './LevelPackGames.json'], {}),
      fetchJsonWithFallback(['./jsons/bonusGames.json', './bonusGames.json'], []),
      fetchJsonWithFallback(['./jsons/notifications.json', './notifications.json'], { notifications: [] })
    ]);
    AppConfigDB = normalizeAppConfig(cfg);
    StringsDB = s || {};
    MissionsDB = Array.isArray(m) ? m : (m?.missions || []);
    LevelPackGamesDB = lp || {};
    BonusGamesDB = Array.isArray(bg) ? bg : (bg?.games || []);
    NotificationsDB = Array.isArray(notif) ? notif : (notif?.notifications || []);
  } catch (_) {
    AppConfigDB = cloneDefaultConfig();
  }

  const cleanTitle = sanitizePlaceholderToken(AppConfigDB.appName, 'Jewel Blocks Puzzle 2026');
  document.title = cleanTitle;
  const homeTitle = document.getElementById('home-app-title');
  if (homeTitle && !StringsDB?.[AppState.lang]?.appTitle) homeTitle.textContent = cleanTitle;

  initFlyingIcons();
  applyLanguage(AppState.lang);
  syncAudioControlsUI();
  saveShellState();

  const heroImg = document.getElementById('hero-app-icon');
  if (heroImg) heroImg.onerror = () => { heroImg.src = './assets/app-icon-1024×1024.png'; };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});