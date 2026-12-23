import { VEHICLES } from '../../data/vehicles.js';
import { MAPS } from '../../data/maps.js';
import { TerrainGenerator } from '../systems/TerrainGenerator.js';
import { Vehicle } from '../entities/Vehicle.js';
import { FuelSystem } from '../systems/FuelSystem.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.saveSystem = this.game.registry.get('saveSystem');
    this.economy = this.game.registry.get('economy');
    this.audio = this.game.registry.get('audio');
    this.onHUDUpdate = this.game.registry.get('onHUDUpdate');
    this.onNotify = this.game.registry.get('onNotify');
    this.onGameOver = this.game.registry.get('onGameOver');

    const vId = this.saveSystem.data.selectedVehicle;
    const mId = this.saveSystem.data.selectedMap;
    this.vehicleConfig = VEHICLES.find(v => v.id === vId) || VEHICLES[0];
    this.mapConfig = MAPS.find(m => m.id === mId) || MAPS[0];
    const upgrades = this.saveSystem.getVehicleUpgrades(this.vehicleConfig.id);

    this.cameras.main.setBackgroundColor(this.mapConfig.skyTop);
    this.matter.world.setGravity(0, this.mapConfig.gravityY);

    this.terrain = new TerrainGenerator(this, this.mapConfig);
    this.coins = [];
    this.fuelCans = [];
    this.terrain.generateInitial();

    this.vehicle = new Vehicle(this, 80, 380, this.vehicleConfig, upgrades);
    const maxFuel = this.vehicleConfig.baseFuel * (1 + (upgrades.fuel || 0) * 0.14);
    this.fuelSystem = new FuelSystem(maxFuel);

    this.startX = this.vehicle.chassis.position.x;
    this.distance = 0;
    this.coinsCollected = 0;
    this.stuntBonus = 0;
    this.milestoneBonus = 0;
    this.lastMilestone = 0;
    this.accumulatedAngle = 0;
    this.lastAngle = this.vehicle.chassis.angle;
    this.ended = false;
    this.isPaused = false;
    this.emptyFuelTimer = 0;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyA = this.input.keyboard.addKey('A');
    this.keyD = this.input.keyboard.addKey('D');

    this.touchGas = false;
    this.touchBrake = false;
    this.game.registry.set('activeGameScene', this);

    this.matter.world.on('collisionstart', (event) => {
      if (this.ended) return;
      for (const pair of event.pairs) {
        const a = pair.bodyA.label;
        const b = pair.bodyB.label;
        if ((a === 'driver_head' && b === 'terrain') || (b === 'driver_head' && a === 'terrain')) {
          this.endRun('DRIVER DOWN!');
          break;
        }
      }
    });

    this.audio.unlock();
    this.audio.startEngine();
    this.cameras.main.startFollow(this.vehicle.chassis, true, 0.12, 0.12, -140, 20);
  }

  spawnCoin(x, y) {
    const circle = this.add.circle(x, y, 13, 0xffc82c);
    circle.setStrokeStyle(3, 0xb45309);
    circle.setDepth(4);
    this.coins.push({ x, y, obj: circle, collected: false });
  }

  spawnFuelCan(x, y) {
    const rect = this.add.rectangle(x, y, 22, 26, 0xef4444);
    rect.setStrokeStyle(2, 0xffffff);
    rect.setDepth(4);
    this.fuelCans.push({ x, y, obj: rect, collected: false });
  }

  setTouchControls(gas, brake) {
    this.touchGas = gas;
    this.touchBrake = brake;
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.matter.world.pause();
      this.audio.stopEngine();
    } else {
      this.matter.world.resume();
      this.audio.startEngine();
    }
    return this.isPaused;
  }

  update(time, delta) {
    if (this.ended || this.isPaused) return;
    const dt = Math.min(0.05, delta / 1000);

    const gas = this.touchGas || this.cursors.right.isDown || this.keyD.isDown;
    const brake = this.touchBrake || this.cursors.left.isDown || this.keyA.isDown;

    this.fuelSystem.consume(dt, gas || brake);
    const hasFuel = !this.fuelSystem.isEmpty();

    this.vehicle.applyControls(gas, brake, hasFuel);
    this.vehicle.render();

    const vx = this.vehicle.chassis.position.x;
    const vy = this.vehicle.chassis.position.y;
    const speed = this.vehicle.getSpeed();

    this.audio.updateEngine(speed / 12, gas && hasFuel);

    // Distance & milestones
    const dist = Math.max(0, Math.floor((vx - this.startX) / 22));
    if (dist > this.distance) this.distance = dist;
    const milestones = [250, 500, 1000, 2000, 5000];
    for (const m of milestones) {
      if (this.distance >= m && this.lastMilestone < m) {
        this.lastMilestone = m;
        const reward = Math.round(m * 0.5);
        this.milestoneBonus += reward;
        this.onNotify?.(`${m}m MILESTONE! +${reward}`);
        this.audio.playStunt();
      }
    }

    // Flip stunt detection
    const da = this.vehicle.chassis.angle - this.lastAngle;
    this.lastAngle = this.vehicle.chassis.angle;
    this.accumulatedAngle += da;
    if (Math.abs(this.accumulatedAngle) >= Math.PI * 1.85) {
      const label = this.accumulatedAngle < 0 ? 'BACK FLIP! +250' : 'FRONT FLIP! +250';
      this.stuntBonus += 250;
      this.saveSystem.data.stats.totalStunts += 1;
      this.accumulatedAngle = 0;
      this.onNotify?.(label);
      this.audio.playStunt();
    }

    // Collect coins
    for (const c of this.coins) {
      if (!c.collected && Math.hypot(vx - c.x, vy - c.y) < 58) {
        c.collected = true;
        c.obj.destroy();
        this.coinsCollected += 25;
        this.audio.playCoin();
      }
    }

    // Collect fuel
    for (const f of this.fuelCans) {
      if (!f.collected && Math.hypot(vx - f.x, vy - f.y) < 62) {
        f.collected = true;
        f.obj.destroy();
        this.fuelSystem.refill(100);
        this.onNotify?.('FUEL REFILLED!');
        this.audio.playFuel();
      }
    }

    // Out of fuel check
    if (!hasFuel) {
      if (speed < 0.8) {
        this.emptyFuelTimer += dt;
        if (this.emptyFuelTimer > 1.8) this.endRun('OUT OF FUEL!');
      } else {
        this.emptyFuelTimer = 0;
      }
    }

    this.terrain.update(vx);
    this.onHUDUpdate?.({
      distance: this.distance,
      best: Math.max(this.saveSystem.data.bestDistance, this.distance),
      coins: this.coinsCollected,
      speed: Math.round(speed * 10),
      fuelRatio: this.fuelSystem.getRatio()
    });
  }

  endRun(reason) {
    if (this.ended) return;
    this.ended = true;
    this.audio.stopEngine();
    this.audio.playCrash();

    const totalEarned = this.coinsCollected + this.stuntBonus + this.milestoneBonus;
    this.economy.addCoins(totalEarned);
    this.saveSystem.data.totalDistance += this.distance;
    this.saveSystem.data.stats.runs += 1;
    const vId = this.vehicleConfig.id;
    this.saveSystem.data.stats.vehicleUsage[vId] = (this.saveSystem.data.stats.vehicleUsage[vId] || 0) + 1;
    if (this.distance > this.saveSystem.data.bestDistance) {
      this.saveSystem.data.bestDistance = this.distance;
    }
    this.saveSystem.save();

    this.onGameOver?.({
      reason,
      distance: this.distance,
      best: this.saveSystem.data.bestDistance,
      coins: this.coinsCollected,
      stunts: this.stuntBonus,
      milestones: this.milestoneBonus,
      total: totalEarned
    });
  }
}
