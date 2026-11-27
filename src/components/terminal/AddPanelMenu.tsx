import { runnerPlace, setRunnerSandbox, useProjectConfig, useProjectScripts } from '../../stores/projectDataStore';
import { terminalInstances } from './terminalRegistry';
import { ContextMenu, type ContextMenuEntry } from '../ui/ContextMenu';
import { SANDBOX_LABELS, isActiveSandbox } from '../../types';
import { t } from '../../i18n';
import type { RunnerScript, SandboxBackendId, SandboxProviderId, Script, ScriptHook } from '../../types';

interface AddPanelMenuProps {
  ptyId: string;
  projectPath: string;
  /** Anchor position (the "+" button's bottom-left). */
  x: number;
  y: number;
  onAddRunner: (script?: RunnerScript, sandbox?: SandboxBackendId) => void;
  onAddWebPreview: () => void;
  onAddPlan: (planPath: string) => void;
  onConfigureRun: (existing?: ScriptHook) => void;
  onNewScript: () => void;
  onEditScript: (script: Script) => void;
  onClose: () => void;
}

export function AddPanelMenu({
  ptyId,
  projectPath,
  x,
  y,
  onAddRunner,
  onAddWebPreview,
  onAddPlan,
  onConfigureRun,
  onNewScript,
  onEditScript,
  onClose,
}: AddPanelMenuProps) {
  const config = useProjectConfig(projectPath);
  const scripts = useProjectScripts(projectPath);

  const pickPlanFile = async () => {
    const inst = terminalInstances.get(ptyId);
    const defaultDir = inst?.worktreePath || inst?.projectPath;
    const result = await window.api.plan.pickFile(defaultDir);
    if (!result.canceled && result.filePath) onAddPlan(result.filePath);
  };

  const items: ContextMenuEntry[] = [];

  // Waits for both, so the menu never offers to configure a run command that
  // already exists.
  if (config && scripts) {
    const projectDefault = config.defaultSandbox;
    const place = runnerPlace(config);
    const places: SandboxProviderId[] = ['none', ...config.availableSandboxProviders];
    for (const kept of [projectDefault, place]) if (!places.includes(kept)) places.push(kept);
    places.sort((a, b) => Number(b === projectDefault) - Number(a === projectDefault));
    if (places.length > 1) {
      items.push({
        label: t('terminal.addPanel.runIn'),
        value: SANDBOX_LABELS[place],
        submenu: places.map((option) => ({
          label:
            option === projectDefault
              ? t('terminal.addPanel.defaultPlace', { place: SANDBOX_LABELS[option] })
              : SANDBOX_LABELS[option],
          checked: option === place,
          keepOpen: true,
          onClick: () => void setRunnerSandbox(projectPath, option),
        })),
      });
    }

    const run = (script?: RunnerScript) => onAddRunner(script, isActiveSandbox(place) ? place : undefined);
    const edit = (label: string, onClick: () => void) => ({
      icon: 'pencil-simple',
      label: t('terminal.addPanel.edit', { name: label }),
      onClick,
    });

    const runHook = config.hooks.run;
    if (runHook) {
      const runLabel = t('terminal.addPanel.run');
      items.push({ label: runLabel, onClick: () => run(), secondary: edit(runLabel, () => onConfigureRun(runHook)) });
    } else {
      items.push({ label: t('terminal.addPanel.configureRun'), onClick: () => onConfigureRun() });
    }
    for (const script of scripts) {
      items.push({
        label: script.name,
        onClick: () => run(script),
        secondary: edit(script.name, () => onEditScript(script)),
      });
    }
    items.push({ label: t('terminal.addPanel.newScript'), onClick: onNewScript });
  }

  items.push({ separator: true });
  items.push({ label: t('terminal.addPanel.webPreview'), icon: 'globe-simple', onClick: onAddWebPreview });
  items.push({ label: t('terminal.addPanel.markdownFile'), icon: 'file-text', onClick: () => void pickPlanFile() });

  return <ContextMenu x={x} y={y} items={items} onClose={onClose} />;
}
