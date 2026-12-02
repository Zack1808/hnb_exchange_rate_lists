export const CURRENCIES = {
  AUD: {
    label: "Australski dolar",
    colors: { primary: "#2563EB", secondary: "#93C5FD" },
  },
  CAD: {
    label: "Kanadski dolar",
    colors: { primary: "#DC2626", secondary: "#FCA5A5" },
  },
  CZK: {
    label: "Češka kruna",
    colors: { primary: "#EA580C", secondary: "#FDBA74" },
  },
  DKK: {
    label: "Danska kruna",
    colors: { primary: "#0891B2", secondary: "#67E8F9" },
  },
  HUF: {
    label: "Mađarska forinta",
    colors: { primary: "#CA8A04", secondary: "#FDE047" },
  },
  JPY: {
    label: "Japanski jen",
    colors: { primary: "#DB2777", secondary: "#F9A8D4" },
  },
  NOK: {
    label: "Norveška kruna",
    colors: { primary: "#0F766E", secondary: "#5EEAD4" },
  },
  SEK: {
    label: "Švedska kruna",
    colors: { primary: "#0284C7", secondary: "#7DD3FC" },
  },
  CHF: {
    label: "Švicarski franak",
    colors: { primary: "#9333EA", secondary: "#D8B4FE" },
  },
  GBP: {
    label: "Britanska funta",
    colors: { primary: "#4F46E5", secondary: "#A5B4FC" },
  },
  USD: {
    label: "Američki dolar",
    colors: { primary: "#15803D", secondary: "#86EFAC" },
  },
  BAM: {
    label: "Bosanska marka",
    colors: { primary: "#16A34A", secondary: "#86EFAC" },
  },
  PLN: {
    label: "Poljski zlot",
    colors: { primary: "#7C3AED", secondary: "#C4B5FD" },
  },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export const BASE_CURRENCY = "EUR";

export interface CurrencyOption {
  value: string;
  label: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = Object.entries(
  CURRENCIES,
).map(([value, { label }]) => ({ value, label: `${label} (${value})` }));

export const CONVERSION_OPTIONS: CurrencyOption[] = [
  { value: BASE_CURRENCY, label: `Euro (${BASE_CURRENCY})` },
  ...CURRENCY_OPTIONS,
];

export const isCurrencyCode = (value: unknown): value is CurrencyCode =>
  typeof value === "string" && Object.hasOwn(CURRENCIES, value);

export const isConversionCurrency = (value: unknown): value is string =>
  value === BASE_CURRENCY || isCurrencyCode(value);
