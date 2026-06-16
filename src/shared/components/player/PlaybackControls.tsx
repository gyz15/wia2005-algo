import { Button } from '@/shared/components/ui/button';
import { Slider } from '@/shared/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { usePlayback } from '@/shared/stores';
import { usePlaybackTimer } from './usePlaybackTimer';

export function PlaybackControls() {
  const currentStep = usePlayback((s) => s.currentStep);
  const totalSteps = usePlayback((s) => s.totalSteps);
  const isPlaying = usePlayback((s) => s.isPlaying);
  const speed = usePlayback((s) => s.speed);
  const play = usePlayback((s) => s.play);
  const pause = usePlayback((s) => s.pause);
  const nextStep = usePlayback((s) => s.nextStep);
  const prevStep = usePlayback((s) => s.prevStep);
  const goToStep = usePlayback((s) => s.goToStep);
  const setSpeed = usePlayback((s) => s.setSpeed);

  usePlaybackTimer();

  if (totalSteps === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={prevStep} disabled={currentStep <= 0}>
          ⏮
        </Button>
        <Button variant="outline" size="icon" onClick={isPlaying ? pause : play}>
          {isPlaying ? '⏸' : '▶'}
        </Button>
        <Button variant="outline" size="icon" onClick={nextStep} disabled={currentStep >= totalSteps - 1}>
          ⏭
        </Button>
        <span className="text-sm text-muted-foreground ml-2">
          Step {currentStep + 1} / {totalSteps}
        </span>
        <Select
          value={String(speed)}
          onValueChange={(v: string) => setSpeed(Number(v))}
        >
          <SelectTrigger className="w-[100px] ml-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1000">1x</SelectItem>
            <SelectItem value="500">2x</SelectItem>
            <SelectItem value="250">4x</SelectItem>
            <SelectItem value="100">10x</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Slider
        value={[currentStep]}
        min={0}
        max={totalSteps - 1}
        step={1}
        onValueChange={([v]: [number]) => goToStep(v)}
        className="w-full"
      />
    </div>
  );
}
