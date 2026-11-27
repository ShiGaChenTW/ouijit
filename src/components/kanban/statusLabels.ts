import type { TaskStatus } from '../../types';
import { t } from '../../i18n';

/**
 * Column display names, as the "Move to" menu and its toasts write them.
 * Getters, because this module loads before the interface language is set.
 */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  get todo() {
    return t('kanban.status.todo');
  },
  get in_progress() {
    return t('kanban.status.inProgress');
  },
  get in_review() {
    return t('kanban.status.inReview');
  },
  get done() {
    return t('kanban.status.done');
  },
};
