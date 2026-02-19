// Weapon type definitions

export interface WeaponDef {
  id: string;
  name: string;
  type: 'pistol' | 'shotgun' | 'smg' | 'melee' | 'orbital' | 'turret';
  fireRate: number; // shots per second
  damage: number;
  range: number;
  projectileSpeed?: number;
  projectileCount?: number; // for shotgun
  spread?: number; // for shotgun/smg
}

// Basic weapons for Milestone 5
export const WEAPONS: WeaponDef[] = [
  {
    id: 'pistol',
    name: 'Pistol',
    type: 'pistol',
    fireRate: 2,
    damage: 10,
    range: 300,
    projectileSpeed: 500,
  },
  {
    id: 'shotgun',
    name: 'Shotgun',
    type: 'shotgun',
    fireRate: 1,
    damage: 8,
    range: 200,
    projectileSpeed: 400,
    projectileCount: 5,
    spread: 0.3,
  },
  {
    id: 'smg',
    name: 'SMG',
    type: 'smg',
    fireRate: 8,
    damage: 5,
    range: 250,
    projectileSpeed: 600,
    spread: 0.15,
  },
  {
    id: 'sword',
    name: 'Sword',
    type: 'melee',
    fireRate: 2.5,
    damage: 20,
    range: 50,
  },
];
