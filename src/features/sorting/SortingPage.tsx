import { SortingVisualizer } from './components/SortingVisualizer';
import * as sortAlgos from './algos';
import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import { usePlayback } from '@/shared/stores';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'bubble-sort': sortAlgos.bubbleSortModule,
  'insertion-sort': sortAlgos.insertionSortModule,
  'selection-sort': sortAlgos.selectionSortModule,
  'merge-sort': sortAlgos.mergeSortModule,
  'quick-sort': sortAlgos.quickSortModule,
  'heap-sort': sortAlgos.heapSortModule,
  'counting-sort': sortAlgos.countingSortModule,
  'radix-sort': sortAlgos.radixSortModule,
  'bucket-sort': sortAlgos.bucketSortModule,
  'shell-sort': sortAlgos.shellSortModule,
};

function findMaxValue(data: unknown): number {
  if (Array.isArray(data)) {
    return Math.max(...(data as number[]), 1);
  }
  if (data && typeof data === 'object' && 'array' in data) {
    return Math.max(...((data as { array: number[] }).array), 1);
  }
  return 100;
}

export function SortingPage() {
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const currentData = steps[currentStep]?.data;
  const maxValue = currentData ? findMaxValue(currentData) : 100;

  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<SortingVisualizer maxValue={maxValue} />}
    />
  );
}
