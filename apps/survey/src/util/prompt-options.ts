import type { ListOption } from '@intake24/common/types';

export function getOptionLabel(options: Record<string, ListOption[]>, value: string, interfaceLanguage: string): string {
  const localeOptions = options[interfaceLanguage] ?? options.en;

  let option = localeOptions.find(option => option.value === value);
  if (!option) {
    const index = Object.values(options)
      .map(items => items.findIndex(item => item.value === value))
      .find(index => index !== -1);
    option = index === undefined
      ? undefined
      : localeOptions[index];
  }

  return option?.shortLabel ?? option?.label ?? value;
}
