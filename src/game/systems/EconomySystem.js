export class EconomySystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
  }

  getCoins() {
    return this.saveSystem.data.coins;
  }

  addCoins(amount) {
    if (amount <= 0) return;
    this.saveSystem.data.coins += Math.round(amount);
    this.saveSystem.data.stats.totalCoinsEarned += Math.round(amount);
    this.saveSystem.save();
  }

  spendCoins(amount) {
    if (amount < 0 || this.saveSystem.data.coins < amount) return false;
    this.saveSystem.data.coins -= Math.round(amount);
    this.saveSystem.save();
    return true;
  }
}
