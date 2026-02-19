import { Container, Graphics, Text } from 'pixi.js';

export class HUD {
  private container: Container;
  private healthText: Text;
  private xpText: Text;
  private waveText: Text;
  private levelText: Text;
  private healthBar: Graphics;
  private xpBar: Graphics;
  private waveTimerText: Text;
  private aimModeText: Text;

  constructor() {
    this.container = new Container();

    // Health bar
    this.healthBar = new Graphics();
    this.healthBar.x = 20;
    this.healthBar.y = 20;
    this.container.addChild(this.healthBar);

    // Health text
    this.healthText = new Text({
      text: 'HP: 100/100',
      style: {
        fontSize: 16,
        fill: 0xffffff,
        fontWeight: 'bold',
      },
    });
    this.healthText.x = 230;
    this.healthText.y = 18;
    this.container.addChild(this.healthText);

    // XP bar
    this.xpBar = new Graphics();
    this.xpBar.x = 20;
    this.xpBar.y = 50;
    this.container.addChild(this.xpBar);

    // XP text
    this.xpText = new Text({
      text: 'XP: 0/100',
      style: {
        fontSize: 16,
        fill: 0xffffff,
        fontWeight: 'bold',
      },
    });
    this.xpText.x = 230;
    this.xpText.y = 48;
    this.container.addChild(this.xpText);

    // Level text
    this.levelText = new Text({
      text: 'Level: 1',
      style: {
        fontSize: 18,
        fill: 0xffff44,
        fontWeight: 'bold',
      },
    });
    this.levelText.x = 20;
    this.levelText.y = 80;
    this.container.addChild(this.levelText);

    // Wave text
    this.waveText = new Text({
      text: 'Wave: 1',
      style: {
        fontSize: 18,
        fill: 0xffffff,
        fontWeight: 'bold',
      },
    });
    this.waveText.x = 20;
    this.waveText.y = 110;
    this.container.addChild(this.waveText);

    // Wave timer text (countdown)
    this.waveTimerText = new Text({
      text: 'Time: 30',
      style: {
        fontSize: 22,
        fill: 0xffcc00,
        fontWeight: 'bold',
      },
    });
    this.waveTimerText.x = 350;
    this.waveTimerText.y = 20;
    this.container.addChild(this.waveTimerText);

    // Aim mode indicator
    this.aimModeText = new Text({
      text: 'MANUAL AIM (Tab)',
      style: {
        fontSize: 16,
        fill: 0x00ff00,
        fontWeight: 'bold',
      },
    });
    this.aimModeText.x = 350;
    this.aimModeText.y = 50;
    this.container.addChild(this.aimModeText);

    // Music controls
    const pauseBtn = new Text({
      text: '⏸',
      style: {
        fontSize: 24,
        fill: 0xffffff,
        fontWeight: 'bold',
      },
    });
    pauseBtn.x = 700;
    pauseBtn.y = 20;
    pauseBtn.eventMode = 'static';
    pauseBtn.cursor = 'pointer';
    pauseBtn.on('pointerdown', () => {
      window.dispatchEvent(new CustomEvent('musicPauseToggle'));
    });
    this.container.addChild(pauseBtn);

    // Volume slider (simple text-based)
    const volumeText = new Text({
      text: '🔊',
      style: {
        fontSize: 24,
        fill: 0xffffff,
        fontWeight: 'bold',
      },
    });
    volumeText.x = 740;
    volumeText.y = 20;
    volumeText.eventMode = 'static';
    volumeText.cursor = 'pointer';
    this.container.addChild(volumeText);

    // Click to cycle volume: 0, 0.3, 0.6, 1
    let volumeLevel = 1;
    volumeText.on('pointerdown', () => {
      volumeLevel += 1;
      if (volumeLevel > 3) volumeLevel = 0;
      const levels = [0, 0.3, 0.6, 1];
      window.dispatchEvent(new CustomEvent('musicVolumeSet', { detail: levels[volumeLevel] }));
    });
  }

  init(stage: Container) {
    stage.addChild(this.container);
  }

  update(health: number, maxHealth: number, experience: number, experienceToNextLevel: number, level: number, wave: number, waveTimer: number, waveDuration: number, autoAim: boolean) {
    // Update health text
    this.healthText.text = `HP: ${Math.floor(health)}/${maxHealth}`;

    // Update health bar (RED)
    this.healthBar.clear();
    const barWidth = 200;
    const barHeight = 20;
    const healthPercent = Math.max(0, health / maxHealth);

    // Background
    this.healthBar.rect(0, 0, barWidth, barHeight);
    this.healthBar.fill(0x333333);

    // Health fill (RED)
    this.healthBar.rect(0, 0, barWidth * healthPercent, barHeight);
    this.healthBar.fill(0xff0000);

    // Border
    this.healthBar.rect(0, 0, barWidth, barHeight);
    this.healthBar.stroke({ width: 2, color: 0xffffff });

    // Update XP text
    this.xpText.text = `XP: ${Math.floor(experience)}/${experienceToNextLevel}`;

    // Update XP bar (GREEN)
    this.xpBar.clear();
    const xpPercent = Math.max(0, experience / experienceToNextLevel);

    // Background
    this.xpBar.rect(0, 0, barWidth, barHeight);
    this.xpBar.fill(0x333333);

    // XP fill (GREEN)
    this.xpBar.rect(0, 0, barWidth * xpPercent, barHeight);
    this.xpBar.fill(0x00ff00);

    // Border
    this.xpBar.rect(0, 0, barWidth, barHeight);
    this.xpBar.stroke({ width: 2, color: 0xffffff });

    // Update level text
    this.levelText.text = `Level: ${level}`;

    // Update wave text
    this.waveText.text = `Wave: ${wave}`;

    // Update wave timer text (countdown)
    const remainingTime = Math.max(0, waveDuration - waveTimer);
    this.waveTimerText.text = `Time: ${Math.ceil(remainingTime)}s`;

    // Update aim mode text
    if (autoAim) {
      this.aimModeText.text = 'AUTO AIM (Tab)';
      this.aimModeText.style.fill = 0xff9900; // Orange for auto
    } else {
      this.aimModeText.text = 'MANUAL AIM (Tab)';
      this.aimModeText.style.fill = 0x00ff00; // Green for manual
    }
  }
}
