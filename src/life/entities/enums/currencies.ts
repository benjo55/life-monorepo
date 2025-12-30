// src/datas/currencies.ts
export interface CurrencyItem {
  code: string;
  name: string;
  countryCode: string; // code ISO2 pour flag-icons
}

export const currencies: CurrencyItem[] = [
  { code: "EUR", name: "Euro", countryCode: "eu" },
  { code: "USD", name: "Dollar américain", countryCode: "us" },
  { code: "GBP", name: "Livre sterling", countryCode: "gb" },
  { code: "CHF", name: "Franc suisse", countryCode: "ch" },
  { code: "CAD", name: "Dollar canadien", countryCode: "ca" },
  { code: "AUD", name: "Dollar australien", countryCode: "au" },
  { code: "JPY", name: "Yen japonais", countryCode: "jp" },
  { code: "CNY", name: "Yuan renminbi", countryCode: "cn" },
  { code: "SEK", name: "Couronne suédoise", countryCode: "se" },
  { code: "NOK", name: "Couronne norvégienne", countryCode: "no" },
  { code: "DKK", name: "Couronne danoise", countryCode: "dk" },
  { code: "BRL", name: "Réal brésilien", countryCode: "br" },
  { code: "INR", name: "Roupie indienne", countryCode: "in" },
  { code: "ZAR", name: "Rand sud-africain", countryCode: "za" },
  { code: "NZD", name: "Dollar néo-zélandais", countryCode: "nz" },
  { code: "SGD", name: "Dollar de Singapour", countryCode: "sg" },
  { code: "HKD", name: "Dollar de Hong Kong", countryCode: "hk" },
  { code: "KRW", name: "Won sud-coréen", countryCode: "kr" },
  { code: "MXN", name: "Peso mexicain", countryCode: "mx" },
  { code: "TRY", name: "Livre turque", countryCode: "tr" },
];
