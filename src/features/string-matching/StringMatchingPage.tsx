import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import { StringVisualizer } from './components/StringVisualizer';
import * as smAlgos from './algos';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'naive-search': smAlgos.naiveSearchModule,
  'rabin-karp': smAlgos.rabinKarpModule,
  'kmp': smAlgos.kmpModule,
};

export function StringMatchingPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<StringVisualizer />}
    />
  );
}
