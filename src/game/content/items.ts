// Item definitions for shop and upgrades

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  cost: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  modifiers: StatModifier[];
}

export interface StatModifier {
  stat: string;
  type: 'flat' | 'percent';
  value: number;
}

// Basic stat items for Milestone 3
export const ITEMS: ItemDef[] = [
  {
    id: 'vitality_boost',
    name: 'Vitality Boost',
    description: '+20 Max HP',
    cost: 10,
    rarity: 'common',
    modifiers: [{ stat: 'maxHp', type: 'flat', value: 20 }],
  },
  {
    id: 'damage_up',
    name: 'Sharp Blade',
    description: '+5 Damage',
    cost: 15,
    rarity: 'common',
    modifiers: [{ stat: 'damage', type: 'flat', value: 5 }],
  },
  {
    id: 'speed_boots',
    name: 'Speed Boots',
    description: '+15% Move Speed',
    cost: 12,
    rarity: 'common',
    modifiers: [{ stat: 'moveSpeed', type: 'percent', value: 0.15 }],
  },
  {
    id: 'rapid_fire',
    name: 'Rapid Fire',
    description: '+25% Attack Speed',
    cost: 18,
    rarity: 'uncommon',
    modifiers: [{ stat: 'attackSpeed', type: 'percent', value: 0.25 }],
  },
  {
    id: 'heavy_rounds',
    name: 'Heavy Rounds',
    description: '+10 Damage',
    cost: 25,
    rarity: 'uncommon',
    modifiers: [{ stat: 'damage', type: 'flat', value: 10 }],
  },
  {
    id: 'extended_range',
    name: 'Scope',
    description: '+50 Range',
    cost: 15,
    rarity: 'common',
    modifiers: [{ stat: 'range', type: 'flat', value: 50 }],
  },
  {
    id: 'armor_plate',
    name: 'Armor Plate',
    description: '+50 Max HP',
    cost: 30,
    rarity: 'rare',
    modifiers: [{ stat: 'maxHp', type: 'flat', value: 50 }],
  },
  {
    id: 'critical_strike',
    name: 'Critical Strike',
    description: '+50% Damage',
    cost: 50,
    rarity: 'rare',
    modifiers: [{ stat: 'damage', type: 'percent', value: 0.5 }],
  },
  {
    id: 'double_barrel',
    name: 'Double Barrel',
    description: '+100% Attack Speed',
    cost: 60,
    rarity: 'legendary',
    modifiers: [{ stat: 'attackSpeed', type: 'percent', value: 1.0 }],
  },
  {
    id: 'tank_treads',
    name: 'Tank Treads',
    description: '+30% Move Speed, +30 HP',
    cost: 45,
    rarity: 'rare',
    modifiers: [
      { stat: 'moveSpeed', type: 'percent', value: 0.3 },
      { stat: 'maxHp', type: 'flat', value: 30 },
    ],
  },
];
