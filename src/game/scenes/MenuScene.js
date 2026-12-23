import { MAPS } from '../../data/maps.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const mapId = this.game.registry.get('saveSystem').data.selectedMap;
    const map = MAPS.find(m => m.id === mapId) || MAPS[0];
    this.cameras.main.setBackgroundColor(map.skyTop);
    const w = this.scale.width;
    const h = this.scale.height;

    const g = this.add.graphics();
    // Rolling background hills for animated menu
    g.fillStyle(map.mountainColor, 0.5);
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 40) {
      g.lineTo(x, h * 0.62 + Math.sin(x * 0.008) * 50);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fillPath();

    g.fillStyle(map.groundTop, 1);
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 30) {
      g.lineTo(x, h * 0.78 + Math.sin(x * 0.014) * 32);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fillPath();
  }
}
