import { World } from '../world';
import { Entity } from '../components';

export class CollisionSystem {
  update(world: World, dt: number) {
    const entities = world.entities;

    // Check projectile collisions
    for (const projectile of entities) {
      if (!projectile.projectile || !projectile.collider || !projectile.transform) continue;

      for (const target of entities) {
        if (projectile === target || !target.collider || !target.transform) continue;

        // Player projectiles hit enemies
        if (projectile.projectile.owner === 'player' && target.enemy) {
          if (this.checkCollision(projectile, target)) {
            this.damageEntity(target, projectile.projectile.damage, world);
            world.soundManager.play('arrowHit', { volume: 0.4 });
            projectile.dead = true;
            break;
          }
        }

        // Enemy projectiles hit player
        if (projectile.projectile.owner === 'enemy' && target.player) {
          if (this.checkCollision(projectile, target)) {
            this.damageEntity(target, projectile.projectile.damage, world);
            projectile.dead = true;
            break;
          }
        }
      }
    }

    // Check enemy-player collisions (contact damage)
    const player = world.getPlayer();
    if (player && player.collider && player.transform) {
      for (const enemy of entities) {
        if (enemy.enemy && enemy.collider && enemy.transform) {
          if (this.checkCollision(player, enemy)) {
            // Deal damage and push enemies back slightly
            this.damageEntity(player, enemy.enemy.damage * dt, world); // Damage per second
            
            // Push enemy away
            const dx = enemy.transform.x - player.transform.x;
            const dy = enemy.transform.y - player.transform.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0 && enemy.velocity) {
              const pushForce = 100;
              enemy.velocity.vx += (dx / dist) * pushForce * dt;
              enemy.velocity.vy += (dy / dist) * pushForce * dt;
            }
          }
        }
      }

      // Check pickup collisions
      for (const pickup of entities) {
        if (pickup.pickup && pickup.collider && pickup.transform) {
          if (this.checkCollision(player, pickup)) {
            this.collectPickup(player, pickup, world);
            pickup.dead = true;
          }
        }
      }
    }
  }

  private checkCollision(a: Entity, b: Entity): boolean {
    if (!a.collider || !b.collider || !a.transform || !b.transform) return false;

    const dx = a.transform.x - b.transform.x;
    const dy = a.transform.y - b.transform.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    return dist < a.collider.radius + b.collider.radius;
  }

  private damageEntity(entity: Entity, damage: number, world: World) {
    if (!entity.health) return;

    entity.health.current -= damage;
    if (entity.health.current <= 0) {
      entity.health.current = 0;
      entity.dead = true;

      // Enemy death - spawn XP
      if (entity.enemy && entity.transform) {
        const xpValue = 10 + (world.currentWave * 5); // More XP in later waves
        this.spawnExperience(world, entity.transform.x, entity.transform.y, xpValue);
      }

      // Player death
      if (entity.player) {
        console.log('Player died!');
        // TODO: Game over screen
      }
    }
  }

  private spawnExperience(world: World, x: number, y: number, value: number) {
    world.createEntity({
      transform: { x, y, rotation: 0 },
      collider: { radius: 10 },
      pickup: {
        type: 'experience',
        value,
      },
    });
  }

  private collectPickup(player: Entity, pickup: Entity, world: World) {
    if (!pickup.pickup || !player.player) return;

    // Play coin pickup sound
    world.soundManager.play('coinPickup', { volume: 0.5 });

    if (pickup.pickup.type === 'experience') {
      player.player.experience += pickup.pickup.value;
      
      // Level up check
      if (player.player.experience >= player.player.experienceToNextLevel) {
        player.player.level += 1;
        player.player.experience -= player.player.experienceToNextLevel;
        player.player.experienceToNextLevel = Math.floor(player.player.experienceToNextLevel * 1.5);
        world.triggerLevelUp();
      }
    }
  }
}
