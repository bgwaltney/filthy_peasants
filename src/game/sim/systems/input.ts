import { World } from '../world';

export class InputSystem {
  private keys: Set<string> = new Set();
  private mouseX = 0;
  private mouseY = 0;

  constructor() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      
      // Toggle aim mode with Tab key
      if (e.key.toLowerCase() === 'tab') {
        e.preventDefault(); // Prevent default tab behavior
        window.dispatchEvent(new CustomEvent('toggleAimMode'));
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    
    // Track mouse position
    window.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
  }

  update(world: World, dt: number) {
    const player = world.getPlayer();
    if (!player || !player.player || !player.velocity) return;

    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    // Normalize diagonal movement
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length > 0) {
      dx /= length;
      dy /= length;
    }

    player.velocity.vx = dx * player.player.moveSpeed;
    player.velocity.vy = dy * player.player.moveSpeed;

    // Calculate aim direction from mouse position (for manual aim mode)
    if (!player.player.autoAim) {
      // Convert screen coordinates to world coordinates (relative to screen center)
      const screenCenterX = window.innerWidth / 2;
      const screenCenterY = window.innerHeight / 2;
      
      // Mouse relative to screen center (where player is rendered)
      const aimX = this.mouseX - screenCenterX;
      const aimY = this.mouseY - screenCenterY;
      
      // Normalize aim direction
      const aimLength = Math.sqrt(aimX * aimX + aimY * aimY);
      if (aimLength > 0 && player.player) {
        player.player.aimDirection = {
          x: aimX / aimLength,
          y: aimY / aimLength
        };
        
        // Update player rotation to face mouse cursor
        player.transform.rotation = Math.atan2(aimY, aimX);
      }
    }
  }
}
