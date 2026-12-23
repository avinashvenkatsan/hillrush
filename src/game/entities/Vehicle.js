export class Vehicle {
  constructor(scene, x, y, config, upgrades) {
    this.scene = scene;
    this.config = config;
    const Matter = Phaser.Physics.Matter.Matter;

    const engLevel = upgrades.engine || 0;
    const tireLevel = upgrades.tires || 0;
    const suspLevel = upgrades.suspension || 0;

    this.torque = config.baseTorque * (1 + engLevel * 0.085);
    this.maxAngularVel = config.baseMaxSpeed * (1 + engLevel * 0.06);
    this.wheelFriction = config.baseFriction * (1 + tireLevel * 0.07);
    const stiffness = Math.min(0.45, config.suspensionStiffness * (1 + suspLevel * 0.06));
    const damping = config.suspensionDamping;

    const group = scene.matter.world.nextGroup(true);
    const rearR = config.rearWheelRadius || config.wheelRadius;
    const frontR = config.wheelRadius;

    this.chassis = Matter.Bodies.rectangle(x, y, config.bodyWidth, config.bodyHeight, {
      collisionFilter: { group },
      density: 0.002 * (config.mass / 4),
      friction: 0.4,
      label: 'chassis'
    });

    // Driver head sensor for crash detection
    this.head = Matter.Bodies.circle(x - 6, y - config.bodyHeight * 0.85, 13, {
      collisionFilter: { group },
      isSensor: false,
      label: 'driver_head'
    });

    this.rearWheel = Matter.Bodies.circle(x - config.wheelOffsetX, y + config.wheelOffsetY, rearR, {
      collisionFilter: { group },
      friction: this.wheelFriction,
      restitution: 0.1,
      density: 0.0025,
      label: 'wheel'
    });

    this.frontWheel = Matter.Bodies.circle(x + config.wheelOffsetX, y + config.wheelOffsetY, frontR, {
      collisionFilter: { group },
      friction: this.wheelFriction,
      restitution: 0.1,
      density: 0.0025,
      label: 'wheel'
    });

    this.headJoint = Matter.Constraint.create({
      bodyA: this.chassis,
      bodyB: this.head,
      pointA: { x: -6, y: -config.bodyHeight * 0.5 },
      pointB: { x: 0, y: 12 },
      stiffness: 0.8,
      damping: 0.2,
      length: 4
    });

    this.rearSpring = Matter.Constraint.create({
      bodyA: this.chassis,
      bodyB: this.rearWheel,
      pointA: { x: -config.wheelOffsetX, y: config.wheelOffsetY * 0.4 },
      stiffness,
      damping,
      length: config.wheelOffsetY * 0.85
    });

    this.frontSpring = Matter.Constraint.create({
      bodyA: this.chassis,
      bodyB: this.frontWheel,
      pointA: { x: config.wheelOffsetX, y: config.wheelOffsetY * 0.4 },
      stiffness,
      damping,
      length: config.wheelOffsetY * 0.85
    });

    scene.matter.world.add([
      this.chassis,
      this.head,
      this.rearWheel,
      this.frontWheel,
      this.headJoint,
      this.rearSpring,
      this.frontSpring
    ]);

    this.graphics = scene.add.graphics();
    this.graphics.setDepth(6);
    this.rearR = rearR;
    this.frontR = frontR;
  }

  applyControls(gas, brake, hasFuel) {
    const Matter = Phaser.Physics.Matter.Matter;
    if (!hasFuel) return;

    if (gas) {
      if (this.rearWheel.angularVelocity < this.maxAngularVel) {
        Matter.Body.setAngularVelocity(this.rearWheel, this.rearWheel.angularVelocity + this.torque * 0.35);
      }
      if (this.frontWheel.angularVelocity < this.maxAngularVel) {
        Matter.Body.setAngularVelocity(this.frontWheel, this.frontWheel.angularVelocity + this.torque * 0.25);
      }
      // Slight air/chassis torque
      Matter.Body.setAngularVelocity(this.chassis, Math.max(-0.14, this.chassis.angularVelocity - 0.006));
    }
    if (brake) {
      if (this.rearWheel.angularVelocity > -this.maxAngularVel * 0.6) {
        Matter.Body.setAngularVelocity(this.rearWheel, this.rearWheel.angularVelocity - this.torque * 0.32);
      }
      if (this.frontWheel.angularVelocity > -this.maxAngularVel * 0.6) {
        Matter.Body.setAngularVelocity(this.frontWheel, this.frontWheel.angularVelocity - this.torque * 0.24);
      }
      Matter.Body.setAngularVelocity(this.chassis, Math.min(0.14, this.chassis.angularVelocity + 0.006));
    }
  }

  getSpeed() {
    const v = this.chassis.velocity;
    return Math.hypot(v.x, v.y);
  }

  render() {
    const g = this.graphics;
    g.clear();

    // Suspension struts
    g.lineStyle(5, 0x334155, 1);
    g.lineBetween(this.chassis.position.x - Math.cos(this.chassis.angle) * this.config.wheelOffsetX,
      this.chassis.position.y - Math.sin(this.chassis.angle) * this.config.wheelOffsetX,
      this.rearWheel.position.x, this.rearWheel.position.y);
    g.lineBetween(this.chassis.position.x + Math.cos(this.chassis.angle) * this.config.wheelOffsetX,
      this.chassis.position.y + Math.sin(this.chassis.angle) * this.config.wheelOffsetX,
      this.frontWheel.position.x, this.frontWheel.position.y);

    // Driver head
    g.fillStyle(0xfef3c7, 1);
    g.fillCircle(this.head.position.x, this.head.position.y, 12);
    g.fillStyle(0xef4444, 1);
    g.fillCircle(this.head.position.x - 1, this.head.position.y - 3, 12);

    // Chassis body
    g.save();
    g.translateCanvas(this.chassis.position.x, this.chassis.position.y);
    g.rotateCanvas(this.chassis.angle);
    g.fillStyle(this.config.color, 1);
    g.fillRoundedRect(-this.config.bodyWidth / 2, -this.config.bodyHeight / 2, this.config.bodyWidth, this.config.bodyHeight, 8);
    g.fillStyle(this.config.accent, 1);
    g.fillRoundedRect(-this.config.bodyWidth / 2 + 8, -4, this.config.bodyWidth - 16, 8, 4);
    g.restore();

    // Wheels
    this.drawWheel(g, this.rearWheel, this.rearR);
    this.drawWheel(g, this.frontWheel, this.frontR);
  }

  drawWheel(g, wheel, r) {
    g.save();
    g.translateCanvas(wheel.position.x, wheel.position.y);
    g.rotateCanvas(wheel.angle);
    g.fillStyle(0x0f172a, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(0xe2e8f0, 1);
    g.fillCircle(0, 0, r * 0.52);
    g.fillStyle(0x475569, 1);
    g.fillRect(-r * 0.45, -3, r * 0.9, 6);
    g.fillRect(-3, -r * 0.45, 6, r * 0.9);
    g.restore();
  }
}
