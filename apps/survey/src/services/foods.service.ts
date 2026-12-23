import type { FoodBuilder, FoodSearchResponse, UserFoodData } from '@intake24/common/types/http';

import { HttpStatusCode, isAxiosError } from 'axios';

import { filterFoodsByLanguage, getTranslationCodes } from '@intake24/survey/util/food-language';
import { http, i18n } from '@intake24/ui';

export type SearchOptions = {
  recipe?: boolean;
  hidden?: boolean;
  category?: string;
};

async function getData(localeId: string, code: string): Promise<UserFoodData> {
  const { data } = await http.get<UserFoodData>(`/locales/${localeId}/foods/${code}`);
  return data;
}

export default {
  search: async (
    surveySlug: string,
    description: string,
    options: SearchOptions = {},
  ): Promise<FoodSearchResponse> => {
    const { data } = await http.get<FoodSearchResponse>(`surveys/${surveySlug}/search`, {
      params: { description, ...options },
    });
    // @ts-expect-error - non-legacy is Ref
    data.foods = filterFoodsByLanguage(data.foods, i18n.global.locale.value);
    return data;
  },
  getData,
  // Returns undefined if the food is already the best match for the interface language.
  getTranslation: async (localeId: string, code: string, interfaceLanguage: string): Promise<UserFoodData | undefined> => {
    for (const translationCode of getTranslationCodes(code, interfaceLanguage)) {
      if (translationCode === code)
        return undefined;

      try {
        return await getData(localeId, translationCode);
      }
      catch (err) {
        if (!isAxiosError(err) || err.response?.status !== HttpStatusCode.NotFound)
          throw err;
      }
    }

    return undefined;
  },
  getFoodBuilder: async (localeId: string, code: string): Promise<FoodBuilder> => {
    const { data } = await http.get<FoodBuilder>(`/locales/${localeId}/food-builders/${code}`);
    return data;
  },
  getFoodBuilders: async (localeId: string, code: string[]): Promise<FoodBuilder[]> => {
    const { data } = await http.get<FoodBuilder[]>(`/locales/${localeId}/food-builders`, {
      params: { code },
    });
    return data;
  },
  categories: async (localeId: string, code: string): Promise<string[]> => {
    const { data } = await http.get<string[]>(`/locales/${localeId}/foods/${code}/categories`);
    return data;
  },
};
