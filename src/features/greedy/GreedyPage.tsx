import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import * as greedyAlgos from './algos';
import { GreedyVisualizer } from './components/GreedyVisualizer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'activity-selection': greedyAlgos.activitySelectionModule,
  'huffman-coding': greedyAlgos.huffmanCodingModule,
  'job-sequencing': greedyAlgos.jobSequencingModule,
};

export function GreedyPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<GreedyVisualizer />}
    />
  );
}
