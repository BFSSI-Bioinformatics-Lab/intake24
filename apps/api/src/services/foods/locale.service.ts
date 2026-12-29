import type { IoC } from '@intake24/api/ioc';

import { sql } from 'kysely';

import { NotFoundError } from '@intake24/api/http/errors';
import { StandardUnit } from '@intake24/db';

function localeService({ kyselyDb }: Pick<IoC, 'kyselyDb'>) {
  const getStandardUnits = async (localeId: string, code: string | string[]): Promise<StandardUnit[]> =>
    StandardUnit.findAll({
      where: { code, localeId },
      attributes: [
        'code',
        'name',
        'icon',
        'estimateIn',
        'howMany',
      ],
      order: [
        ['code', 'ASC'],
      ],
    });

  const getStandardUnit = async (localeId: string, code: string): Promise<StandardUnit> => {
    const [standardUnit] = await getStandardUnits(localeId, code);

    if (!standardUnit)
      throw new NotFoundError('Standard unit not found.');

    return standardUnit;
  };

  // Food in an alternative language has a language suffix in its code, e.g. SWP002_fr.
  // Lower case only: some locales have unrelated codes such as AE_FR.
  const getAlternativeFoodLanguages = async (localeId: string, defaultLanguage: string): Promise<string[]> => {
    const language = sql<string>`substring(code from '_([a-z]{2})$')`;

    const records = await kyselyDb.foods
      .selectFrom('foods')
      .select(language.as('language'))
      .distinct()
      .where('localeId', '=', localeId)
      .where(language, '!=', defaultLanguage.split('-')[0])
      .execute();

    return records.map(({ language }) => language);
  };

  return {
    getAlternativeFoodLanguages,
    getStandardUnit,
    getStandardUnits,
  };
}

export default localeService;

export type LocaleService = ReturnType<typeof localeService>;
