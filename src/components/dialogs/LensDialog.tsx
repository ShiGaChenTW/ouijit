import { useEffect, useState } from 'react';
import type { LensSummary } from '../../lens/config';
import { LensList, QUIET_BUTTON } from '../scripts/LensList';
import { LensAgentRow } from '../scripts/LensAgentRow';
import { Icon } from '../terminal/Icon';
import { Tooltip } from '../ui/Tooltip';
import { DialogOverlay } from './DialogOverlay';
import { t } from '../../i18n';

interface LensDialogProps {
  projectPath: string;
  /** Reads the change through a lens just saved here. */
  onRun: (lens: LensSummary) => void;
  running: string | null;
  onClose: () => void;
}

export function LensDialog({ projectPath, onRun, running, onClose }: LensDialogProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const dismiss = () => {
    setVisible(false);
    setTimeout(onClose, 150);
  };

  return (
    <DialogOverlay visible={visible} onDismiss={dismiss} maxWidth={620}>
      <div className="space-y-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text-primary">
          <Icon name="aperture" className="w-5 h-5 text-accent" />
          {t('projectSettings.lens.dialogTitle')}
          <Tooltip text={t('projectSettings.lens.about')} wrapAt={280} placement="bottom-start">
            <span
              tabIndex={0}
              role="note"
              aria-label={t('projectSettings.lens.aboutLabel')}
              className="text-text-tertiary hover:text-text-secondary focus-visible:text-text-secondary transition-colors duration-150"
            >
              <Icon name="info" className="w-4 h-4" />
            </span>
          </Tooltip>
        </h2>

        <LensList
          projectPath={projectPath}
          onRun={(lens) => {
            onRun(lens);
            dismiss();
          }}
          running={running}
        />

        <div className="flex items-center gap-2">
          <LensAgentRow projectPath={projectPath} />
          <div className="flex-1" />
          <button className={QUIET_BUTTON} onClick={dismiss}>
            {t('projectSettings.lens.done')}
          </button>
        </div>
      </div>
    </DialogOverlay>
  );
}
