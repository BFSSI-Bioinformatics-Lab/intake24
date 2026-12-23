import { describe, expect, it } from 'vitest';

import { filterFoodsByLanguage, getTranslationCodes } from './food-language';

function filterCodes(codes: string[], language: string) {
  return filterFoodsByLanguage(codes.map(code => ({ code })), language).map(({ code }) => code);
}

describe('food language', () => {
  describe('filterFoodsByLanguage', () => {
    const codes = [
      'SWP001_fr',
      'SWP002_fr',
      'SWP001',
      'SWP002',
      'BUT005',
    ];

    it('should hide foods in other languages', () => {
      expect(filterCodes(codes, 'en')).toEqual(['SWP001', 'SWP002', 'BUT005']);
    });

    it('should prefer foods in the interface language and keep those without a counterpart', () => {
      expect(filterCodes(codes, 'fr')).toEqual(['SWP001_fr', 'SWP002_fr', 'BUT005']);
    });

    it('should ignore the region of the interface language', () => {
      expect(filterCodes(codes, 'fr-CA')).toEqual(['SWP001_fr', 'SWP002_fr', 'BUT005']);
    });

    it('should show English foods if there are none in the interface language', () => {
      expect(filterCodes(codes, 'pt-PT')).toEqual(['SWP001', 'SWP002', 'BUT005']);
    });

    it('should not treat upper case suffixes as languages', () => {
      expect(filterCodes(['AE_FR', 'AE_GB'], 'en')).toEqual(['AE_FR', 'AE_GB']);
    });
  });

  describe('getTranslationCodes', () => {
    it.each([
      [
        'SWP002',
        'fr',
        ['SWP002_fr', 'SWP002'],
      ],
      [
        'SWP002_fr',
        'fr-CA',
        ['SWP002_fr', 'SWP002'],
      ],
      [
        'SWP002_fr',
        'en',
        ['SWP002'],
      ],
      [
        'SWP002',
        'en-GB',
        ['SWP002'],
      ],
      [
        'SWP002_fr',
        'pt',
        ['SWP002_pt', 'SWP002'],
      ],
      [
        'AE_FR',
        'en',
        ['AE_FR'],
      ],
    ])('should resolve %s in %s to %j', (code, language, expected) => {
      expect(getTranslationCodes(code, language)).toEqual(expected);
    });
  });
});
