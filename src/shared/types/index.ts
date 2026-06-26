export type TopicId =
  | 'complexity'
  | 'sorting'
  | 'hashing'
  | 'searching'
  | 'data-structures'
  | 'divide-conquer'
  | 'greedy'
  | 'dynamic-programming'
  | 'graphs'
  | 'string-matching'
  | 'backtracking'
  | 'branch-bound'
  | 'swarm-intelligence';

export interface Topic {
  id: TopicId;
  label: string;
  description: string;
  path: string;
  algorithms: AlgorithmMeta[];
  infoPages?: InfoPageMeta[];
}

export interface InfoPageMeta {
  id: string;
  title: string;
  description: string;
  path: string;
}

export interface AlgorithmMeta {
  id: string;
  name: string;
  description: string;
  path: string;
  complexity: {
    time: string;
    space: string;
  };
}

export interface Highlight {
  elements: number[];
  color: string;
  label?: string;
}

export interface Annotation {
  text: string;
  position: { x: number; y: number };
}

export interface AnimationStep<TState = unknown> {
  data: TState;
  highlights: Highlight[];
  description: string;
  pseudoLine?: number;
  annotation?: Annotation;
}

export interface InputField {
  key: string;
  label: string;
  type: 'number' | 'string' | 'array' | 'matrix' | 'graph';
  required: boolean;
  constraints?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
  };
}

export interface AlgorithmModule<TInput = unknown, TState = unknown> {
  meta: AlgorithmMeta;
  category: TopicId;
  inputSchema: { fields: InputField[] };
  generateInput: () => TInput;
  parseInput?: (raw: string) => TInput;
  execute: (input: TInput) => Generator<AnimationStep<TState>>;
  pseudoCode: string[];
}
