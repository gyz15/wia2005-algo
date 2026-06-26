import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type Activity = { name: string; start: number; finish: number };
type ActivityInput = { activities: Activity[] };
type ActivityState = {
  activities: Activity[];
  selected: number[];
  considering: number;
  lastFinish: number;
  rejected: number[];
};

function* activitySelection(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  input: any,
): Generator<AnimationStep<ActivityState>> {
  const theme = getCanvasTheme();
  const rawActivities = Array.isArray(input) ? input : input.activities;
  const activities = [...rawActivities].sort((a: Activity, b: Activity) => a.finish - b.finish);
  const selected: number[] = [];
  const rejected: number[] = [];

  // Step 1: show sorted activities
  yield {
    data: {
      activities: activities.map((a) => ({ ...a })),
      selected: [],
      considering: -1,
      lastFinish: -1,
      rejected: [],
    },
    highlights: [],
    description: 'Activities sorted by finish time',
    pseudoLine: 0,
  };

  // Step 2: select first activity
  selected.push(0);
  let lastFinish = activities[0].finish;
  yield {
    data: {
      activities: activities.map((a) => ({ ...a })),
      selected: [...selected],
      considering: 0,
      lastFinish,
      rejected: [...rejected],
    },
    highlights: [
      { elements: [0], color: theme.barSwap, label: 'Selected' },
    ],
    description: `Select ${activities[0].name} (finish=${activities[0].finish})`,
    pseudoLine: 1,
  };

  // Step 3: iterate through remaining activities
  for (let i = 1; i < activities.length; i++) {
    if (activities[i].start >= lastFinish) {
      const prevFinish = lastFinish;
      selected.push(i);
      lastFinish = activities[i].finish;
      yield {
        data: {
          activities: activities.map((a) => ({ ...a })),
          selected: [...selected],
          considering: i,
          lastFinish,
          rejected: [...rejected],
        },
        highlights: [
          { elements: [i], color: theme.barSwap, label: 'Selected' },
        ],
        description: `Select ${activities[i].name} (start=${activities[i].start} >= lastFinish=${prevFinish})`,
        pseudoLine: 5,
      };
    } else {
      rejected.push(i);
      yield {
        data: {
          activities: activities.map((a) => ({ ...a })),
          selected: [...selected],
          considering: i,
          lastFinish,
          rejected: [...rejected],
        },
        highlights: [
          { elements: [i], color: theme.barCompare, label: 'Rejected' },
        ],
        description: `Reject ${activities[i].name} (start=${activities[i].start} < lastFinish=${lastFinish})`,
        pseudoLine: 4,
      };
    }
  }

  // Final step
  yield {
    data: {
      activities: activities.map((a) => ({ ...a })),
      selected: [...selected],
      considering: -1,
      lastFinish,
      rejected: [...rejected],
    },
    highlights: selected.map((i) => ({
      elements: [i],
      color: theme.barSwap,
      label: 'Selected',
    })),
    description: `Maximum set: ${selected.length} activities — ${selected.map((i) => activities[i].name).join(', ')}`,
    pseudoLine: 7,
  };
}

export const activitySelectionModule: AlgorithmModule<ActivityInput, ActivityState> = {
  meta: {
    id: 'activity-selection',
    name: 'Activity Selection',
    description: 'Select maximum non-overlapping activities by earliest finish time',
    path: '/greedy/activity-selection',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
  },
  category: 'greedy',
  inputSchema: {
    fields: [
      { key: 'activities', label: 'Activities', type: 'array', required: true },
    ],
  },
  generateInput: () => ({
    activities: [
      { name: 'a1', start: 1, finish: 4 },
      { name: 'a2', start: 3, finish: 5 },
      { name: 'a3', start: 0, finish: 6 },
      { name: 'a4', start: 5, finish: 7 },
      { name: 'a5', start: 3, finish: 9 },
      { name: 'a6', start: 5, finish: 9 },
      { name: 'a7', start: 6, finish: 10 },
      { name: 'a8', start: 8, finish: 11 },
      { name: 'a9', start: 8, finish: 12 },
      { name: 'a10', start: 2, finish: 14 },
      { name: 'a11', start: 12, finish: 16 },
    ],
  }),
  execute: activitySelection,
  pseudoCode: [
    'sort activities by finish time',
    'select first activity',
    'lastFinish = activities[0].finish',
    'for i = 1 to n-1:',
    '  if activities[i].start >= lastFinish:',
    '    select activities[i]',
    '    lastFinish = activities[i].finish',
    'end for',
  ],
};
