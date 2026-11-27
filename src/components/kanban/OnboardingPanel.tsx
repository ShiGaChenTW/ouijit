import { useEffect, useState, useMemo, useRef } from 'react';
import { Icon } from '../terminal/Icon';
import { useProjectStore } from '../../stores/projectStore';
import { loadTasks, moveTask, saveHook, useProjectConfig, useProjectTasks } from '../../stores/projectDataStore';
import { useAppStore } from '../../stores/appStore';
import { type OnboardingStorageIO, patchOnboardingState, readOnboardingState } from '../../onboardingState';
import type { FirstProjectSource, OnboardingState } from '../../types';
import { useHookCommandDefault } from '../../utils/hookDefaults';
import { STATUS_LABELS } from './statusLabels';
import { t } from '../../i18n';

interface OnboardingPanelProps {
  projectPath: string;
  onConfigureCliAgent: () => void;
  onOpenHelp: () => void;
}

type Stage = 'intro' | 'setup' | 'in-flight' | 'complete';

const io: OnboardingStorageIO = {
  get: (key) => window.api.globalSettings.get(key),
  set: (key, value) => window.api.globalSettings.set(key, value),
};

/**
 * First-run onboarding banner, staged against the seeded tutorial task's
 * lifecycle: setup → in-flight (in_progress) → complete (in_review or done).
 * The ✕ and the final CTA dismiss it permanently.
 */
export function OnboardingPanel({ projectPath, onConfigureCliAgent, onOpenHelp }: OnboardingPanelProps) {
  const tasks = useProjectTasks(projectPath);
  const startHookConfigured = !!useProjectConfig(projectPath)?.hooks.start;
  const exampleStartHookCommand = useHookCommandDefault('start');
  // `undefined` = not yet loaded, `null` = loaded but no state exists yet.
  const [state, setState] = useState<OnboardingState | null | undefined>(undefined);
  // In the app store, not useState: the panel unmounts when the kanban view is
  // toggled off, which would reset "Hide for now" and the stuck-state latch.
  const softDismissed = useAppStore((s) => s.onboardingSoftDismissed);
  const stuckLatched = useAppStore((s) => s.onboardingStuckLatched);
  const setSoftDismissed = useAppStore((s) => s.setOnboardingSoftDismissed);
  const setStuckLatched = useAppStore((s) => s.setOnboardingStuckLatched);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readOnboardingState(io).then((s) => {
      if (cancelled) return;
      setState(s);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const seededTaskNumber = state?.seededTaskNumber ?? null;
  const seededTask = useMemo(
    () => (seededTaskNumber != null ? tasks.find((t) => t.taskNumber === seededTaskNumber) : undefined),
    [tasks, seededTaskNumber],
  );

  const stage: Stage | null = useMemo(() => {
    if (!seededTask) return tasks.length === 0 ? 'intro' : null;
    if (seededTask.status === 'todo') return 'setup';
    if (seededTask.status === 'in_progress') return 'in-flight';
    return 'complete';
  }, [seededTask, tasks.length]);

  // Stuck: the task reached in_progress with no start hook, so nothing fired.
  // Latched, since configuring the hook afterwards doesn't retrigger it.
  //
  // Set only on a real transition into 'in-flight'. On mount with a task
  // already in_progress, the store's hooks have not loaded and
  // startHookConfigured is briefly false, which would latch falsely.
  const prevStageRef = useRef<Stage | null | undefined>(undefined);
  useEffect(() => {
    const prev = prevStageRef.current;
    prevStageRef.current = stage;
    if (prev !== undefined && prev !== 'in-flight' && stage === 'in-flight' && !startHookConfigured) {
      setStuckLatched(true);
    }
    if (stage === 'setup' || stage === 'intro' || stage === 'complete') {
      // Out of in_progress: clear the latch so a forward drag re-evaluates.
      if (stuckLatched) setStuckLatched(false);
    }
  }, [stage, startHookConfigured, stuckLatched, setStuckLatched]);

  if (state === undefined) return null;
  if (!state || state.firstProjectPath !== projectPath) return null;
  if (state.dismissed || softDismissed) return null;
  if (stage === null) return null;

  const handleDismiss = async () => {
    if (stage === 'intro') {
      // Soft dismiss: hidden for this session, back on next launch.
      setSoftDismissed(true);
      return;
    }
    const next = await patchOnboardingState(io, { dismissed: true });
    setState(next);
  };

  const handleSeedPracticeTask = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      await window.api.onboarding.seedTask(projectPath);
      await loadTasks(projectPath);
      const next = await readOnboardingState(io);
      if (next) setState(next);
    } finally {
      setSeeding(false);
    }
  };

  const handleMoveBackToTodo = async () => {
    if (!seededTask) return;
    await moveTask(projectPath, seededTask.taskNumber, 'todo', 0);
  };

  const handleUseExampleHook = async () => {
    try {
      const result = await saveHook(projectPath, {
        id: `hook-${Date.now()}`,
        type: 'start',
        name: 'Start Hook',
        command: exampleStartHookCommand,
      });
      if (!result.success) {
        useProjectStore.getState().addToast(t('kanban.onboarding.saveHookFailed'), 'error');
        return;
      }
      useProjectStore.getState().addToast(t('kanban.onboarding.hookConfigured'), 'success');
    } catch (error) {
      useProjectStore
        .getState()
        .addToast(error instanceof Error ? error.message : t('kanban.onboarding.saveHookFailed'), 'error');
    }
  };

  const renderStageBody = (s: Stage) => (
    <>
      {s === 'intro' && <IntroStage source={state.source} />}
      {s === 'setup' && (
        <SetupStage
          command={exampleStartHookCommand}
          configured={startHookConfigured}
          onUseExampleHook={handleUseExampleHook}
        />
      )}
      {s === 'in-flight' && (
        <InFlightStage
          stuck={stuckLatched}
          startHookConfigured={startHookConfigured}
          onConfigureCliAgent={onConfigureCliAgent}
          onMoveBackToTodo={handleMoveBackToTodo}
        />
      )}
      {s === 'complete' && <CompleteStage />}
      <StageCtas
        stage={s}
        startHookConfigured={startHookConfigured}
        seeding={seeding}
        stuck={s === 'in-flight' && stuckLatched}
        onConfigureCliAgent={onConfigureCliAgent}
        onOpenHelp={onOpenHelp}
        onDismiss={handleDismiss}
        onSeedPracticeTask={handleSeedPracticeTask}
        onMoveBackToTodo={handleMoveBackToTodo}
      />
    </>
  );

  return (
    <div
      className="mb-2 px-4 py-3 flex items-start gap-3 onboarding-stage-enter"
      style={{ background: 'color-mix(in srgb, var(--color-ink) 3%, transparent)' }}
    >
      <div className="flex-1 min-w-0">
        <StageCrossfade stage={stage} renderStage={renderStageBody} />
      </div>
      <button
        className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-text-tertiary hover:text-text-primary hover:bg-ink/10 transition-colors [&>svg]:w-4 [&>svg]:h-4"
        onClick={handleDismiss}
        aria-label={stage === 'intro' ? t('kanban.onboarding.hideForNowLabel') : t('kanban.onboarding.dismissLabel')}
        title={stage === 'intro' ? t('kanban.onboarding.hideForNow') : t('kanban.onboarding.dismiss')}
      >
        <Icon name="x" />
      </button>
    </div>
  );
}

/**
 * Crossfades stages in one grid cell: the grid sizes to the taller of the two
 * during the overlap, so the parent height moves smoothly between them.
 */
function StageCrossfade({ stage, renderStage }: { stage: Stage; renderStage: (s: Stage) => React.ReactNode }) {
  const [exiting, setExiting] = useState<Stage | null>(null);
  const prevStage = useRef(stage);

  useEffect(() => {
    if (prevStage.current !== stage) {
      const old = prevStage.current;
      setExiting(old);
      const t = setTimeout(() => setExiting((s) => (s === old ? null : s)), 200);
      prevStage.current = stage;
      return () => clearTimeout(t);
    }
  }, [stage]);

  return (
    <div className="grid">
      {exiting && (
        <div key={`exit-${exiting}`} className="[grid-area:1/1] onboarding-stage-exit">
          {renderStage(exiting)}
        </div>
      )}
      <div key={`enter-${stage}`} className="[grid-area:1/1] onboarding-stage-children-enter">
        {renderStage(stage)}
      </div>
    </div>
  );
}

interface StageCtasProps {
  stage: Stage;
  startHookConfigured: boolean;
  seeding: boolean;
  stuck: boolean;
  onConfigureCliAgent: () => void;
  onOpenHelp: () => void;
  onDismiss: () => void;
  onSeedPracticeTask: () => void;
  onMoveBackToTodo: () => void;
}

function StageCtas({
  stage,
  startHookConfigured,
  seeding,
  stuck,
  onConfigureCliAgent,
  onOpenHelp,
  onDismiss,
  onSeedPracticeTask,
  onMoveBackToTodo,
}: StageCtasProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap mt-4">
      {stage === 'intro' && (
        <button
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full text-accent-ink bg-accent hover:bg-accent-hover active:scale-[0.98] transition-all duration-150 ease-out disabled:opacity-60"
          onClick={onSeedPracticeTask}
          disabled={seeding}
        >
          <Icon name="plus" className="w-3.5 h-3.5" />
          {seeding ? t('kanban.onboarding.adding') : t('kanban.onboarding.tryPractice')}
        </button>
      )}
      {stage === 'complete' && (
        <button
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full text-accent-ink bg-accent hover:bg-accent-hover active:scale-[0.98] transition-all duration-150 ease-out"
          onClick={onDismiss}
        >
          {t('kanban.onboarding.gotIt')}
        </button>
      )}
      {stage === 'setup' && (
        <button
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full active:scale-[0.98] transition-all duration-150 ease-out ${
            startHookConfigured
              ? 'text-text-secondary bg-ink/5 hover:bg-ink/10 hover:text-text-primary'
              : 'text-accent-ink bg-accent hover:bg-accent-hover'
          }`}
          onClick={onConfigureCliAgent}
        >
          <Icon name="terminal" className="w-3.5 h-3.5" />
          {startHookConfigured ? t('kanban.onboarding.editHook') : t('kanban.onboarding.configureHook')}
        </button>
      )}
      {stage === 'in-flight' && stuck && !startHookConfigured && (
        <button
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full text-accent-ink bg-accent hover:bg-accent-hover active:scale-[0.98] transition-all duration-150 ease-out"
          onClick={onConfigureCliAgent}
        >
          <Icon name="terminal" className="w-3.5 h-3.5" />
          {t('kanban.onboarding.configureHook')}
        </button>
      )}
      {stage === 'in-flight' && stuck && (
        <button
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full active:scale-[0.98] transition-all duration-150 ease-out ${
            startHookConfigured
              ? 'text-accent-ink bg-accent hover:bg-accent-hover'
              : 'text-text-secondary bg-ink/5 hover:bg-ink/10 hover:text-text-primary'
          }`}
          onClick={onMoveBackToTodo}
        >
          <Icon name="arrow-left" className="w-3.5 h-3.5" />
          {t('kanban.onboarding.moveBack')}
        </button>
      )}
      <button
        className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full text-text-secondary bg-ink/5 hover:bg-ink/10 hover:text-text-primary active:scale-[0.98] transition-all duration-150 ease-out"
        onClick={onOpenHelp}
      >
        <Icon name="question" className="w-3.5 h-3.5" />
        {t('kanban.onboarding.help')}
      </button>
      <button
        className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full text-text-secondary bg-ink/5 hover:bg-ink/10 hover:text-text-primary active:scale-[0.98] transition-all duration-150 ease-out"
        onClick={() => window.api.openExternal('https://ouijit.com/docs')}
      >
        <Icon name="file-text" className="w-3.5 h-3.5" />
        {t('kanban.onboarding.docs')}
      </button>
    </div>
  );
}

function StepBadge({ done, number }: { done: boolean; number: number }) {
  const [popping, setPopping] = useState(false);
  const prevDone = useRef(done);

  useEffect(() => {
    if (!prevDone.current && done) {
      setPopping(true);
      const timeout = setTimeout(() => setPopping(false), 320);
      return () => clearTimeout(timeout);
    }
    prevDone.current = done;
  }, [done]);

  return (
    <span
      className={`relative shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold transition-colors duration-300 ease-out ${
        done ? 'bg-accent text-accent-ink' : 'bg-ink/10 text-text-primary'
      } ${popping ? 'onboarding-badge-check' : ''}`}
    >
      <span
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ease-out ${done ? 'opacity-0' : 'opacity-100'}`}
      >
        {number}
      </span>
      <span
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ease-out [&>svg]:w-3 [&>svg]:h-3 ${done ? 'opacity-100' : 'opacity-0'}`}
      >
        <Icon name="check" />
      </span>
    </span>
  );
}

const FIRST_PROJECT_KEYS = {
  created: 'kanban.onboarding.createdProject',
  added: 'kanban.onboarding.addedProject',
  cloned: 'kanban.onboarding.clonedProject',
} as const satisfies Record<FirstProjectSource, string>;

function IntroStage({ source }: { source: FirstProjectSource | undefined }) {
  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <StepBadge done={true} number={0} />
        <div className="text-xs text-text-primary">{t(FIRST_PROJECT_KEYS[source ?? 'added'])}</div>
      </div>
      <ol className="flex flex-col gap-3">
        <li className="flex gap-3">
          <StepBadge done={false} number={1} />
          <div className="min-w-0">
            <div className="text-xs font-medium text-text-primary mb-1">{t('kanban.onboarding.tryPractice')}</div>
            <div className="text-xs text-text-secondary leading-relaxed">
              {t('kanban.onboarding.practiceBefore')}{' '}
              <code className="px-1 py-0.5 rounded bg-ink/5 font-mono text-[11px]">ouijit</code>
              {t('kanban.onboarding.practiceAfter')}
            </div>
          </div>
        </li>
      </ol>
    </>
  );
}

function SetupStage({
  command,
  configured,
  onUseExampleHook,
}: {
  command: string;
  configured: boolean;
  onUseExampleHook: () => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <StepBadge done={true} number={0} />
        <div className="text-xs text-text-primary">{t('kanban.onboarding.practiceAdded')}</div>
      </div>
      <ol className="flex flex-col gap-3">
        <li className="flex gap-3">
          <StepBadge done={configured} number={1} />
          <div className={`min-w-0 ${configured ? 'opacity-50' : ''}`}>
            <div className="text-xs font-medium text-text-primary mb-1">{t('kanban.onboarding.configureAHook')}</div>
            <div className="text-xs text-text-secondary leading-relaxed mb-2">
              {t('kanban.onboarding.hookExplainer')}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <code className="inline-block font-mono text-[12px] text-text-primary bg-ink/5 rounded-md px-2.5 py-1.5 max-w-full overflow-x-auto whitespace-nowrap">
                {command}
              </code>
              {!configured && (
                <button
                  type="button"
                  onClick={onUseExampleHook}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-full text-accent-ink bg-accent hover:bg-accent-hover active:scale-[0.98] transition-all duration-150 ease-out"
                >
                  {t('kanban.onboarding.useThis')}
                </button>
              )}
            </div>
          </div>
        </li>
        <li
          className={`flex gap-3 transition-opacity duration-200 ease-out ${configured ? 'opacity-100' : 'opacity-50'}`}
        >
          <StepBadge done={false} number={2} />
          <div className="min-w-0">
            <div className="text-xs font-medium text-text-primary mb-1">{t('kanban.onboarding.dragFirstTask')}</div>
            <div className="text-xs text-text-secondary leading-relaxed">{t('kanban.onboarding.agentTakesOver')}</div>
          </div>
        </li>
      </ol>
    </>
  );
}

interface InFlightStageProps {
  stuck: boolean;
  startHookConfigured: boolean;
  onConfigureCliAgent: () => void;
  onMoveBackToTodo: () => void;
}

function InFlightStage({ stuck, startHookConfigured }: InFlightStageProps) {
  if (stuck) {
    return (
      <>
        <div className="flex items-center gap-2 mb-2">
          <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-claude/20 text-claude">
            !
          </span>
          <div className="text-xs text-text-primary font-medium">
            {startHookConfigured ? t('kanban.onboarding.hookDidNotFire') : t('kanban.onboarding.noHook')}
          </div>
        </div>
        <div className="text-xs text-text-secondary leading-relaxed">
          {startHookConfigured ? t('kanban.onboarding.hookSetLate') : t('kanban.onboarding.hookMissing')}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="flex items-center gap-2 mb-2">
        <StepBadge done={true} number={0} />
        <div className="text-xs text-text-primary">
          {t('kanban.onboarding.firstTaskIsIn')}
          <span className="font-medium">{STATUS_LABELS.in_progress}</span>
        </div>
      </div>
      <div className="text-xs text-text-secondary leading-relaxed">{t('kanban.onboarding.hookRunning')}</div>
    </>
  );
}

function CompleteStage() {
  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <StepBadge done={true} number={0} />
        <div className="text-xs text-text-primary">
          {t('kanban.onboarding.firstTaskIsIn')}
          <span className="font-medium">{STATUS_LABELS.in_review}</span>
        </div>
      </div>
      <ul className="flex flex-col gap-1.5 text-xs text-text-secondary leading-relaxed">
        <li className="flex gap-2">
          <span className="text-text-tertiary shrink-0">•</span>
          <span>
            {t('kanban.onboarding.cliBefore')}{' '}
            <code className="px-1 py-0.5 rounded bg-ink/5 font-mono text-[11px]">ouijit</code>
            {t('kanban.onboarding.cliAfter')}
          </span>
        </li>
        <li className="flex gap-2">
          <span className="text-text-tertiary shrink-0">•</span>
          <span>{t('kanban.onboarding.columnHooks')}</span>
        </li>
      </ul>
    </>
  );
}
