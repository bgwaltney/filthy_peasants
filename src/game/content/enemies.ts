// Enemy type definitions

export interface EnemyDef {
  id: string;
  name: string;
  hp: number;
  damage: number;
  moveSpeed: number;
  radius: number;
  materialValue: number; // currency dropped
  image: string; // image asset filename
}

// Basic enemy types for Milestone 1
export const ENEMIES: EnemyDef[] = [
  {
    id: 'basic',
    name: 'Peasant',
    hp: 20,
    damage: 5,
    moveSpeed: 50,
    radius: 15,
    materialValue: 1,
    image: 'angry_peasant.png',
  },
  {
    id: 'fast',
    name: 'Runner',
    hp: 10,
    damage: 3,
    moveSpeed: 65,
    radius: 12,
    materialValue: 2,
    image: 'torch_peasant.png',
  },
  {
    id: 'tank',
    name: 'Brute',
    hp: 50,
    damage: 10,
    moveSpeed: 30,
    radius: 20,
    materialValue: 5,
    image: 'brute_peasant.png',
  },
  {
    id: 'priest',
    name: 'Priest',
    hp: 25,
    damage: 7,
    moveSpeed: 40,
    radius: 16,
    materialValue: 3,
    image: 'priest.png',
  },
];
