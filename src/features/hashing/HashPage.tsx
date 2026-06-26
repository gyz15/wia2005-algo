import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import { HashVisualizer } from './components/HashVisualizer';
import * as hashAlgos from './algos';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'chaining': hashAlgos.chainingModule,
  'linear-probing': hashAlgos.linearProbingModule,
  'quadratic-probing': hashAlgos.quadraticProbingModule,
  'double-hashing': hashAlgos.doubleHashingModule,
};

export function HashPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<HashVisualizer />}
    />
  );
}
