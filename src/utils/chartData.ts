import {
  addPercentageChange,
  addPercentageFixed,
  sortData,
  type DataRow,
} from "./dataUtils";
import { BASE_DATA } from "./baseData";
import { isCurrencyCode, type CurrencyCode } from "../constants/currencies";
import { type ChartData } from "../types/chart";

export const pickRandomCurrency = (data: DataRow[]): CurrencyCode | null => {
  const currencies = [
    ...new Set(data.map((item) => item.valuta).filter(isCurrencyCode)),
  ];

  if (!currencies.length) return null;

  return currencies[Math.floor(Math.random() * currencies.length)];
};

const withPercentages = (
  data: DataRow[],
  currencies: readonly string[],
): DataRow[] => {
  let rows = data.filter((row) => currencies.includes(row.valuta));

  rows = addPercentageChange(rows, "number");
  rows = addPercentageFixed(rows, BASE_DATA, "number");

  return sortData(rows, "datum_primjene", "asc", false);
};

export const toSingleChartData = (
  data: DataRow[],
  currency: CurrencyCode,
): ChartData[] => withPercentages(data, [currency]) as ChartData[];

export const toMultiChartData = (
  data: DataRow[],
  currencies: readonly CurrencyCode[],
): ChartData[] => {
  const groupedData = new Map<string, ChartData>();

  for (const item of withPercentages(data, currencies)) {
    const dataChunk: ChartData = {
      datum_primjene: item.datum_primjene,
      [`${item.valuta}_srednji_tecaj`]: item.srednji_tecaj,
      [`${item.valuta}_postotak_od_pocetka`]: item.postotak_od_pocetka,
      [`${item.valuta}_postotak_od_prosle_liste`]:
        item.postotak_od_prosle_liste,
    };

    const existing = groupedData.get(item.datum_primjene);

    if (existing) Object.assign(existing, dataChunk);
    else groupedData.set(item.datum_primjene, dataChunk);
  }

  return [...groupedData.values()];
};
