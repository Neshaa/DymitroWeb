// Maps a free-text country name (as stored in the DB) to an ISO 3166-1 alpha-2
// code, used to render a small flag emoji next to a player's name.
const COUNTRY_CODES = {
  albania: 'AL', algeria: 'DZ', angola: 'AO', argentina: 'AR', armenia: 'AM',
  australia: 'AU', austria: 'AT', azerbaijan: 'AZ', belgium: 'BE',
  'bosnia and herzegovina': 'BA', bosnia: 'BA', brazil: 'BR', bulgaria: 'BG',
  cameroon: 'CM', canada: 'CA', chile: 'CL', colombia: 'CO', 'costa rica': 'CR',
  croatia: 'HR', cyprus: 'CY', czechia: 'CZ', 'czech republic': 'CZ',
  denmark: 'DK', ecuador: 'EC', egypt: 'EG', england: 'GB-ENG', estonia: 'EE',
  finland: 'FI', france: 'FR', gabon: 'GA', georgia: 'GE', germany: 'DE',
  ghana: 'GH', greece: 'GR', guinea: 'GN', 'ivory coast': 'CI',
  "cote d'ivoire": 'CI', hungary: 'HU', iceland: 'IS', iran: 'IR', iraq: 'IQ',
  ireland: 'IE', israel: 'IL', italy: 'IT', jamaica: 'JM', japan: 'JP',
  kosovo: 'XK', latvia: 'LV', lithuania: 'LT', luxembourg: 'LU', mali: 'ML',
  mexico: 'MX', montenegro: 'ME', morocco: 'MA', netherlands: 'NL',
  'north macedonia': 'MK', macedonia: 'MK', norway: 'NO', nigeria: 'NG',
  paraguay: 'PY', peru: 'PE', poland: 'PL', portugal: 'PT', romania: 'RO',
  russia: 'RU', scotland: 'GB-SCT', senegal: 'SN', serbia: 'RS',
  slovakia: 'SK', slovenia: 'SI', 'south korea': 'KR', korea: 'KR',
  spain: 'ES', sweden: 'SE', switzerland: 'CH', tunisia: 'TN', turkey: 'TR',
  türkiye: 'TR', ukraine: 'UA', uruguay: 'UY', usa: 'US',
  'united states': 'US', uae: 'AE', 'united arab emirates': 'AE',
  venezuela: 'VE', wales: 'GB-WLS', 'united kingdom': 'GB', brazil_: 'BR',
}

// Regional indicator flags only cover real ISO country codes (two letters).
// A couple of entries above (England/Scotland/Wales) have no such flag, so
// those fall back to their "parent" flag.
const FALLBACK = { 'GB-ENG': 'GB', 'GB-SCT': 'GB', 'GB-WLS': 'GB' }

export function countryToFlag(country) {
  if (!country) return '🏳️'
  const key = country.trim().toLowerCase()
  let code = COUNTRY_CODES[key]
  if (!code) return '🏳️'
  code = FALLBACK[code] || code
  if (code.length !== 2) return '🏳️'
  const codePoints = [...code.toUpperCase()].map(c => 0x1f1e6 - 65 + c.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}
