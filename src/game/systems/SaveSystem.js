import { loadSave, writeSave, clearSave, getDefaultSave } from '../../utils/storage.js';

export class SaveSystem {
  constructor() {
    this.data = loadSave();
  }

  save() {
    writeSave(this.data);
  }

  reset() {
    clearSave();
    this.data = getDefaultSave();
    this.save();
  }

  getVehicleUpgrades(vehicleId) {
    if (!this.data.upgrades[vehicleId]) {
      this.data.upgrades[vehicleId] = { engine: 0, tires: 0, suspension: 0, fuel: 0 };
    }
    return this.data.upgrades[vehicleId];
  }
}
