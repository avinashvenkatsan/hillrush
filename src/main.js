import Phaser from 'phaser';
import './styles/main.css';
import './styles/menu.css';
import './styles/responsive.css';

import { VEHICLES } from './data/vehicles.js';
import { MAPS } from './data/maps.js';
import { UPGRADE_CATEGORIES, getUpgradePrice } from './data/upgrades.js';
import { SaveSystem } from './game/systems/SaveSystem.js';
import { EconomySystem } from './game/systems/EconomySystem.js';
import { UpgradeSystem } from './game/systems/UpgradeSystem.js';
import { AudioSystem } from './game/systems/AudioSystem.js';
import { createGameConfig } from './game/GameConfig.js';
import { formatNumber } from './utils/helpers.js';

const saveSystem = new SaveSystem();
const economy = new EconomySystem(saveSystem);
const upgradeSystem = new UpgradeSystem(saveSystem, economy);
const audio = new AudioSystem(saveSystem);

const game = new Phaser.Game(createGameConfig('game-container'));
window.hillRushGame = game;
game.registry.set('saveSystem', saveSystem);
game.registry.set('economy', economy);
game.registry.set('audio', audio);

// DOM references
const topNav = document.getElementById('top-nav');
const navLinks = document.getElementById('nav-links');
const navCoinCount = document.getElementById('nav-coin-count');
const gameHud = document.getElementById('game-hud');
const pauseOverlay = document.getElementById('overlay-pause');
const goOverlay = document.getElementById('overlay-gameover');

function showScreen(name) {
  audio.unlock();
  navLinks.classList.remove('open');
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === name));
  pauseOverlay.classList.add('hidden');
  goOverlay.classList.add('hidden');

  if (name === 'play') {
    topNav.classList.add('hidden');
    gameHud.classList.remove('hidden');
    game.scene.stop('MenuScene');
    game.scene.start('GameScene');
    return;
  }

  gameHud.classList.add('hidden');
  topNav.classList.remove('hidden');
  audio.stopEngine();
  if (game.scene.isActive('GameScene')) game.scene.stop('GameScene');
  if (!game.scene.isActive('MenuScene')) game.scene.start('MenuScene');

  const target = document.getElementById(`screen-${name}`);
  if (target) target.classList.add('active');
  refreshUI();
}

function showNotification(text) {
  const wrap = document.getElementById('hud-notifications');
  const el = document.createElement('div');
  el.className = 'notif-toast';
  el.textContent = text;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 1450);
}

game.registry.set('onHUDUpdate', (data) => {
  document.getElementById('hud-distance').textContent = `${data.distance}m`;
  document.getElementById('hud-best').textContent = `${data.best}m`;
  document.getElementById('hud-coins').textContent = formatNumber(data.coins);
  document.getElementById('hud-speed').textContent = data.speed;
  const fill = document.getElementById('hud-fuel-fill');
  const pct = Math.max(0, Math.min(100, data.fuelRatio * 100));
  fill.style.width = `${pct}%`;
  fill.style.background = pct < 25 ? '#ef4444' : pct < 50 ? '#f59e0b' : 'linear-gradient(90deg, #22c55e, #84cc16)';
});

game.registry.set('onNotify', showNotification);

game.registry.set('onGameOver', (data) => {
  document.getElementById('go-reason').textContent = data.reason;
  document.getElementById('go-distance').textContent = `${data.distance}m`;
  document.getElementById('go-best').textContent = `${data.best}m`;
  document.getElementById('go-coins').textContent = formatNumber(data.coins);
  document.getElementById('go-stunts').textContent = formatNumber(data.stunts);
  document.getElementById('go-milestones').textContent = formatNumber(data.milestones);
  document.getElementById('go-total').textContent = formatNumber(data.total);
  goOverlay.classList.remove('hidden');
  refreshUI();
});

function refreshUI() {
  navCoinCount.textContent = formatNumber(saveSystem.data.coins);
  const selV = VEHICLES.find(v => v.id === saveSystem.data.selectedVehicle) || VEHICLES[0];
  const selM = MAPS.find(m => m.id === saveSystem.data.selectedMap) || MAPS[0];
  document.getElementById('menu-vehicle-name').textContent = selV.name;
  document.getElementById('menu-map-name').textContent = selM.name;
  document.getElementById('upgrade-vehicle-name').textContent = selV.name;

  renderGarage();
  renderMaps();
  renderUpgrades();
  renderStats();
  syncSettingsUI();
}

function renderGarage() {
  const grid = document.getElementById('garage-grid');
  grid.innerHTML = '';
  VEHICLES.forEach(v => {
    const unlocked = saveSystem.data.unlockedVehicles.includes(v.id);
    const selected = saveSystem.data.selectedVehicle === v.id;
    const card = document.createElement('div');
    card.className = `item-card ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`;
    card.innerHTML = `
      <div class="item-swatch">${v.emoji}</div>
      <div class="item-title">
        <span>${v.name}</span>
        <span class="badge ${unlocked ? '' : 'locked'}">${unlocked ? (selected ? 'SELECTED' : 'OWNED') : 'LOCKED'}</span>
      </div>
      <div class="stat-bars">
        <div class="stat-row"><span>Speed</span><div class="bar-bg"><div class="bar-fill" style="width:${v.stats.speed}%"></div></div></div>
        <div class="stat-row"><span>Power</span><div class="bar-bg"><div class="bar-fill" style="width:${v.stats.power}%"></div></div></div>
        <div class="stat-row"><span>Handling</span><div class="bar-bg"><div class="bar-fill" style="width:${v.stats.handling}%"></div></div></div>
        <div class="stat-row"><span>Fuel</span><div class="bar-bg"><div class="bar-fill" style="width:${v.stats.fuel}%"></div></div></div>
      </div>
    `;
    const btn = document.createElement('button');
    if (unlocked) {
      btn.className = `btn btn-small ${selected ? 'btn-success' : 'btn-primary'}`;
      btn.textContent = selected ? 'Selected' : 'Select';
      btn.onclick = () => {
        saveSystem.data.selectedVehicle = v.id;
        saveSystem.save();
        refreshUI();
      };
    } else {
      btn.className = 'btn btn-small btn-accent';
      btn.textContent = `Buy ● ${formatNumber(v.price)}`;
      btn.disabled = saveSystem.data.coins < v.price;
      btn.onclick = () => {
        if (economy.spendCoins(v.price)) {
          saveSystem.data.unlockedVehicles.push(v.id);
          saveSystem.data.selectedVehicle = v.id;
          saveSystem.save();
          audio.playCoin();
          refreshUI();
        }
      };
    }
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

function renderMaps() {
  const grid = document.getElementById('maps-grid');
  grid.innerHTML = '';
  MAPS.forEach(m => {
    const unlocked = saveSystem.data.unlockedMaps.includes(m.id);
    const selected = saveSystem.data.selectedMap === m.id;
    const card = document.createElement('div');
    card.className = `item-card ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`;
    card.innerHTML = `
      <div class="item-swatch">${m.emoji}</div>
      <div class="item-title">
        <span>${m.name}</span>
        <span class="badge ${unlocked ? '' : 'locked'}">${m.difficulty}</span>
      </div>
      <p class="muted">${m.description}</p>
    `;
    const btn = document.createElement('button');
    if (unlocked) {
      btn.className = `btn btn-small ${selected ? 'btn-success' : 'btn-primary'}`;
      btn.textContent = selected ? 'Selected' : 'Select Map';
      btn.onclick = () => {
        saveSystem.data.selectedMap = m.id;
        saveSystem.save();
        refreshUI();
      };
    } else {
      btn.className = 'btn btn-small btn-accent';
      btn.textContent = `Unlock ● ${formatNumber(m.price)}`;
      btn.disabled = saveSystem.data.coins < m.price;
      btn.onclick = () => {
        if (economy.spendCoins(m.price)) {
          saveSystem.data.unlockedMaps.push(m.id);
          saveSystem.data.selectedMap = m.id;
          saveSystem.save();
          audio.playCoin();
          refreshUI();
        }
      };
    }
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

function renderUpgrades() {
  const grid = document.getElementById('upgrades-grid');
  grid.innerHTML = '';
  const vId = saveSystem.data.selectedVehicle;
  const upg = saveSystem.getVehicleUpgrades(vId);
  UPGRADE_CATEGORIES.forEach(cat => {
    const lvl = upg[cat.id] || 0;
    const price = getUpgradePrice(cat, lvl);
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-title">
        <span>${cat.emoji} ${cat.name}</span>
        <span class="badge">LVL ${lvl}/${cat.maxLevel}</span>
      </div>
      <p class="muted">${cat.description}</p>
      <div class="bar-bg"><div class="bar-fill" style="width:${(lvl / cat.maxLevel) * 100}%"></div></div>
    `;
    const btn = document.createElement('button');
    if (price === null) {
      btn.className = 'btn btn-small btn-success';
      btn.textContent = 'MAXED OUT';
      btn.disabled = true;
    } else {
      btn.className = 'btn btn-small btn-accent';
      btn.textContent = `Upgrade ● ${formatNumber(price)}`;
      btn.disabled = saveSystem.data.coins < price;
      btn.onclick = () => {
        if (upgradeSystem.purchase(vId, cat.id)) {
          audio.playStunt();
          refreshUI();
        }
      };
    }
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

function renderStats() {
  const grid = document.getElementById('stats-grid');
  const d = saveSystem.data;
  const items = [
    ['Best Distance', `${formatNumber(d.bestDistance)}m`],
    ['Total Distance', `${formatNumber(d.totalDistance)}m`],
    ['Total Coins Earned', formatNumber(d.stats.totalCoinsEarned)],
    ['Total Runs', formatNumber(d.stats.runs)],
    ['Total Stunts', formatNumber(d.stats.totalStunts)],
    ['Vehicles Unlocked', `${d.unlockedVehicles.length}/${VEHICLES.length}`],
    ['Maps Unlocked', `${d.unlockedMaps.length}/${MAPS.length}`]
  ];
  grid.innerHTML = items.map(([k, v]) => `<div class="stat-box"><div class="muted">${k}</div><div class="val">${v}</div></div>`).join('');
}

function syncSettingsUI() {
  const s = saveSystem.data.settings;
  document.getElementById('vol-master').value = s.masterVolume;
  document.getElementById('vol-music').value = s.musicVolume;
  document.getElementById('vol-sfx').value = s.sfxVolume;
  document.getElementById('btn-toggle-mute').textContent = s.muted ? '🔇 Muted' : '🔊 Unmuted';
}

// Navigation events
document.querySelectorAll('[data-nav]').forEach(el => {
  el.addEventListener('click', () => showScreen(el.dataset.nav));
});
document.getElementById('btn-play-now').onclick = () => showScreen('play');
document.getElementById('mobile-menu-toggle').onclick = () => navLinks.classList.toggle('open');

// Settings events
['vol-master', 'vol-music', 'vol-sfx'].forEach((id, i) => {
  const key = ['masterVolume', 'musicVolume', 'sfxVolume'][i];
  document.getElementById(id).oninput = (e) => {
    saveSystem.data.settings[key] = parseFloat(e.target.value);
    saveSystem.save();
  };
});
document.getElementById('btn-toggle-mute').onclick = () => {
  saveSystem.data.settings.muted = !saveSystem.data.settings.muted;
  saveSystem.save();
  syncSettingsUI();
};
document.getElementById('btn-reset-progress').onclick = () => {
  if (confirm('Reset all coins, vehicles, upgrades, and stats?')) {
    saveSystem.reset();
    refreshUI();
  }
};

// Pause / Game Over events
document.getElementById('btn-pause').onclick = () => {
  const gs = game.registry.get('activeGameScene');
  if (gs && !gs.ended) {
    const paused = gs.togglePause();
    pauseOverlay.classList.toggle('hidden', !paused);
  }
};
document.getElementById('btn-resume').onclick = () => {
  const gs = game.registry.get('activeGameScene');
  if (gs) gs.togglePause();
  pauseOverlay.classList.add('hidden');
};
document.getElementById('btn-pause-restart').onclick = () => showScreen('play');
document.getElementById('btn-pause-settings').onclick = () => showScreen('settings');
document.getElementById('btn-pause-menu').onclick = () => showScreen('menu');

document.getElementById('btn-go-retry').onclick = () => showScreen('play');
document.getElementById('btn-go-garage').onclick = () => showScreen('garage');
document.getElementById('btn-go-menu').onclick = () => showScreen('menu');

// Multi-touch pointer controls
let gasPressed = false;
let brakePressed = false;
const gasBtn = document.getElementById('ctrl-gas');
const brakeBtn = document.getElementById('ctrl-brake');
const updateTouch = () => {
  gasBtn.classList.toggle('active', gasPressed);
  brakeBtn.classList.toggle('active', brakePressed);
  const gs = game.registry.get('activeGameScene');
  if (gs) gs.setTouchControls(gasPressed, brakePressed);
};
gasBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); gasPressed = true; updateTouch(); });
gasBtn.addEventListener('pointerup', () => { gasPressed = false; updateTouch(); });
gasBtn.addEventListener('pointercancel', () => { gasPressed = false; updateTouch(); });
gasBtn.addEventListener('pointerleave', () => { gasPressed = false; updateTouch(); });

brakeBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); brakePressed = true; updateTouch(); });
brakeBtn.addEventListener('pointerup', () => { brakePressed = false; updateTouch(); });
brakeBtn.addEventListener('pointercancel', () => { brakePressed = false; updateTouch(); });
brakeBtn.addEventListener('pointerleave', () => { brakePressed = false; updateTouch(); });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && game.scene.isActive('GameScene')) {
    document.getElementById('btn-pause').click();
  }
});

refreshUI();
