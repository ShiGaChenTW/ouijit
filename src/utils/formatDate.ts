import { t } from '../i18n';

/**
 * Format a date as a relative time string (e.g., "2 days ago")
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSeconds < 60) return t('system.time.justNow');
  if (diffMinutes < 60) return t('system.time.minutesAgo', { count: diffMinutes });
  if (diffHours < 24) return t('system.time.hoursAgo', { count: diffHours });
  if (diffDays < 7) return t('system.time.daysAgo', { count: diffDays });
  if (diffWeeks < 4) return t('system.time.weeksAgo', { count: diffWeeks });
  if (diffMonths < 12) return t('system.time.monthsAgo', { count: diffMonths });
  return t('system.time.yearsAgo', { count: diffYears });
}

/**
 * Formats seconds into a compact human-readable age string (e.g., "2d", "5h")
 */
export function formatAge(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (months > 0) return t('system.age.months', { count: months });
  if (weeks > 0) return t('system.age.weeks', { count: weeks });
  if (days > 0) return t('system.age.days', { count: days });
  if (hours > 0) return t('system.age.hours', { count: hours });
  if (minutes > 0) return t('system.age.minutes', { count: minutes });
  return t('system.age.now');
}
