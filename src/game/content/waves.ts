// Wave configuration and spawning logic

export interface WaveDef {
  wave: number;
  duration: number; // in seconds
  spawnBudget: number;
  enemies: WaveEnemy[];
}

export interface WaveEnemy {
  type: string;
  count: number;
  spawnRate?: number; // spawns per second
}

// Wave definitions for Milestone 2
export const WAVES: WaveDef[] = [
  {
    wave: 1,
    duration: 30,
    spawnBudget: 20,
    enemies: [{ type: 'fast', count: 20, spawnRate: 1 }],
  },
  {
    wave:2,
    duration: 35,
    spawnBudget: 30,
    enemies: [
      { type: 'basic', count: 25, spawnRate: 1.2 },
      { type: 'fast', count: 5, spawnRate: 0.3 },
    ],
  },
  {
    wave: 3,
    duration: 40,
    spawnBudget: 40,
    enemies: [
      { type: 'basic', count: 20, spawnRate: 1 },
      { type: 'fast', count: 10, spawnRate: 0.5 },
      { type: 'tank', count: 2, spawnRate: 0.1 },
    ],
  },
  {
    wave: 4,
    duration: 45,
    spawnBudget: 50,
    enemies: [
      { type: 'basic', count: 30, spawnRate: 1.5 },
      { type: 'fast', count: 15, spawnRate: 0.6 },
      { type: 'tank', count: 3, spawnRate: 0.15 },
    ],
  },
  {
    wave: 5,
    duration: 50,
    spawnBudget: 70,
    enemies: [
      { type: 'basic', count: 40, spawnRate: 2 },
      { type: 'fast', count: 20, spawnRate: 0.8 },
      { type: 'tank', count: 5, spawnRate: 0.2 },
    ],
  },
];

// Generate additional waves dynamically
export function getWave(waveNumber: number): WaveDef {
  if (waveNumber <= WAVES.length) {
    return WAVES[waveNumber - 1];
  }

  // Generate scaled waves for higher numbers
  const baseWave = WAVES[WAVES.length - 1];
  const scale = 1 + (waveNumber - WAVES.length) * 0.2;

  return {
    wave: waveNumber,
    duration: baseWave.duration + (waveNumber - WAVES.length) * 5,
    spawnBudget: Math.floor(baseWave.spawnBudget * scale),
    enemies: baseWave.enemies.map((e) => ({
      ...e,
      count: Math.floor(e.count * scale),
      spawnRate: e.spawnRate,
    })),
  };
}
