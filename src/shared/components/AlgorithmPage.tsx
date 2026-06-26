import { type ReactNode, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PanelRightOpen, PanelRightClose } from 'lucide-react';
import { PlaybackControls } from '@/shared/components/player/PlaybackControls';
import { InputForm } from '@/shared/components/player/InputForm';
import { PseudoPanel } from '@/shared/components/player/PseudoPanel';
import { Button } from '@/shared/components/ui/button';
import { useAlgorithm, usePlayback } from '@/shared/stores';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAlgoModule = any;

interface AlgorithmPageProps {
  algoMap: Record<string, AnyAlgoModule>;
  defaultAlgoId?: string;
  visualizer: ReactNode;
}

export function AlgorithmPage({ algoMap, defaultAlgoId, visualizer }: AlgorithmPageProps) {
  const { algoId } = useParams<{ algoId: string }>();
  const resolvedAlgoId = algoId ?? defaultAlgoId ?? Object.keys(algoMap)[0];
  const algo = algoMap[resolvedAlgoId] ?? algoMap[Object.keys(algoMap)[0]];
  const activeAlgorithm = useAlgorithm((s) => s.activeAlgorithm);
  const setActiveAlgorithm = useAlgorithm((s) => s.setActiveAlgorithm);
  const reset = usePlayback((s) => s.reset);
  const setGenerator = usePlayback((s) => s.setGenerator);

  useEffect(() => {
    if (!algo) return;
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
  }, [resolvedAlgoId]);

  const displayAlgo = activeAlgorithm ?? algo;

  const [panelOpen, setPanelOpen] = useState(false);

  const panelContent = (
    <>
      <div className="p-4 border-b border-border">
        <h3 className="text-sm font-medium mb-2">Input</h3>
        <InputForm algorithm={displayAlgo} />
      </div>
      <div className="flex-1 overflow-auto">
        <PseudoPanel pseudoCode={displayAlgo.pseudoCode} />
      </div>
    </>
  );

  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 relative min-w-0">
          {visualizer}
          <Button
            variant="outline"
            size="icon"
            className="absolute top-2 right-2 lg:hidden z-10"
            onClick={() => setPanelOpen(true)}
          >
            <PanelRightOpen className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-4 border-t border-border shrink-0">
          <PlaybackControls />
        </div>
      </div>

      <div className="hidden lg:flex w-72 border-l border-border flex-col shrink-0">
        {panelContent}
      </div>

      {panelOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setPanelOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-72 bg-background border-l border-border flex flex-col">
            <div className="flex items-center justify-end p-2 border-b border-border">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPanelOpen(false)}
              >
                <PanelRightClose className="h-4 w-4" />
              </Button>
            </div>
            {panelContent}
          </div>
        </div>
      )}
    </div>
  );
}
