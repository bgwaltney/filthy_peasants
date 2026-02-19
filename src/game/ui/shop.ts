import { Container, Graphics, Text } from 'pixi.js';
import { ITEMS, ItemDef } from '../content/items';

export class ShopUI {
  private container: Container;
  private visible = false;
  private onBuyCallback?: (item: ItemDef) => void;

  constructor() {
    this.container = new Container();
    this.container.visible = false;
  }

  init(stage: Container) {
    stage.addChild(this.container);
  }

  show(materials: number, onBuy: (item: ItemDef) => void) {
    this.visible = true;
    this.container.visible = true;
    this.onBuyCallback = onBuy;
    this.render(materials);
  }

  hide() {
    this.visible = false;
    this.container.visible = false;
  }

  private render(materials: number) {
    // Clear previous content
    this.container.removeChildren();

    // Background overlay
    const bg = new Graphics();
    bg.rect(0, 0, 800, 600);
    bg.fill({ color: 0x000000, alpha: 0.8 });
    this.container.addChild(bg);

    // Title
    const title = new Text({
      text: 'SHOP - Choose an Upgrade',
      style: {
        fontSize: 32,
        fill: 0xffffff,
        fontWeight: 'bold',
      },
    });
    title.x = 400 - title.width / 2;
    title.y = 50;
    this.container.addChild(title);

    // Materials display
    const materialsText = new Text({
      text: `Materials: ${materials}`,
      style: {
        fontSize: 24,
        fill: 0xffff44,
      },
    });
    materialsText.x = 400 - materialsText.width / 2;
    materialsText.y = 100;
    this.container.addChild(materialsText);

    // Item cards
    const itemsToShow = this.getRandomItems(4);
    itemsToShow.forEach((item, i) => {
      this.renderItemCard(item, i, materials);
    });
  }

  private getRandomItems(count: number): ItemDef[] {
    const shuffled = [...ITEMS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  private renderItemCard(item: ItemDef, index: number, materials: number) {
    const cardWidth = 150;
    const cardHeight = 200;
    const spacing = 20;
    const startX = 400 - ((cardWidth + spacing) * 4) / 2 + spacing / 2;
    const x = startX + index * (cardWidth + spacing);
    const y = 180;

    const card = new Container();
    card.x = x;
    card.y = y;

    // Card background
    const bg = new Graphics();
    const rarityColors = {
      common: 0x888888,
      uncommon: 0x44ff44,
      rare: 0x4444ff,
      legendary: 0xff44ff,
    };
    bg.rect(0, 0, cardWidth, cardHeight);
    bg.fill({ color: 0x222222 });
    bg.stroke({ width: 3, color: rarityColors[item.rarity] });
    card.addChild(bg);

    // Item name
    const nameText = new Text({
      text: item.name,
      style: {
        fontSize: 16,
        fill: rarityColors[item.rarity],
        fontWeight: 'bold',
        wordWrap: true,
        wordWrapWidth: cardWidth - 10,
        align: 'center',
      },
    });
    nameText.x = cardWidth / 2 - nameText.width / 2;
    nameText.y = 10;
    card.addChild(nameText);

    // Description
    const descText = new Text({
      text: item.description,
      style: {
        fontSize: 12,
        fill: 0xcccccc,
        wordWrap: true,
        wordWrapWidth: cardWidth - 10,
        align: 'center',
      },
    });
    descText.x = cardWidth / 2 - descText.width / 2;
    descText.y = 60;
    card.addChild(descText);

    // Cost
    const canAfford = materials >= item.cost;
    const costText = new Text({
      text: `Cost: ${item.cost}`,
      style: {
        fontSize: 14,
        fill: canAfford ? 0xffff44 : 0xff4444,
      },
    });
    costText.x = cardWidth / 2 - costText.width / 2;
    costText.y = cardHeight - 40;
    card.addChild(costText);

    // Make interactive
    card.eventMode = 'static';
    card.cursor = canAfford ? 'pointer' : 'not-allowed';
    
    if (canAfford) {
      card.on('pointerdown', () => {
        if (this.onBuyCallback) {
          this.onBuyCallback(item);
        }
      });
      
      card.on('pointerover', () => {
        bg.tint = 0xaaaaaa;
      });
      
      card.on('pointerout', () => {
        bg.tint = 0xffffff;
      });
    }

    this.container.addChild(card);
  }
}
