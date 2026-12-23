export class FuelSystem {
  constructor(maxFuel = 100) {
    this.maxFuel = maxFuel;
    this.currentFuel = maxFuel;
  }

  reset(maxFuel) {
    this.maxFuel = maxFuel;
    this.currentFuel = maxFuel;
  }

  consume(dt, activeThrottle) {
    const rate = activeThrottle ? 4.4 : 2.3;
    this.currentFuel = Math.max(0, this.currentFuel - rate * dt);
  }

  refill(amount = 100) {
    this.currentFuel = Math.min(this.maxFuel, this.currentFuel + amount);
  }

  getRatio() {
    return this.maxFuel > 0 ? this.currentFuel / this.maxFuel : 0;
  }

  isEmpty() {
    return this.currentFuel <= 0.01;
  }
}
