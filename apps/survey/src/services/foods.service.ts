import type { FoodBuilder, FoodSearchResponse, UserFoodData } from '@intake24/common/types/http';
import type { FoodLanguages } from '@intake24/survey/util/food-language';

import { HttpStatusCode, isAxiosError } from 'axios';

import { getTranslationCodes } from '@intake24/survey/util/food-language';
import { http } from '@intake24/ui';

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
    return data;
  },
  getData,
  getTranslation: async (localeId: string, code: string, languages: FoodLanguages, interfaceLanguage: string): Promise<UserFoodData | undefined> => {
    for (const translationCode of getTranslationCodes(code, languages, interfaceLanguage)) {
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
