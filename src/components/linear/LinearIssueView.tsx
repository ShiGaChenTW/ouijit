import type { LinearIssueDetail } from '../../linear/types';
import type { TaskWithWorkspace } from '../../types';
import { useLinearStore } from '../../stores/linearStore';
import { useProjectStore } from '../../stores/projectStore';
import { creatingKey, usePanelStore } from '../../stores/panelStore';
import { Avatar } from '../issues/Avatar';
import { CommentComposer } from '../issues/CommentComposer';
import { Fact, LabelChips } from '../issues/Sections';
import { IssueDetailView } from '../issues/IssueDetailView';
import { StateControl } from './StateControl';
import { stateGlyph } from './stateGlyph';
import { StagedComments } from './StagedComments';
import { t } from '../../i18n';

interface LinearIssueViewProps {
  projectPath: string;
  issue: LinearIssueDetail;
  linkedTask?: TaskWithWorkspace;
  openTaskLabel?: (task: TaskWithWorkspace) => string;
  onOpenTask: (task: TaskWithWorkspace) => void;
  onCreateTask: () => void;
}

/** One Linear issue, in the shared detail view, with what Linear has and GitHub does not. */
export function LinearIssueView({
  projectPath,
  issue,
  linkedTask,
  openTaskLabel,
  onOpenTask,
  onCreateTask,
}: LinearIssueViewProps) {
  const loading = useLinearStore((s) => s.issueLoading);
  const drafts = useLinearStore((s) => s.drafts);
  const creatingTask = usePanelStore((s) => s.creating.includes(creatingKey(projectPath, 'linear', issue.id)));

  const post = async (body: string) => {
    const result = await window.api.linear.comment(projectPath, issue.id, body);
    if (!result.success) {
      useProjectStore.getState().addToast(result.error ?? t('github.linear.postFailed'), 'error');
      return false;
    }
    await useLinearStore.getState().reloadIssue(projectPath);
    return true;
  };

  return (
    <IssueDetailView
      title={issue.title}
      identifier={issue.identifier}
      url={issue.url}
      icon={stateGlyph(issue.state.type)}
      iconColor={issue.state.color}
      stateLabel={issue.state.name}
      author={issue.creator?.displayName ?? t('github.linear.unknownAuthor')}
      authorAvatarUrl={issue.creator?.avatarUrl}
      createdAt={issue.createdAt}
      body={issue.description}
      timeline={issue.comments}
      loading={loading}
      onRefresh={() => void useLinearStore.getState().reloadIssue(projectPath)}
      onClose={() => useLinearStore.getState().closeDetail()}
      linkedTask={linkedTask}
      openTaskLabel={openTaskLabel}
      onOpenTask={onOpenTask}
      onCreateTask={onCreateTask}
      creatingTask={creatingTask}
      actions={<StateControl projectPath={projectPath} issue={issue} />}
      drafts={<StagedComments projectPath={projectPath} drafts={drafts} />}
      composer={
        <CommentComposer viewer={issue.viewer.displayName} viewerAvatarUrl={issue.viewer.avatarUrl} onPost={post} />
      }
      facts={
        <>
          <Fact icon="user-circle" label={t('github.fact.assignee')}>
            {issue.assignee ? (
              <span className="flex items-center gap-1.5 text-text-primary">
                <Avatar login={issue.assignee.displayName} url={issue.assignee.avatarUrl} size={18} />
                {issue.assignee.displayName}
              </span>
            ) : (
              <span className="text-text-tertiary">{t('github.fact.nobody')}</span>
            )}
          </Fact>

          <Fact icon="flag" label={t('github.fact.priority')}>
            <span className={issue.priority === 0 ? 'text-text-tertiary' : 'text-text-primary'}>
              {issue.priorityLabel}
            </span>
          </Fact>

          {issue.cycle && (
            <Fact icon="repeat" label={t('github.fact.cycle')}>
              <span className="text-text-primary">
                {issue.cycle.name ?? t('github.linear.cycleNumber', { number: issue.cycle.number })}
              </span>
            </Fact>
          )}

          {issue.estimate != null && (
            <Fact icon="ruler" label={t('github.fact.estimate')}>
              <span className="text-text-primary">{issue.estimate}</span>
            </Fact>
          )}

          <Fact icon="users-three" label={t('github.fact.team')}>
            <span className="text-text-primary">
              {issue.team.key} · {issue.team.name}
            </span>
          </Fact>

          <Fact icon="tag" label={t('github.fact.labels')}>
            {issue.labels.length === 0 ? (
              <span className="text-text-tertiary">{t('github.fact.none')}</span>
            ) : (
              <LabelChips labels={issue.labels} />
            )}
          </Fact>
        </>
      }
    />
  );
}
