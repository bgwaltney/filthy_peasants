import { Entity } from './components';
import { MovementSystem } from './systems/movement';
import { InputSystem } from './systems/input';
import { WeaponSystem } from './systems/weapon';
import { CollisionSystem } from './systems/collision';
import { EnemyAISystem } from './systems/enemyAI';
import { SoundManager } from '../audio/soundManager';
import type { Upgrade } from '../ui/levelUpMenu';
import coinPickupUrl from '../assets/coin_pickup.wav';
import bowUrl from '../assets/bow.wav';
import arrowHitUrl from '../assets/arrow_hit.wav';
import { getWave } from '../content/waves';
import { ENEMIES, EnemyDef } from '../content/enemies';

export class World {
  entities: Entity[] = [];
  private nextEntityId = 1;
  private player: Entity | null = null;
  soundManager: SoundManager;

  // Systems
  private inputSystem: InputSystem;
  private movementSystem: MovementSystem;
  private enemyAISystem: EnemyAISystem;
  private weaponSystem: WeaponSystem;
  private collisionSystem: CollisionSystem;

  // Game state
  currentWave = 0;
  waveTimer = 0;
  waveDuration = 30; // seconds
  private waveDef: any = null;
  private enemySpawnTrackers: { [type: string]: { spawned: number; nextSpawn: number; def: any } } = {};
  isGameOver = false;
  isPaused = false;
  isLevelingUp = false;
  isTransitioningWave = false;

  constructor() {
    this.soundManager = new SoundManager();
    this.inputSystem = new InputSystem();
    this.movementSystem = new MovementSystem();
    this.enemyAISystem = new EnemyAISystem();
    this.weaponSystem = new WeaponSystem();
    this.collisionSystem = new CollisionSystem();
    
    // Load sounds
    this.soundManager.loadSound('coinPickup', coinPickupUrl);
    this.soundManager.loadSound('bow', bowUrl);
    this.soundManager.loadSound('arrowHit', arrowHitUrl);

    // Setup pause toggle
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.isGameOver) {
          this.isPaused = !this.isPaused;
        }
      }
    });

    // Setup aim mode toggle
    window.addEventListener('toggleAimMode', () => {
      if (this.player && this.player.player) {
        this.player.player.autoAim = !this.player.player.autoAim;
        console.log(`Aim mode: ${this.player.player.autoAim ? 'AUTO' : 'MANUAL'}`);
      }
    });
  }

  init() {
    // Create player
    this.player = this.createEntity({
      transform: { x: 0, y: 0, rotation: 0 },
      velocity: { vx: 0, vy: 0 },
      health: { current: 100, max: 100 },
      collider: { radius: 20 },
      player: { 
        moveSpeed: 200,
        experience: 0,
        experienceToNextLevel: 100,
        level: 1,
        critChance: 0,
        autoAim: false, // Start with manual aim
      },
      weapon: {
        fireRate: 2, // shots per second
        damage: 10,
        range: 300,
        cooldown: 0,
      },
    });

    // Start first wave
    this.startWave(1);
  }

  update(dt: number) {
    // Check if game is over
    if (this.isGameOver) {
      return;
    }

    // Check if game is paused or leveling up
    if (this.isPaused || this.isLevelingUp) {
      return;
    }

    // Check player health
    if (this.player && this.player.health && this.player.health.current <= 0) {
      this.isGameOver = true;
      console.log('Game Over!');
      return;
    }

    // Update systems
    this.inputSystem.update(this, dt);
    this.movementSystem.update(this, dt);
    this.enemyAISystem.update(this, dt);
    this.weaponSystem.update(this, dt);
    this.collisionSystem.update(this, dt);

    // Remove dead entities
    this.entities = this.entities.filter((e) => !e.dead);

    // Wave management
    this.updateWave(dt);
  }

  private updateWave(dt: number) {
    this.waveTimer += dt;

    // Spawn enemies for each type according to wave definition
    if (this.waveTimer < this.waveDuration && this.waveDef) {
      for (const type in this.enemySpawnTrackers) {
        const tracker = this.enemySpawnTrackers[type];
        const { spawned, def, nextSpawn } = tracker;
        const spawnRate = def.spawnRate || 1;
        // Only spawn up to the count for this type
        if (spawned < def.count) {
          tracker.nextSpawn -= dt;
          if (tracker.nextSpawn <= 0) {
            this.spawnEnemyOfType(type);
            tracker.spawned++;
            tracker.nextSpawn += 1 / spawnRate;
          }
        }
      }
    } else {
      // Check if wave is complete (all enemies dead)
      const hasEnemies = this.entities.some((e) => e.enemy);
      if (!hasEnemies && !this.isTransitioningWave) {
        this.endWave();
      }
    }
  }

  private startWave(wave: number) {
    this.currentWave = wave;
    this.waveTimer = 0;
    this.isTransitioningWave = false;
    this.waveDef = getWave(wave);
    this.waveDuration = this.waveDef.duration;
    // Setup spawn trackers for each enemy type
    this.enemySpawnTrackers = {};
    for (const enemy of this.waveDef.enemies) {
      this.enemySpawnTrackers[enemy.type] = {
        spawned: 0,
        nextSpawn: 0,
        def: enemy,
      };
    }
    console.log(`Wave ${wave} started!`);
  }

  private endWave() {
    this.isTransitioningWave = true;
    console.log(`Wave ${this.currentWave} complete!`);
    // TODO: Show shop UI
    // For now, just start next wave after a delay
    setTimeout(() => {
      this.startWave(this.currentWave + 1);
    }, 2000);
  }

  private spawnEnemyOfType(type: string) {
    // Find enemy definition
    const enemyDef = ENEMIES.find(e => e.id === type);
    if (!enemyDef) return;
    // Spawn at random position around the arena edge
    const angle = Math.random() * Math.PI * 2;
    const distance = 400 + Math.random() * 100;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    this.createEntity({
      transform: { x, y, rotation: 0 },
      velocity: { vx: 0, vy: 0 },
      health: { current: enemyDef.hp, max: enemyDef.hp },
      collider: { radius: enemyDef.radius },
      enemy: {
        type: enemyDef.id,
        moveSpeed: enemyDef.moveSpeed,
        damage: enemyDef.damage,
      },
    });
  }

  createEntity(data: Partial<Entity>): Entity {
    const entity: Entity = {
      id: this.nextEntityId++,
      transform: data.transform || { x: 0, y: 0, rotation: 0 },
      ...data,
    };
    this.entities.push(entity);
    return entity;
  }

  getPlayer(): Entity | null {
    return this.player;
  }

  triggerLevelUp() {
    this.isLevelingUp = true;
  }

  applyUpgrade(upgrade: Upgrade) {
    if (!this.player) return;

    switch (upgrade.type) {
      case 'health':
        if (this.player.health) {
          this.player.health.max += upgrade.value;
          this.player.health.current += upgrade.value; // Also heal
          this.player.health.current = Math.min(this.player.health.current, this.player.health.max);
        }
        break;
      case 'damage':
        if (this.player.weapon) {
          this.player.weapon.damage += upgrade.value;
        }
        break;
      case 'critChance':
        if (this.player.player) {
          this.player.player.critChance += upgrade.value;
          this.player.player.critChance = Math.min(this.player.player.critChance, 1); // Cap at 100%
        }
        break;
      case 'speed':
        if (this.player.player) {
          this.player.player.moveSpeed += upgrade.value;
        }
        break;
    }

    this.isLevelingUp = false;
  }
}
