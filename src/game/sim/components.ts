// Component types for ECS-like structure

export interface Transform {
  x: number;
  y: number;
  rotation: number;
}

export interface Velocity {
  vx: number;
  vy: number;
}

export interface Health {
  current: number;
  max: number;
}

export interface Collider {
  radius: number;
}

export interface Player {
  moveSpeed: number;
  experience: number;
  experienceToNextLevel: number;
  level: number;
  critChance: number; // 0-1 probability
  aimDirection?: { x: number; y: number }; // Normalized aim vector from mouse
  autoAim: boolean; // Toggle between auto-aim and manual aim
}

export interface Enemy {
  type: string;
  moveSpeed: number;
  damage: number;
}

export interface Projectile {
  damage: number;
  speed: number;
  lifetime: number;
  owner: 'player' | 'enemy';
}

export interface Weapon {
  fireRate: number;
  damage: number;
  range: number;
  cooldown: number;
}

export interface Pickup {
  type: 'experience' | 'health' | 'material';
  value: number;
}

// Entity is a simple object with an ID and components
export interface Entity {
  id: number;
  transform: Transform;
  velocity?: Velocity;
  health?: Health;
  collider?: Collider;
  player?: Player;
  enemy?: Enemy;
  projectile?: Projectile;
  weapon?: Weapon;
  pickup?: Pickup;
  dead?: boolean;
}
