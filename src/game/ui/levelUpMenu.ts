import { Container, Graphics, Text } from 'pixi.js';

export type UpgradeType = 'health' | 'damage' | 'critChance' | 'speed';

export interface Upgrade {
  type: UpgradeType;
  name: string;
  description: string;
  value: number;
}

export class LevelUpMenu {
  private container: Container | null = null;
  private onUpgradeSelected: ((upgrade: Upgrade) => void) | null = null;
  private currentUpgrades: Upgrade[] = [];

  show(stage: Container, screenWidth: number, screenHeight: number, onSelect: (upgrade: Upgrade) => void) {
    if (this.container) {
      return;
    }

    this.onUpgradeSelected = onSelect;
    this.container = new Container();

    // Semi-transparent dark overlay
    const overlay = new Graphics();
    overlay.rect(0, 0, screenWidth, screenHeight);
    overlay.fill({ color: 0x000000, alpha: 0.8 });
    this.container.addChild(overlay);

    // Title text
    const titleText = new Text({
      text: 'LEVEL UP!',
      style: {
        fontSize: 48,
        fill: 0xffff00,
        fontWeight: 'bold',
        stroke: { color: 0xffffff, width: 3 },
      },
    });
    titleText.anchor.set(0.5);
    titleText.x = screenWidth / 2;
    titleText.y = 100;
    this.container.addChild(titleText);

    // Subtitle
    const subtitleText = new Text({
      text: 'Choose an upgrade',
      style: {
        fontSize: 24,
        fill: 0xffffff,
      },
    });
    subtitleText.anchor.set(0.5);
    subtitleText.x = screenWidth / 2;
    subtitleText.y = 160;
    this.container.addChild(subtitleText);

    // Generate 3 random upgrades
    this.currentUpgrades = this.generateRandomUpgrades();

    // Create cards
    const cardWidth = 250;
    const cardHeight = 300;
    const cardSpacing = 30;
    const totalWidth = cardWidth * 3 + cardSpacing * 2;
    const startX = (screenWidth - totalWidth) / 2;
    const cardY = 250;

    for (let i = 0; i < 3; i++) {
      const upgrade = this.currentUpgrades[i];
      const cardX = startX + i * (cardWidth + cardSpacing);
      this.createCard(upgrade, cardX, cardY, cardWidth, cardHeight, i);
    }

    stage.addChild(this.container);
  }

  private createCard(upgrade: Upgrade, x: number, y: number, width: number, height: number, index: number) {
    if (!this.container) return;

    const cardContainer = new Container();
    cardContainer.x = x;
    cardContainer.y = y;
    cardContainer.eventMode = 'static';
    cardContainer.cursor = 'pointer';

    // Card background
    const cardBg = new Graphics();
    cardBg.rect(0, 0, width, height);
    cardBg.fill(0x2a2a3a);
    cardBg.stroke({ width: 3, color: 0x4a4a6a });
    cardContainer.addChild(cardBg);

    // Hover effect
    cardContainer.on('pointerover', () => {
      cardBg.clear();
      cardBg.rect(0, 0, width, height);
      cardBg.fill(0x3a3a4a);
      cardBg.stroke({ width: 4, color: 0xffff44 });
    });

    cardContainer.on('pointerout', () => {
      cardBg.clear();
      cardBg.rect(0, 0, width, height);
      cardBg.fill(0x2a2a3a);
      cardBg.stroke({ width: 3, color: 0x4a4a6a });
    });

    // Click handler
    cardContainer.on('pointerdown', () => {
      if (this.onUpgradeSelected) {
        this.onUpgradeSelected(upgrade);
      }
    });

    // Icon/Symbol
    const icon = this.getUpgradeIcon(upgrade.type);
    const iconText = new Text({
      text: icon,
      style: {
        fontSize: 60,
        fill: this.getUpgradeColor(upgrade.type),
      },
    });
    iconText.anchor.set(0.5);
    iconText.x = width / 2;
    iconText.y = 70;
    cardContainer.addChild(iconText);

    // Upgrade name
    const nameText = new Text({
      text: upgrade.name,
      style: {
        fontSize: 24,
        fill: 0xffffff,
        fontWeight: 'bold',
        align: 'center',
      },
    });
    nameText.anchor.set(0.5);
    nameText.x = width / 2;
    nameText.y = 150;
    cardContainer.addChild(nameText);

    // Description
    const descText = new Text({
      text: upgrade.description,
      style: {
        fontSize: 16,
        fill: 0xcccccc,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: width - 40,
      },
    });
    descText.anchor.set(0.5);
    descText.x = width / 2;
    descText.y = 220;
    cardContainer.addChild(descText);

    // Hotkey hint
    const hotkeyText = new Text({
      text: `Press ${index + 1}`,
      style: {
        fontSize: 14,
        fill: 0x888888,
      },
    });
    hotkeyText.anchor.set(0.5);
    hotkeyText.x = width / 2;
    hotkeyText.y = height - 20;
    cardContainer.addChild(hotkeyText);

    this.container!.addChild(cardContainer);

    // Keyboard shortcuts
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === String(index + 1)) {
        if (this.onUpgradeSelected) {
          this.onUpgradeSelected(upgrade);
        }
        window.removeEventListener('keydown', keyHandler);
      }
    };
    window.addEventListener('keydown', keyHandler);
  }

  private generateRandomUpgrades(): Upgrade[] {
    const allUpgrades: Upgrade[] = [
      {
        type: 'health',
        name: 'Vitality',
        description: '+20 Max Health\nRestore 20 HP',
        value: 20,
      },
      {
        type: 'health',
        name: 'Fortitude',
        description: '+50 Max Health\nRestore 50 HP',
        value: 50,
      },
      {
        type: 'damage',
        name: 'Power',
        description: '+5 Weapon Damage',
        value: 5,
      },
      {
        type: 'damage',
        name: 'Might',
        description: '+10 Weapon Damage',
        value: 10,
      },
      {
        type: 'critChance',
        name: 'Precision',
        description: '+10% Critical Hit Chance',
        value: 0.1,
      },
      {
        type: 'critChance',
        name: 'Deadly Strike',
        description: '+20% Critical Hit Chance',
        value: 0.2,
      },
      {
        type: 'speed',
        name: 'Agility',
        description: '+20 Movement Speed',
        value: 20,
      },
      {
        type: 'speed',
        name: 'Swift',
        description: '+40 Movement Speed',
        value: 40,
      },
    ];

    // Shuffle and pick 3
    const shuffled = allUpgrades.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  }

  private getUpgradeIcon(type: UpgradeType): string {
    switch (type) {
      case 'health':
        return '❤️';
      case 'damage':
        return '⚔️';
      case 'critChance':
        return '🎯';
      case 'speed':
        return '⚡';
    }
  }

  private getUpgradeColor(type: UpgradeType): number {
    switch (type) {
      case 'health':
        return 0xff0000;
      case 'damage':
        return 0xff8800;
      case 'critChance':
        return 0xffff00;
      case 'speed':
        return 0x00ffff;
    }
  }

  hide(stage: Container) {
    if (this.container) {
      stage.removeChild(this.container);
      this.container.destroy({ children: true });
      this.container = null;
    }
    this.onUpgradeSelected = null;
    this.currentUpgrades = [];
  }

  isVisible(): boolean {
    return this.container !== null;
  }
}
