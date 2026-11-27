import { useState, useEffect, useCallback } from 'react';
import type { CustomSandboxConfig } from '../../types';
import { loadProjectConfig } from '../../stores/projectDataStore';
import { FIELD, PRIMARY_BUTTON, ROW_ACTION } from './sandboxStyles';
import { QUIET_BUTTON } from './LensList';
import { t } from '../../i18n';

interface CustomLauncherRowProps {
  projectPath: string;
}

export function CustomLauncherRow({ projectPath }: CustomLauncherRowProps) {
  const [config, setConfig] = useState<CustomSandboxConfig>({});
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void window.api.sandbox.customConfig(projectPath).then((cfg) => {
      if (active) setConfig(cfg);
    });
    return () => {
      active = false;
    };
  }, [projectPath]);

  const save = useCallback(
    async (next: CustomSandboxConfig) => {
      const result = await window.api.sandbox.setCustomConfig(projectPath, next).catch(() => ({ success: false }));
      if (!result.success) {
        setError(('error' in result && result.error) || t('projectSettings.sandbox.launcher.saveFailed'));
        return;
      }
      setConfig(next.command ? { command: next.command.trim() } : {});
      setEditing(false);
      setError(null);
      await loadProjectConfig(projectPath);
    },
    [projectPath],
  );

  const openEditor = () => {
    setDraft(config.command ?? '');
    setError(null);
    setEditing(true);
  };

  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm text-text-primary">{t('projectSettings.sandbox.launcher.label')}</div>
          <div className="mt-0.5 truncate text-xs text-text-tertiary">
            {config.command ? (
              <span className="font-mono text-text-secondary">{config.command}</span>
            ) : (
              t('projectSettings.sandbox.launcher.notSet')
            )}
          </div>
        </div>
        {!editing && (
          <button type="button" onClick={openEditor} className={ROW_ACTION}>
            {t(config.command ? 'projectSettings.common.edit' : 'projectSettings.common.configure')}
          </button>
        )}
      </div>
      {editing && (
        <div className="flex flex-col gap-2">
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(null);
            }}
            spellCheck={false}
            aria-label={t('projectSettings.sandbox.launcher.command')}
            placeholder="~/.local/bin/ouijit-sandbox"
            className={`${FIELD} h-16 w-full resize-y font-mono leading-relaxed`}
          />
          <div className="text-xs text-text-tertiary">
            {t('projectSettings.sandbox.launcher.runAs.before')}
            <code className="font-mono">&lt;command&gt; -- &lt;shell&gt;</code>
            {t('projectSettings.sandbox.launcher.runAs.after')}
          </div>
          {error && <div className="text-xs text-error">{error}</div>}
          <div className="flex items-center justify-end gap-1.5">
            {config.command && (
              <button type="button" onClick={() => void save({})} className={`${ROW_ACTION} mr-auto`}>
                {t('projectSettings.sandbox.launcher.clear')}
              </button>
            )}
            <button type="button" onClick={() => setEditing(false)} className={QUIET_BUTTON}>
              {t('projectSettings.common.cancel')}
            </button>
            <button type="button" onClick={() => void save({ command: draft })} className={PRIMARY_BUTTON}>
              {t('projectSettings.common.save')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
