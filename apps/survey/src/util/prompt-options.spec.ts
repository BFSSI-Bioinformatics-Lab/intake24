import { describe, expect, it } from 'vitest';

import { getOptionLabel } from './prompt-options';

describe('getOptionLabel', () => {
  const differentValues = {
    en: [
      { label: 'Yes', value: 'Yes fat', shortLabel: 'Yes fat' },
      { label: 'No', value: 'No fat' },
    ],
    fr: [
      { label: 'Oui', value: 'Oui gras', shortLabel: 'Oui gras' },
      { label: 'Non', value: 'Non gras' },
    ],
  };
  const sameValues = {
    en: [
      { label: 'Yes', value: 'yes' },
      { label: 'No', value: 'no' },
    ],
    fr: [
      { label: 'Non', value: 'no' },
      { label: 'Oui', value: 'yes' },
    ],
  };

  it.each([
    {
      options: differentValues,
      value: 'Yes fat',
      language: 'fr',
      expected: 'Oui gras',
    },
    {
      options: differentValues,
      value: 'Non gras',
      language: 'en',
      expected: 'No',
    },
    {
      options: differentValues,
      value: 'Oui gras',
      language: 'fr',
      expected: 'Oui gras',
    },
    {
      options: differentValues,
      value: 'Oui gras',
      language: 'pt-PT',
      expected: 'Yes fat',
    },
    {
      options: differentValues,
      value: 'My own answer',
      language: 'fr',
      expected: 'My own answer',
    },
    {
      options: sameValues,
      value: 'yes',
      language: 'fr',
      expected: 'Oui',
    },
  ])('should show $value as $expected in $language', ({ options, value, language, expected }) => {
    expect(getOptionLabel(options, value, language)).toBe(expected);
  });
});
