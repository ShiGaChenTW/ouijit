import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  subscribeTheme,
  getThemePreference,
  getCustomThemes,
  setThemePreference,
  saveCustomTheme,
  deleteCustomTheme,
  previewTheme,
} from '../theme/themeManager';
import { parseCustomTheme, type CustomTheme, type ThemePreference } from '../theme/themes';
import { PRESET_THEMES } from '../theme/presets';
import { SettingsDropdown, SettingsDropdownOption, SettingsDropdownDivider } from './ui/SettingsDropdown';
import { DialogOverlay } from './dialogs/DialogOverlay';
import { t } from '../i18n';

const CUSTOM_THEME_TEMPLATE = `{
  "id": "my-theme",
  "name": "My Theme",
  "base": "dark",
  "tokens": {
    "--color-accent": "#ff2d55",
    "--color-accent-hover": "#ff5c77"
  }
}`;

interface ThemeOption {
  value: ThemePreference;
  label: string;
  hint?: string;
}

/**
 * Appearance settings: one dropdown picks the theme — built-ins
 * (system-following, light, dark), bundled presets, and user custom themes.
 * Custom themes are token overrides on top of a built-in base — any token
 * from src/theme/tokens.css can be overridden.
 */
export function ThemeSettingsSection() {
  const preference = useSyncExternalStore(subscribeTheme, getThemePreference);
  const customThemes = useSyncExternalStore(subscribeTheme, getCustomThemes);
  const [editor, setEditor] = useState<{ initial: string; editingId: string | null } | null>(null);

  // A user theme saved with a preset's id shadows it; the user copy is
  // listed in the custom group instead.
  const presets = PRESET_THEMES.filter((preset) => !customThemes.some((custom) => custom.id === preset.id));

  const allGroups: ThemeOption[][] = [
    [
      { value: 'system', label: t('shell.theme.system') },
      { value: 'light', label: t('shell.theme.light') },
      { value: 'dark', label: t('shell.theme.dark') },
    ],
    presets.map((theme): ThemeOption => ({
      value: `custom:${theme.id}`,
      label: theme.name,
      hint: t('shell.theme.preset'),
    })),
    customThemes.map((theme): ThemeOption => ({
      value: `custom:${theme.id}`,
      label: theme.name,
      hint: t('shell.theme.custom'),
    })),
  ];
  const optionGroups = allGroups.filter((group) => group.length > 0);

  return (
    <section>
      <h2 className="text-sm font-semibold text-text-primary mb-4">{t('shell.theme.appearance')}</h2>
      <div className="glass-bevel relative border border-bezel-panel rounded-[14px] overflow-hidden divide-y divide-separator bg-terminal-bg">
        <div className="flex items-center gap-4 px-4 py-3 hover:bg-ink/[0.02]">
          <div className="flex-1 min-w-0">
            <div className="text-sm text-text-primary">{t('shell.theme.label')}</div>
            <div className="text-xs text-text-tertiary mt-0.5">{t('shell.theme.description')}</div>
          </div>
          <ThemeDropdown value={preference} groups={optionGroups} onSelect={(next) => void setThemePreference(next)} />
        </div>

        {customThemes.map((theme) => (
          <CustomThemeRow
            key={theme.id}
            theme={theme}
            onEdit={() => setEditor({ initial: JSON.stringify(theme, null, 2), editingId: theme.id })}
            onRemove={() => void deleteCustomTheme(theme.id)}
          />
        ))}

        <div className="flex items-center gap-4 px-4 py-3 hover:bg-ink/[0.02]">
          <div className="flex-1 min-w-0">
            <div className="text-sm text-text-primary">{t('shell.theme.customThemes')}</div>
            <div className="text-xs text-text-tertiary mt-0.5">{t('shell.theme.customThemesDescription')}</div>
          </div>
          <button
            type="button"
            className="btn-secondary shrink-0"
            onClick={() => setEditor({ initial: CUSTOM_THEME_TEMPLATE, editingId: null })}
          >
            {t('shell.theme.add')}
          </button>
        </div>
      </div>

      {editor && (
        <CustomThemeDialog
          initial={editor.initial}
          onClose={() => setEditor(null)}
          onSave={async (theme) => {
            await saveCustomTheme(theme);
            await setThemePreference(`custom:${theme.id}`);
            setEditor(null);
          }}
        />
      )}
    </section>
  );
}

interface ThemeDropdownProps {
  value: ThemePreference;
  groups: ThemeOption[][];
  onSelect: (value: ThemePreference) => void;
}

function ThemeDropdown({ value, groups, onSelect }: ThemeDropdownProps) {
  const [open, setOpen] = useState(false);

  // Any way the dropdown closes (select, click-outside, escape, unmount)
  // ends the hover preview. Selection commits first in select(), so the
  // clear is a no-op there.
  useEffect(() => {
    if (!open) previewTheme(null);
    return () => previewTheme(null);
  }, [open]);

  const selected = groups.flat().find((o) => o.value === value) ?? null;

  const select = (next: ThemePreference) => {
    setOpen(false);
    onSelect(next);
  };

  return (
    <SettingsDropdown
      open={open}
      onOpenChange={setOpen}
      widthClass="w-[13rem]"
      ariaLabel={t('shell.theme.choose')}
      triggerLabel={selected?.label ?? t('shell.theme.system')}
      onMenuMouseLeave={() => previewTheme(null)}
    >
      {groups.map((group, i) => (
        <div key={i}>
          {i > 0 && <SettingsDropdownDivider />}
          {group.map((option) => (
            <SettingsDropdownOption
              key={option.value}
              label={option.label}
              hint={option.hint}
              selected={option.value === value}
              onMouseEnter={() => previewTheme(option.value)}
              onClick={() => select(option.value)}
            />
          ))}
        </div>
      ))}
    </SettingsDropdown>
  );
}

interface CustomThemeRowProps {
  theme: CustomTheme;
  onEdit: () => void;
  onRemove: () => void;
}

function CustomThemeRow({ theme, onEdit, onRemove }: CustomThemeRowProps) {
  return (
    <div className="flex items-center gap-4 px-4 py-3 hover:bg-ink/[0.02]">
      <div className="flex-1 min-w-0">
        <div className="text-sm text-text-primary truncate">{theme.name}</div>
        <div className="text-xs text-text-tertiary mt-0.5">
          {t(theme.base === 'dark' ? 'shell.theme.darkBase' : 'shell.theme.lightBase', {
            count: Object.keys(theme.tokens).length,
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button type="button" className="btn-secondary" onClick={onEdit}>
          {t('shell.theme.edit')}
        </button>
        <button type="button" className="btn-secondary text-error" onClick={onRemove}>
          {t('shell.theme.remove')}
        </button>
      </div>
    </div>
  );
}

interface CustomThemeDialogProps {
  initial: string;
  onClose: () => void;
  onSave: (theme: CustomTheme) => Promise<void>;
}

function CustomThemeDialog({ initial, onClose, onSave }: CustomThemeDialogProps) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(draft);
    } catch {
      setError(t('shell.theme.invalidJson'));
      return;
    }
    const theme = parseCustomTheme(parsed);
    if (!theme) {
      setError(t('shell.theme.invalidTheme'));
      return;
    }
    await onSave(theme);
  };

  return (
    <DialogOverlay visible onDismiss={onClose} maxWidth={560}>
      <h2 className="text-base font-semibold text-text-primary">{t('shell.theme.customTheme')}</h2>
      <p className="text-xs text-text-tertiary mt-1">{t('shell.theme.dialogDescription')}</p>
      <textarea
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setError(null);
        }}
        spellCheck={false}
        rows={14}
        className="w-full mt-4 px-3 py-2 text-[13px] font-mono leading-relaxed bg-ink/[0.04] border border-ink/10 rounded-md text-text-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent-light resize-y"
      />
      {error && <div className="text-xs text-error mt-2">{error}</div>}
      <div className="flex justify-end gap-2 mt-4">
        <button type="button" className="btn-secondary" onClick={onClose}>
          {t('shell.common.cancel')}
        </button>
        <button type="button" className="btn-primary" onClick={() => void handleSave()}>
          {t('shell.common.save')}
        </button>
      </div>
    </DialogOverlay>
  );
}
