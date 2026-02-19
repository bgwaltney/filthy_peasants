// Sprite management utilities
// TODO: Load and manage sprite assets
// For now using simple graphics, but this can be extended to use textures

export interface SpriteConfig {
  name: string;
  path: string;
  width: number;
  height: number;
}

export class SpriteManager {
  private sprites: Map<string, any> = new Map();

  async loadSprite(config: SpriteConfig) {
    // TODO: Implement sprite loading
    console.log(`Loading sprite: ${config.name}`);
  }

  getSprite(name: string) {
    return this.sprites.get(name);
  }
}
