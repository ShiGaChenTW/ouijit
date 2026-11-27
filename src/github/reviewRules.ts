/**
 * What GitHub will refuse, worked out before it is asked. A review reaches
 * GitHub from the panel's Review menu and from the CLI/REST path, so both read
 * this: the panel as the disabled reason, main as the error.
 *
 * Leaf module importing only i18n and a type, so the renderer can import it.
 */

import { t } from '../i18n';
import type { ReviewEvent } from './types';

/**
 * Why this review cannot be submitted as it stands, or null when it can.
 *
 * `unplaceable` counts comments whose lines are no longer in the diff. GitHub
 * takes the batch as one payload and rejects all of it over any one of them.
 * Always zero from the CLI path, which anchors at the moment it writes.
 */
export function reviewSubmitProblem(
  event: ReviewEvent,
  body: string,
  inlineComments: number,
  unplaceable = 0,
): string | null {
  if (event === 'COMMENT' && inlineComments === 0 && !body.trim()) {
    return t('github.review.problem.empty');
  }
  if (unplaceable > 0) {
    return t('github.review.problem.unplaceable', { count: unplaceable });
  }
  // GitHub takes a wordless review when it approves or carries inline
  // comments, and refuses a wordless REQUEST_CHANGES with a 422.
  if (event === 'REQUEST_CHANGES' && !body.trim()) {
    return t('github.review.problem.needsSummary');
  }
  return null;
}
