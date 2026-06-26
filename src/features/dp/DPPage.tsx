import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import * as dpAlgos from './algos';
import { DPVisualizer } from './components/DPVisualizer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'fibonacci': dpAlgos.fibonacciModule,
  'rod-cutting': dpAlgos.rodCuttingModule,
  'knapsack-01': dpAlgos.knapsack01Module,
};

export function DPPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<DPVisualizer />}
    />
  );
}
