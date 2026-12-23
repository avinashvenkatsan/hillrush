# 🏎️ HILL RUSH – Extreme Hill Climbing Racing Game

A production-quality, browser-based 2D hill climbing racing game built with **HTML5**, **CSS3**, **JavaScript (ES6+)**, **Phaser 3**, **Matter.js**, and **Vite**. Designed to run smoothly on desktop browsers, Android, iOS, and tablets with zero installation required.

---

## ✨ Features

- **Real Matter.js Physics Engine**: Rigid-body vehicle chassis, rotating wheels, spring-damper suspension constraints, torque, traction scaling, midair rotation, and driver-head crash detection.
- **Separated Architecture**: The website/menu UI layer (`index.html`, `src/styles/`, `src/main.js`) is cleanly decoupled from the Phaser 3 + Matter.js game engine (`src/game/`).
- **6 Unlockable Vehicles**: Each with distinct mass, torque, suspension stiffness, top speed, fuel capacity, and procedural visuals.
- **5 Unique Environments (Maps)**: Progressively challenging terrains with custom colors, friction values, hill amplitudes, and gravity (including low-gravity **Moon Adventure**).
- **4 Upgrade Categories × 10 Levels**: Upgrades directly modify live vehicle physics, grip, landing stability, and fuel tank capacity.
- **Endless Procedural Terrain**: Smooth interpolated hill chunks with progressive difficulty, dynamic coin & fuel can spawning, and automatic cleanup of distant physics bodies for stable performance.
- **Economy, Stunts & Milestones**: Collect coins, grab fuel cans, earn bonuses for front flips / back flips, and hit distance milestones (`250m`, `500m`, `1000m`, `2000m`, `5000m`).
- **Synthesized Web Audio API**: Dynamic engine idle/rev sound, coin pickup, fuel refill, stunt chime, and crash effects — complete with Master, Music, and SFX volume sliders plus a mute toggle.
- **Versioned Save System**: Persistent `localStorage` saving for coins, unlocked vehicles/maps, upgrade levels, best distance, player statistics, and audio settings, with safe validation and a reset-progress option.
- **Responsive Design & Multi-Touch Controls**: Full keyboard support on desktop and pointer-event pedals (`BRAKE` / `GAS`) on mobile and tablet devices.

---

## 🚗 Vehicles

| Vehicle | Unlock Price | Highlights |
| :--- | :---: | :--- |
| **Hill Climber Jeep** | Free | Balanced starter vehicle with reliable suspension |
| **Monster Truck** | 1,500 | Massive wheels, high ground clearance, heavy power |
| **Dirt Bike** | 2,500 | Lightweight, high acceleration, agile in midair |
| **Sports SUV** | 4,000 | High top speed, strong stability and fuel capacity |
| **Tractor** | 6,000 | Extreme uphill torque and maximum grip |
| **Rally Car** | 9,000 | Fastest overall with responsive handling |

---

## 🗺️ Environments & Maps

| Map | Difficulty | Unlock Price | Special Mechanics |
| :--- | :---: | :---: | :--- |
| **Green Hills** | Easy | Free | Rolling grassy terrain, standard grip |
| **Desert Adventure** | Medium | 1,200 | Sandy dunes with softer traction |
| **Snow Mountains** | Medium-Hard | 2,800 | Slippery icy peaks requiring smooth throttle |
| **Volcano** | Hard | 5,000 | Steep jagged volcanic terrain |
| **Moon Adventure** | Advanced | 7,500 | Low gravity (`0.42`) for massive jumps and flips |

---

## 🔧 Upgrades

Every vehicle has **10 levels** in each of the following categories:
- **Engine**: Increases torque, acceleration, and hill climbing power.
- **Tires**: Improves wheel friction and reduces slipping on steep slopes.
- **Suspension**: Improves landing stability and absorbs harsh bumps.
- **Fuel Tank**: Increases maximum fuel capacity for longer runs.

---

## 🎮 Controls

### Desktop
- **Accelerate / Lean Back**: `Right Arrow` or `D`
- **Brake / Reverse / Lean Forward**: `Left Arrow` or `A`
- **Pause / Resume**: `Esc`

### Mobile & Tablet
- **Left Pedal (`BRAKE`)**: Brake / reverse / tilt forward
- **Right Pedal (`GAS`)**: Accelerate / tilt backward
- Full multi-touch pointer support (`pointerdown`, `pointerup`, `pointercancel`, `pointerleave`).

---

## 🛠️ Tech Stack

- **Game Engine**: [Phaser 3](https://phaser.io/) (`^3.80.1`)
- **Physics Engine**: Matter.js (integrated via Phaser 3)
- **Build Tool**: [Vite](https://vitejs.dev/) (`^5.4.0`)
- **Frontend**: HTML5, CSS3, JavaScript (ES6+ Modules)
- **Audio**: Web Audio API (procedural synthesis)
- **Storage**: Browser `localStorage` (versioned JSON save format)

---

## 📁 Project Structure

```text
hill-rush/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.js                   # UI controller & Phaser bootstrap
    ├── styles/
    │   ├── main.css              # Design tokens, buttons, global styles
    │   ├── menu.css              # Navigation, screens, HUD, modals
    │   └── responsive.css        # Mobile & tablet breakpoints
    ├── data/
    │   ├── vehicles.js           # 6 vehicle definitions & physics specs
    │   ├── upgrades.js           # Upgrade categories & pricing curve
    │   └── maps.js               # 5 environment configs & gravity/friction
    ├── utils/
    │   ├── storage.js            # Versioned localStorage helpers
    │   └── helpers.js            # Math & formatting utilities
    └── game/
        ├── GameConfig.js         # Phaser + Matter.js configuration
        ├── scenes/
        │   ├── BootScene.js      # Initial boot scene
        │   ├── MenuScene.js      # Animated menu background
        │   └── GameScene.js      # Core gameplay loop, collisions & HUD hooks
        ├── entities/
        │   └── Vehicle.js        # Physics chassis, driver head, wheels & springs
        └── systems/
            ├── AudioSystem.js    # Web Audio API synth engine & SFX
            ├── EconomySystem.js  # Coin balance & transaction validation
            ├── FuelSystem.js     # Fuel consumption & refill logic
            ├── SaveSystem.js     # Persistent save state manager
            ├── TerrainGenerator.js # Chunked procedural terrain & cleanup
            └── UpgradeSystem.js  # Upgrade purchase & level progression
