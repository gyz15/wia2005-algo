import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { SortingVisualizer } from './components/SortingVisualizer';
import * as sortAlgos from './algos';
import { PlaybackControls } from '@/shared/components/player/PlaybackControls';
import { InputForm } from '@/shared/components/player/InputForm';
import { PseudoPanel } from '@/shared/components/player/PseudoPanel';
import { useAlgorithm, usePlayback } from '@/shared/stores';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'bubble-sort': sortAlgos.bubbleSortModule,
  'insertion-sort': sortAlgos.insertionSortModule,
  'selection-sort': sortAlgos.selectionSortModule,
  'merge-sort': sortAlgos.mergeSortModule,
  'quick-sort': sortAlgos.quickSortModule,
  'heap-sort': sortAlgos.heapSortModule,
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
  const { algoId } = useParams<{ algoId: string }>();
  const algo = algoId ? algoMap[algoId] : algoMap['bubble-sort'];
  const activeAlgorithm = useAlgorithm((s) => s.activeAlgorithm);
  const setActiveAlgorithm = useAlgorithm((s) => s.setActiveAlgorithm);
  const reset = usePlayback((s) => s.reset);
  const setGenerator = usePlayback((s) => s.setGenerator);

  useEffect(() => {
    if (!activeAlgorithm || activeAlgorithm.meta.id !== algo.meta.id) {
      reset();
      const input = algo.generateInput();
      setActiveAlgorithm(algo, input);
      const gen = algo.execute(input);
      let count = 0;
      for (const _step of gen) {
        count++;
      }
      setGenerator(algo.execute(input), count);
    }
  }, [algoId]);

  const displayAlgo = activeAlgorithm ?? algo;
  const steps = usePlayback((s) => s.steps);
  const currentStep = usePlayback((s) => s.currentStep);
  const currentData = steps[currentStep]?.data;
  const maxValue = currentData ? findMaxValue(currentData) : 100;

  return (
    <div className="flex h-full">
      {/* Main: viz + playback */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 relative min-w-0">
          <SortingVisualizer maxValue={maxValue} />
        </div>
        <div className="p-4 border-t border-border">
          <PlaybackControls />
        </div>
      </div>

      {/* Right: input + pseudo */}
      <div className="w-72 border-l border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-medium mb-2">Input</h3>
          <InputForm algorithm={displayAlgo} />
        </div>
        <div className="flex-1 overflow-auto">
          <PseudoPanel pseudoCode={displayAlgo.pseudoCode} />
        </div>
      </div>
    </div>
  );
}
