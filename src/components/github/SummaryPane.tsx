import { since } from '../issues/since';
import type { PullRequestDetail } from '../../github/types';
import type { TaskWithWorkspace } from '../../types';
import { Icon } from '../terminal/Icon';
import { Avatar } from '../issues/Avatar';
import { ChecksSection } from './ChecksSection';
import { Markdown } from '../issues/Markdown';
import { GithubCommentComposer } from './GithubCommentComposer';
import { Dot, Fact, Section, TaskFact } from '../issues/Sections';
import { RiskSection } from './RiskSection';
import { TimelineEntries } from '../issues/TimelineEntries';
import { checkOutcome } from './prFormat';
import { creatingKey, usePanelStore } from '../../stores/panelStore';
import { t } from '../../i18n';

interface SummaryPaneProps {
  projectPath: string;
  detail: PullRequestDetail;
  linkedTask?: TaskWithWorkspace;
  openTaskLabel?: (task: TaskWithWorkspace) => string;
  onOpenTask: (task: TaskWithWorkspace) => void;
  onPromoteToTask: () => void;
}

export function SummaryPane({
  projectPath,
  detail,
  linkedTask,
  openTaskLabel,
  onOpenTask,
  onPromoteToTask,
}: SummaryPaneProps) {
  const creatingTask = usePanelStore((s) => s.creating.includes(creatingKey(projectPath, 'github-pr', detail.number)));
  const unresolved = detail.threads.filter((t) => !t.isResolved).length;
  // Events belong to the timeline; this section is what people have said.
  const comments = detail.timeline.filter((i) => i.kind !== 'event');

  return (
    <div className="w-full max-w-3xl mx-auto px-8 py-7 flex flex-col gap-7">
      <header className="flex flex-col gap-3">
        <h1 className="text-[28px] leading-tight font-medium text-text-primary text-balance">{detail.title}</h1>
        <div className="flex items-center gap-2 text-[15px] text-text-secondary">
          <Avatar login={detail.author} url={detail.authorAvatarUrl} size={22} />
          <span className="text-text-primary">{detail.author}</span>
          <Dot />
          <span>{since(detail.createdAt)}</span>
          <Dot />
          <button
            type="button"
            className="flex items-center gap-1 hover:text-accent transition-colors duration-100"
            title={t('github.pr.openNumberOnGithub', { number: detail.number })}
            onClick={() => void window.api.openExternal(detail.url)}
          >
            #{detail.number}
            <Icon name="arrow-square-out" className="w-3.5 h-3.5 opacity-60" />
          </button>
          <Dot />
          <span>{readyLabel(detail)}</span>
        </div>
      </header>

      <dl className="flex flex-col gap-2.5">
        <Fact icon="git-branch" label={t('github.fact.branch')}>
          <span className="font-mono text-[13px] text-text-primary">{detail.headRefName}</span>
          <Icon name="caret-right" className="w-3 h-3 text-text-tertiary" />
          <span className="font-mono text-[13px] text-text-primary">{detail.baseRefName}</span>
          <span className="font-mono text-[13px] tabular-nums ml-1">
            <span className="text-diff-added">+{detail.additions}</span>{' '}
            <span className="text-diff-removed">-{detail.deletions}</span>
          </span>
        </Fact>

        <TaskFact
          task={linkedTask}
          openTaskLabel={openTaskLabel}
          onOpenTask={onOpenTask}
          createLabel={t('github.pr.checkOutAsTask')}
          createTitle={t('github.pr.checkOutAsTaskTitle')}
          {...(creatingTask && { creatingLabel: t('github.pr.checkingOut') })}
          onCreate={onPromoteToTask}
        />

        <Fact icon="chat-circle" label={t('github.fact.comments')}>
          <span className={comments.length + unresolved === 0 ? 'text-text-tertiary' : 'text-text-primary'}>
            {comments.length + unresolved === 0
              ? t('github.fact.noComments')
              : t('github.fact.commentCount', { count: comments.length + unresolved })}
            {unresolved > 0 && (
              <span className="text-accent">{t('github.pr.unresolvedSuffix', { count: unresolved })}</span>
            )}
          </span>
        </Fact>

        <Fact icon="clock" label={t('github.fact.checks')}>
          <span className={detail.checks.length === 0 ? 'text-text-tertiary' : 'text-text-primary'}>
            {checksLabel(detail)}
          </span>
        </Fact>
      </dl>

      <Section label={t('github.common.description')} defaultOpen>
        {detail.body.trim() ? (
          <Markdown body={detail.body} />
        ) : (
          <p className="text-[15px] text-text-tertiary">{t('github.common.noDescription')}</p>
        )}
      </Section>

      <Section label={t('github.fact.checks')} count={detail.checks.length}>
        <ChecksSection checks={detail.checks} />
      </Section>

      <RiskSection detail={detail} />

      <Section label={t('github.fact.comments')} count={comments.length} defaultOpen>
        <div className="flex flex-col gap-5">
          <TimelineEntries items={comments} empty={t('github.common.noCommentsYet')} />
          <GithubCommentComposer projectPath={projectPath} number={detail.number} subject="pr" />
        </div>
      </Section>
    </div>
  );
}

function readyLabel(detail: PullRequestDetail): string {
  if (detail.state === 'merged') return t('github.state.merged');
  if (detail.state === 'closed') return t('github.state.closed');
  if (detail.isDraft) return t('github.state.draft');
  if (detail.reviewDecision === 'APPROVED') return t('github.state.approved');
  if (detail.reviewDecision === 'CHANGES_REQUESTED') return t('github.state.changesRequested');
  return t('github.state.readyForReview');
}

function checksLabel(detail: PullRequestDetail): string {
  if (detail.checks.length === 0) return t('github.checks.none');
  const outcomes = detail.checks.map((c) => checkOutcome(c.conclusion, c.status));
  const failing = outcomes.filter((o) => o === 'failing').length;
  const running = outcomes.filter((o) => o === 'running').length;
  if (failing > 0) return t('github.checks.failing', { failing, total: detail.checks.length });
  if (running > 0) return t('github.checks.running', { count: running });
  return t('github.checks.passing', { count: detail.checks.length });
}
