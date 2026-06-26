import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type Job = { name: string; deadline: number; profit: number };
type JobInput = { jobs: Job[] };
type JobState = {
  jobs: Job[];
  schedule: (string | null)[];
  considering: number;
  placed: number[];
  rejected: number[];
  totalProfit: number;
};

function* jobSequencing(
  input: JobInput,
): Generator<AnimationStep<JobState>> {
  const theme = getCanvasTheme();
  // Handle InputForm auto-unwrap: input may be the array directly
  const rawJobs = Array.isArray(input) ? input : input.jobs;
  const jobs = [...rawJobs].sort((a: Job, b: Job) => b.profit - a.profit);
  const maxDeadline = Math.max(...jobs.map((j) => j.deadline));
  const schedule: (string | null)[] = Array(maxDeadline).fill(null);
  const placed: number[] = [];
  const rejected: number[] = [];
  let totalProfit = 0;

  // Step 1: show sorted jobs
  yield {
    data: {
      jobs: jobs.map((j) => ({ ...j })),
      schedule: [...schedule],
      considering: -1,
      placed: [],
      rejected: [],
      totalProfit: 0,
    },
    highlights: [],
    description: `Jobs sorted by profit (descending). Max deadline = ${maxDeadline}`,
    pseudoLine: 0,
  };

  // Step 2: show empty schedule
  yield {
    data: {
      jobs: jobs.map((j) => ({ ...j })),
      schedule: [...schedule],
      considering: -1,
      placed: [],
      rejected: [],
      totalProfit: 0,
    },
    highlights: [],
    description: `Created schedule with ${maxDeadline} time slots`,
    pseudoLine: 1,
  };

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    let placedInSlot = false;

    // Try to find latest available slot before deadline
    for (let slot = Math.min(job.deadline, maxDeadline) - 1; slot >= 0; slot--) {
      // Show considering this slot
      yield {
        data: {
          jobs: jobs.map((j) => ({ ...j })),
          schedule: [...schedule],
          considering: i,
          placed: [...placed],
          rejected: [...rejected],
          totalProfit,
        },
        highlights: [
          { elements: [i], color: theme.barCompare, label: 'Considering' },
          { elements: [slot], color: theme.barCompare, label: `Slot ${slot + 1}` },
        ],
        description: `Trying ${job.name} (deadline=${job.deadline}, profit=${job.profit}) in slot ${slot + 1}`,
        pseudoLine: 4,
      };

      if (schedule[slot] === null) {
        schedule[slot] = job.name;
        placed.push(i);
        totalProfit += job.profit;
        placedInSlot = true;

        yield {
          data: {
            jobs: jobs.map((j) => ({ ...j })),
            schedule: [...schedule],
            considering: i,
            placed: [...placed],
            rejected: [...rejected],
            totalProfit,
          },
          highlights: [
            { elements: [i], color: theme.barSwap, label: 'Placed' },
            { elements: [slot], color: theme.barSwap, label: `Slot ${slot + 1}` },
          ],
          description: `Placed ${job.name} in slot ${slot + 1} (profit += ${job.profit}, total = ${totalProfit})`,
          pseudoLine: 6,
        };
        break;
      }
    }

    if (!placedInSlot) {
      rejected.push(i);
      yield {
        data: {
          jobs: jobs.map((j) => ({ ...j })),
          schedule: [...schedule],
          considering: i,
          placed: [...placed],
          rejected: [...rejected],
          totalProfit,
        },
        highlights: [
          { elements: [i], color: theme.barCompare, label: 'Rejected' },
        ],
        description: `Rejected ${job.name} — no available slot before deadline ${job.deadline}`,
        pseudoLine: 3,
      };
    }
  }

  // Final step
  yield {
    data: {
      jobs: jobs.map((j) => ({ ...j })),
      schedule: [...schedule],
      considering: -1,
      placed: [...placed],
      rejected: [...rejected],
      totalProfit,
    },
    highlights: placed.map((idx) => ({
      elements: [idx],
      color: theme.barSwap,
      label: 'Placed',
    })),
    description: `Schedule complete! Total profit: ${totalProfit} (${placed.length} of ${jobs.length} jobs placed)`,
    pseudoLine: 9,
  };
}

export const jobSequencingModule: AlgorithmModule<JobInput, JobState> = {
  meta: {
    id: 'job-sequencing',
    name: 'Job Sequencing',
    description: 'Schedule jobs with deadlines to maximize profit using greedy selection',
    path: '/greedy/job-sequencing',
    complexity: { time: 'O(n²)', space: 'O(n)' },
  },
  category: 'greedy',
  inputSchema: {
    fields: [
      { key: 'jobs', label: 'Jobs', type: 'array', required: true },
    ],
  },
  generateInput: () => ({
    jobs: [
      { name: 'A', deadline: 2, profit: 100 },
      { name: 'B', deadline: 1, profit: 20 },
      { name: 'C', deadline: 2, profit: 30 },
      { name: 'D', deadline: 1, profit: 25 },
      { name: 'E', deadline: 3, profit: 15 },
    ],
  }),
  execute: jobSequencing,
  pseudoCode: [
    'sort jobs by profit (descending)',
    'schedule = [null] * maxDeadline',
    'totalProfit = 0',
    'for each job:',
    '  for slot = min(deadline, maxSlot) down to 1:',
    '    if schedule[slot] is empty:',
    '      schedule[slot] = job',
    '      totalProfit += job.profit',
    '      break',
    'end for',
  ],
};
