import type { VizVariant } from './viz/types'
export type Tone = 'info' | 'trap' | 'tip' | 'real'
export interface QuizQ { q: string; options: string[]; answer: number; why: string }
export interface Step { title: string; text: string; code?: string; ref?: string }
export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'list'; items: string[] }
  | { t: 'code'; title?: string; code: string }
  | { t: 'src'; ref: string; title?: string }
  | { t: 'callout'; tone: Tone; title: string; text: string }
  | { t: 'complexity'; title?: string; head?: [string, string, string, string]; rows: { op: string; avg: string; worst: string; note?: string }[] }
  | { t: 'viz'; title: string; caption?: string; variants: VizVariant[] }
  | { t: 'usecase'; title: string; context: string; problem: string; solution: string; rejected: string[]; result?: string }
  | { t: 'interview'; title: string; level: 'Fácil' | 'Médio' | 'Difícil'; statement: string; steps: Step[]; complexity: string; followups?: string[] }
  | { t: 'quiz'; questions: QuizQ[] }
  | { t: 'bigo' }
  | { t: 'sources'; items: { label: string; url: string }[] }
export interface Module { id: string; part: string; title: string; icon: string; summary: string; minutes: number; blocks: Block[] }
