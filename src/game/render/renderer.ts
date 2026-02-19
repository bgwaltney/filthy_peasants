import { Application, Container, Graphics, Text, Sprite, Assets, Texture } from 'pixi.js';
import { World } from '../sim/world';
import { HUD } from '../ui/hud';
import { LevelUpMenu } from '../ui/levelUpMenu';
import forestMapUrl from '../assets/forest_clearing_map.png';
import redKingUrl from '../assets/red_king.png';
import coinUrl from '../assets/coin.png';
import { ENEMIES } from '../content/enemies';
import arrowUrl from '../assets/arrow.png';
import bowUrl from '../assets/bow.png';

export class Renderer {
  private app!: Application;
  private stage!: Container;
  private camera: Container;
  private entityContainers: Map<number, Container> = new Map();
  private gameOverContainer: Container | null = null;
  private pauseMenuContainer: Container | null = null;
  private background: Sprite | null = null;
  private hud: HUD;
  private levelUpMenu: LevelUpMenu;
  private kingTexture!: Texture;
  private coinTexture!: Texture;
  private enemyTextures: Map<string, Texture> = new Map();
  private arrowTexture!: Texture;
  private bowTexture!: Texture;

  constructor() {
    this.camera = new Container();
    this.hud = new HUD();
    this.levelUpMenu = new LevelUpMenu();
  }

  async init(app: Application) {
    this.app = app;
    this.stage = app.stage;
    this.stage.addChild(this.camera);
    await this.loadAssets();
    await this.createBackground();
    this.hud.init(this.stage);
  }

  private async loadAssets() {
    // Load all sprite assets (player, coin, all enemy types, and arrow)
    const enemyPngs = Array.from(new Set(ENEMIES.map(e => e.image)));
    const enemyUrls = enemyPngs.map(img => {
      // Assume all images are in ../assets/
      return new URL(`../assets/${img}`, import.meta.url).href;
    });
    await Assets.load([redKingUrl, coinUrl, arrowUrl, bowUrl, ...enemyUrls]);
    this.kingTexture = Assets.get(redKingUrl);
    this.coinTexture = Assets.get(coinUrl);
    this.arrowTexture = Assets.get(arrowUrl);
    this.bowTexture = Assets.get(bowUrl);
    // Map enemy id to loaded texture
    for (const enemy of ENEMIES) {
      const url = new URL(`../assets/${enemy.image}`, import.meta.url).href;
      const texture = Assets.get(url);
      if (texture) {
        this.enemyTextures.set(enemy.id, texture);
      }
    }
  }

  private async createBackground() {
    // Load background image
    await Assets.load(forestMapUrl);
    const texture = Assets.get(forestMapUrl);
    
    this.background = new Sprite(texture);
    
    // Center the background
    this.background.anchor.set(0.5, 0.5);
    
    // Scale to cover a large play area (adjust as needed)
    const scale = 3;
    this.background.scale.set(scale, scale);
    
    // Add background as first child so it renders behind everything
    this.camera.addChildAt(this.background, 0);
  }

  onResize(width: number, height: number) {
    // Center camera
    this.camera.x = width / 2;
    this.camera.y = height / 2;
  }

  render(world: World) {
    // Show game over screen if game is over
    if (world.isGameOver) {
      this.showGameOver();
      return;
    }

    // Show level-up menu if leveling up
    if (world.isLevelingUp) {
      if (!this.levelUpMenu.isVisible()) {
        this.levelUpMenu.show(
          this.stage,
          this.app.screen.width,
          this.app.screen.height,
          (upgrade) => {
            world.applyUpgrade(upgrade);
            this.levelUpMenu.hide(this.stage);
          }
        );
      }
      // Continue rendering the game in background
    } else {
      // Hide level-up menu if it was showing
      if (this.levelUpMenu.isVisible()) {
        this.levelUpMenu.hide(this.stage);
      }
    }

    // Show pause menu if paused
    if (world.isPaused) {
      this.showPauseMenu();
      return;
    }

    // Hide pause menu if it was showing
    if (this.pauseMenuContainer) {
      this.stage.removeChild(this.pauseMenuContainer);
      this.pauseMenuContainer = null;
    }

    // Hide game over screen if it was showing
    if (this.gameOverContainer) {
      this.stage.removeChild(this.gameOverContainer);
      this.gameOverContainer = null;
    }

    // Track which entities we've rendered
    const renderedIds = new Set<number>();

    // Render all entities
    for (const entity of world.entities) {
      renderedIds.add(entity.id);

      let container = this.entityContainers.get(entity.id);
      if (!container) {
        container = new Container();
        this.camera.addChild(container);
        this.entityContainers.set(entity.id, container);
        
        // Create sprite or graphic based on entity type
        if (entity.player) {
          const sprite = new Sprite(this.kingTexture);
          sprite.anchor.set(0.5, 0.5);
          sprite.scale.set(0.1, 0.1); // Scale down the king
          container.addChild(sprite);
          
          // Add bow sprite (held by player)
          const bowSprite = new Sprite(this.bowTexture);
          bowSprite.anchor.set(0.2, 0.5); // Anchor near the grip
          bowSprite.scale.set(0.08, 0.08); // Scale to match king size
          bowSprite.rotation = -Math.PI / 2; // Rotate 270 degrees (flipped)
          bowSprite.x = 60; // Position slightly to the right, moved back
          bowSprite.y = 30; // Align vertically with center
          container.addChild(bowSprite);
          
          // Add graphics for health bar
          const healthBar = new Graphics();
          container.addChild(healthBar);
        } else if (entity.enemy) {
          // Use correct texture for enemy type
          const texture = this.enemyTextures.get(entity.enemy.type) || this.enemyTextures.values().next().value;
          const sprite = new Sprite(texture);
          sprite.anchor.set(0.5, 0.5);
          sprite.scale.set(0.06, 0.06); // Scale smaller than the king
          container.addChild(sprite);
          // Add graphics for health bar
          const healthBar = new Graphics();
          container.addChild(healthBar);
        } else if (entity.pickup) {
          // Use coin sprite for pickups
          const sprite = new Sprite(this.coinTexture);
          sprite.anchor.set(0.5, 0.5);
          sprite.scale.set(0.05, 0.05); // Scale down the coin
          container.addChild(sprite);
        } else if (entity.projectile && entity.projectile.owner === 'player') {
          // Use arrow sprite for player projectiles
          const sprite = new Sprite(this.arrowTexture);
          sprite.anchor.set(0.5, 0.5);
          sprite.scale.set(0.07, 0.07); // Adjust scale as needed
          sprite.rotation = Math.PI / 2; // Rotate 90 degrees
          container.addChild(sprite);
        } else {
          // For other projectiles, use graphics
          const graphic = new Graphics();
          container.addChild(graphic);
        }
      }

      // Update position and rotation
      container.x = entity.transform.x;
      container.y = entity.transform.y;
      container.rotation = entity.transform.rotation;

      // Update entity-specific visuals
      if (entity.player) {
        // Update health bar (now at index 2 after sprite and bow)
        const healthBar = container.children[2] as Graphics;
        healthBar.clear();
        if (entity.health) {
          const healthPercent = entity.health.current / entity.health.max;
          const barWidth = 40;
          const barHeight = 4;
          healthBar.rect(-barWidth / 2, -40, barWidth, barHeight);
          healthBar.fill(0x333333);
          healthBar.rect(-barWidth / 2, -40, barWidth * healthPercent, barHeight);
          healthBar.fill(0x00ff00);
        }
      } else if (entity.enemy) {
        // Update health bar
        const healthBar = container.children[1] as Graphics;
        healthBar.clear();
        if (entity.health) {
          const healthPercent = entity.health.current / entity.health.max;
          const barWidth = 30;
          const barHeight = 3;
          healthBar.rect(-barWidth / 2, -30, barWidth, barHeight);
          healthBar.fill(0x333333);
          healthBar.rect(-barWidth / 2, -30, barWidth * healthPercent, barHeight);
          healthBar.fill(0xff0000);
        }
      } else if (entity.projectile) {
        if (entity.projectile.owner === 'player') {
          // Arrow sprite: update rotation to match direction + 90deg offset
          const sprite = container.children[0] as Sprite;
          sprite.rotation = Math.PI / 2;
        } else {
          // Draw projectile as orange circle for enemy projectiles
          const graphic = container.children[0] as Graphics;
          graphic.clear();
          const color = 0xff8844;
          graphic.circle(0, 0, entity.collider?.radius || 5);
          graphic.fill(color);
        }
      }
      // Pickup sprites don't need per-frame updates, just position/rotation handled above
    }

    // Remove containers for dead entities
    for (const [id, container] of this.entityContainers) {
      if (!renderedIds.has(id)) {
        this.camera.removeChild(container);
        this.entityContainers.delete(id);
        container.destroy({ children: true });
      }
    }

    // Camera follows player
    const player = world.getPlayer();
    if (player) {
      this.camera.pivot.x = player.transform.x;
      this.camera.pivot.y = player.transform.y;
      
      // Update HUD
      const health = player.health?.current || 0;
      const maxHealth = player.health?.max || 100;
      const experience = player.player?.experience || 0;
      const experienceToNextLevel = player.player?.experienceToNextLevel || 100;
      const level = player.player?.level || 1;
      const autoAim = player.player?.autoAim || false;
      
      this.hud.update(health, maxHealth, experience, experienceToNextLevel, level, world.currentWave, world.waveTimer, world.waveDuration, autoAim);
    }
  }

  private showGameOver() {
    if (this.gameOverContainer) {
      return;
    }

    this.gameOverContainer = new Container();

    // Semi-transparent dark overlay
    const overlay = new Graphics();
    overlay.rect(0, 0, this.app.screen.width, this.app.screen.height);
    overlay.fill({ color: 0x000000, alpha: 0.8 });
    this.gameOverContainer.addChild(overlay);

    // Game Over text
    const gameOverText = new Text({
      text: 'GAME OVER',
      style: {
        fontSize: 72,
        fill: 0xff0000,
        fontWeight: 'bold',
        stroke: { color: 0xffffff, width: 4 },
      },
    });
    gameOverText.anchor.set(0.5);
    gameOverText.x = this.app.screen.width / 2;
    gameOverText.y = this.app.screen.height / 2 - 50;
    this.gameOverContainer.addChild(gameOverText);

    // Instruction text
    const instructionText = new Text({
      text: 'Refresh the page to try again',
      style: {
        fontSize: 24,
        fill: 0xffffff,
      },
    });
    instructionText.anchor.set(0.5);
    instructionText.x = this.app.screen.width / 2;
    instructionText.y = this.app.screen.height / 2 + 50;
    this.gameOverContainer.addChild(instructionText);

    this.stage.addChild(this.gameOverContainer);
  }

  private showPauseMenu() {
    if (this.pauseMenuContainer) {
      return;
    }

    this.pauseMenuContainer = new Container();

    // Semi-transparent dark overlay
    const overlay = new Graphics();
    overlay.rect(0, 0, this.app.screen.width, this.app.screen.height);
    overlay.fill({ color: 0x000000, alpha: 0.7 });
    this.pauseMenuContainer.addChild(overlay);

    // Pause text
    const pauseText = new Text({
      text: 'PAUSED',
      style: {
        fontSize: 72,
        fill: 0xffffff,
        fontWeight: 'bold',
        stroke: { color: 0x333333, width: 4 },
      },
    });
    pauseText.anchor.set(0.5);
    pauseText.x = this.app.screen.width / 2;
    pauseText.y = this.app.screen.height / 2 - 50;
    this.pauseMenuContainer.addChild(pauseText);

    // Instruction text
    const instructionText = new Text({
      text: 'Press ESC to continue',
      style: {
        fontSize: 24,
        fill: 0xcccccc,
      },
    });
    instructionText.anchor.set(0.5);
    instructionText.x = this.app.screen.width / 2;
    instructionText.y = this.app.screen.height / 2 + 30;
    this.pauseMenuContainer.addChild(instructionText);

    this.stage.addChild(this.pauseMenuContainer);
  }
}
