import { useState, useEffect, useCallback } from 'react';
import { DialogOverlay } from './DialogOverlay';
import { Icon } from '../terminal/Icon';
import type { HealthStatus } from '../../healthCheck';
import { t } from '../../i18n';

interface HelpDialogProps {
  onClose: () => void;
}

interface CliExample {
  command: string;
  desc: () => string;
}

const CLI_EXAMPLES: CliExample[] = [
  { command: 'ouijit task current', desc: () => t('projectSettings.help.cli.current') },
  { command: 'ouijit task list', desc: () => t('projectSettings.help.cli.list') },
  { command: 'ouijit task set-status <n> in_review', desc: () => t('projectSettings.help.cli.setStatus') },
  { command: 'ouijit task create "<name>"', desc: () => t('projectSettings.help.cli.create') },
  { command: 'ouijit tag add <tag>', desc: () => t('projectSettings.help.cli.tag') },
  { command: 'ouijit hook list', desc: () => t('projectSettings.help.cli.hooks') },
];

function HealthRow({ ok, label, hint }: { ok: boolean; label: string; hint?: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className="shrink-0 w-2 h-2 rounded-full"
        style={{ background: ok ? 'var(--color-success)' : 'var(--color-vcs-modified)' }}
      />
      <span className="text-text-primary font-medium w-20 shrink-0">{label}</span>
      <span className="text-text-secondary">
        {ok ? t('projectSettings.help.installed') : hint || t('projectSettings.help.notFound')}
      </span>
    </div>
  );
}

export function HelpDialog({ onClose }: HelpDialogProps) {
  const [visible, setVisible] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    window.api.health.check().then(setHealth);
  }, []);

  const dismiss = useCallback(() => {
    setVisible(false);
    setTimeout(() => onClose(), 200);
  }, [onClose]);

  return (
    <DialogOverlay visible={visible} onDismiss={dismiss} maxWidth={520}>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-text-secondary [&>svg]:w-4 [&>svg]:h-4 bg-ink/5">
          <Icon name="question" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">{t('projectSettings.help.title')}</h2>
      </div>

      <div className="max-h-[65vh] overflow-y-auto pr-1 -mr-1">
        <section className="mt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-text-tertiary mb-2">
            {t('projectSettings.help.environment')}
          </h3>
          {health ? (
            <div className="flex flex-col gap-1.5">
              <HealthRow ok={health.git} label="git" hint={t('projectSettings.help.gitHint')} />
              <HealthRow ok={health.claude} label="claude" hint={t('projectSettings.help.notOnPath')} />
              <HealthRow ok={health.codex} label="codex" hint={t('projectSettings.help.notOnPath')} />
              <HealthRow ok={health.pi} label="pi" hint={t('projectSettings.help.notOnPath')} />
              <HealthRow ok={health.opencode} label="opencode" hint={t('projectSettings.help.notOnPath')} />
            </div>
          ) : (
            <div className="text-xs text-text-tertiary">{t('projectSettings.help.checking')}</div>
          )}
        </section>

        <section className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-text-tertiary mb-2">
            {t('projectSettings.help.connect.title')}
          </h3>
          <p className="text-xs text-text-secondary leading-relaxed">
            {t('projectSettings.help.connect.before')}
            <span className="text-text-primary font-medium">{t('projectSettings.help.connect.startHook')}</span>
            {t('projectSettings.help.connect.middle')}
            <code className="px-1 py-0.5 rounded bg-ink/5 font-mono">claude</code>
            {t('projectSettings.help.connect.or')}
            <code className="px-1 py-0.5 rounded bg-ink/5 font-mono">codex</code>
            {t('projectSettings.help.connect.prompt')}
            <code className="px-1 py-0.5 rounded bg-ink/5 font-mono">ouijit</code>
            {t('projectSettings.help.connect.after')}
          </p>
        </section>

        <section className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-text-tertiary mb-2">
            {t('projectSettings.help.cli.title')}
          </h3>
          <p className="text-xs text-text-secondary leading-relaxed mb-2">
            {t('projectSettings.help.cli.description')}
          </p>
          <div className="flex flex-col gap-1.5 mt-3 font-mono text-[11px]">
            {CLI_EXAMPLES.map((ex) => (
              <div key={ex.command} className="flex items-baseline gap-3">
                <code className="px-1.5 py-0.5 rounded bg-ink/5 text-text-primary shrink-0">{ex.command}</code>
                <span className="text-text-tertiary text-xs">{ex.desc()}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="flex justify-end mt-5">
        <button className="btn-primary px-5" onClick={dismiss}>
          {t('projectSettings.common.gotIt')}
        </button>
      </div>
    </DialogOverlay>
  );
}
