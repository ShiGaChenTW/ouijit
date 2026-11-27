import { useEffect, useState } from 'react';
import { LANGUAGE_SETTING_KEY, parseLanguagePreference, t, type LanguagePreference } from '../i18n';
import { SettingsDropdown, SettingsDropdownOption } from './ui/SettingsDropdown';

const OPTIONS: { value: LanguagePreference; label: () => string }[] = [
  { value: 'system', label: () => t('app.settings.language.system') },
  { value: 'en', label: () => t('app.settings.language.en') },
  { value: 'zh-TW', label: () => t('app.settings.language.zhTW') },
];

export function LanguageSettingsSection() {
  const [preference, setPreference] = useState<LanguagePreference | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void window.api.globalSettings.get(LANGUAGE_SETTING_KEY).then((value) => {
      if (!cancelled) setPreference(parseLanguagePreference(value));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const select = async (next: LanguagePreference) => {
    setOpen(false);
    if (next === preference) return;
    setPreference(next);
    await window.api.globalSettings.set(LANGUAGE_SETTING_KEY, next);
    window.location.reload();
  };

  const selected = OPTIONS.find((option) => option.value === preference);

  return (
    <section>
      <h2 className="text-sm font-semibold text-text-primary mb-4">{t('app.settings.language.label')}</h2>
      <div className="glass-bevel relative border border-bezel-panel rounded-[14px] overflow-hidden divide-y divide-separator bg-terminal-bg">
        <div className="flex items-center gap-4 px-4 py-3 hover:bg-ink/[0.02]">
          <div className="flex-1 min-w-0">
            <div className="text-sm text-text-primary">{t('app.settings.language.row')}</div>
            <div className="text-xs text-text-tertiary mt-0.5">{t('app.settings.language.description')}</div>
          </div>
          <SettingsDropdown
            open={open}
            onOpenChange={setOpen}
            widthClass="w-[13rem]"
            ariaLabel={t('app.settings.language.choose')}
            triggerLabel={selected ? selected.label() : '…'}
          >
            {OPTIONS.map((option) => (
              <SettingsDropdownOption
                key={option.value}
                label={option.label()}
                selected={option.value === preference}
                onClick={() => void select(option.value)}
              />
            ))}
          </SettingsDropdown>
        </div>
      </div>
    </section>
  );
}
