import { type CurrencyCode } from "../constants/currencies";

export type Currency = CurrencyCode;

export type ChartData = {
  datum_primjene: string;
  [key: string]: string | number;
};
