// The language of a food or category is the suffix of its code. Without a suffix, it is the default language of the locale,
// so with English as default, SWP002 and SWP002_en are both English and SWP002_fr is French.
export type FoodLanguages = {
  default: string;
  alternatives: string[];
};

const languageSuffix = /_([a-z]{2})$/;

function getBaseLanguage(language: string): string {
  return language.split('-')[0];
}

export function getFoodLanguage(code: string, languages: FoodLanguages): string {
  return code.match(languageSuffix)?.[1] ?? getBaseLanguage(languages.default);
}

function hasFoodLanguage(languages: FoodLanguages, language: string): boolean {
  return language === getBaseLanguage(languages.default) || languages.alternatives.includes(language);
}

export function filterFoodsByLanguage<T extends { code: string }>(foods: T[], languages: FoodLanguages, interfaceLanguage: string): T[] {
  const language = getBaseLanguage(interfaceLanguage);

  return hasFoodLanguage(languages, language)
    ? foods.filter(({ code }) => getFoodLanguage(code, languages) === language)
    : foods;
}

// Codes under which the food's counterpart in the interface language may exist, preferred first.
export function getTranslationCodes(code: string, languages: FoodLanguages, interfaceLanguage: string): string[] {
  const language = getBaseLanguage(interfaceLanguage);
  if (!hasFoodLanguage(languages, language) || getFoodLanguage(code, languages) === language)
    return [];

  const baseCode = code.replace(languageSuffix, '');
  const suffixedCode = `${baseCode}_${language}`;

  return language === getBaseLanguage(languages.default)
    ? [baseCode, suffixedCode]
    : [suffixedCode];
}
