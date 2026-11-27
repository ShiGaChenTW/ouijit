import { useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useProjectStore } from '../../stores/projectStore';
import { getProjectTasks, loadTasks, useProjectTasks } from '../../stores/projectDataStore';
import type { TaskWithWorkspace, TaskStatus, SandboxProviderId } from '../../types';
import { bulkTransitionTasks } from '../../services/taskStartService';
import { Icon } from '../terminal/Icon';
import { STATUS_LABELS } from './statusLabels';
import { t } from '../../i18n';

interface BulkActionBarProps {
  projectPath: string;
  onOpenTerminal: (task: TaskWithWorkspace, sandboxProvider?: SandboxProviderId) => void;
}

export function BulkActionBar({ projectPath, onOpenTerminal }: BulkActionBarProps) {
  const selectedTaskNumbers = useProjectStore((s) => s.selectedTaskNumbers);
  const tasks = useProjectTasks(projectPath);
  const count = selectedTaskNumbers.size;

  const selectedTasks = tasks.filter((t) => selectedTaskNumbers.has(t.taskNumber));

  // Statuses every selected task already has, whose buttons are hidden.
  const allSameStatus =
    selectedTasks.length > 0 && selectedTasks.every((t) => t.status === selectedTasks[0].status)
      ? selectedTasks[0].status
      : null;

  const handleMoveToStatus = useCallback(
    (status: TaskStatus) => {
      const selected = [...useProjectStore.getState().selectedTaskNumbers];
      void bulkTransitionTasks(projectPath, selected, status);
    },
    [projectPath],
  );

  const handleDelete = useCallback(async () => {
    const store = useProjectStore.getState();
    const selected = [...store.selectedTaskNumbers];
    if (selected.length > 5) {
      store.addToast(t('kanban.bulk.confirmTrash', { count: selected.length }), {
        type: 'info',
        persistent: true,
        actionLabel: t('kanban.moveToTrash'),
        onAction: async () => {
          const nums = [...useProjectStore.getState().selectedTaskNumbers];
          await Promise.allSettled(nums.map((n) => window.api.task.trash(projectPath, n)));
          loadTasks(projectPath);
          useProjectStore.getState().clearSelection();
          useProjectStore.getState().addToast(t('kanban.tasksMovedToTrash', { count: nums.length }), 'success');
        },
      });
      return;
    }
    await Promise.allSettled(selected.map((n) => window.api.task.trash(projectPath, n)));
    loadTasks(projectPath);
    useProjectStore.getState().clearSelection();
    useProjectStore.getState().addToast(t('kanban.tasksMovedToTrash', { count: selected.length }), 'success');
  }, [projectPath]);

  const handleOpenTerminals = useCallback(() => {
    const store = useProjectStore.getState();
    const selected = [...store.selectedTaskNumbers];
    const tasksToOpen = getProjectTasks(projectPath).filter((t) => selected.includes(t.taskNumber));

    const doOpen = () => {
      for (const t of tasksToOpen) onOpenTerminal(t);
      useProjectStore.getState().clearSelection();
    };

    if (tasksToOpen.length > 3) {
      store.addToast(t('kanban.bulk.confirmOpenTerminals', { count: tasksToOpen.length }), {
        type: 'info',
        persistent: true,
        actionLabel: t('kanban.bulk.open'),
        onAction: doOpen,
      });
      return;
    }
    doOpen();
  }, [projectPath, onOpenTerminal]);

  const bar = (
    <div
      className="fixed z-[200] flex items-center gap-1 px-3 py-2 whitespace-nowrap"
      style={{
        bottom: 56,
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'color-mix(in srgb, var(--color-background) 95%, transparent)',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--color-border)',
        borderRadius: 10,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
      }}
    >
      <span className="text-xs font-medium text-text-secondary px-2 whitespace-nowrap">
        {t('kanban.bulk.selected', { count })}
      </span>
      <Divider />
      {allSameStatus !== 'todo' && (
        <ActionButton label={STATUS_LABELS.todo} onClick={() => handleMoveToStatus('todo')} />
      )}
      {allSameStatus !== 'in_progress' && (
        <ActionButton label={STATUS_LABELS.in_progress} onClick={() => handleMoveToStatus('in_progress')} />
      )}
      {allSameStatus !== 'in_review' && (
        <ActionButton label={STATUS_LABELS.in_review} onClick={() => handleMoveToStatus('in_review')} />
      )}
      {allSameStatus !== 'done' && (
        <ActionButton label={STATUS_LABELS.done} onClick={() => handleMoveToStatus('done')} />
      )}
      <Divider />
      <ActionButton icon="terminal" label={t('kanban.bulk.terminal')} onClick={handleOpenTerminals} />
      <Divider />
      <ActionButton icon="trash" label={t('kanban.moveToTrash')} onClick={handleDelete} danger />
    </div>
  );

  return createPortal(bar, document.body);
}

function Divider() {
  return <div className="w-px h-4 mx-1" style={{ background: 'var(--color-border)' }} />;
}

function ActionButton({
  icon,
  label,
  onClick,
  danger,
}: {
  icon?: string;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border-none text-xs font-medium transition-colors duration-100 [&>svg]:w-3.5 [&>svg]:h-3.5 ${
        danger
          ? 'text-text-secondary bg-transparent hover:text-error hover:bg-error/10'
          : 'text-text-secondary bg-transparent hover:text-text-primary hover:bg-ink/[0.08]'
      }`}
      onClick={onClick}
    >
      {icon && <Icon name={icon} />}
      {label}
    </button>
  );
}
