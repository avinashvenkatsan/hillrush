# HILL RUSH – Extreme Hill Climbing Racing Game

A production-quality, browser-based 2D hill climbing racing game built with **HTML5**, **CSS3**, **JavaScript (ES6+)**, **Phaser 3**, **Matter.js**, and **Vite**.

## Features
- **Real Matter.js Physics**: Rigid-body chassis, rotating wheels, spring-damper suspension constraints, torque, air rotation, traction, and roof/landing crash detection.
- **6 Unique Vehicles**: Hill Climber Jeep, Monster Truck, Dirt Bike, Sports SUV, Tractor, and Rally Car — each with distinct physics, stats, and procedural cartoon visuals.
- **5 Environments / Maps**: Green Hills, Desert Adventure, Snow Mountains, Volcano, and Moon Adventure (low gravity!).
- **4 Upgrade Categories (10 Levels Each)**: Engine, Tires, Suspension, and Fuel Tank — all directly modifying vehicle physics and fuel capacity.
- **Endless Procedural Terrain**: Smooth interpolated terrain chunks with progressive difficulty, object pooling, and automatic cleanup of distant chunks.
- **Coins, Fuel & Stunts**: Collectible coins, fuel cans, front/back flip & airtime stunt rewards, and distance milestone bonuses.
- **Synthesized Web Audio API**: Engine idle/rev, braking, jump, landing, coin, fuel, crash, and toggleable music/SFX with master/music/SFX volume sliders.
- **Responsive Design**: Desktop keyboard controls (`A`/`D` or `Left`/`Right`, `Space` boost, `Esc` pause) and multi-touch pointer controls for mobile/tablets.
- **Versioned Save System**: Persistent LocalStorage progress with validation and safe reset.

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment
Deploy the `dist/` folder directly to **Netlify**, **Vercel**, or **Render** as a static site.
- **Build command**: `npm run build`
- **Publish directory**: `dist`
