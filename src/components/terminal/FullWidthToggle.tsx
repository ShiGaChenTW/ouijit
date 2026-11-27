import { Icon } from './Icon';
import { Tooltip } from '../ui/Tooltip';
import { t } from '../../i18n';

const PANEL_HEADER_BUTTON =
  'w-7 h-7 flex items-center justify-center p-0 bg-transparent border-none rounded-md text-ink/60 shrink-0 transition-all duration-150 ease-out hover:bg-ink/10 hover:text-ink/90 [&>svg]:w-3.5 [&>svg]:h-3.5';

export function FullWidthToggle({ fullWidth, onToggle }: { fullWidth: boolean; onToggle: () => void }) {
  return (
    <Tooltip text={fullWidth ? t('terminal.panel.splitView') : t('terminal.panel.fullWidth')}>
      <button
        className={PANEL_HEADER_BUTTON}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={fullWidth ? t('terminal.panel.splitView') : t('terminal.panel.fullWidth')}
      >
        <Icon name={fullWidth ? 'square-split-horizontal' : 'arrows-out-line-horizontal'} />
      </button>
    </Tooltip>
  );
}

/** Collapses the panel, keeping its tab. */
export function MinimizeButton({ onMinimize }: { onMinimize: () => void }) {
  return (
    <Tooltip text={t('terminal.panel.minimize')}>
      <button
        className={PANEL_HEADER_BUTTON}
        onClick={(e) => {
          e.stopPropagation();
          onMinimize();
        }}
        aria-label={t('terminal.panel.minimize')}
      >
        <Icon name="minus" />
      </button>
    </Tooltip>
  );
}

export function PanelCloseButton({ onClose }: { onClose: () => void }) {
  return (
    <Tooltip text={t('terminal.panel.close')}>
      <button
        className={PANEL_HEADER_BUTTON}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label={t('terminal.panel.close')}
      >
        <Icon name="x" />
      </button>
    </Tooltip>
  );
}
