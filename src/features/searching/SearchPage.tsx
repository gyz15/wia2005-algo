import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import * as searchAlgos from './algos';
import { SearchVisualizer } from './components/SearchVisualizer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'binary-search': searchAlgos.binarySearchModule,
  'randomized-select': searchAlgos.randomizedSelectModule,
};

export function SearchPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<SearchVisualizer />}
    />
  );
}
