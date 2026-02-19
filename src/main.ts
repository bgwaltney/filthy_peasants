import { Application } from 'pixi.js';
import { World } from './game/sim/world';
import { Renderer } from './game/render/renderer';
import { MainMenu } from './game/ui/mainMenu';
import introMusicUrl from './game/assets/intro_music.mp3';
import battleMusicUrl from './game/assets/battle_music.mp3';

const FIXED_DT = 1 / 60; // 60Hz simulation
const MAX_FRAME_TIME = 0.25; // 250ms max to prevent spiral of death

class Game {
  private app: Application;
  private world: World;
  private renderer: Renderer;
  private mainMenu: MainMenu;
  private accumulator = 0;
  private lastTime = performance.now();
  private gameStarted = false;

  constructor() {
    this.app = new Application();
    this.world = new World();
    this.renderer = new Renderer();
    this.mainMenu = new MainMenu();
  }

  async init() {
    // Initialize PixiJS app
    await this.app.init({
      resizeTo: window,
      backgroundColor: 0x1a1a1a,
      antialias: true,
    });

    const appElement = document.getElementById('app');
    if (appElement) {
      appElement.appendChild(this.app.canvas);
    }

    // Initialize renderer
    await this.renderer.init(this.app);

    // Load music files into sound manager
    this.world.soundManager.loadSound('intro_music', introMusicUrl);
    this.world.soundManager.loadSound('battle_music', battleMusicUrl);
    this.world.soundManager.loadMusicPlaylist(['intro_music', 'battle_music']);

    // Listen for music pause toggle
    window.addEventListener('musicPauseToggle', () => {
      if (this.world.soundManager.musicPlaying) {
        this.world.soundManager.stopMusic();
      } else {
        this.world.soundManager.playMusic();
      }
    });
    // Listen for volume set
    window.addEventListener('musicVolumeSet', (e: any) => {
      this.world.soundManager.setVolume(e.detail);
      if (this.world.soundManager.musicAudio) {
        this.world.soundManager.musicAudio.volume = e.detail;
      }
    });

    // Handle window resize
    window.addEventListener('resize', () => this.onResize());
    this.onResize();

    // Show main menu
    this.mainMenu.show(
      this.app.stage,
      this.app.screen.width,
      this.app.screen.height,
      () => this.startGame()
    );

    // Start game loop (runs even during menu)
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.loop(time));
  }

  private startGame() {
    // Initialize world when game starts
    this.world.init();
    this.gameStarted = true;
    // Start music only after user interaction (START button)
    this.world.soundManager.playMusic();
  }

  private onResize() {
    // Update camera/viewport logic here
    this.renderer.onResize(this.app.screen.width, this.app.screen.height);
  }

  private loop(currentTime: number) {
    requestAnimationFrame((time) => this.loop(time));

    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, MAX_FRAME_TIME);
    this.lastTime = currentTime;

    // Only update game logic if game has started
    if (this.gameStarted) {
      // Fixed timestep simulation
      this.accumulator += deltaTime;

      while (this.accumulator >= FIXED_DT) {
        this.world.update(FIXED_DT);
        this.accumulator -= FIXED_DT;
      }
    }

    // Always render (even during menu, to show background and world state)
    if (this.gameStarted) {
      this.renderer.render(this.world);
    }
  }
}

// Start the game
const game = new Game();
game.init();
