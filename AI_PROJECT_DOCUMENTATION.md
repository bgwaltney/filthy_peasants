# Filthy Peasants - AI Project Documentation

## Project Overview

**Filthy Peasants** is a Brotato-like roguelike survivor game built with TypeScript, Vite, and PixiJS. Players control a character who automatically fires weapons at enemies while surviving waves of increasingly difficult foes. Between waves, players can purchase upgrades from a shop to become stronger.

### Tech Stack
- **Language**: TypeScript
- **Build Tool**: Vite 5.x
- **Rendering**: PixiJS 8.x
- **Target Platform**: Web browser (with future Electron wrapper for Steam)

### Game Genre
- **Type**: Top-down action roguelike survivor
- **Inspired by**: Brotato, Vampire Survivors
- **Core Loop**: Survive waves → earn materials → buy upgrades → repeat

---

## Architecture Overview

### Design Patterns

1. **Entity Component System (ECS-like)**
   - Entities are simple objects with components attached
   - Systems operate on entities with specific component combinations
   - No inheritance, composition-based approach

2. **Fixed Timestep Simulation**
   - Game logic runs at fixed 60Hz (1/60s per tick)
   - Prevents physics/logic inconsistencies across different frame rates
   - Accumulator pattern prevents spiral of death

3. **Separation of Concerns**
   - **Simulation** (`src/game/sim/`): Pure game logic, no rendering
   - **Rendering** (`src/game/render/`): Visual representation, no logic
   - **Content** (`src/game/content/`): Data definitions, no behavior
   - **UI** (`src/game/ui/`): Interface components

---

## File Structure & Responsibilities

```
src/
├── main.ts                          # Entry point, game loop orchestration
├── vite-env.d.ts                    # Type declarations for asset imports
├── game/
│   ├── assets/                      # Game assets (images, audio, etc.)
│   │   ├── forest_clearing_map.png  # Background image for forest level
│   │   ├── volcano_map.png          # Background image for volcano level
│   │   ├── red_king.png             # Player character sprite
│   │   ├── angry_peasant.png        # Enemy character sprite (basic type)
│   │   ├── priest.png               # Priest enemy sprite
│   │   ├── arrow.png                # Projectile sprite
│   │   ├── coin.png                 # Pickup/currency sprite
│   │   ├── coin_pickup.wav          # Coin pickup sound effect
│   │   ├── intro_music.mp3          # Intro background music
│   │   └── battle_music.mp3         # Battle background music
│   ├── audio/                       # Audio system
│   │   └── soundManager.ts          # Sound & music manager for playing audio
│   ├── sim/                         # Simulation layer (game logic)
│   │   ├── world.ts                 # Entity container, wave management
│   │   ├── components.ts            # Component type definitions
│   │   └── systems/                 # Game systems (behavior)
│   │       ├── input.ts             # Keyboard input handling
│   │       ├── movement.ts          # Position integration
│   │       ├── enemyAI.ts           # Enemy pathfinding
│   │       ├── weapon.ts            # Weapon firing & projectiles
│   │       └── collision.ts         # Collision detection & damage
│   ├── content/                     # Game data definitions
│   │   ├── enemies.ts               # Enemy type definitions
│   │   ├── weapons.ts               # Weapon type definitions
│   │   ├── items.ts                 # Shop item definitions
│   │   └── waves.ts                 # Wave configurations
│   ├── render/                      # Rendering layer
│   │   ├── renderer.ts              # Main renderer, camera, background
│   │   └── sprites.ts               # Sprite management (future)
│   └── ui/                          # User interface
│       ├── hud.ts                   # HUD display (health, XP, wave, timer, music controls)
│       ├── mainMenu.ts              # Main menu with start button
│       ├── levelUpMenu.ts           # Level up menu
│       └── shop.ts                  # Shop interface (future)
```

---

## Core Systems Deep Dive

### 1. Game Loop (`main.ts`)

```typescript
// Fixed timestep with accumulator pattern
while (accumulator >= FIXED_DT) {
  world.update(FIXED_DT);
  accumulator -= FIXED_DT;
}
renderer.render(world);
```

- **Fixed DT**: 1/60 second (16.67ms)
- **Max Frame Time**: 250ms to prevent spiral of death
- **Update Order**: Systems run deterministically each tick
- **Interpolation**: Not implemented (could add for smoother visuals)

### 2. World System (`world.ts`)

**Responsibilities:**
- Entity lifecycle management (create, update, destroy)
- Wave progression and timing
- System orchestration and update order
- Player reference tracking

**Update Order:**
1. InputSystem - Read keyboard state
2. MovementSystem - Integrate velocities
3. EnemyAISystem - Chase player
4. WeaponSystem - Fire weapons, update projectiles
5. CollisionSystem - Detect hits, apply damage
6. Cleanup - Remove dead entities
7. Wave management - Spawn enemies, check completion

**Wave Management:**
- `waveTimer`: Tracks seconds elapsed in current wave
- `waveDuration`: How long enemies spawn (loaded from wave definition)
- `enemySpawnTrackers`: Map tracking spawn state per enemy type
- **During wave**: Spawn enemies per wave definition (type, count, spawn rate)
- **After wave**: Wait for all enemies to die, then advance to next wave
- **Implementation**: Uses wave definitions from `waves.ts` with per-type spawn tracking
- **Spawn logic**: Each enemy type spawns independently based on its spawn rate
- **Wave countdown**: Timer displays remaining spawn time in HUD

### 3. Component System (`components.ts`)

**Component Types:**

```typescript
// Spatial
Transform: { x, y, rotation }
Velocity: { vx, vy }
Collider: { radius }

// Gameplay
Health: { current, max }
Player: { moveSpeed }
Enemy: { type, moveSpeed, damage }
Projectile: { damage, speed, lifetime, owner }
Weapon: { fireRate, damage, range, cooldown }
Pickup: { type, value }

// Entity structure
Entity: {
  id: number
  transform: Transform
  // Optional components:
  velocity?, health?, collider?, player?, enemy?, etc.
  dead?: boolean  // Flag for removal
}
```

**Design Philosophy:**
- **Optional components**: Only attach what's needed
- **Flat structure**: No nested hierarchies
- **Type-safe**: TypeScript interfaces ensure correctness
- **Extensible**: Easy to add new component types

### 4. Systems

#### InputSystem (`input.ts`)
- **Input**: Keyboard events
- **Output**: Sets player velocity based on WASD/Arrow keys
- **Features**: 
  - Diagonal movement normalization
  - Key state tracking with Set
  - Works on player entity only

#### MovementSystem (`movement.ts`)
- **Input**: Entities with Transform + Velocity
- **Output**: Updates positions using velocity
- **Integration**: Simple Euler integration (position += velocity * dt)
- **Future**: Could add acceleration, friction, bounds checking

#### EnemyAISystem (`enemyAI.ts`)
- **Input**: Entities with Enemy + Velocity + Transform
- **Output**: Sets velocity to chase player
- **Behavior**: 
  - Calculate direction to player
  - Normalize and scale by enemy.moveSpeed
  - Update rotation to face player
- **Future**: Add separation, avoidance, different AI behaviors

#### WeaponSystem (`weapon.ts`)
- **Input**: Player weapon, all entities
- **Output**: Creates projectile entities
- **Logic**:
  1. Tick down weapon cooldown
  2. Find nearest enemy in range
  3. Fire projectile toward enemy
  4. Set cooldown = 1 / fireRate
  5. Tick down all projectile lifetimes
- **Future**: Support different weapon types (shotgun, melee, orbital)

#### CollisionSystem (`collision.ts`)
- **Input**: All entities with Collider + Transform
- **Output**: Applies damage, marks entities dead
- **Checks**:
  - Player projectiles → Enemies
  - Enemy projectiles → Player
  - Enemies → Player (contact damage per second)
- **Algorithm**: Simple circle-circle collision (distance < r1 + r2)
- **Future**: Spatial partitioning for performance

---

## Data Flow

### Entity Creation Flow
```
World.createEntity(data) 
  → Assign unique ID
  → Add to entities array
  → Return entity reference
```

### Frame Update Flow
```
main.ts loop
  → world.update(dt)
    → inputSystem.update()     # Set player velocity
    → movementSystem.update()  # Move all entities
    → enemyAISystem.update()   # Update enemy velocities
    → weaponSystem.update()    # Fire weapons, update projectiles
    → collisionSystem.update() # Detect hits, damage
    → Remove dead entities     # Filter entities array
    → updateWave(dt)           # Spawn enemies, check completion
  → renderer.render(world)     # Draw all entities
```

### Wave Lifecycle
```
startWave(n)
  → Reset waveTimer
  → Log wave start

During wave:
  → Spawn enemies periodically
  → waveTimer < waveDuration

After spawn period:
  → Wait for all enemies to die
  → endWave()
    → Log completion
    → setTimeout → startWave(n+1)
    → (Future: show shop UI)
```

---

## Content Definitions

### Enemies (`content/enemies.ts`)

```typescript
EnemyDef: {
  id: string           # Unique identifier
  name: string         # Display name
  hp: number          # Base health
  damage: number      # Contact damage
  moveSpeed: number   # Movement speed
  radius: number      # Collision radius
  materialValue: number  # Currency dropped
}
```

**Defined Enemies:**
- **Basic** (peasant): 20 HP, 5 dmg, 50 speed, angry_peasant.png
- **Fast** (runner): 15 HP, 3 dmg, 120 speed, basic enemy image
- **Tank** (brute): 80 HP, 10 dmg, 30 speed, basic enemy image
- **Priest**: 30 HP, 4 dmg, 60 speed, priest.png (unique sprite)
- **Ghost**: 10 HP, 2 dmg, 100 speed, basic enemy image
- **Swarm**: 5 HP, 1 dmg, 80 speed, basic enemy image

**Note**: Each enemy type has an `image` property for sprite loading. The renderer dynamically loads textures per enemy type.

### Weapons (`content/weapons.ts`)

```typescript
WeaponDef: {
  id: string
  name: string
  type: 'pistol' | 'shotgun' | 'smg' | 'melee' | 'orbital' | 'turret'
  fireRate: number        # Shots per second
  damage: number          # Damage per shot
  range: number           # Max targeting range
  projectileSpeed?: number
  projectileCount?: number  # For shotgun spread
  spread?: number          # Angular spread
}
```

**Defined Weapons:**
- **Pistol**: 2 shots/sec, 10 dmg, 300 range
- **Shotgun**: 1 shot/sec, 8 dmg x5 pellets, 200 range
- **SMG**: 8 shots/sec, 5 dmg, 250 range
- **Sword**: 2.5 swings/sec, 20 dmg, 50 range (melee)

### Items (`content/items.ts`)

```typescript
ItemDef: {
  id: string
  name: string
  description: string
  cost: number
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary'
  modifiers: StatModifier[]
}

StatModifier: {
  stat: string              # Which stat to modify
  type: 'flat' | 'percent'  # Additive or multiplicative
  value: number             # Amount
}
```

**Example Items:**
- **Vitality Boost**: +20 HP (10 cost, common)
- **Sharp Blade**: +5 damage (15 cost, common)
- **Double Barrel**: +100% attack speed (60 cost, legendary)

**Stat Pipeline (Future):**
```
Base stats + Flat modifiers → Apply % modifiers → Final stats
```

### Waves (`content/waves.ts`)

```typescript
WaveDef: {
  wave: number
  duration: number      # How long enemies spawn
  spawnBudget: number   # Total spawn budget
  enemies: WaveEnemy[]  # Enemy composition
}

WaveEnemy: {
  type: string       # Enemy type ID
  count: number      # How many to spawn
  spawnRate?: number # Spawns per second
}
```

**Wave Progression:**
- Waves 1-5 defined manually
- Wave 6+ generated dynamically with 20% scaling
- Duration increases by 5s per wave
- Enemy counts scale multiplicatively

---

## UI System

### HUD (`ui/hud.ts`)

**Components:**
- **Health bar**: Visual red bar + text displaying HP (current/max)
- **XP bar**: Visual green bar + text displaying XP (current/next level)
- **Level text**: Current player level in yellow
- **Wave text**: Current wave number
- **Wave timer**: Countdown showing remaining spawn time (top center, golden)
- **Music controls**: Pause button and volume control (top right)

**Layout:**
- Health bar: (20, 20) with 200px width
- XP bar: (20, 50) with 200px width
- Level text: (20, 80)
- Wave text: (20, 110)
- Wave timer: (350, 20) - prominent display at top center
- Pause button: (700, 20) - ⏸ emoji
- Volume button: (740, 20) - 🔊 emoji

**Music Controls:**
- **Pause button** (⏸): Dispatches 'musicPauseToggle' event to toggle playback
- **Volume button** (🔊): Cycles through 4 volume levels (0, 0.3, 0.6, 1.0)
- Uses PixiJS event system for pointer interactions
- Communicates with SoundManager via custom window events

**Update Method:**
```typescript
update(health, maxHealth, experience, experienceToNextLevel, level, wave)
```
- Updates all text displays and bar graphics each frame
- Health bar fills with red based on current HP percentage
- XP bar fills with green based on progress to next level
- Called from main render loop in `renderer.ts`

### Main Menu (`ui/mainMenu.ts`)

**Features:**
- Displays game title "FILTHY PEASANTS"
- Interactive START button with hover effects
- Semi-transparent overlay
- Callback-based game start integration

### Level Up Menu (`ui/levelUpMenu.ts`)

**Features:**
- Displays 3 random upgrade options
- Shows upgrade name and description
- Hover effects for selection
- Applies upgrades to player stats on selection

---

## Audio System

### Sound Manager (`audio/soundManager.ts`)

**Sound Effects:**
- `loadSound(name, url)`: Load and register a sound effect
- `playSound(name, volume?)`: Play a loaded sound with optional volume override
- `setVolume(volume)`: Set global volume (0.0 - 1.0)
- `mute()` / `unmute()`: Toggle all audio
- Uses HTMLAudioElement with cloning for overlapping sound effects

**Music Playlist System:**
- `loadMusicPlaylist(trackNames[])`: Set up a playlist of music tracks
- `playMusic()`: Start playing the playlist
- `stopMusic()`: Pause/stop music playback
- `musicPlaying`: Boolean property indicating playback state
- `musicAudio`: Current HTMLAudioElement for direct volume control
- `currentTrackIndex`: Current position in playlist
- Auto-advances to next track on completion
- Loops playlist when reaching the end

**Implementation Details:**
- Sounds stored in `Map<string, string>` (name → URL)
- Music playlist stored as array of track names
- Event listener for 'ended' event to auto-advance tracks
- Volume control applies immediately to current track
- Browser autoplay compliance: music starts only after user interaction

**Integration:**
- Instantiated in `World` constructor for access across all systems
- Collision system plays pickup sounds
- Main menu respects autoplay policy (music starts on START button)
- HUD provides UI controls for pause and volume

---

## Rendering System

### Renderer (`render/renderer.ts`)

**Architecture:**
- **Stage**: Root PixiJS container
- **Camera**: Container that pivots/translates for camera follow
- **Background**: Sprite-based background image
- **Entity Containers**: Map<entityId, Container> for each entity
  - Each container holds sprites and/or graphics for that entity
  - Player uses Sprite objects (red_king.png)
  - Enemies use Sprite objects (loaded per enemy type from image property)
  - Health bars are Graphics overlays
  - Projectiles use Sprite objects (arrow.png, rotated 90°)
  - Pickups use Sprite objects (coin.png)

**Initialization:**
- Async `init()` method loads all assets using PixiJS Assets API
- Background image loaded from `forest_clearing_map.png`
- Character sprites loaded: `red_king.png` (player), `angry_peasant.png` (enemies), `coin.png` (pickups)
- Textures stored for reuse when creating entity sprites
- Image assets imported from `src/game/assets/`
- Type declarations in `src/vite-env.d.ts` for PNG imports
- Uses Vite's static asset handling

**Entity Creation & Rendering:**
- Each entity gets a Container on first render
- Container created based on entity type:
  - **Player**: Sprite (red_king, 0.1x scale) + health bar Graphics
  - **Enemy**: Sprite (dynamically loaded per enemy.type, 0.06x scale) + health bar Graphics
  - **Projectile**: Sprite (arrow, rotated 90°, appropriate scale)
  - **Pickup**: Sprite (coin, 0.05x scale)
- Enemy textures loaded on-demand and cached in `enemyTextures` Map
- Containers reused across frames for performance
- Position, rotation updated each frame
- Dead entities have their containers destroyed

**Rendering Pipeline:**
```
render(world)
  → For each entity:
    → Get or create Container
    → If new, create sprite/graphics based on type
    → Update position/rotation
    → Update visuals:
      - Player/Enemy: Update health bar graphics
      - Projectile: Redraw colored circle
      - Pickup: Redraw shape based on type
  → Remove containers for dead entities
  → Update camera to follow player
```

**Camera System:**
- **Follow**: Camera pivot set to player position
- **Centering**: Camera positioned at screen center
- **No smoothing**: Instant follow (could add lerp)
- **Background**: Moves with camera for parallax effect

**Visual Representation:**
- **Background**: Sprite-based images (PNG assets)
- **Player**: `red_king.png` sprite with health bar
- **Enemies**: Per-type sprites (e.g., `priest.png`, `angry_peasant.png`) with health bars
- **Pickups**: `coin.png` sprite
- **Projectiles**: `arrow.png` sprite rotated 90 degrees
- **Future**: Add animations, particle effects, and more visual polish

---

## Development Status & Roadmap

### ✅ Milestone 0 - Project Bootstrapping (COMPLETE)
- Vite + TypeScript + PixiJS setup
- Fixed timestep game loop
- Player movement with WASD

### ✅ Milestone 1 - Core Combat Loop (COMPLETE)
- Entity component system
- Enemy spawning and AI (chase player)
- Circle collision detection
- Auto-fire weapon (pistol)
- Health and damage system
- Entity death and cleanup

### ✅ Milestone 2 - Wave Director (COMPLETE)
- Wave timer implemented with countdown display in HUD
- Enemy spawning uses wave definitions from `waves.ts`
- Per-enemy-type spawn tracking with individual spawn rates
- Multiple enemy types spawn per wave as configured
- Wave progression (auto-advance after all enemies defeated)
- **Implemented**: 
  - Wave definitions from `waves.ts` fully integrated
  - Per-type spawn tracking and rate control
  - Multiple enemy types per wave
  - Dynamic enemy texture loading per type
  - Visual countdown timer for player feedback

### 🔲 Milestone 3 - Economy + Shop (TODO)
- Material drops from enemies
- Pickup system (vacuum radius)
- Shop UI between waves:
  - Display 4 random items
  - Reroll button
  - Purchase mechanic
- Apply stat modifiers from items

### 🔲 Milestone 4 - Stat Pipeline (TODO)
- Define BaseStats and DerivedStats
- Modifier application system:
  1. Start with base stats
  2. Apply flat modifiers
  3. Apply percent modifiers
- Cache and invalidate derived stats
- Support stat queries from items/weapons

### 🔲 Milestone 5 - More Weapons (TODO)
- Implement weapon archetypes:
  - Shotgun: Multiple projectiles with spread
  - SMG: High fire rate with spread
  - Melee: Arc collision check
  - Orbital: Rotating protection
  - Turret: Stationary firing point
- Multi-weapon system (equip multiple)
- Weapon switching/rotation

### 🔲 Milestone 6 - Performance Pass (TODO)
- Spatial partitioning (quadtree/grid)
- Object pooling for entities
- Typed arrays for entity storage
- Profile and optimize hot paths
- Target: 1000+ entities at 60fps

---

## Implementation Patterns & Best Practices

### Entity Creation
```typescript
// Create entity with required + optional components
world.createEntity({
  transform: { x: 0, y: 0, rotation: 0 },  // Required
  velocity: { vx: 0, vy: 0 },              // Optional
  health: { current: 100, max: 100 },      // Optional
  collider: { radius: 20 },                // Optional
  player: { moveSpeed: 200 },              // Type marker
});
```

### System Update Pattern
```typescript
export class MySystem {
  update(world: World, dt: number) {
    // Filter entities with required components
    for (const entity of world.entities) {
      if (!entity.requiredComponent) continue;
      
      // Perform logic
      // Modify entity state
    }
  }
}
```

### Component Queries
```typescript
// Find entities with specific components
const enemies = world.entities.filter(e => e.enemy && e.health);
const player = world.getPlayer();  // Cached reference
```

### Safe Deletion
```typescript
// Mark for deletion, remove after update
entity.dead = true;

// At end of update:
world.entities = world.entities.filter(e => !e.dead);
```

### Collision Detection
```typescript
// Circle-circle collision
const dx = a.transform.x - b.transform.x;
const dy = a.transform.y - b.transform.y;
const distance = Math.sqrt(dx * dx + dy * dy);
const colliding = distance < (a.collider.radius + b.collider.radius);
```

---

## Key Gameplay Mechanics

### Movement
- **Player**: WASD/Arrow keys, diagonal normalized
- **Enemies**: Chase player at fixed speed
- **Speed formula**: `velocity = normalize(direction) * moveSpeed`

### Combat
- **Auto-targeting**: Weapon finds nearest enemy in range
- **Projectile-based**: Instantiate projectile entity, travels toward target
- **Collision**: Projectile hits enemy → damage → both destroyed
- **Contact damage**: Enemies deal damage per second on collision

### Difficulty Scaling
- **Wave progression**: More enemies, higher stats
- **Enemy stats**: HP and damage scale with wave number
- **Spawn rate**: More enemies spawn per second in later waves
- **Formula example**: `hp = baseHp + wave * 5`

### Economy (Planned)
- **Earn materials**: Enemies drop currency on death
- **Vacuum pickup**: Auto-collect in radius
- **Shop**: Between waves, spend materials on items
- **Reroll**: Pay to shuffle shop items

---

## Future Enhancements

### Short-term (Milestone 3-4)
1. Material drop and pickup system
2. Shop UI implementation
3. Item purchase and stat application
4. Health regeneration between waves
5. Better wave spawn logic using `waves.ts`

### Medium-term (Milestone 5-6)
1. Multiple weapon types (shotgun, melee, orbital)
2. Character selection (different starting stats)
3. Level-up system (player progression during waves)
4. More enemy types (ranged, boss, special abilities)
5. Performance optimization (spatial partitioning)

### Long-term (Post-MVP)
1. Meta progression (unlock characters, items)
2. Achievements and statistics
3. Audio system (music, SFX)
4. Visual effects (particles, screen shake)
5. Electron wrapper for desktop
6. Steam integration (achievements, cloud saves)

---

## Technical Considerations

### Performance
- **Current**: Handles ~50 entities easily
- **Target**: 1000+ entities for "Brotato density"
- **Bottlenecks**: 
  - Collision: O(n²) checks
  - Rendering: Creating/destroying Graphics objects
- **Solutions**:
  - Spatial partitioning for collision
  - Object pooling for entities/graphics
  - Typed arrays for entity data

### Code Organization
- **Modularity**: Each system is independent
- **Testability**: Systems can be unit tested
- **Extensibility**: Easy to add new components/systems
- **Type safety**: TypeScript catches errors at compile time

### Build & Deploy
- **Dev**: `npm run dev` → Vite dev server with HMR
- **Build**: `npm run build` → Optimized bundle in `dist/`
- **Deploy**: Static hosting (GitHub Pages, Netlify, etc.)
- **Future**: Electron wrapper for Steam distribution

---

## Common Patterns for AI Assistance

### Adding a New Component
1. Define interface in `components.ts`
2. Add optional property to `Entity` interface
3. Create or modify system to operate on component
4. Update renderer if visual representation needed

### Adding a New Enemy Type
1. Add definition to `content/enemies.ts`
2. Update spawn logic in `world.ts` or wave system
3. (Optional) Add special behavior in `enemyAI.ts`
4. (Optional) Add visual variant in `renderer.ts`

### Adding a New System
1. Create file in `game/sim/systems/`
2. Implement `update(world: World, dt: number)` method
3. Instantiate in `world.ts` constructor
4. Call in `world.update()` at appropriate order

### Adding a Shop Item
1. Add definition to `content/items.ts`
2. Define stat modifiers
3. (Milestone 4) Hook into stat pipeline
4. (Milestone 3) Display in shop UI

### Debugging Tips
- **Entity count**: `console.log(world.entities.length)`
- **Player state**: `console.log(world.getPlayer())`
- **Wave info**: `console.log(world.currentWave, world.waveTimer)`
- **Frame time**: Monitor devtools performance tab
- **Collision visualization**: Draw collision circles in renderer

---

## Recent Changes

### February 18, 2026 - Sound System
**Changes:**
- Created `src/game/audio/soundManager.ts` - Audio management system
  - Load and play sound effects
  - Volume control (0.0 - 1.0)
  - Mute/unmute functionality
  - Support for overlapping sound effects (cloning)
- Added audio file type declarations (`.wav`, `.mp3`, `.ogg`) to `vite-env.d.ts`
- Integrated sound manager into `world.ts`:
  - Sound manager initialized in constructor
  - Loaded `coin_pickup.wav` sound effect
  - Made sound manager accessible to systems
- Updated `collision.ts` to play coin pickup sound when collecting pickups
- Added `coin_pickup.wav` asset

**Impact:**
- Game now has audio feedback
- Sound plays when picking up coins/experience
- Foundation for adding more sound effects (weapon fire, enemy hit, etc.)
- Clean audio architecture with centralized sound management

### February 18, 2026 - Main Menu
**Changes:**
- Created `src/game/ui/mainMenu.ts` - Main menu component
  - Displays game title "FILTHY PEASANTS"
  - Interactive START button with hover effects
  - Semi-transparent overlay
  - Uses PixiJS event system for button interactions
- Updated `main.ts`:
  - Added `gameStarted` flag to control game loop
  - Main menu shown on initialization
  - World only initializes when START button is clicked
  - Game loop runs continuously but only updates world when game has started
  - Renderer only renders when game is active

**Impact:**
- Game no longer starts immediately on load
- Better user experience with menu system
- Foundation for adding more menu options (settings, difficulty, etc.)
- Clean separation between menu state and gameplay state

### February 18, 2026 - Wave Timer Countdown Display
**Changes:**
- Updated `hud.ts` to add wave timer countdown:
  - Added `waveTimerText` Text element displaying remaining time in current wave
  - Positioned at top center of screen (x: 350, y: 20)
  - Uses golden color (#ffcc00) for visibility
  - Font size: 22px for prominence
- Wave timer updates will be connected to world.waveTimer in next update

**Impact:**
- Players now have visual feedback on wave duration
- Better awareness of when wave spawning will end
- Improved game feel and strategic planning

### February 18, 2026 - Music Playlist System
**Changes:**
- Updated `soundManager.ts` with comprehensive music system:
  - Added `musicPlaylist` array for queuing multiple tracks
  - Added `currentTrackIndex` for playlist position tracking
  - Implemented `loadMusicPlaylist()` method for loading multiple tracks
  - Added `playMusic()` method with auto-advance on track completion
  - Added `stopMusic()` method for pause functionality
  - Added `setVolume()` method for volume control
  - Fixed class structure errors (proper class syntax)
- Added music assets to `src/game/assets/`:
  - `intro_music.mp3`
  - `battle_music.mp3`
- Updated `main.ts`:
  - Load music files into sound manager
  - Call `loadMusicPlaylist()` with track names
  - Move `playMusic()` call to `startGame()` for browser autoplay compliance
  - Added event listeners for pause toggle and volume control
- Updated `hud.ts`:
  - Added pause button (⏸ emoji) at top right
  - Added volume button (🔊 emoji) next to pause
  - Volume cycles through 4 levels: 0, 0.3, 0.6, 1.0
  - Buttons dispatch custom events for music control

**Impact:**
- Background music now plays continuously with playlist support
- Music starts only after user interaction (fixes NotAllowedError)
- Players can pause/resume music during gameplay
- Players can adjust volume without leaving game
- Better audio experience with multiple tracks
- Browser-compliant audio system

### February 18, 2026 - Arrow Sprite for Projectiles
**Changes:**
- Updated `renderer.ts` projectile rendering:
  - Changed from yellow circle Graphics to sprite-based rendering
  - Load `arrow.png` image from assets
  - Create `Sprite` objects for each projectile
  - Apply 90-degree rotation (Math.PI / 2) to orient arrow correctly
  - Scale arrow sprite appropriately for projectile size
  - Maintain arrow texture in renderer for reuse

**Impact:**
- Projectiles now have clear directional visuals
- Better visual clarity for player weapon feedback
- More polished game appearance
- Arrow sprite makes projectile direction obvious

### February 18, 2026 - Per-Enemy Type Images & Multi-Type Spawning
**Changes:**
- Updated `enemies.ts` to add `image` property to `EnemyDef`:
  - Added image filename for each enemy type
  - New enemy types defined: 'priest', 'fast', 'tank', 'ghost', 'swarm'
  - Each enemy has unique stats (hp, damage, moveSpeed, radius)
  - Image assets added: `priest.png`, and others
- Updated `waves.ts` wave definitions:
  - First wave now spawns 'fast' enemies instead of 'basic'
  - Multiple enemy types configured per wave
  - Each wave specifies enemy type, count, and spawn rate
- Updated `world.ts` spawning system:
  - Refactored `updateWave()` to use wave definitions from `waves.ts`
  - Created `enemySpawnTrackers` map for per-type spawn tracking
  - Each enemy type tracks: spawned count, next spawn time, and definition
  - Spawn rate controlled per enemy type from wave config
  - Created `spawnEnemyOfType()` method to spawn specific enemy types
  - Uses `ENEMIES` array from `enemies.ts` to look up enemy definitions
  - Fixed player movement by ensuring input system runs
- Updated `renderer.ts` for dynamic enemy rendering:
  - Changed from single texture to dynamic texture loading per enemy type
  - `enemyTextures` Map stores loaded textures by enemy type ID
  - Load enemy textures on-demand when first encountered
  - Each enemy renders with its specific sprite image
  - Uses `enemy.type` component to determine which texture to use

**Impact:**
- Visual variety: Multiple enemy types now display with unique sprites
- Dynamic spawning: Waves can configure complex enemy compositions
- Extensible: Easy to add new enemy types with just data changes
- Better gameplay: Different enemy types add tactical variety
- Verified working: Multiple enemy types spawn and render correctly

### February 18, 2026 - Character and Enemy Sprites
**Changes:**
- Updated `renderer.ts` to use sprite images for player, enemies, and pickups:
  - Player now uses `red_king.png` sprite (scaled at 0.1x)
  - Enemies now use `angry_peasant.png` sprite (scaled at 0.06x, smaller than king)
  - Pickups now use `coin.png` sprite (scaled at 0.05x)
  - Changed entity rendering from Graphics to Container-based system
  - Each entity now has a Container that can hold both sprites and graphics
  - Health bars are drawn as Graphics overlays on the sprites
  - Only projectiles still use Graphics for rendering
- Added sprite texture loading in `loadAssets()` method
- Imported `Texture` type from PixiJS for typed texture storage

**Impact:**
- Much better visual representation of player, enemies, and pickups
- Character sprites give the game more personality
- Maintains health bar visibility over sprites
- Foundation for adding more sprite-based visuals

### February 18, 2026 - Background Image System
**Changes:**
- Added `src/game/assets/` folder with two background images:
  - `forest_clearing_map.png` - Forest clearing background
  - `volcano_map.png` - Volcano background
- Created `src/vite-env.d.ts` with TypeScript declarations for image imports
- Updated `renderer.ts`:
  - Changed from procedural grid background to sprite-based background
  - Imported PixiJS `Sprite` and `Assets` classes
  - Made `init()` method async to support asset loading
  - Load and display `forest_clearing_map.png` as game background
  - Background sprite is centered and scaled (3x) for large play area
  - Background renders as first child of camera for proper z-order
- Updated `main.ts`:
  - Added `await` for async `renderer.init()` call

**Impact:**
- Game now has a visual background instead of simple grid
- Foundation for level-based background switching
- Better visual polish and game feel

---

## Questions for AI to Ask

When helping with this project, consider:

1. **Which milestone am I working on?** (Context matters)
2. **Does this change affect simulation or rendering?** (Separation of concerns)
3. **Do I need to add a new component?** (ECS architecture)
4. **Where does this fit in the update order?** (System dependencies)
5. **Is this data-driven?** (Should it be in `content/`?)
6. **Does this need optimization now?** (Premature optimization vs. MVP)
7. **Is this testable?** (Pure functions, dependency injection)

---

## Conclusion

**Filthy Peasants** is a well-architected roguelike game with:
- Clean ECS-inspired design
- Fixed timestep simulation for consistency
- Clear separation between logic, rendering, and data
- Incremental milestone-based development
- Strong typing for safety and maintainability

The codebase is designed for rapid iteration and easy extension. The current focus is on completing the wave director (Milestone 2) and implementing the economy/shop system (Milestone 3) to achieve a complete core gameplay loop.
