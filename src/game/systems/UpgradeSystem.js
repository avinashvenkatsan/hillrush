import { UPGRADE_CATEGORIES, getUpgradePrice } from '../../data/upgrades.js';

export class UpgradeSystem {
  constructor(saveSystem, economySystem) {
    this.saveSystem = saveSystem;
    this.economySystem = economySystem;
  }

  purchase(vehicleId, categoryId) {
    const cat = UPGRADE_CATEGORIES.find(c => c.id === categoryId);
    if (!cat) return false;
    const upg = this.saveSystem.getVehicleUpgrades(vehicleId);
    const current = upg[categoryId] || 0;
    const price = getUpgradePrice(cat, current);
    if (price === null) return false;
    if (!this.economySystem.spendCoins(price)) return false;
    upg[categoryId] = current + 1;
    this.saveSystem.save();
    return true;
  }
}
