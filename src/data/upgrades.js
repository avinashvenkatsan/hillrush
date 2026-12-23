export const UPGRADE_CATEGORIES = [
  {
    id: 'engine',
    name: 'Engine',
    emoji: '⚡',
    description: 'Increases torque, acceleration, and hill climbing power.',
    maxLevel: 10,
    basePrice: 120,
    priceMultiplier: 1.48
  },
  {
    id: 'tires',
    name: 'Tires',
    emoji: '🛞',
    description: 'Improves traction and reduces wheel slip on steep slopes.',
    maxLevel: 10,
    basePrice: 100,
    priceMultiplier: 1.45
  },
  {
    id: 'suspension',
    name: 'Suspension',
    emoji: '🔩',
    description: 'Improves landing stability and absorbs harsh bumps.',
    maxLevel: 10,
    basePrice: 110,
    priceMultiplier: 1.46
  },
  {
    id: 'fuel',
    name: 'Fuel Tank',
    emoji: '⛽',
    description: 'Increases maximum fuel capacity for longer runs.',
    maxLevel: 10,
    basePrice: 90,
    priceMultiplier: 1.42
  }
];

export function getUpgradePrice(category, currentLevel) {
  if (currentLevel >= category.maxLevel) return null;
  return Math.round(category.basePrice * Math.pow(category.priceMultiplier, currentLevel));
}
