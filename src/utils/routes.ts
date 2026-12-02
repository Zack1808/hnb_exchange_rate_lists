import { addDays, toISODate } from "./dateUtils";

export const ROUTES = {
  home: "/",
  rates: "/tecaj",
  history: "/povijest",
  conversion: "/konverzija_tecaja",
} as const;

export type HistoryView = "table" | "chart";

export interface HistoryLinkOptions {
  currencies: readonly string[];
  fromDate: Date;
  toDate: Date;
  view?: HistoryView;
}

export const createHistoryParams = ({
  currencies,
  fromDate,
  toDate,
  view = "table",
}: HistoryLinkOptions) =>
  new URLSearchParams({
    valuta: JSON.stringify(currencies),
    datum_primjene_od: toISODate(fromDate),
    datum_primjene_do: toISODate(toDate),
    prikaz: view,
  });

export const buildRatesUrl = (date: Date = new Date()) =>
  `${ROUTES.rates}?${new URLSearchParams({ datum_primjene: toISODate(date) })}`;

export const buildHistoryUrl = (options: HistoryLinkOptions) =>
  `${ROUTES.history}?${createHistoryParams(options)}`;

export const buildConversionUrl = ({
  from = "EUR",
  to = "AUD",
  amount = "1",
}: { from?: string; to?: string; amount?: string } = {}) =>
  `${ROUTES.conversion}?${new URLSearchParams({
    valuta_iz: from,
    iznos: amount,
    valuta_u: to,
  })}`;

export const buildDefaultHistoryUrl = (today: Date = new Date()) =>
  buildHistoryUrl({
    currencies: ["AUD"],
    fromDate: addDays(today, -2),
    toDate: today,
  });
