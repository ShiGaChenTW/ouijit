import { t } from '../i18n';
import { basename } from './paths';
import {
  ANALYSIS_WINDOW_MONTHS,
  TREND_RECENT_MONTHS,
  type FileComplexitySignal,
  type FileSignal,
  type Partner,
  type Trend,
} from './types';

/** Named so a surface rendering levers can map every one to an icon. */
export type LeverId = 'cooling' | 'split' | 'flatten' | 'churn' | 'held' | 'fragmented' | 'seam';

interface Lever {
  id: LeverId;
  text: string;
}

const LARGE_LOC = 400;
const DEEP_NESTING = 6;
/** Lines written and removed, over the file's current size. */
const REWRITE_RATIO = 5;
const HELD_SHARE = 0.8;
const MAIN_AUTHOR_SHARE = 0.5;
const FRAGMENTED_SHARE = 0.35;
const FRAGMENTED_AUTHORS = 4;
const SEAM_DEGREE = 0.7;
const MAX_LEVERS = 3;

/** The rules of thumb behind a hotspot, as the one move each argues for. */
export function leversFor(signal: FileSignal, partner?: Partner | null): Lever[] {
  if (signal.tier === 'quiet') return [];

  // Every other lever pays its cost now against changes that are no longer
  // coming, so a file that has stopped moving argues against all of them.
  if (signal.trend.direction === 'cooling') {
    return [{ id: 'cooling', text: t('diff.lever.cooling') }];
  }

  const levers: Lever[] = [];
  const cx = signal.complexity;

  if (cx && cx.loc >= LARGE_LOC) {
    levers.push({ id: 'split', text: t('diff.lever.split') });
  }
  if (cx && cx.indentMax >= DEEP_NESTING) {
    levers.push({ id: 'flatten', text: t('diff.lever.flatten') });
  }
  if (cx && cx.loc > 0 && signal.added + signal.deleted >= cx.loc * REWRITE_RATIO) {
    levers.push({ id: 'churn', text: t('diff.lever.churn') });
  }

  const top = signal.topAuthors[0];
  if (top && top.share >= HELD_SHARE) {
    levers.push({ id: 'held', text: t('diff.lever.held') });
  } else if (signal.authorCount >= FRAGMENTED_AUTHORS && (!top || top.share < FRAGMENTED_SHARE)) {
    levers.push({ id: 'fragmented', text: t('diff.lever.fragmented') });
  }

  if (partner && partner.degree >= SEAM_DEGREE) {
    levers.push({ id: 'seam', text: t('diff.lever.seam', { path: basename(partner.path) }) });
  }

  return levers.slice(0, MAX_LEVERS);
}

export function describePartner(partner: string): string {
  return t('diff.analysis.partner', { path: partner });
}

export function count(n: number, noun: string): string {
  return `${n.toLocaleString()} ${noun}${n === 1 ? '' : 's'}`;
}

export function describeTrend(trend: Trend): string {
  return t('diff.trend.describe', {
    word: t(`diff.trend.${trend.direction}`),
    recent: trend.recent,
    total: trend.total,
    months: TREND_RECENT_MONTHS,
  });
}

export function describeNesting(cx: FileComplexitySignal): string {
  const avg = cx.loc > 0 ? cx.indentTotal / cx.loc : 0;
  return t('diff.analysis.nesting', { max: cx.indentMax, average: avg.toFixed(1) });
}

export function describeFrequency(signal: FileSignal): string {
  return t('diff.analysis.frequency', { count: signal.commits, months: ANALYSIS_WINDOW_MONTHS });
}

/** The author to ask about a file, if any one person holds enough of it. */
export function mainAuthorOf(signal: FileSignal): string | null {
  const top = signal.topAuthors[0];
  return top && top.share >= MAIN_AUTHOR_SHARE ? top.name : null;
}
