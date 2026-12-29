import type { FoodLanguages } from './food-language';

import { describe, expect, it } from 'vitest';

import { filterFoodsByLanguage, getTranslationCodes } from './food-language';

const englishDefault: FoodLanguages = {
  default: 'en',
  alternatives: ['fr'],
};
const frenchDefault: FoodLanguages = {
  default: 'fr',
  alternatives: ['en', 'es'],
};
const singleLanguage: FoodLanguages = { default: 'en-NZ', alternatives: [] };

function filterCodes(codes: string[], languages: FoodLanguages, interfaceLanguage: string) {
  return filterFoodsByLanguage(codes.map(code => ({ code })), languages, interfaceLanguage).map(({ code }) => code);
}

describe('food language', () => {
  describe('filterFoodsByLanguage', () => {
    it.each([
      {
        languages: englishDefault,
        language: 'en',
        expected: ['A', 'B'],
      },
      {
        languages: englishDefault,
        language: 'en-GB',
        expected: ['A', 'B'],
      },
      {
        languages: englishDefault,
        language: 'fr-CA',
        expected: ['A_fr'],
      },
      {
        languages: englishDefault,
        language: 'pt-PT',
        expected: ['A', 'A_fr', 'B'],
      },
    ])('should keep $expected in $language for a locale with English as default', ({ languages, language, expected }) => {
      expect(filterCodes(['A', 'A_fr', 'B'], languages, language)).toEqual(expected);
    });

    it.each([
      {
        language: 'fr',
        expected: ['A'],
      },
      {
        language: 'en',
        expected: ['A_en'],
      },
      {
        language: 'es',
        expected: ['A_es'],
      },
      {
        language: 'da',
        expected: ['A', 'A_en', 'A_es'],
      },
    ])('should keep $expected in $language for a locale with French as default', ({ language, expected }) => {
      expect(filterCodes(['A', 'A_en', 'A_es'], frenchDefault, language)).toEqual(expected);
    });

    it('should treat the default language suffix like no suffix', () => {
      const codes = ['A', 'B_en', 'A_fr'];

      expect(filterCodes(codes, englishDefault, 'en')).toEqual(['A', 'B_en']);
      expect(filterCodes(codes, englishDefault, 'fr')).toEqual(['A_fr']);
    });

    it.each(['en', 'fr'])('should keep all foods of a single language locale in %s', (language) => {
      expect(filterCodes(['A', 'AE_FR'], singleLanguage, language)).toEqual(['A', 'AE_FR']);
    });
  });

  describe('getTranslationCodes', () => {
    it.each([
      {
        code: 'A',
        languages: englishDefault,
        language: 'fr-CA',
        expected: ['A_fr'],
      },
      {
        code: 'A_en',
        languages: englishDefault,
        language: 'fr',
        expected: ['A_fr'],
      },
      {
        code: 'A_fr',
        languages: englishDefault,
        language: 'en-GB',
        expected: ['A', 'A_en'],
      },
      {
        code: 'A_en',
        languages: frenchDefault,
        language: 'es',
        expected: ['A_es'],
      },
      {
        code: 'A_en',
        languages: frenchDefault,
        language: 'fr',
        expected: ['A', 'A_fr'],
      },
    ])('should resolve $code in $language to $expected', ({ code, languages, language, expected }) => {
      expect(getTranslationCodes(code, languages, language)).toEqual(expected);
    });

    it.each([
      { code: 'A', languages: englishDefault, language: 'en' },
      { code: 'A_en', languages: englishDefault, language: 'en' },
      { code: 'A_fr', languages: englishDefault, language: 'fr' },
      { code: 'A_fr', languages: englishDefault, language: 'pt-PT' },
      { code: 'A', languages: singleLanguage, language: 'fr' },
    ])('should not look for a counterpart of $code in $language', ({ code, languages, language }) => {
      expect(getTranslationCodes(code, languages, language)).toEqual([]);
    });
  });
});
