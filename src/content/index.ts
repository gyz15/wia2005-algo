import whatIsAlgorithm from './01-what-is-algorithm.md?raw';
import growthOfFunctions from './02-growth-of-functions.md?raw';
import asymptoticNotation from './03-asymptotic-notation.md?raw';
import caseAnalysis from './04-case-analysis.md?raw';
import iterativeAnalysis from './05-iterative-analysis.md?raw';
import recurrenceRelations from './06-recurrence-relations.md?raw';

export const contentMap = {
  'what-is-algorithm': {
    title: 'What is an Algorithm?',
    content: whatIsAlgorithm,
  },
  'growth-of-functions': {
    title: 'Growth of Functions',
    content: growthOfFunctions,
  },
  'asymptotic-notation': {
    title: 'Asymptotic Notation',
    content: asymptoticNotation,
  },
  'case-analysis': {
    title: 'Best, Average, and Worst-Case Analysis',
    content: caseAnalysis,
  },
  'iterative-analysis': {
    title: 'Analysis of Iterative Algorithms',
    content: iterativeAnalysis,
  },
  'recurrence-relations': {
    title: 'Recurrence Relations & Master Theorem',
    content: recurrenceRelations,
  },
} as const;

export type ContentId = keyof typeof contentMap;
