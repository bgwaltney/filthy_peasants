import { Container, Graphics, Text } from 'pixi.js';

export class MainMenu {
  private container: Container | null = null;
  private onStartCallback: (() => void) | null = null;

  constructor() {}

  show(stage: Container, screenWidth: number, screenHeight: number, onStart: () => void) {
    if (this.container) {
      return; // Already showing
    }

    this.onStartCallback = onStart;
    this.container = new Container();

    // Semi-transparent dark overlay
    const overlay = new Graphics();
    overlay.rect(0, 0, screenWidth, screenHeight);
    overlay.fill({ color: 0x000000, alpha: 0.85 });
    this.container.addChild(overlay);

    // Title text
    const titleText = new Text({
      text: 'FILTHY PEASANTS',
      style: {
        fontSize: 64,
        fill: 0xff4444,
        fontWeight: 'bold',
        stroke: { color: 0xffffff, width: 4 },
      },
    });
    titleText.anchor.set(0.5);
    titleText.x = screenWidth / 2;
    titleText.y = screenHeight / 2 - 100;
    this.container.addChild(titleText);

    // Start button background
    const buttonWidth = 200;
    const buttonHeight = 60;
    const buttonX = screenWidth / 2;
    const buttonY = screenHeight / 2 + 50;

    const buttonBg = new Graphics();
    buttonBg.rect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    buttonBg.fill(0x44ff44);
    buttonBg.stroke({ width: 3, color: 0xffffff });
    buttonBg.x = buttonX;
    buttonBg.y = buttonY;
    buttonBg.eventMode = 'static';
    buttonBg.cursor = 'pointer';

    // Button hover effects
    buttonBg.on('pointerover', () => {
      buttonBg.clear();
      buttonBg.rect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
      buttonBg.fill(0x66ff66);
      buttonBg.stroke({ width: 3, color: 0xffffff });
    });

    buttonBg.on('pointerout', () => {
      buttonBg.clear();
      buttonBg.rect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
      buttonBg.fill(0x44ff44);
      buttonBg.stroke({ width: 3, color: 0xffffff });
    });

    buttonBg.on('pointerdown', () => {
      // Store callback before hiding (which nulls it out)
      const callback = this.onStartCallback;
      this.hide(stage);
      if (callback) {
        callback();
      }
    });

    this.container.addChild(buttonBg);

    // Start button text
    const buttonText = new Text({
      text: 'START',
      style: {
        fontSize: 32,
        fill: 0x000000,
        fontWeight: 'bold',
      },
    });
    buttonText.anchor.set(0.5);
    buttonText.x = buttonX;
    buttonText.y = buttonY;
    this.container.addChild(buttonText);

    stage.addChild(this.container);
  }

  hide(stage: Container) {
    if (this.container) {
      stage.removeChild(this.container);
      this.container.destroy({ children: true });
      this.container = null;
      this.onStartCallback = null;
    }
  }

  isVisible(): boolean {
    return this.container !== null;
  }
}
