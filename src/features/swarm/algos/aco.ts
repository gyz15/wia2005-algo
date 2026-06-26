import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type ACOInput = { numCities: number; numAnts: number; iterations: number };
type City = { x: number; y: number };
type ACOState = {
  cities: City[];
  pheromones: number[][];
  antPaths: number[][];
  bestPath: number[];
  bestCost: number;
  iteration: number;
  currentAnt: number;
};

function distance(a: City, b: City): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function tourCost(cities: City[], path: number[]): number {
  let cost = 0;
  for (let i = 0; i < path.length; i++) {
    cost += distance(cities[path[i]], cities[path[(i + 1) % path.length]]);
  }
  return cost;
}

function* aco(input: ACOInput): Generator<AnimationStep<ACOState>> {
  const theme = getCanvasTheme();
  const numCities = Math.max(4, Math.min(20, input.numCities));
  const numAnts = Math.max(5, Math.min(30, input.numAnts));
  const iterations = Math.max(5, Math.min(50, input.iterations));

  const alpha = 1.0;  // pheromone importance
  const beta = 2.0;   // heuristic importance
  const rho = 0.1;    // evaporation rate
  const Q = 100;      // pheromone deposit constant

  // Generate random city positions in [0, 1] x [0, 1]
  const cities: City[] = [];
  for (let i = 0; i < numCities; i++) {
    cities.push({ x: Math.random(), y: Math.random() });
  }

  // Initialize pheromones uniformly
  const pheromones: number[][] = [];
  for (let i = 0; i < numCities; i++) {
    pheromones[i] = [];
    for (let j = 0; j < numCities; j++) {
      pheromones[i][j] = 1.0;
    }
  }

  let bestPath: number[] = Array.from({ length: numCities }, (_, i) => i);
  let bestCost = tourCost(cities, bestPath);

  // Distance matrix
  const dist: number[][] = [];
  for (let i = 0; i < numCities; i++) {
    dist[i] = [];
    for (let j = 0; j < numCities; j++) {
      dist[i][j] = distance(cities[i], cities[j]);
    }
  }

  yield {
    data: {
      cities,
      pheromones: pheromones.map((r) => [...r]),
      antPaths: [],
      bestPath: [...bestPath],
      bestCost,
      iteration: 0,
      currentAnt: -1,
    },
    highlights: [
      { elements: [0], color: theme.barCompare, label: 'Cities' },
      { elements: [1], color: theme.barSorted, label: 'Best path' },
    ],
    description: `Initialized ${numCities} cities with ${numAnts} ants. Initial best cost: ${bestCost.toFixed(3)}`,
    pseudoLine: 0,
  };

  for (let iter = 1; iter <= iterations; iter++) {
    const antPaths: number[][] = [];

    // Each ant constructs a tour
    for (let ant = 0; ant < numAnts; ant++) {
      const visited = new Set<number>();
      const path: number[] = [];

      // Start from random city
      const start = Math.floor(Math.random() * numCities);
      path.push(start);
      visited.add(start);

      for (let step = 1; step < numCities; step++) {
        const current = path[path.length - 1];

        // Calculate probabilities for unvisited cities
        const probs: { city: number; prob: number }[] = [];
        let totalProb = 0;

        for (let j = 0; j < numCities; j++) {
          if (visited.has(j)) continue;
          const tau = Math.pow(pheromones[current][j], alpha);
          const eta = dist[current][j] > 0 ? Math.pow(1 / dist[current][j], beta) : 0;
          const prob = tau * eta;
          probs.push({ city: j, prob });
          totalProb += prob;
        }

        // Select next city using roulette wheel
        if (totalProb === 0) {
          // Fallback: pick random unvisited
          const unvisited = Array.from({ length: numCities }, (_, i) => i).filter((c) => !visited.has(c));
          const next = unvisited[Math.floor(Math.random() * unvisited.length)];
          path.push(next);
          visited.add(next);
        } else {
          let r = Math.random() * totalProb;
          let selected = probs[0].city;
          for (const p of probs) {
            r -= p.prob;
            if (r <= 0) {
              selected = p.city;
              break;
            }
          }
          path.push(selected);
          visited.add(selected);
        }
      }

      antPaths.push(path);
    }

    yield {
      data: {
        cities,
        pheromones: pheromones.map((r) => [...r]),
        antPaths: antPaths.map((p) => [...p]),
        bestPath: [...bestPath],
        bestCost,
        iteration: iter,
        currentAnt: numAnts - 1,
      },
      highlights: [
        { elements: [0], color: theme.barCompare, label: 'Ant tours' },
        { elements: [1], color: theme.barSorted, label: 'Best path' },
      ],
      description: `Iteration ${iter}/${iterations}: ${numAnts} ants constructed tours`,
      pseudoLine: 3,
    };

    // Evaporate pheromones
    for (let i = 0; i < numCities; i++) {
      for (let j = 0; j < numCities; j++) {
        pheromones[i][j] *= (1 - rho);
      }
    }

    // Deposit pheromones based on ant tour quality
    for (const path of antPaths) {
      const cost = tourCost(cities, path);
      const deposit = Q / cost;
      for (let i = 0; i < path.length; i++) {
        const a = path[i];
        const b = path[(i + 1) % path.length];
        pheromones[a][b] += deposit;
        pheromones[b][a] += deposit;
      }
    }

    // Update best path
    for (const path of antPaths) {
      const cost = tourCost(cities, path);
      if (cost < bestCost) {
        bestCost = cost;
        bestPath = [...path];
      }
    }

    yield {
      data: {
        cities,
        pheromones: pheromones.map((r) => [...r]),
        antPaths: antPaths.map((p) => [...p]),
        bestPath: [...bestPath],
        bestCost,
        iteration: iter,
        currentAnt: numAnts - 1,
      },
      highlights: [
        { elements: [0], color: theme.barSwap, label: 'Pheromone updated' },
        { elements: [1], color: theme.barSorted, label: 'Best path' },
      ],
      description: `Iteration ${iter}/${iterations}: Pheromones updated. Best cost: ${bestCost.toFixed(3)}`,
      pseudoLine: 7,
    };
  }

  // Final result
  yield {
    data: {
      cities,
      pheromones: pheromones.map((r) => [...r]),
      antPaths: [],
      bestPath: [...bestPath],
      bestCost,
      iteration: iterations,
      currentAnt: -1,
    },
    highlights: [
      { elements: [0], color: theme.barSorted, label: 'Optimal path found' },
    ],
    description: `Done! Best tour cost: ${bestCost.toFixed(3)}, path: ${bestPath.join(' → ')} → ${bestPath[0]}`,
    pseudoLine: 8,
  };
}

export const acoModule: AlgorithmModule<ACOInput, ACOState> = {
  meta: {
    id: 'aco',
    name: 'Ant Colony Optimization',
    description: 'Solve the Traveling Salesman Problem using pheromone-guided ant agents',
    path: '/swarm-intelligence/aco',
    complexity: { time: 'O(iterations × ants × cities²)', space: 'O(cities²)' },
  },
  category: 'swarm-intelligence',
  inputSchema: {
    fields: [
      { key: 'numCities', label: 'Cities', type: 'number', required: true, constraints: { min: 4, max: 20 } },
      { key: 'numAnts', label: 'Ants', type: 'number', required: true, constraints: { min: 5, max: 30 } },
      { key: 'iterations', label: 'Iterations', type: 'number', required: true, constraints: { min: 5, max: 50 } },
    ],
  },
  generateInput: () => ({ numCities: 8, numAnts: 10, iterations: 20 }),
  execute: aco,
  pseudoCode: [
    'initialize pheromone trails',
    'for each iteration:',
    '  for each ant:',
    '    construct tour using probability',
    '    P(i,j) = (τ^α · η^β) / Σ(τ^α · η^β)',
    '  evaporate pheromones: τ = (1-ρ)·τ',
    '  deposit pheromones on best paths',
    '  update best solution',
    'end for',
  ],
};
