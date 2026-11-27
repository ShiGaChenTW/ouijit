import { useTerminalStore } from '../../stores/terminalStore';
import { terminalInstances } from './terminalRegistry';
import { XTermContainer } from './XTermContainer';
import { Icon } from './Icon';
import { Tooltip } from '../ui/Tooltip';
import { FullWidthToggle, MinimizeButton, PanelCloseButton } from './FullWidthToggle';
import { SANDBOX_LABELS } from '../../types';
import { RunnerDot } from './StatusDot';
import type { RunnerStatus } from './panelTypes';
import { t } from '../../i18n';

function runnerStatusLabel(status: RunnerStatus): string {
  switch (status) {
    case 'running':
      return t('terminal.runner.running');
    case 'success':
      return t('terminal.runner.exited');
    case 'error':
      return t('terminal.runner.failed');
    case 'idle':
      return t('terminal.runner.idle');
  }
}

interface RunnerPanelProps {
  ptyId: string;
  panelId: string;
  onRestart: () => void;
  onKill: () => void;
  fullWidth: boolean;
  onToggleFullWidth: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

export function RunnerPanel({
  ptyId,
  panelId,
  onRestart,
  onKill,
  fullWidth,
  onToggleFullWidth,
  onMinimize,
  onClose,
}: RunnerPanelProps) {
  const panel = useTerminalStore((s) => s.displayStates[ptyId]?.panels.find((p) => p.id === panelId));
  const instance = terminalInstances.get(ptyId);
  const runner = instance?.runnerChildren.get(panelId);
  const runnerPtyId = runner?.ptyId;

  const panelTitle =
    (panel?.kind === 'runner' ? panel.command || panel.scriptName : null) || t('terminal.runner.title');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-1.5 shrink-0">
        {panel?.kind === 'runner' && (
          <Tooltip
            text={[runnerStatusLabel(panel.status), panel.sandboxProvider && SANDBOX_LABELS[panel.sandboxProvider]]
              .filter(Boolean)
              .join(' · ')}
            placement="top"
            delay={300}
          >
            <RunnerDot status={panel.status} sandboxProvider={panel.sandboxProvider} />
          </Tooltip>
        )}
        <span className="text-[13px] text-ink/50 truncate flex-1 font-mono">{panelTitle}</span>
        {runnerPtyId && (
          <Tooltip text={t('terminal.runner.kill')}>
            <button
              className="w-7 h-7 flex items-center justify-center p-0 bg-transparent border-none rounded-md text-ink/40 shrink-0 transition-all duration-150 ease-out hover:bg-error/20 hover:text-ansi-red [&>svg]:w-3.5 [&>svg]:h-3.5"
              onClick={(e) => {
                e.stopPropagation();
                onKill();
              }}
            >
              <Icon name="prohibit" />
            </button>
          </Tooltip>
        )}
        <Tooltip text={t('terminal.runner.restart')}>
          <button
            className="w-7 h-7 flex items-center justify-center p-0 bg-transparent border-none rounded-md text-ink/60 shrink-0 transition-all duration-150 ease-out hover:bg-ink/10 hover:text-ink/90 [&>svg]:w-3.5 [&>svg]:h-3.5"
            onClick={(e) => {
              e.stopPropagation();
              onRestart();
            }}
          >
            <Icon name="arrow-counter-clockwise" />
          </button>
        </Tooltip>
        <FullWidthToggle fullWidth={fullWidth} onToggle={onToggleFullWidth} />
        <MinimizeButton onMinimize={onMinimize} />
        <PanelCloseButton onClose={onClose} />
      </div>
      <div className="flex-1 overflow-hidden min-h-0 px-3 pb-3">
        {runnerPtyId ? (
          <XTermContainer ptyId={runnerPtyId} className="runner-xterm-container w-full h-full overflow-hidden" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-ink/40">
            <div className="font-mono text-sm">{t('terminal.runner.stopped')}</div>
            <button
              className="px-3 py-1 rounded-md bg-ink/10 hover:bg-ink/15 text-ink/80 text-xs border-none transition-colors flex items-center gap-1.5 [&>svg]:w-3.5 [&>svg]:h-3.5"
              onClick={(e) => {
                e.stopPropagation();
                onRestart();
              }}
            >
              <Icon name="arrow-counter-clockwise" />
              {t('terminal.runner.restart')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
