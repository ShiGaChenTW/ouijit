import { useState, useEffect, useCallback } from 'react';
import { DialogOverlay } from './DialogOverlay';
import type { AffectedProject, ProjectsFolderChangeAction } from '../../types';
import { t } from '../../i18n';

interface MoveProjectsDialogProps {
  newFolder: string;
  /** Projects currently living in the old projects folder */
  projects: AffectedProject[];
  onClose: (result: { action: ProjectsFolderChangeAction } | null) => void;
}

interface ActionOption {
  action: ProjectsFolderChangeAction;
  label: string;
  description: string;
  disabled?: boolean;
}

/**
 * Shown when the projects folder setting changes while projects still live in
 * the old folder. The user decides what happens to them: move the folders to
 * the new location, forget them (keep files, drop from the project list), or
 * leave them where they are.
 */
export function MoveProjectsDialog({ newFolder, projects, onClose }: MoveProjectsDialogProps) {
  const blocked = projects.filter((p) => p.hasActiveSessions);
  const moveDisabled = blocked.length > 0;

  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<ProjectsFolderChangeAction>(moveDisabled ? 'keep' : 'move');
  const [working, setWorking] = useState(false);

  const options: ActionOption[] = [
    {
      action: 'move',
      label: t('projectSettings.moveProjects.move.label'),
      description: moveDisabled
        ? t('projectSettings.moveProjects.move.blocked', { names: blocked.map((p) => p.name).join(', ') })
        : t('projectSettings.moveProjects.move.description', { folder: newFolder }),
      disabled: moveDisabled,
    },
    {
      action: 'forget',
      label: t('projectSettings.moveProjects.forget.label'),
      description: t('projectSettings.moveProjects.forget.description'),
    },
    {
      action: 'keep',
      label: t('projectSettings.moveProjects.keep.label'),
      description: t('projectSettings.moveProjects.keep.description'),
    },
  ];

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const dismiss = useCallback(
    (result: { action: ProjectsFolderChangeAction } | null) => {
      setVisible(false);
      setTimeout(() => onClose(result), 200);
    },
    [onClose],
  );

  const handleApply = useCallback(() => {
    if (working) return;
    setWorking(true);
    dismiss({ action: selected });
  }, [working, selected, dismiss]);

  return (
    <DialogOverlay visible={visible} onDismiss={() => dismiss(null)} maxWidth={460}>
      <h2 data-testid="dialog-title" className="text-lg font-semibold text-text-primary mb-4 text-center">
        {t('projectSettings.moveProjects.title')}
      </h2>
      <p className="text-sm text-text-secondary text-center">
        {t('projectSettings.moveProjects.question', { count: projects.length })}
      </p>
      <div className="mt-4 flex flex-col gap-2">
        {options.map((option) => (
          <label
            key={option.action}
            className={`flex items-start gap-3 px-3 py-2.5 rounded-md border [-webkit-app-region:no-drag] ${
              option.disabled
                ? 'border-border opacity-50'
                : selected === option.action
                  ? 'border-accent bg-accent-light/20'
                  : 'border-border hover:bg-ink/[0.02]'
            }`}
          >
            <input
              type="radio"
              name="move-projects-action"
              className="mt-0.5"
              checked={selected === option.action}
              onChange={() => setSelected(option.action)}
              disabled={working || option.disabled}
            />
            <span className="flex-1 min-w-0">
              <span className="block text-sm text-text-primary">{option.label}</span>
              <span className="block text-xs text-text-tertiary mt-0.5 break-words">{option.description}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="flex gap-2 justify-end mt-4 items-center">
        <button data-testid="dialog-cancel" className="btn-secondary" onClick={() => dismiss(null)} disabled={working}>
          {t('projectSettings.common.cancel')}
        </button>
        <button data-testid="dialog-apply" className="btn-primary" onClick={handleApply} disabled={working}>
          {t(
            selected === 'move'
              ? 'projectSettings.moveProjects.apply.move'
              : selected === 'forget'
                ? 'projectSettings.moveProjects.apply.forget'
                : 'projectSettings.moveProjects.apply.keep',
          )}
        </button>
      </div>
    </DialogOverlay>
  );
}
