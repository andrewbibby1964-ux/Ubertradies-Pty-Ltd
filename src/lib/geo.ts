export type WorkMode = "onsite" | "remote" | "hybrid" | "cross_border" | "international";

export const WORK_MODES: readonly { value: WorkMode; label: string }[] = [
  { value: "onsite", label: "On-site in this location" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "cross_border", label: "Cross-border" },
  { value: "international", label: "International" },
] as const;

export const SPECIAL_LOCATIONS = ["Remote", "Cross-Border", "International", "Worldwide"] as const;
export type SpecialLocation = (typeof SPECIAL_LOCATIONS)[number];

export type CountryRecord = {
  code: string;
  name: string;
  currency: string;
  locale: string;
  timezone: string;
};

/** ISO 3166-1 countries and commonly listed territories, plus marketplace specials. */
export const COUNTRIES: readonly CountryRecord[] = [
  { code: "AF", name: "Afghanistan", currency: "AFN", locale: "fa-AF", timezone: "Asia/Kabul" },
  { code: "AX", name: "Åland Islands", currency: "EUR", locale: "sv-AX", timezone: "Europe/Mariehamn" },
  { code: "AL", name: "Albania", currency: "ALL", locale: "sq-AL", timezone: "Europe/Tirane" },
  { code: "DZ", name: "Algeria", currency: "DZD", locale: "ar-DZ", timezone: "Africa/Algiers" },
  { code: "AS", name: "American Samoa", currency: "USD", locale: "en-AS", timezone: "Pacific/Pago_Pago" },
  { code: "AD", name: "Andorra", currency: "EUR", locale: "ca-AD", timezone: "Europe/Andorra" },
  { code: "AO", name: "Angola", currency: "AOA", locale: "pt-AO", timezone: "Africa/Luanda" },
  { code: "AI", name: "Anguilla", currency: "XCD", locale: "en-AI", timezone: "America/Anguilla" },
  { code: "AQ", name: "Antarctica", currency: "USD", locale: "en", timezone: "UTC" },
  { code: "AG", name: "Antigua and Barbuda", currency: "XCD", locale: "en-AG", timezone: "America/Antigua" },
  { code: "AR", name: "Argentina", currency: "ARS", locale: "es-AR", timezone: "America/Argentina/Buenos_Aires" },
  { code: "AM", name: "Armenia", currency: "AMD", locale: "hy-AM", timezone: "Asia/Yerevan" },
  { code: "AW", name: "Aruba", currency: "AWG", locale: "nl-AW", timezone: "America/Aruba" },
  { code: "AU", name: "Australia", currency: "AUD", locale: "en-AU", timezone: "Australia/Sydney" },
  { code: "AT", name: "Austria", currency: "EUR", locale: "de-AT", timezone: "Europe/Vienna" },
  { code: "AZ", name: "Azerbaijan", currency: "AZN", locale: "az-AZ", timezone: "Asia/Baku" },
  { code: "BS", name: "Bahamas", currency: "BSD", locale: "en-BS", timezone: "America/Nassau" },
  { code: "BH", name: "Bahrain", currency: "BHD", locale: "ar-BH", timezone: "Asia/Bahrain" },
  { code: "BD", name: "Bangladesh", currency: "BDT", locale: "bn-BD", timezone: "Asia/Dhaka" },
  { code: "BB", name: "Barbados", currency: "BBD", locale: "en-BB", timezone: "America/Barbados" },
  { code: "BY", name: "Belarus", currency: "BYN", locale: "be-BY", timezone: "Europe/Minsk" },
  { code: "BE", name: "Belgium", currency: "EUR", locale: "nl-BE", timezone: "Europe/Brussels" },
  { code: "BZ", name: "Belize", currency: "BZD", locale: "en-BZ", timezone: "America/Belize" },
  { code: "BJ", name: "Benin", currency: "XOF", locale: "fr-BJ", timezone: "Africa/Porto-Novo" },
  { code: "BM", name: "Bermuda", currency: "BMD", locale: "en-BM", timezone: "Atlantic/Bermuda" },
  { code: "BT", name: "Bhutan", currency: "BTN", locale: "dz-BT", timezone: "Asia/Thimphu" },
  { code: "BO", name: "Bolivia", currency: "BOB", locale: "es-BO", timezone: "America/La_Paz" },
  { code: "BQ", name: "Bonaire, Sint Eustatius and Saba", currency: "USD", locale: "nl-BQ", timezone: "America/Kralendijk" },
  { code: "BA", name: "Bosnia and Herzegovina", currency: "BAM", locale: "bs-BA", timezone: "Europe/Sarajevo" },
  { code: "BW", name: "Botswana", currency: "BWP", locale: "en-BW", timezone: "Africa/Gaborone" },
  { code: "BR", name: "Brazil", currency: "BRL", locale: "pt-BR", timezone: "America/Sao_Paulo" },
  { code: "IO", name: "British Indian Ocean Territory", currency: "USD", locale: "en", timezone: "Indian/Chagos" },
  { code: "BN", name: "Brunei", currency: "BND", locale: "ms-BN", timezone: "Asia/Brunei" },
  { code: "BG", name: "Bulgaria", currency: "BGN", locale: "bg-BG", timezone: "Europe/Sofia" },
  { code: "BF", name: "Burkina Faso", currency: "XOF", locale: "fr-BF", timezone: "Africa/Ouagadougou" },
  { code: "BI", name: "Burundi", currency: "BIF", locale: "fr-BI", timezone: "Africa/Bujumbura" },
  { code: "CV", name: "Cabo Verde", currency: "CVE", locale: "pt-CV", timezone: "Atlantic/Cape_Verde" },
  { code: "KH", name: "Cambodia", currency: "KHR", locale: "km-KH", timezone: "Asia/Phnom_Penh" },
  { code: "CM", name: "Cameroon", currency: "XAF", locale: "fr-CM", timezone: "Africa/Douala" },
  { code: "CA", name: "Canada", currency: "CAD", locale: "en-CA", timezone: "America/Toronto" },
  { code: "KY", name: "Cayman Islands", currency: "KYD", locale: "en-KY", timezone: "America/Cayman" },
  { code: "CF", name: "Central African Republic", currency: "XAF", locale: "fr-CF", timezone: "Africa/Bangui" },
  { code: "TD", name: "Chad", currency: "XAF", locale: "fr-TD", timezone: "Africa/Ndjamena" },
  { code: "CL", name: "Chile", currency: "CLP", locale: "es-CL", timezone: "America/Santiago" },
  { code: "CN", name: "China", currency: "CNY", locale: "zh-CN", timezone: "Asia/Shanghai" },
  { code: "CX", name: "Christmas Island", currency: "AUD", locale: "en-CX", timezone: "Indian/Christmas" },
  { code: "CC", name: "Cocos (Keeling) Islands", currency: "AUD", locale: "en-CC", timezone: "Indian/Cocos" },
  { code: "CO", name: "Colombia", currency: "COP", locale: "es-CO", timezone: "America/Bogota" },
  { code: "KM", name: "Comoros", currency: "KMF", locale: "fr-KM", timezone: "Indian/Comoro" },
  { code: "CG", name: "Congo", currency: "XAF", locale: "fr-CG", timezone: "Africa/Brazzaville" },
  { code: "CD", name: "Congo (Democratic Republic)", currency: "CDF", locale: "fr-CD", timezone: "Africa/Kinshasa" },
  { code: "CK", name: "Cook Islands", currency: "NZD", locale: "en-CK", timezone: "Pacific/Rarotonga" },
  { code: "CR", name: "Costa Rica", currency: "CRC", locale: "es-CR", timezone: "America/Costa_Rica" },
  { code: "CI", name: "Côte d'Ivoire", currency: "XOF", locale: "fr-CI", timezone: "Africa/Abidjan" },
  { code: "HR", name: "Croatia", currency: "EUR", locale: "hr-HR", timezone: "Europe/Zagreb" },
  { code: "CU", name: "Cuba", currency: "CUP", locale: "es-CU", timezone: "America/Havana" },
  { code: "CW", name: "Curaçao", currency: "ANG", locale: "nl-CW", timezone: "America/Curacao" },
  { code: "CY", name: "Cyprus", currency: "EUR", locale: "el-CY", timezone: "Asia/Nicosia" },
  { code: "CZ", name: "Czechia", currency: "CZK", locale: "cs-CZ", timezone: "Europe/Prague" },
  { code: "DK", name: "Denmark", currency: "DKK", locale: "da-DK", timezone: "Europe/Copenhagen" },
  { code: "DJ", name: "Djibouti", currency: "DJF", locale: "fr-DJ", timezone: "Africa/Djibouti" },
  { code: "DM", name: "Dominica", currency: "XCD", locale: "en-DM", timezone: "America/Dominica" },
  { code: "DO", name: "Dominican Republic", currency: "DOP", locale: "es-DO", timezone: "America/Santo_Domingo" },
  { code: "EC", name: "Ecuador", currency: "USD", locale: "es-EC", timezone: "America/Guayaquil" },
  { code: "EG", name: "Egypt", currency: "EGP", locale: "ar-EG", timezone: "Africa/Cairo" },
  { code: "SV", name: "El Salvador", currency: "USD", locale: "es-SV", timezone: "America/El_Salvador" },
  { code: "GQ", name: "Equatorial Guinea", currency: "XAF", locale: "es-GQ", timezone: "Africa/Malabo" },
  { code: "ER", name: "Eritrea", currency: "ERN", locale: "ti-ER", timezone: "Africa/Asmara" },
  { code: "EE", name: "Estonia", currency: "EUR", locale: "et-EE", timezone: "Europe/Tallinn" },
  { code: "SZ", name: "Eswatini", currency: "SZL", locale: "en-SZ", timezone: "Africa/Mbabane" },
  { code: "ET", name: "Ethiopia", currency: "ETB", locale: "am-ET", timezone: "Africa/Addis_Ababa" },
  { code: "FK", name: "Falkland Islands", currency: "FKP", locale: "en-FK", timezone: "Atlantic/Stanley" },
  { code: "FO", name: "Faroe Islands", currency: "DKK", locale: "fo-FO", timezone: "Atlantic/Faroe" },
  { code: "FJ", name: "Fiji", currency: "FJD", locale: "en-FJ", timezone: "Pacific/Fiji" },
  { code: "FI", name: "Finland", currency: "EUR", locale: "fi-FI", timezone: "Europe/Helsinki" },
  { code: "FR", name: "France", currency: "EUR", locale: "fr-FR", timezone: "Europe/Paris" },
  { code: "GF", name: "French Guiana", currency: "EUR", locale: "fr-GF", timezone: "America/Cayenne" },
  { code: "PF", name: "French Polynesia", currency: "XPF", locale: "fr-PF", timezone: "Pacific/Tahiti" },
  { code: "GA", name: "Gabon", currency: "XAF", locale: "fr-GA", timezone: "Africa/Libreville" },
  { code: "GM", name: "Gambia", currency: "GMD", locale: "en-GM", timezone: "Africa/Banjul" },
  { code: "GE", name: "Georgia", currency: "GEL", locale: "ka-GE", timezone: "Asia/Tbilisi" },
  { code: "DE", name: "Germany", currency: "EUR", locale: "de-DE", timezone: "Europe/Berlin" },
  { code: "GH", name: "Ghana", currency: "GHS", locale: "en-GH", timezone: "Africa/Accra" },
  { code: "GI", name: "Gibraltar", currency: "GIP", locale: "en-GI", timezone: "Europe/Gibraltar" },
  { code: "GR", name: "Greece", currency: "EUR", locale: "el-GR", timezone: "Europe/Athens" },
  { code: "GL", name: "Greenland", currency: "DKK", locale: "kl-GL", timezone: "America/Nuuk" },
  { code: "GD", name: "Grenada", currency: "XCD", locale: "en-GD", timezone: "America/Grenada" },
  { code: "GP", name: "Guadeloupe", currency: "EUR", locale: "fr-GP", timezone: "America/Guadeloupe" },
  { code: "GU", name: "Guam", currency: "USD", locale: "en-GU", timezone: "Pacific/Guam" },
  { code: "GT", name: "Guatemala", currency: "GTQ", locale: "es-GT", timezone: "America/Guatemala" },
  { code: "GG", name: "Guernsey", currency: "GBP", locale: "en-GG", timezone: "Europe/Guernsey" },
  { code: "GN", name: "Guinea", currency: "GNF", locale: "fr-GN", timezone: "Africa/Conakry" },
  { code: "GW", name: "Guinea-Bissau", currency: "XOF", locale: "pt-GW", timezone: "Africa/Bissau" },
  { code: "GY", name: "Guyana", currency: "GYD", locale: "en-GY", timezone: "America/Guyana" },
  { code: "HT", name: "Haiti", currency: "HTG", locale: "fr-HT", timezone: "America/Port-au-Prince" },
  { code: "HN", name: "Honduras", currency: "HNL", locale: "es-HN", timezone: "America/Tegucigalpa" },
  { code: "HK", name: "Hong Kong", currency: "HKD", locale: "zh-HK", timezone: "Asia/Hong_Kong" },
  { code: "HU", name: "Hungary", currency: "HUF", locale: "hu-HU", timezone: "Europe/Budapest" },
  { code: "IS", name: "Iceland", currency: "ISK", locale: "is-IS", timezone: "Atlantic/Reykjavik" },
  { code: "IN", name: "India", currency: "INR", locale: "en-IN", timezone: "Asia/Kolkata" },
  { code: "ID", name: "Indonesia", currency: "IDR", locale: "id-ID", timezone: "Asia/Jakarta" },
  { code: "IR", name: "Iran", currency: "IRR", locale: "fa-IR", timezone: "Asia/Tehran" },
  { code: "IQ", name: "Iraq", currency: "IQD", locale: "ar-IQ", timezone: "Asia/Baghdad" },
  { code: "IE", name: "Ireland", currency: "EUR", locale: "en-IE", timezone: "Europe/Dublin" },
  { code: "IM", name: "Isle of Man", currency: "GBP", locale: "en-IM", timezone: "Europe/Isle_of_Man" },
  { code: "IL", name: "Israel", currency: "ILS", locale: "he-IL", timezone: "Asia/Jerusalem" },
  { code: "IT", name: "Italy", currency: "EUR", locale: "it-IT", timezone: "Europe/Rome" },
  { code: "JM", name: "Jamaica", currency: "JMD", locale: "en-JM", timezone: "America/Jamaica" },
  { code: "JP", name: "Japan", currency: "JPY", locale: "ja-JP", timezone: "Asia/Tokyo" },
  { code: "JE", name: "Jersey", currency: "GBP", locale: "en-JE", timezone: "Europe/Jersey" },
  { code: "JO", name: "Jordan", currency: "JOD", locale: "ar-JO", timezone: "Asia/Amman" },
  { code: "KZ", name: "Kazakhstan", currency: "KZT", locale: "kk-KZ", timezone: "Asia/Almaty" },
  { code: "KE", name: "Kenya", currency: "KES", locale: "en-KE", timezone: "Africa/Nairobi" },
  { code: "KI", name: "Kiribati", currency: "AUD", locale: "en-KI", timezone: "Pacific/Tarawa" },
  { code: "KP", name: "Korea (Democratic People's Republic)", currency: "KPW", locale: "ko-KP", timezone: "Asia/Pyongyang" },
  { code: "KR", name: "Korea (Republic)", currency: "KRW", locale: "ko-KR", timezone: "Asia/Seoul" },
  { code: "KW", name: "Kuwait", currency: "KWD", locale: "ar-KW", timezone: "Asia/Kuwait" },
  { code: "KG", name: "Kyrgyzstan", currency: "KGS", locale: "ky-KG", timezone: "Asia/Bishkek" },
  { code: "LA", name: "Laos", currency: "LAK", locale: "lo-LA", timezone: "Asia/Vientiane" },
  { code: "LV", name: "Latvia", currency: "EUR", locale: "lv-LV", timezone: "Europe/Riga" },
  { code: "LB", name: "Lebanon", currency: "LBP", locale: "ar-LB", timezone: "Asia/Beirut" },
  { code: "LS", name: "Lesotho", currency: "LSL", locale: "en-LS", timezone: "Africa/Maseru" },
  { code: "LR", name: "Liberia", currency: "LRD", locale: "en-LR", timezone: "Africa/Monrovia" },
  { code: "LY", name: "Libya", currency: "LYD", locale: "ar-LY", timezone: "Africa/Tripoli" },
  { code: "LI", name: "Liechtenstein", currency: "CHF", locale: "de-LI", timezone: "Europe/Vaduz" },
  { code: "LT", name: "Lithuania", currency: "EUR", locale: "lt-LT", timezone: "Europe/Vilnius" },
  { code: "LU", name: "Luxembourg", currency: "EUR", locale: "fr-LU", timezone: "Europe/Luxembourg" },
  { code: "MO", name: "Macao", currency: "MOP", locale: "zh-MO", timezone: "Asia/Macau" },
  { code: "MG", name: "Madagascar", currency: "MGA", locale: "fr-MG", timezone: "Indian/Antananarivo" },
  { code: "MW", name: "Malawi", currency: "MWK", locale: "en-MW", timezone: "Africa/Blantyre" },
  { code: "MY", name: "Malaysia", currency: "MYR", locale: "ms-MY", timezone: "Asia/Kuala_Lumpur" },
  { code: "MV", name: "Maldives", currency: "MVR", locale: "dv-MV", timezone: "Indian/Maldives" },
  { code: "ML", name: "Mali", currency: "XOF", locale: "fr-ML", timezone: "Africa/Bamako" },
  { code: "MT", name: "Malta", currency: "EUR", locale: "mt-MT", timezone: "Europe/Malta" },
  { code: "MH", name: "Marshall Islands", currency: "USD", locale: "en-MH", timezone: "Pacific/Majuro" },
  { code: "MQ", name: "Martinique", currency: "EUR", locale: "fr-MQ", timezone: "America/Martinique" },
  { code: "MR", name: "Mauritania", currency: "MRU", locale: "ar-MR", timezone: "Africa/Nouakchott" },
  { code: "MU", name: "Mauritius", currency: "MUR", locale: "en-MU", timezone: "Indian/Mauritius" },
  { code: "YT", name: "Mayotte", currency: "EUR", locale: "fr-YT", timezone: "Indian/Mayotte" },
  { code: "MX", name: "Mexico", currency: "MXN", locale: "es-MX", timezone: "America/Mexico_City" },
  { code: "FM", name: "Micronesia", currency: "USD", locale: "en-FM", timezone: "Pacific/Pohnpei" },
  { code: "MD", name: "Moldova", currency: "MDL", locale: "ro-MD", timezone: "Europe/Chisinau" },
  { code: "MC", name: "Monaco", currency: "EUR", locale: "fr-MC", timezone: "Europe/Monaco" },
  { code: "MN", name: "Mongolia", currency: "MNT", locale: "mn-MN", timezone: "Asia/Ulaanbaatar" },
  { code: "ME", name: "Montenegro", currency: "EUR", locale: "sr-ME", timezone: "Europe/Podgorica" },
  { code: "MS", name: "Montserrat", currency: "XCD", locale: "en-MS", timezone: "America/Montserrat" },
  { code: "MA", name: "Morocco", currency: "MAD", locale: "ar-MA", timezone: "Africa/Casablanca" },
  { code: "MZ", name: "Mozambique", currency: "MZN", locale: "pt-MZ", timezone: "Africa/Maputo" },
  { code: "MM", name: "Myanmar", currency: "MMK", locale: "my-MM", timezone: "Asia/Yangon" },
  { code: "NA", name: "Namibia", currency: "NAD", locale: "en-NA", timezone: "Africa/Windhoek" },
  { code: "NR", name: "Nauru", currency: "AUD", locale: "en-NR", timezone: "Pacific/Nauru" },
  { code: "NP", name: "Nepal", currency: "NPR", locale: "ne-NP", timezone: "Asia/Kathmandu" },
  { code: "NL", name: "Netherlands", currency: "EUR", locale: "nl-NL", timezone: "Europe/Amsterdam" },
  { code: "NC", name: "New Caledonia", currency: "XPF", locale: "fr-NC", timezone: "Pacific/Noumea" },
  { code: "NZ", name: "New Zealand", currency: "NZD", locale: "en-NZ", timezone: "Pacific/Auckland" },
  { code: "NI", name: "Nicaragua", currency: "NIO", locale: "es-NI", timezone: "America/Managua" },
  { code: "NE", name: "Niger", currency: "XOF", locale: "fr-NE", timezone: "Africa/Niamey" },
  { code: "NG", name: "Nigeria", currency: "NGN", locale: "en-NG", timezone: "Africa/Lagos" },
  { code: "NU", name: "Niue", currency: "NZD", locale: "en-NU", timezone: "Pacific/Niue" },
  { code: "NF", name: "Norfolk Island", currency: "AUD", locale: "en-NF", timezone: "Pacific/Norfolk" },
  { code: "MK", name: "North Macedonia", currency: "MKD", locale: "mk-MK", timezone: "Europe/Skopje" },
  { code: "MP", name: "Northern Mariana Islands", currency: "USD", locale: "en-MP", timezone: "Pacific/Saipan" },
  { code: "NO", name: "Norway", currency: "NOK", locale: "nb-NO", timezone: "Europe/Oslo" },
  { code: "OM", name: "Oman", currency: "OMR", locale: "ar-OM", timezone: "Asia/Muscat" },
  { code: "PK", name: "Pakistan", currency: "PKR", locale: "ur-PK", timezone: "Asia/Karachi" },
  { code: "PW", name: "Palau", currency: "USD", locale: "en-PW", timezone: "Pacific/Palau" },
  { code: "PS", name: "Palestine", currency: "ILS", locale: "ar-PS", timezone: "Asia/Gaza" },
  { code: "PA", name: "Panama", currency: "PAB", locale: "es-PA", timezone: "America/Panama" },
  { code: "PG", name: "Papua New Guinea", currency: "PGK", locale: "en-PG", timezone: "Pacific/Port_Moresby" },
  { code: "PY", name: "Paraguay", currency: "PYG", locale: "es-PY", timezone: "America/Asuncion" },
  { code: "PE", name: "Peru", currency: "PEN", locale: "es-PE", timezone: "America/Lima" },
  { code: "PH", name: "Philippines", currency: "PHP", locale: "en-PH", timezone: "Asia/Manila" },
  { code: "PN", name: "Pitcairn", currency: "NZD", locale: "en-PN", timezone: "Pacific/Pitcairn" },
  { code: "PL", name: "Poland", currency: "PLN", locale: "pl-PL", timezone: "Europe/Warsaw" },
  { code: "PT", name: "Portugal", currency: "EUR", locale: "pt-PT", timezone: "Europe/Lisbon" },
  { code: "PR", name: "Puerto Rico", currency: "USD", locale: "es-PR", timezone: "America/Puerto_Rico" },
  { code: "QA", name: "Qatar", currency: "QAR", locale: "ar-QA", timezone: "Asia/Qatar" },
  { code: "RE", name: "Réunion", currency: "EUR", locale: "fr-RE", timezone: "Indian/Reunion" },
  { code: "RO", name: "Romania", currency: "RON", locale: "ro-RO", timezone: "Europe/Bucharest" },
  { code: "RU", name: "Russia", currency: "RUB", locale: "ru-RU", timezone: "Europe/Moscow" },
  { code: "RW", name: "Rwanda", currency: "RWF", locale: "rw-RW", timezone: "Africa/Kigali" },
  { code: "BL", name: "Saint Barthélemy", currency: "EUR", locale: "fr-BL", timezone: "America/St_Barthelemy" },
  { code: "SH", name: "Saint Helena", currency: "SHP", locale: "en-SH", timezone: "Atlantic/St_Helena" },
  { code: "KN", name: "Saint Kitts and Nevis", currency: "XCD", locale: "en-KN", timezone: "America/St_Kitts" },
  { code: "LC", name: "Saint Lucia", currency: "XCD", locale: "en-LC", timezone: "America/St_Lucia" },
  { code: "MF", name: "Saint Martin", currency: "EUR", locale: "fr-MF", timezone: "America/Marigot" },
  { code: "PM", name: "Saint Pierre and Miquelon", currency: "EUR", locale: "fr-PM", timezone: "America/Miquelon" },
  { code: "VC", name: "Saint Vincent and the Grenadines", currency: "XCD", locale: "en-VC", timezone: "America/St_Vincent" },
  { code: "WS", name: "Samoa", currency: "WST", locale: "en-WS", timezone: "Pacific/Apia" },
  { code: "SM", name: "San Marino", currency: "EUR", locale: "it-SM", timezone: "Europe/San_Marino" },
  { code: "ST", name: "Sao Tome and Principe", currency: "STN", locale: "pt-ST", timezone: "Africa/Sao_Tome" },
  { code: "SA", name: "Saudi Arabia", currency: "SAR", locale: "ar-SA", timezone: "Asia/Riyadh" },
  { code: "SN", name: "Senegal", currency: "XOF", locale: "fr-SN", timezone: "Africa/Dakar" },
  { code: "RS", name: "Serbia", currency: "RSD", locale: "sr-RS", timezone: "Europe/Belgrade" },
  { code: "SC", name: "Seychelles", currency: "SCR", locale: "en-SC", timezone: "Indian/Mahe" },
  { code: "SL", name: "Sierra Leone", currency: "SLE", locale: "en-SL", timezone: "Africa/Freetown" },
  { code: "SG", name: "Singapore", currency: "SGD", locale: "en-SG", timezone: "Asia/Singapore" },
  { code: "SX", name: "Sint Maarten", currency: "ANG", locale: "nl-SX", timezone: "America/Lower_Princes" },
  { code: "SK", name: "Slovakia", currency: "EUR", locale: "sk-SK", timezone: "Europe/Bratislava" },
  { code: "SI", name: "Slovenia", currency: "EUR", locale: "sl-SI", timezone: "Europe/Ljubljana" },
  { code: "SB", name: "Solomon Islands", currency: "SBD", locale: "en-SB", timezone: "Pacific/Guadalcanal" },
  { code: "SO", name: "Somalia", currency: "SOS", locale: "so-SO", timezone: "Africa/Mogadishu" },
  { code: "ZA", name: "South Africa", currency: "ZAR", locale: "en-ZA", timezone: "Africa/Johannesburg" },
  { code: "SS", name: "South Sudan", currency: "SSP", locale: "en-SS", timezone: "Africa/Juba" },
  { code: "ES", name: "Spain", currency: "EUR", locale: "es-ES", timezone: "Europe/Madrid" },
  { code: "LK", name: "Sri Lanka", currency: "LKR", locale: "si-LK", timezone: "Asia/Colombo" },
  { code: "SD", name: "Sudan", currency: "SDG", locale: "ar-SD", timezone: "Africa/Khartoum" },
  { code: "SR", name: "Suriname", currency: "SRD", locale: "nl-SR", timezone: "America/Paramaribo" },
  { code: "SJ", name: "Svalbard and Jan Mayen", currency: "NOK", locale: "nb-SJ", timezone: "Arctic/Longyearbyen" },
  { code: "SE", name: "Sweden", currency: "SEK", locale: "sv-SE", timezone: "Europe/Stockholm" },
  { code: "CH", name: "Switzerland", currency: "CHF", locale: "de-CH", timezone: "Europe/Zurich" },
  { code: "SY", name: "Syria", currency: "SYP", locale: "ar-SY", timezone: "Asia/Damascus" },
  { code: "TW", name: "Taiwan", currency: "TWD", locale: "zh-TW", timezone: "Asia/Taipei" },
  { code: "TJ", name: "Tajikistan", currency: "TJS", locale: "tg-TJ", timezone: "Asia/Dushanbe" },
  { code: "TZ", name: "Tanzania", currency: "TZS", locale: "sw-TZ", timezone: "Africa/Dar_es_Salaam" },
  { code: "TH", name: "Thailand", currency: "THB", locale: "th-TH", timezone: "Asia/Bangkok" },
  { code: "TL", name: "Timor-Leste", currency: "USD", locale: "pt-TL", timezone: "Asia/Dili" },
  { code: "TG", name: "Togo", currency: "XOF", locale: "fr-TG", timezone: "Africa/Lome" },
  { code: "TK", name: "Tokelau", currency: "NZD", locale: "en-TK", timezone: "Pacific/Fakaofo" },
  { code: "TO", name: "Tonga", currency: "TOP", locale: "en-TO", timezone: "Pacific/Tongatapu" },
  { code: "TT", name: "Trinidad and Tobago", currency: "TTD", locale: "en-TT", timezone: "America/Port_of_Spain" },
  { code: "TN", name: "Tunisia", currency: "TND", locale: "ar-TN", timezone: "Africa/Tunis" },
  { code: "TR", name: "Türkiye", currency: "TRY", locale: "tr-TR", timezone: "Europe/Istanbul" },
  { code: "TM", name: "Turkmenistan", currency: "TMT", locale: "tk-TM", timezone: "Asia/Ashgabat" },
  { code: "TC", name: "Turks and Caicos Islands", currency: "USD", locale: "en-TC", timezone: "America/Grand_Turk" },
  { code: "TV", name: "Tuvalu", currency: "AUD", locale: "en-TV", timezone: "Pacific/Funafuti" },
  { code: "UG", name: "Uganda", currency: "UGX", locale: "en-UG", timezone: "Africa/Kampala" },
  { code: "UA", name: "Ukraine", currency: "UAH", locale: "uk-UA", timezone: "Europe/Kyiv" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", locale: "ar-AE", timezone: "Asia/Dubai" },
  { code: "GB", name: "United Kingdom", currency: "GBP", locale: "en-GB", timezone: "Europe/London" },
  { code: "US", name: "United States", currency: "USD", locale: "en-US", timezone: "America/New_York" },
  { code: "UY", name: "Uruguay", currency: "UYU", locale: "es-UY", timezone: "America/Montevideo" },
  { code: "UZ", name: "Uzbekistan", currency: "UZS", locale: "uz-UZ", timezone: "Asia/Tashkent" },
  { code: "VU", name: "Vanuatu", currency: "VUV", locale: "en-VU", timezone: "Pacific/Efate" },
  { code: "VA", name: "Vatican City", currency: "EUR", locale: "it-VA", timezone: "Europe/Vatican" },
  { code: "VE", name: "Venezuela", currency: "VES", locale: "es-VE", timezone: "America/Caracas" },
  { code: "VN", name: "Viet Nam", currency: "VND", locale: "vi-VN", timezone: "Asia/Ho_Chi_Minh" },
  { code: "VG", name: "Virgin Islands (British)", currency: "USD", locale: "en-VG", timezone: "America/Tortola" },
  { code: "VI", name: "Virgin Islands (U.S.)", currency: "USD", locale: "en-VI", timezone: "America/St_Thomas" },
  { code: "WF", name: "Wallis and Futuna", currency: "XPF", locale: "fr-WF", timezone: "Pacific/Wallis" },
  { code: "EH", name: "Western Sahara", currency: "MAD", locale: "ar-EH", timezone: "Africa/El_Aaiun" },
  { code: "YE", name: "Yemen", currency: "YER", locale: "ar-YE", timezone: "Asia/Aden" },
  { code: "ZM", name: "Zambia", currency: "ZMW", locale: "en-ZM", timezone: "Africa/Lusaka" },
  { code: "ZW", name: "Zimbabwe", currency: "ZWG", locale: "en-ZW", timezone: "Africa/Harare" },
] as const;

export const COUNTRY_NAMES = COUNTRIES.map((country) => country.name);

export const MARKETPLACE_COUNTRIES = [...COUNTRY_NAMES, ...SPECIAL_LOCATIONS] as const;

const COUNTRY_BY_NAME = new Map(COUNTRIES.map((country) => [country.name.toLowerCase(), country]));
const COUNTRY_BY_CODE = new Map(COUNTRIES.map((country) => [country.code.toLowerCase(), country]));

const COUNTRY_ALIASES: Record<string, string> = {
  uk: "United Kingdom",
  "great britain": "United Kingdom",
  usa: "United States",
  "united states of america": "United States",
  uae: "United Arab Emirates",
  "south korea": "Korea (Republic)",
  "north korea": "Korea (Democratic People's Republic)",
  vietnam: "Viet Nam",
  turkey: "Türkiye",
  "ivory coast": "Côte d'Ivoire",
  "czech republic": "Czechia",
  swaziland: "Eswatini",
  "east timor": "Timor-Leste",
  burma: "Myanmar",
  "hong kong sar": "Hong Kong",
  macau: "Macao",
};

export function normalizeCountry(value: string | null | undefined): string {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  if ((SPECIAL_LOCATIONS as readonly string[]).includes(raw)) return raw;
  const alias = COUNTRY_ALIASES[raw.toLowerCase()];
  if (alias) return alias;
  return COUNTRY_BY_NAME.get(raw.toLowerCase())?.name ?? COUNTRY_BY_CODE.get(raw.toLowerCase())?.name ?? "";
}

export function countryRecord(value: string | null | undefined): CountryRecord | undefined {
  const name = normalizeCountry(value);
  if (!name || (SPECIAL_LOCATIONS as readonly string[]).includes(name)) return undefined;
  return COUNTRY_BY_NAME.get(name.toLowerCase());
}

export function isSupportedCountry(value: string | null | undefined): boolean {
  return Boolean(normalizeCountry(value));
}

export function isSpecialLocation(value: string | null | undefined): boolean {
  return (SPECIAL_LOCATIONS as readonly string[]).includes((value ?? "").trim());
}

export function isWorkMode(value: string | null | undefined): value is WorkMode {
  return WORK_MODES.some((mode) => mode.value === value);
}

export function currencyForCountry(value: string | null | undefined): string {
  const special = (value ?? "").trim();
  if (isSpecialLocation(special) || special === "Worldwide") return "USD";
  return countryRecord(value)?.currency ?? "USD";
}

export function localeForCountry(value: string | null | undefined): string {
  return countryRecord(value)?.locale ?? "en";
}

export function timezoneForCountry(value: string | null | undefined): string {
  if (isSpecialLocation(value)) return "UTC";
  return countryRecord(value)?.timezone ?? "UTC";
}

const TIMEZONE_COUNTRY = new Map<string, string>();
for (const country of COUNTRIES) {
  if (country.timezone && country.timezone !== "UTC" && !TIMEZONE_COUNTRY.has(country.timezone)) {
    TIMEZONE_COUNTRY.set(country.timezone, country.name);
  }
}

const EXTRA_TIMEZONE_COUNTRY: Record<string, string> = {
  "America/Chicago": "United States",
  "America/Denver": "United States",
  "America/Los_Angeles": "United States",
  "America/Phoenix": "United States",
  "America/Anchorage": "United States",
  "America/Detroit": "United States",
  "America/Boise": "United States",
  "America/Juneau": "United States",
  "America/Sitka": "United States",
  "America/Nome": "United States",
  "America/Adak": "United States",
  "America/Menominee": "United States",
  "America/Metlakatla": "United States",
  "America/Yakutat": "United States",
  "Pacific/Honolulu": "United States",
  "America/Indiana/Indianapolis": "United States",
  "America/Indiana/Knox": "United States",
  "America/Indiana/Marengo": "United States",
  "America/Indiana/Petersburg": "United States",
  "America/Indiana/Tell_City": "United States",
  "America/Indiana/Vevay": "United States",
  "America/Indiana/Vincennes": "United States",
  "America/Indiana/Winamac": "United States",
  "America/Kentucky/Louisville": "United States",
  "America/Kentucky/Monticello": "United States",
  "America/North_Dakota/Beulah": "United States",
  "America/North_Dakota/Center": "United States",
  "America/North_Dakota/New_Salem": "United States",
  "America/Vancouver": "Canada",
  "America/Edmonton": "Canada",
  "America/Winnipeg": "Canada",
  "America/Halifax": "Canada",
  "America/St_Johns": "Canada",
  "America/Regina": "Canada",
  "America/Whitehorse": "Canada",
  "America/Yellowknife": "Canada",
  "America/Iqaluit": "Canada",
  "America/Dawson": "Canada",
  "America/Dawson_Creek": "Canada",
  "America/Fort_Nelson": "Canada",
  "America/Glace_Bay": "Canada",
  "America/Goose_Bay": "Canada",
  "America/Moncton": "Canada",
  "America/Rankin_Inlet": "Canada",
  "America/Resolute": "Canada",
  "America/Swift_Current": "Canada",
  "America/Cambridge_Bay": "Canada",
  "America/Inuvik": "Canada",
  "America/Blanc-Sablon": "Canada",
  "Australia/Melbourne": "Australia",
  "Australia/Brisbane": "Australia",
  "Australia/Perth": "Australia",
  "Australia/Adelaide": "Australia",
  "Australia/Hobart": "Australia",
  "Australia/Darwin": "Australia",
  "Australia/Broken_Hill": "Australia",
  "Australia/Lord_Howe": "Australia",
  "Pacific/Auckland": "New Zealand",
  "Pacific/Chatham": "New Zealand",
};

export type VisitorLocation = {
  country: string;
  city: string;
  timezone: string;
};

export function cityFromTimeZone(timeZone: string | null | undefined): string {
  const zone = (timeZone ?? "").trim();
  if (!zone || zone === "UTC" || zone === "GMT") return "";
  const city = zone.split("/").pop() ?? "";
  return city.replace(/_/g, " ").trim();
}

export function countryFromTimeZone(timeZone: string | null | undefined): string {
  const zone = (timeZone ?? "").trim();
  if (!zone) return "";
  if (EXTRA_TIMEZONE_COUNTRY[zone]) return EXTRA_TIMEZONE_COUNTRY[zone];
  const exact = TIMEZONE_COUNTRY.get(zone);
  if (exact) return exact;
  if (zone.startsWith("Australia/")) return "Australia";
  if (zone.startsWith("America/Argentina/")) return "Argentina";
  return "";
}

export function locationFromTimeZone(timeZone: string | null | undefined): VisitorLocation | null {
  const timezone = (timeZone ?? "").trim();
  const country = countryFromTimeZone(timezone);
  if (!country) return null;
  return {
    country,
    city: cityFromTimeZone(timezone) || country,
    timezone,
  };
}

export function isRemoteWorkMode(value: string | null | undefined): boolean {
  return value === "remote" || value === "cross_border" || value === "international" || value === "hybrid";
}

export function isWorldwideCoverage(value: string | null | undefined): boolean {
  return isSpecialLocation(value);
}

export function coversJobLocation(
  provider: {
    country?: string | null;
    regions?: readonly string[] | null;
    serviceCountries?: readonly string[] | null;
  },
  job: { region?: string | null; country?: string | null },
): boolean {
  const jobRegion = (job.region ?? "").trim();
  const jobCountry = normalizeCountry(job.country) || (job.country ?? "").trim();
  const providerCountry = normalizeCountry(provider.country) || (provider.country ?? "").trim();
  const regions = provider.regions ?? [];
  const serviceCountries = provider.serviceCountries ?? [];

  if (regions.some((region) => isWorldwideCoverage(region)) || serviceCountries.some((country) => isWorldwideCoverage(country))) {
    return true;
  }
  if (isWorldwideCoverage(providerCountry)) return true;
  if (jobRegion && regions.includes(jobRegion)) return true;
  if (jobCountry && (providerCountry === jobCountry || serviceCountries.includes(jobCountry) || regions.includes(jobCountry))) {
    return true;
  }
  if (isWorldwideCoverage(jobRegion) || isWorldwideCoverage(jobCountry)) {
    return regions.some((region) => isWorldwideCoverage(region) || region === jobRegion) || isWorldwideCoverage(providerCountry);
  }
  return false;
}

export function locationLabel(input: {
  suburb?: string | null;
  region?: string | null;
  country?: string | null;
  timezone?: string | null;
  workMode?: string | null;
}): string {
  const parts = [input.suburb, input.region, input.country].filter((part, index, list) => {
    if (!part) return false;
    return list.indexOf(part) === index;
  });
  const mode =
    input.workMode && input.workMode !== "onsite"
      ? WORK_MODES.find((item) => item.value === input.workMode)?.label
      : "";
  if (mode) parts.push(mode);
  if (input.timezone) parts.push(input.timezone);
  return parts.join(" · ");
}
