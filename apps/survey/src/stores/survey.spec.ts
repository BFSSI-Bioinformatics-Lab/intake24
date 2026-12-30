import type { SurveyEntryResponse } from '@intake24/common/types/http';

import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@intake24/ui';

import { useSurvey } from './survey';

const availableCodes = [
  'A',
  'A1',
  'A_fr',
  'A1_fr',
  'B_fr',
  'B1',
];

function createSurvey(foodCode: string) {
  const survey = useSurvey();
  survey.parameters = {
    locale: {
      code: 'test_locale',
      respondentLanguageId: 'en',
      alternativeFoodLanguages: ['fr'],
    },
  } as SurveyEntryResponse;
  survey.data.meals = [
    {
      id: 'meal',
      foods: [
        {
          id: 'food',
          type: 'encoded-food',
          data: { code: foodCode },
          searchTerm: 'a',
          customPromptAnswers: { prompt: 'Yes' },
          flags: [],
          linkedFoods: [],
        },
      ],
    },
  ] as unknown as typeof survey.data.meals;
  return survey;
}

describe('survey store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.spyOn(http, 'get').mockImplementation(async (url: string) => {
      const code = url.split('/').at(-1)!;
      if (!availableCodes.includes(code)) {
        throw Object.assign(new Error('Not found'), {
          isAxiosError: true,
          response: { status: 404 },
        });
      }
      return {
        data: { code },
      };
    });
  });

  describe('swapFood', () => {
    it.each([
      { food: 'A_fr', answer: 'A1', expected: 'A1_fr' },
      { food: 'A_fr', answer: 'A1_fr', expected: 'A1_fr' },
      { food: 'A', answer: 'A1_fr', expected: 'A1' },
      { food: 'A', answer: 'A1', expected: 'A1' },
      { food: 'B_fr', answer: 'B1', expected: 'B1' },
    ])('should replace $food with $expected when the answer records $answer', async ({ food, answer, expected }) => {
      const survey = createSurvey(food);

      await survey.swapFood('food', answer);

      expect(survey.data.meals[0].foods[0]).toMatchObject({
        id: 'food',
        data: { code: expected },
        customPromptAnswers: { prompt: 'Yes' },
      });
    });
  });
});
