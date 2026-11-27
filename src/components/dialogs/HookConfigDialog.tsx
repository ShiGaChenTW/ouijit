import { useState, useRef, useEffect, useCallback } from 'react';
import type { ScriptHook, HookType, SandboxProviderId } from '../../types';
import { SANDBOXABLE_HOOK_TYPES } from '../../types';
import { useProjectStore } from '../../stores/projectStore';
import { deleteHook, saveHook } from '../../stores/projectDataStore';
import { useAutoResize } from '../../hooks/useAutoResize';
import { useHookCommandDefault } from '../../utils/hookDefaults';
import { DialogOverlay } from './DialogOverlay';
import { HookCliHint } from './HookCliHint';
import { HookEnvVars } from './HookEnvVars';
import { Checkbox } from '../ui/Checkbox';
import { HookSandboxPicker } from '../ui/SandboxPicker';
import { t } from '../../i18n';

const HOOK_LABELS: Record<
  HookType,
  { name: string; title: () => string; description: () => string; envVars?: boolean }
> = {
  start: {
    name: 'Start Hook',
    title: () => t('projectSettings.hookDialog.start.title'),
    description: () => t('projectSettings.hookDialog.start.description'),
    envVars: true,
  },
  continue: {
    name: 'Continue Hook',
    title: () => t('projectSettings.hookDialog.continue.title'),
    description: () => t('projectSettings.hookDialog.continue.description'),
    envVars: true,
  },
  run: {
    name: 'Run',
    title: () => t('projectSettings.hookDialog.run.title'),
    description: () => t('projectSettings.hook.run.description'),
    envVars: true,
  },
  review: {
    name: 'Review Hook',
    title: () => t('projectSettings.hookDialog.review.title'),
    description: () => t('projectSettings.hook.review.description'),
    envVars: true,
  },
  done: {
    name: 'Done Hook',
    title: () => t('projectSettings.hookDialog.done.title'),
    description: () => t('projectSettings.hook.done.description'),
    envVars: true,
  },
  editor: {
    name: 'Editor',
    title: () => t('projectSettings.hookDialog.editor.title'),
    description: () => t('projectSettings.hookDialog.editor.description'),
  },
};

interface HookConfigDialogProps {
  projectPath: string;
  hookType: HookType;
  existingHook?: ScriptHook;
  /** The saved hook, or null when cancelled or the hook was deleted. */
  onClose: (hook: ScriptHook | null) => void;
}

export function HookConfigDialog({ projectPath, hookType, existingHook, onClose }: HookConfigDialogProps) {
  const labels = HOOK_LABELS[hookType];
  const placeholder = useHookCommandDefault(hookType);
  const isRunHook = hookType === 'run';
  const sandboxable = SANDBOXABLE_HOOK_TYPES.includes(hookType);

  const [command, setCommand] = useState(existingHook?.command ?? '');
  const [restartIfRunning, setRestartIfRunning] = useState(existingHook?.restartIfRunning ?? false);
  const [sandbox, setSandbox] = useState<SandboxProviderId | undefined>(existingHook?.sandbox);
  const [visible, setVisible] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoResize = useAutoResize();

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, []);

  const dismiss = useCallback(
    (hook: ScriptHook | null) => {
      setVisible(false);
      setTimeout(() => onClose(hook), 200);
    },
    [onClose],
  );

  const handleSave = useCallback(async () => {
    const trimmed = command.trim();

    if (!trimmed) {
      // Empty command = delete hook
      await deleteHook(projectPath, hookType);
      dismiss(null);
      return;
    }

    const hook: ScriptHook = {
      id: existingHook?.id ?? `hook-${Date.now()}`,
      type: hookType,
      name: labels.name,
      command: trimmed,
      ...(isRunHook && { restartIfRunning }),
      ...(sandboxable && sandbox && { sandbox }),
    };

    await saveHook(projectPath, hook);

    useProjectStore.getState().addToast(t('projectSettings.hookDialog.saved', { name: labels.title() }), 'success');
    dismiss(hook);
  }, [
    command,
    projectPath,
    hookType,
    existingHook,
    labels,
    isRunHook,
    restartIfRunning,
    sandboxable,
    sandbox,
    dismiss,
  ]);

  return (
    <DialogOverlay visible={visible} onDismiss={() => dismiss(null)}>
      <h2 className="text-lg font-semibold text-text-primary mb-4 text-center">{labels.title()}</h2>
      <p className="text-sm text-text-secondary leading-snug -mt-2 mb-4">{labels.description()}</p>

      <div className="mb-6">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-text-secondary" htmlFor="hook-command">
            {t('projectSettings.common.command')}
          </label>
          <textarea
            ref={textareaRef}
            id="hook-command"
            className="w-full px-3 py-2 font-mono text-sm leading-snug text-text-primary bg-background border border-border rounded-md outline-none resize-none overflow-hidden focus:border-accent focus:ring-3 focus:ring-accent-light placeholder:text-text-tertiary"
            style={{ transition: 'border-color 150ms ease-out, box-shadow 150ms ease-out' }}
            placeholder={placeholder}
            value={command}
            onChange={(e) => {
              setCommand(e.target.value);
              autoResize(e);
            }}
            rows={1}
          />
        </div>

        {isRunHook && (
          <div className="flex flex-col gap-1 mt-3">
            <Checkbox
              checked={restartIfRunning}
              onChange={setRestartIfRunning}
              label={t('projectSettings.common.restartIfRunning')}
            />
          </div>
        )}

        {sandboxable && (
          <div className="mt-3">
            <HookSandboxPicker projectPath={projectPath} value={sandbox} onChange={setSandbox} />
          </div>
        )}

        {labels.envVars && <HookEnvVars />}
      </div>

      <div className="flex gap-2 justify-between mt-4 items-center">
        {labels.envVars ? <HookCliHint /> : <div />}
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => dismiss(null)}>
            {t('projectSettings.common.cancel')}
          </button>
          <button className="btn-primary" onClick={handleSave}>
            {t('projectSettings.common.save')}
          </button>
        </div>
      </div>
    </DialogOverlay>
  );
}
