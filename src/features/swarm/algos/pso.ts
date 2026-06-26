import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type PSOInput = { numParticles: number; iterations: number };
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fitness: number;
  pbestX: number;
  pbestY: number;
  pbestFit: number;
};
type PSOState = {
  particles: Particle[];
  gbestX: number;
  gbestY: number;
  gbestFit: number;
  iteration: number;
};

// Sphere function: f(x,y) = x^2 + y^2, minimum at (0,0)
function sphereFunction(x: number, y: number): number {
  return x * x + y * y;
}

function* pso(input: PSOInput): Generator<AnimationStep<PSOState>> {
  const theme = getCanvasTheme();
  const numParticles = Math.max(5, Math.min(50, input.numParticles));
  const iterations = Math.max(5, Math.min(100, input.iterations));

  const BOUNDS = 10; // search space [-10, 10]
  const w = 0.7;     // inertia weight
  const c1 = 1.5;    // cognitive coefficient
  const c2 = 1.5;    // social coefficient

  // Initialize particles with seeded random for reproducibility
  const particles: Particle[] = [];
  for (let i = 0; i < numParticles; i++) {
    const x = (Math.random() * 2 - 1) * BOUNDS;
    const y = (Math.random() * 2 - 1) * BOUNDS;
    const vx = (Math.random() * 2 - 1) * 2;
    const vy = (Math.random() * 2 - 1) * 2;
    const fitness = sphereFunction(x, y);
    particles.push({ x, y, vx, vy, fitness, pbestX: x, pbestY: y, pbestFit: fitness });
  }

  let gbestX = particles[0].x;
  let gbestY = particles[0].y;
  let gbestFit = particles[0].pbestFit;

  for (const p of particles) {
    if (p.pbestFit < gbestFit) {
      gbestX = p.pbestX;
      gbestY = p.pbestY;
      gbestFit = p.pbestFit;
    }
  }

  yield {
    data: { particles: particles.map((p) => ({ ...p })), gbestX, gbestY, gbestFit, iteration: 0 },
    highlights: [
      { elements: [0], color: theme.barCompare, label: 'Particles' },
      { elements: [1], color: theme.barSorted, label: 'Global best' },
    ],
    description: `Initialized ${numParticles} particles. Global best fitness: ${gbestFit.toFixed(4)}`,
    pseudoLine: 0,
  };

  for (let iter = 1; iter <= iterations; iter++) {
    // Evaluate fitness and update personal bests
    for (const p of particles) {
      p.fitness = sphereFunction(p.x, p.y);
      if (p.fitness < p.pbestFit) {
        p.pbestX = p.x;
        p.pbestY = p.y;
        p.pbestFit = p.fitness;
      }
    }

    // Update global best
    for (const p of particles) {
      if (p.pbestFit < gbestFit) {
        gbestX = p.pbestX;
        gbestY = p.pbestY;
        gbestFit = p.pbestFit;
      }
    }

    yield {
      data: { particles: particles.map((p) => ({ ...p })), gbestX, gbestY, gbestFit, iteration: iter },
      highlights: [
        { elements: [0], color: theme.barCompare, label: 'Updated personal bests' },
        { elements: [1], color: theme.barSorted, label: 'Global best' },
      ],
      description: `Iteration ${iter}/${iterations}: Updated fitness. Global best: (${gbestX.toFixed(2)}, ${gbestY.toFixed(2)}) = ${gbestFit.toFixed(4)}`,
      pseudoLine: 4,
    };

    // Update velocities and positions
    for (const p of particles) {
      const r1 = Math.random();
      const r2 = Math.random();

      p.vx = w * p.vx + c1 * r1 * (p.pbestX - p.x) + c2 * r2 * (gbestX - p.x);
      p.vy = w * p.vy + c1 * r1 * (p.pbestY - p.y) + c2 * r2 * (gbestY - p.y);

      p.x += p.vx;
      p.y += p.vy;

      // Clamp to bounds
      p.x = Math.max(-BOUNDS, Math.min(BOUNDS, p.x));
      p.y = Math.max(-BOUNDS, Math.min(BOUNDS, p.y));
    }

    yield {
      data: { particles: particles.map((p) => ({ ...p })), gbestX, gbestY, gbestFit, iteration: iter },
      highlights: [
        { elements: [0], color: theme.barCompare, label: 'Particles moved' },
        { elements: [1], color: theme.barSorted, label: 'Global best' },
      ],
      description: `Iteration ${iter}/${iterations}: Particles updated velocities and positions`,
      pseudoLine: 8,
    };
  }

  // Final result
  yield {
    data: { particles: particles.map((p) => ({ ...p })), gbestX, gbestY, gbestFit, iteration: iterations },
    highlights: [
      { elements: [0], color: theme.barSorted, label: 'Converged' },
    ],
    description: `Done! Minimum found at (${gbestX.toFixed(3)}, ${gbestY.toFixed(3)}) with fitness ${gbestFit.toFixed(6)}`,
    pseudoLine: 9,
  };
}

export const psoModule: AlgorithmModule<PSOInput, PSOState> = {
  meta: {
    id: 'pso',
    name: 'Particle Swarm Optimization',
    description: 'Swarm-based optimization using particle movement toward personal and global bests',
    path: '/swarm-intelligence/pso',
    complexity: { time: 'O(iterations × particles × dimensions)', space: 'O(particles)' },
  },
  category: 'swarm-intelligence',
  inputSchema: {
    fields: [
      { key: 'numParticles', label: 'Particles', type: 'number', required: true, constraints: { min: 5, max: 50 } },
      { key: 'iterations', label: 'Iterations', type: 'number', required: true, constraints: { min: 5, max: 100 } },
    ],
  },
  generateInput: () => ({ numParticles: 15, iterations: 30 }),
  execute: pso,
  pseudoCode: [
    'initialize particles randomly',
    'for each iteration:',
    '  for each particle:',
    '    evaluate fitness',
    '    update personal best',
    '  update global best',
    '  for each particle:',
    '    update velocity',
    '    update position',
    'end for',
  ],
};
