import { useState, useEffect, useCallback, useRef } from 'react';
import type { TaskWithWorkspace } from '../../types';
import { useProjectStore } from '../../stores/projectStore';
import { DialogOverlay } from './DialogOverlay';
import { t } from '../../i18n';

interface BranchFromTaskDialogProps {
  projectPath: string;
  parentTask: TaskWithWorkspace;
  onClose: (created: boolean, taskNumber?: number) => void;
}

export function BranchFromTaskDialog({ projectPath, parentTask, onClose }: BranchFromTaskDialogProps) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  useEffect(() => {
    if (visible) inputRef.current?.focus();
  }, [visible]);

  // Clear dismiss timeout on unmount
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const dismiss = useCallback(
    (created: boolean, taskNumber?: number) => {
      setVisible(false);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onClose(created, taskNumber), 200);
    },
    [onClose],
  );

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    const result = await window.api.task.createFromTask(projectPath, parentTask.taskNumber, name || undefined);
    setSubmitting(false);
    if (result.success) {
      dismiss(true, result.task?.taskNumber);
    } else {
      useProjectStore.getState().addToast(result.error || t('projectSettings.branchFromTask.failed'), 'error');
    }
  }, [projectPath, parentTask.taskNumber, name, submitting, dismiss]);

  return (
    <DialogOverlay visible={visible} onDismiss={() => dismiss(false)} maxWidth={420}>
      <h2 className="text-lg font-semibold text-text-primary mb-1 text-center">
        {t('projectSettings.branchFromTask.title', { number: parentTask.taskNumber })}
      </h2>
      <p className="text-xs text-text-secondary/70 text-center mb-4">
        {t('projectSettings.branchFromTask.before')}
        <code className="font-mono">{parentTask.branch}</code>
        {t('projectSettings.branchFromTask.after')}
      </p>
      <input
        ref={inputRef}
        type="text"
        className="w-full px-3 py-2 rounded-lg bg-black/20 border border-border text-sm text-text-primary font-mono outline-none focus:border-accent"
        placeholder={t('projectSettings.branchFromTask.placeholder')}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSubmit();
          if (e.key === 'Escape') dismiss(false);
        }}
      />
      <div className="flex gap-2 justify-end mt-4">
        <button className="btn-secondary" onClick={() => dismiss(false)}>
          {t('projectSettings.common.cancel')}
        </button>
        <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
          {t('projectSettings.common.create')}
        </button>
      </div>
    </DialogOverlay>
  );
}
