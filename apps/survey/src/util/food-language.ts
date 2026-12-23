// A food in another language has the code of its English counterpart plus a language suffix, e.g. SWP002 -> SWP002_fr.
// Lower case only: some locales have unrelated codes such as AE_FR.
const languageSuffix = /_([a-z]{2})$/;

function getBaseLanguage(language: string): string {
  return language.split('-')[0];
}

function getFoodLanguage(code: string): string | undefined {
  return code.match(languageSuffix)?.[1];
}

// Foods without a counterpart in the interface language stay in the list under their English name.
export function filterFoodsByLanguage<T extends { code: string }>(foods: T[], interfaceLanguage: string): T[] {
  const language = getBaseLanguage(interfaceLanguage);
  const codes = new Set(foods.map(({ code }) => code));

  return foods.filter(({ code }) => {
    const foodLanguage = getFoodLanguage(code);

    return foodLanguage
      ? foodLanguage === language
      : !codes.has(`${code}_${language}`);
  });
}

// Codes under which the food may exist for the interface language, preferred first.
export function getTranslationCodes(code: string, interfaceLanguage: string): string[] {
  const language = getBaseLanguage(interfaceLanguage);
  const englishCode = code.replace(languageSuffix, '');

  return language === 'en'
    ? [englishCode]
    : [`${englishCode}_${language}`, englishCode];
}
