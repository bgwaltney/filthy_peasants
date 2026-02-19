import { World } from '../world';

export class EnemyAISystem {
  update(world: World, dt: number) {
    const player = world.getPlayer();
    if (!player) return;

    for (const entity of world.entities) {
      if (entity.enemy && entity.velocity && entity.transform) {
        // Chase player
        const dx = player.transform.x - entity.transform.x;
        const dy = player.transform.y - entity.transform.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
          entity.velocity.vx = (dx / distance) * entity.enemy.moveSpeed;
          entity.velocity.vy = (dy / distance) * entity.enemy.moveSpeed;
          entity.transform.rotation = Math.atan2(dy, dx);
        }
      }
    }
  }
}
