import { World } from '../world';

export class WeaponSystem {
  update(world: World, dt: number) {
    const player = world.getPlayer();
    if (!player || !player.weapon) return;

    // Update cooldown
    if (player.weapon.cooldown > 0) {
      player.weapon.cooldown -= dt;
    }

    // Fire based on aim mode
    if (player.weapon.cooldown <= 0) {
      if (player.player?.autoAim) {
        // Auto-aim: find and fire at nearest enemy
        const target = this.findNearestEnemy(world, player);
        if (target) {
          this.fireWeaponAtTarget(world, player, target);
          player.weapon.cooldown = 1 / player.weapon.fireRate;
        }
      } else {
        // Manual aim: fire in aim direction
        if (player.player?.aimDirection) {
          this.fireWeaponInDirection(world, player);
          player.weapon.cooldown = 1 / player.weapon.fireRate;
        }
      }
    }

    // Update projectiles
    for (const entity of world.entities) {
      if (entity.projectile) {
        entity.projectile.lifetime -= dt;
        if (entity.projectile.lifetime <= 0) {
          entity.dead = true;
        }
      }
    }
  }

  private findNearestEnemy(world: World, player: any) {
    let nearest = null;
    let nearestDist = player.weapon.range;

    for (const entity of world.entities) {
      if (entity.enemy && entity.transform) {
        const dx = entity.transform.x - player.transform.x;
        const dy = entity.transform.y - player.transform.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < nearestDist) {
          nearest = entity;
          nearestDist = dist;
        }
      }
    }

    return nearest;
  }

  private fireWeaponAtTarget(world: World, player: any, target: any) {
    const dx = target.transform.x - player.transform.x;
    const dy = target.transform.y - player.transform.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const projectileSpeed = 500;

    // Check for critical hit
    const critChance = player.player?.critChance || 0;
    const isCrit = Math.random() < critChance;
    const damage = isCrit ? player.weapon.damage * 2 : player.weapon.damage;

    // Update player rotation to face target (auto-aim)
    player.transform.rotation = Math.atan2(dy, dx);

    // Play bow sound
    world.soundManager.play('bow', { volume: 0.3 });

    world.createEntity({
      transform: {
        x: player.transform.x,
        y: player.transform.y,
        rotation: Math.atan2(dy, dx),
      },
      velocity: {
        vx: (dx / dist) * projectileSpeed,
        vy: (dy / dist) * projectileSpeed,
      },
      collider: { radius: 5 },
      projectile: {
        damage: damage,
        speed: projectileSpeed,
        lifetime: 2,
        owner: 'player',
      },
    });
  }

  private fireWeaponInDirection(world: World, player: any) {
    // Fire in the aim direction
    const aimDir = player.player?.aimDirection;
    if (!aimDir) return;

    const projectileSpeed = 500;

    // Check for critical hit
    const critChance = player.player?.critChance || 0;
    const isCrit = Math.random() < critChance;
    const damage = isCrit ? player.weapon.damage * 2 : player.weapon.damage;

    // Play bow sound
    world.soundManager.play('bow', { volume: 0.3 });

    world.createEntity({
      transform: {
        x: player.transform.x,
        y: player.transform.y,
        rotation: Math.atan2(aimDir.y, aimDir.x),
      },
      velocity: {
        vx: aimDir.x * projectileSpeed,
        vy: aimDir.y * projectileSpeed,
      },
      collider: { radius: 5 },
      projectile: {
        damage: damage,
        speed: projectileSpeed,
        lifetime: 2,
        owner: 'player',
      },
    });
  }
}
