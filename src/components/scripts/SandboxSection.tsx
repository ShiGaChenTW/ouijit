import type { SandboxCliAccess, SandboxProviderId } from '../../types';
import { SANDBOX_LABELS, SANDBOX_PROVIDER_IDS } from '../../types';
import { setDefaultSandbox, setSandboxCliAccess, useProjectConfig } from '../../stores/projectDataStore';
import { QuietPicker } from '../ui/QuietPicker';
import { SandboxProfileRow } from './SandboxProfileRow';
import { CustomLauncherRow } from './CustomLauncherRow';
import { CARD } from './sandboxStyles';
import { t } from '../../i18n';

const CLI_ACCESS: Record<SandboxCliAccess, { label: () => string; detail: () => string; option: () => string }> = {
  read: {
    label: () => t('projectSettings.sandbox.cli.read.label'),
    detail: () => t('projectSettings.sandbox.cli.read.detail'),
    option: () => t('projectSettings.sandbox.cli.read.option'),
  },
  task: {
    label: () => t('projectSettings.sandbox.cli.task.label'),
    detail: () => t('projectSettings.sandbox.cli.task.detail'),
    option: () => t('projectSettings.sandbox.cli.task.option'),
  },
  all: {
    label: () => t('projectSettings.sandbox.cli.all.label'),
    detail: () => t('projectSettings.sandbox.cli.all.detail'),
    option: () => t('projectSettings.sandbox.cli.all.option'),
  },
};

export function SandboxSection({ projectPath }: { projectPath: string }) {
  const config = useProjectConfig(projectPath);
  const defaultSandbox = config?.defaultSandbox ?? 'none';
  const cliAccess = config?.sandboxCliAccess ?? 'read';
  const defaultStatus = config?.sandboxStatuses.find((status) => status.providerId === defaultSandbox);
  const defaultUnavailable = defaultSandbox !== 'none' && defaultStatus && !defaultStatus.available;

  return (
    <div className={CARD}>
      <div className="flex items-center gap-4 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm text-text-primary">{t('projectSettings.sandbox.default')}</div>
          <div className={`mt-0.5 text-xs ${defaultUnavailable ? 'text-error' : 'text-text-tertiary'}`}>
            {defaultUnavailable
              ? [
                  t('projectSettings.sandbox.cantRun', { name: SANDBOX_LABELS[defaultSandbox] }),
                  defaultStatus.detail?.replace(/\.?$/, '.'),
                ]
                  .filter(Boolean)
                  .join(' ')
              : t('projectSettings.sandbox.defaultDescription')}
          </div>
        </div>
        <QuietPicker<SandboxProviderId>
          label={t('projectSettings.sandbox.default')}
          value={defaultSandbox}
          options={SANDBOX_PROVIDER_IDS}
          optionLabel={(id) => SANDBOX_LABELS[id]}
          onChange={(id) => void setDefaultSandbox(projectPath, id)}
        />
      </div>
      <SandboxProfileRow projectPath={projectPath} />
      <CustomLauncherRow projectPath={projectPath} />
      <div className="flex items-center gap-4 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm text-text-primary">{t('projectSettings.sandbox.cliAccess')}</div>
          <div className={`mt-0.5 text-xs ${cliAccess === 'all' ? 'text-error' : 'text-text-tertiary'}`}>
            {CLI_ACCESS[cliAccess].detail()}
          </div>
        </div>
        <QuietPicker<SandboxCliAccess>
          label={t('projectSettings.sandbox.cliAccess')}
          value={cliAccess}
          options={['read', 'task', 'all']}
          optionLabel={(level) => CLI_ACCESS[level].label()}
          optionDetail={(level) => CLI_ACCESS[level].option()}
          onChange={(level) => void setSandboxCliAccess(projectPath, level)}
        />
      </div>
    </div>
  );
}
