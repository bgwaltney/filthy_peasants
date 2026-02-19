Here’s a concrete, “ship a playable prototype fast” plan for a **Brotato-like** in **TypeScript (Vite + PixiJS)**, designed so you can later wrap it in Electron for Steam.

## Milestone plan (playable early, scalable later)

### Milestone 0 — Project bootstrapping (½ day)

**Goal:** you can run a window with a moving player sprite.

* Create Vite + TS project
* Add PixiJS
* Add a simple game loop + resize handling
* Draw player as a circle or sprite, move with WASD

**Deliverable:** move around an empty arena at 60fps.

---

### Milestone 1 — Core combat loop (1–2 days)

**Goal:** “survive waves” is functional.

* Fixed timestep sim (60Hz)
* Entity store (simple first: arrays of objects; upgrade to typed arrays later)
* Enemies spawn and path toward player
* Collision + damage (circle hitboxes)
* Basic weapon: auto-fire pistol

  * find nearest enemy in range
  * spawn projectile
  * projectile hits enemy → damage
* HP + death for enemies and player

**Deliverable:** you can die, enemies die, waves end.

---

### Milestone 2 — Wave director (1 day)

**Goal:** 20-wave structure like Brotato.

* Wave timer (e.g., 30–60 sec)
* Spawn pacing (budget or weighted table)
* Wave complete state → cleanup/transition

**Deliverable:** wave 1 → 2 → 3 progression and difficulty ramps.

---

### Milestone 3 — Economy + shop (1–2 days)

**Goal:** the “between waves” loop exists.

* Materials drop from enemies
* Pickup system (vacuum radius)
* Shop UI between waves:

  * 4 item cards + reroll button
  * buy item, apply stat change
* Simple item effects first: `+hp`, `+damage`, `+attackSpeed`, `+moveSpeed`

**Deliverable:** you can buy items and feel stronger.

---

### Milestone 4 — Stat/modifier pipeline (1–2 days)

**Goal:** items scale cleanly.

* Define `BaseStats` + `DerivedStats`
* Apply modifiers from:

  * character base
  * level ups (optional now)
  * items
* Cache derived stats and recompute only when something changes

**Deliverable:** item stacking works predictably.

---

### Milestone 5 — More weapons + build variety (2–4 days)

**Goal:** it starts feeling like the real genre.

Add 3–5 weapon archetypes:

* shotgun (multi-projectile cone)
* melee swing (arc hit)
* SMG (high ROF, low dmg)
* orbiting weapon
* turret (engineering scaling)

**Deliverable:** different runs feel different.

---

### Milestone 6 — Performance pass (as needed, 1–3 days)

**Goal:** handle “Brotato density.”

* Spatial hash grid for targeting + collisions
* Pool enemies/projectiles/pickups
* (Optional) upgrade entity store to typed arrays

**Deliverable:** stable frame time with lots of entities.

---

## “Basic version” scope (what we’ll build first)

To keep it tight, the first prototype should include:

* 1 map (infinite arena)
* 1 character
* 3 enemy types
* 1 boss (optional)
* 1 weapon type to start (pistol)
* 10 items (flat stats only)
* shop + reroll
* 5–10 waves (don’t force 20 yet)

That’s enough to validate the loop.

---

## Repo structure (simple but future-proof)

```
src/
  game/
    sim/
      world.ts
      systems/
      components.ts
      spatialHash.ts (later)
    content/
      items.ts
      weapons.ts
      enemies.ts
      waves.ts
    render/
      renderer.ts
      sprites.ts
    ui/
      shop.ts
      hud.ts
  main.ts
```

---

## Next step: I can generate a starter skeleton right now

If you want, I’ll output the exact commands + initial files for:

* Vite + TS
* Pixi scene
* fixed timestep loop
* WASD movement
* enemy spawner + chase AI
* pistol weapon + projectiles
* basic HP + death

…and you’ll have a runnable “wave survival” in one sitting.

If you tell me **PixiJS vs Canvas 2D**, I’ll tailor it. (My vote: **PixiJS**.)
