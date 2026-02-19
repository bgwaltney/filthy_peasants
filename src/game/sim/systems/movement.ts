import { World } from '../world';

export class MovementSystem {
  update(world: World, dt: number) {
    for (const entity of world.entities) {
      if (entity.velocity && entity.transform) {
        entity.transform.x += entity.velocity.vx * dt;
        entity.transform.y += entity.velocity.vy * dt;
      }
    }
  }
}
