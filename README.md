# Filthy Peasants

A Brotato-like roguelike survivor game built with TypeScript, Vite, and PixiJS.

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## How to Play

- **WASD** or **Arrow Keys** - Move your character
- Survive waves of enemies
- Your weapon automatically fires at nearby enemies
- Collect materials from defeated enemies
- Buy upgrades between waves to become stronger

## Project Structure

```
src/
  game/
    sim/              # Game simulation & logic
      world.ts        # Main game world
      components.ts   # Entity component definitions
      systems/        # Game systems (movement, combat, AI, etc.)
    content/          # Game content definitions
      items.ts        # Item definitions
      weapons.ts      # Weapon types
      enemies.ts      # Enemy types
      waves.ts        # Wave configurations
    render/           # Rendering
      renderer.ts     # Main renderer
      sprites.ts      # Sprite management
    ui/               # UI components
      shop.ts         # Shop interface
      hud.ts          # HUD display
  main.ts             # Entry point
```

## Milestone Progress

- ✅ **Milestone 0** - Project bootstrapping (COMPLETE)
  - Vite + TypeScript setup
  - PixiJS integration
  - Fixed timestep game loop
  - Player movement with WASD

- ✅ **Milestone 1** - Core combat loop (COMPLETE)
  - Entity system
  - Enemy spawning and AI
  - Collision detection
  - Basic weapon (auto-fire pistol)
  - HP and damage system

- 🚧 **Milestone 2** - Wave director (IN PROGRESS)
  - Wave timer
  - Progressive difficulty
  - Wave transitions

- 🔲 **Milestone 3** - Economy + shop (TODO)
  - Material drops
  - Pickup system
  - Shop UI
  - Item purchasing

- 🔲 **Milestone 4** - Stat pipeline (TODO)
- 🔲 **Milestone 5** - More weapons (TODO)
- 🔲 **Milestone 6** - Performance pass (TODO)

## Next Steps

1. Test the basic gameplay loop
2. Implement material drops and pickup system
3. Integrate shop UI between waves
4. Add more enemy types and wave variety
5. Implement stat modification system
6. Add more weapon types
7. Performance optimization for high entity counts

## Future Plans

- Electron wrapper for Steam release
- Additional characters with unique abilities
- Boss waves
- More weapon archetypes (shotgun, melee, SMG, orbiting weapons, turrets)
- Spatial hash grid for performance
- Object pooling
- Particle effects
- Sound effects and music

## License

MIT
