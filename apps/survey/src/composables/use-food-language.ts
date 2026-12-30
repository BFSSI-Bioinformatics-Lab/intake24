import { useSurvey } from '@intake24/survey/stores';
import { filterFoodsByLanguage } from '@intake24/survey/util';
import { useI18n } from '@intake24/ui';

export function useFoodLanguage() {
  const survey = useSurvey();
  const { i18n: { locale } } = useI18n();

  function filterByLanguage<T extends { code: string }>(items: T[]): T[] {
    return filterFoodsByLanguage(items, survey.foodLanguages, locale.value);
  }

  return { filterByLanguage };
}
