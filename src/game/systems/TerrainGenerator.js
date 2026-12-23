export class TerrainGenerator {
  constructor(scene, mapConfig) {
    this.scene = scene;
    this.map = mapConfig;
    this.segmentWidth = 46;
    this.chunkSize = 16;
    this.lastIndex = 0;
    this.lastX = -300;
    this.lastY = 460;
    this.chunks = [];
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(2);
    this.points = [];
  }

  getHeightAt(x) {
    const distMeters = Math.max(0, x / 22);
    const diff = Math.min(1.8, 0.35 + distMeters / 1600);
    const freq = this.map.freqScale;
    const amp = this.map.ampScale * diff;
    const base = 460;
    if (x < 260) return base;
    const t = (x - 260) * 0.0045 * freq;
    const wave =
      Math.sin(t) * 85 * amp +
      Math.sin(t * 2.1 + 1.2) * 34 * amp +
      Math.cos(t * 0.55) * 60 * amp;
    return base + wave;
  }

  generateInitial() {
    for (let i = 0; i < 4; i++) {
      this.generateNextChunk();
    }
  }

  generateNextChunk() {
    const Matter = Phaser.Physics.Matter.Matter;
    const chunkBodies = [];
    const chunkPoints = [];
    for (let i = 0; i < this.chunkSize; i++) {
      const x1 = this.lastX;
      const y1 = this.lastY;
      const x2 = x1 + this.segmentWidth;
      const y2 = this.getHeightAt(x2);
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      const len = Math.hypot(x2 - x1, y2 - y1) + 4;
      const angle = Math.atan2(y2 - y1, x2 - x1);

      const body = Matter.Bodies.rectangle(cx, cy + 16, len, 32, {
        isStatic: true,
        angle,
        friction: this.map.friction,
        label: 'terrain',
        collisionFilter: { category: 0x0002 }
      });
      this.scene.matter.world.add(body);
      chunkBodies.push(body);
      chunkPoints.push({ x: x1, y: y1 });

      // Spawn coins & fuel on terrain
      if (x2 > 340 && this.lastIndex % 7 === 0) {
        this.scene.spawnCoin(cx, cy - 42);
      }
      if (x2 > 600 && this.lastIndex % 55 === 0) {
        this.scene.spawnFuelCan(cx, cy - 40);
      }

      this.lastX = x2;
      this.lastY = y2;
      this.lastIndex++;
    }
    this.chunks.push({ bodies: chunkBodies, points: chunkPoints, endX: this.lastX });
    this.redraw();
  }

  update(cameraX) {
    if (cameraX + 1800 > this.lastX) {
      this.generateNextChunk();
    }
    // Remove distant chunks behind camera for optimization
    while (this.chunks.length > 0 && this.chunks[0].endX < cameraX - 1000) {
      const old = this.chunks.shift();
      old.bodies.forEach(b => this.scene.matter.world.remove(b));
    }
    this.redraw();
  }

  redraw() {
    this.graphics.clear();
    if (this.chunks.length === 0) return;
    const allPts = [];
    for (const c of this.chunks) {
      for (const p of c.points) allPts.push(p);
    }
    allPts.push({ x: this.lastX, y: this.lastY });
    if (allPts.length < 2) return;

    // Ground fill polygon
    this.graphics.fillStyle(this.map.groundFill, 1);
    this.graphics.beginPath();
    this.graphics.moveTo(allPts[0].x, allPts[0].y);
    for (let i = 1; i < allPts.length; i++) {
      this.graphics.lineTo(allPts[i].x, allPts[i].y);
    }
    this.graphics.lineTo(allPts[allPts.length - 1].x, allPts[allPts.length - 1].y + 900);
    this.graphics.lineTo(allPts[0].x, allPts[0].y + 900);
    this.graphics.closePath();
    this.graphics.fillPath();

    // Top grass/surface stripe
    this.graphics.lineStyle(14, this.map.groundTop, 1);
    this.graphics.beginPath();
    this.graphics.moveTo(allPts[0].x, allPts[0].y + 4);
    for (let i = 1; i < allPts.length; i++) {
      this.graphics.lineTo(allPts[i].x, allPts[i].y + 4);
    }
    this.graphics.strokePath();
  }
}
