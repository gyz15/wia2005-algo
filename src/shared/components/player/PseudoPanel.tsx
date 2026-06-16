import { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import { usePlayback } from '@/shared/stores';

interface PseudoPanelProps {
  pseudoCode: string[];
}

export function PseudoPanel({ pseudoCode }: PseudoPanelProps) {
  const codeRef = useRef<HTMLPreElement>(null);
  const steps = usePlayback((s: { steps: { pseudoLine?: number }[] }) => s.steps);
  const currentStep = usePlayback((s: { currentStep: number }) => s.currentStep);
  const step = steps[currentStep] as { pseudoLine?: number } | undefined;

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightAll();
    }
  }, [pseudoCode]);

  const activeLine = step?.pseudoLine ?? -1;

  return (
    <div className="p-3">
      <h3 className="text-sm font-medium mb-2">Pseudo-code</h3>
      <pre ref={codeRef} className="language-python text-xs !m-0 !rounded-lg">
        <code>
          {pseudoCode.map((line, i) =>
            `${i === activeLine ? '> ' : '  '}${line}`
          ).join('\n')}
        </code>
      </pre>
    </div>
  );
}
