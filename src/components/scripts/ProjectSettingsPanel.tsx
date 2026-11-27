import { useCallback, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import { loadScripts } from '../../stores/projectDataStore';
import { useEscape } from '../../hooks/useEscape';
import { ScriptList } from './ScriptList';
import { HookList } from './HookList';
import type { HookEntry } from './HookList';
import { RemoveProjectRow } from './RemoveProjectRow';
import { SandboxSection } from './SandboxSection';
import { ExperimentalFeaturesSection } from './ExperimentalFeaturesSection';
import { LinearScopeSection } from '../linear/LinearScopeSection';
import { useExperimentalStore } from '../../stores/experimentalStore';
import { WorktreeSection } from './WorktreeSection';
import { IconColorSection } from './IconColorSection';
import { LensList } from './LensList';
import { LensAgentRow } from './LensAgentRow';
import { useWorktreeSettingsStore } from '../../stores/worktreeSettingsStore';
import { t } from '../../i18n';

const lifecycleHooks = (): HookEntry[] => [
  {
    type: 'start',
    label: t('projectSettings.hook.start.label'),
    description: t('projectSettings.hook.start.description'),
  },
  {
    type: 'continue',
    label: t('projectSettings.hook.continue.label'),
    description: t('projectSettings.hook.continue.description'),
  },
  {
    type: 'review',
    label: t('projectSettings.hook.review.label'),
    description: t('projectSettings.hook.review.description'),
  },
  {
    type: 'done',
    label: t('projectSettings.hook.done.label'),
    description: t('projectSettings.hook.done.description'),
  },
];

const runHook = (): HookEntry[] => [
  { type: 'run', label: t('projectSettings.hook.run.label'), description: t('projectSettings.hook.run.description') },
];

const editorHook = (): HookEntry[] => [
  {
    type: 'editor',
    label: t('projectSettings.hook.editor.label'),
    description: t('projectSettings.hook.editor.description'),
  },
];

interface ProjectSettingsPanelProps {
  projectPath: string;
}

export function ProjectSettingsPanel({ projectPath }: ProjectSettingsPanelProps) {
  const linearEnabled = useExperimentalStore((s) => s.flagsByProject[projectPath]?.linear ?? false);

  useEffect(() => {
    loadScripts(projectPath);
    void useWorktreeSettingsStore.getState().loadFor(projectPath);
  }, [projectPath]);

  useEscape(useCallback(() => useAppStore.getState().leaveSettings(), []));

  return (
    <div
      className="flex flex-col h-full transition-[margin-left] duration-200 ease-out"
      style={{ marginLeft: 'var(--sidebar-offset, 0px)' }}
    >
      {/* Fade overlay — content fades out under the header */}
      <div
        className="pointer-events-none h-6 shrink-0 -mb-6 relative z-10"
        style={{ background: 'linear-gradient(to bottom, var(--color-background), transparent)' }}
      />
      <div className="flex-1 overflow-y-auto settings-scrollable">
        <div className="px-6 pt-4 pb-16 min-w-full max-w-2xl space-y-8">
          <div>
            <h1 className="text-base font-semibold text-text-primary">{t('projectSettings.panel.title')}</h1>
            <p className="text-xs text-text-tertiary mt-1">
              {t('projectSettings.panel.intro.before')}
              <button
                type="button"
                onClick={() => useAppStore.getState().select({ kind: 'app-settings' })}
                className="text-accent underline-offset-2 hover:underline outline-none focus-visible:underline"
              >
                {t('projectSettings.panel.intro.link')}
              </button>
              {t('projectSettings.panel.intro.after')}
            </p>
          </div>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">
              {t('projectSettings.panel.appearance.title')}
            </h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.appearance.description')}</p>
            <IconColorSection projectPath={projectPath} />
          </section>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">
              {t('projectSettings.panel.worktree.title')}
            </h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.worktree.description')}</p>
            <WorktreeSection projectPath={projectPath} />
          </section>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">
              {t('projectSettings.panel.lifecycle.title')}
            </h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.lifecycle.description')}</p>
            <HookList projectPath={projectPath} hooks={lifecycleHooks()} />
          </section>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">
              {t('projectSettings.panel.runCommands.title')}
            </h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.runCommands.description')}</p>
            <div
              className="glass-bevel relative border border-bezel-panel rounded-[14px] overflow-hidden divide-y divide-separator"
              style={{
                background: 'var(--color-terminal-bg)',
              }}
            >
              <HookList projectPath={projectPath} hooks={runHook()} bare />
              <ScriptList projectPath={projectPath} bare />
            </div>
          </section>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">{t('projectSettings.panel.lenses.title')}</h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.lenses.description')}</p>
            <LensList projectPath={projectPath} />
            <div className="mt-3 -ml-2.5">
              <LensAgentRow projectPath={projectPath} />
            </div>
          </section>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">{t('projectSettings.panel.editor.title')}</h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.editor.description')}</p>
            <HookList projectPath={projectPath} hooks={editorHook()} />
          </section>
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">{t('projectSettings.panel.sandbox.title')}</h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.sandbox.description')}</p>
            <SandboxSection projectPath={projectPath} />
          </section>
          {linearEnabled && (
            <section>
              <h2 className="text-sm font-semibold text-text-primary mb-2">Linear</h2>
              <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.linear.description')}</p>
              <LinearScopeSection projectPath={projectPath} />
            </section>
          )}
          <section>
            <h2 className="text-sm font-semibold text-text-primary mb-2">
              {t('projectSettings.panel.experimental.title')}
            </h2>
            <p className="text-xs text-text-tertiary mb-4">{t('projectSettings.panel.experimental.description')}</p>
            <ExperimentalFeaturesSection projectPath={projectPath} />
          </section>
          <section>
            <RemoveProjectRow projectPath={projectPath} />
          </section>
        </div>
      </div>
    </div>
  );
}
