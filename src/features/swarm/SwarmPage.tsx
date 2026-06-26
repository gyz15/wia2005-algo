import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import * as swarmAlgos from './algos';
import { SwarmVisualizer } from './components/SwarmVisualizer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'pso': swarmAlgos.psoModule,
  'aco': swarmAlgos.acoModule,
};

export function SwarmPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<SwarmVisualizer />}
    />
  );
}
