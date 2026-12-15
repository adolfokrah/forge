import countries from 'i18n-iso-countries'
import en from 'i18n-iso-countries/langs/en.json'

countries.registerLocale(en)

/** A country's official English name from its two-letter code, else the code. */
export const countryName = (alpha2: string): string =>
  countries.getName(alpha2, 'en', { select: 'official' }) ?? alpha2
