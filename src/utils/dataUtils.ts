export type DataRow = Record<string, string>;

export type SortDirection = "asc" | "desc";

type PercentageFormat = "number" | "string";

const collator = new Intl.Collator("hr", {
  numeric: true,
  sensitivity: "base",
});

export const parseRate = (value: string | undefined): number =>
  Number((value ?? "").replace(",", "."));

export const sortData = <T extends DataRow>(
  data: T[],
  key: string,
  direction: SortDirection,
  isNumber: boolean,
): T[] => {
  const factor = direction === "asc" ? 1 : -1;

  return [...data].sort((a, b) => {
    if (!Object.hasOwn(a, key) || !Object.hasOwn(b, key)) return 0;

    const result = isNumber
      ? parseRate(a[key]) - parseRate(b[key])
      : collator.compare(a[key], b[key]);

    return factor * result;
  });
};

export const getSpecificItemList = <T extends DataRow>(
  data: T[],
  filterBy: keyof T,
  filterItem: readonly string[],
) => {
  return data.filter((item) => filterItem.includes(item[filterBy]));
};

export const getUniqueList = <T extends DataRow>(
  data: T[],
  groupBy: (keyof T)[],
) => {
  const map = new Map<string, T>();

  for (const item of data) {
    const year = item.datum_primjene.slice(0, 4);

    const key = [year, ...groupBy.map((k) => item[k])].join("|");
    const existing = map.get(key);

    if (!existing || item.datum_primjene < existing.datum_primjene) {
      map.set(key, item);
    }
  }

  return [...map.values()];
};

const formatPercentage = (value: number, format: PercentageFormat): string => {
  const rounded = Math.abs(value) < 0.005 ? 0 : value;
  const fixed = rounded.toFixed(2);

  return format === "number" ? fixed : fixed.replace(".", ",");
};

const percentageChange = (current: number, reference: number): number =>
  ((current - reference) / reference) * 100;

export const addPercentageChange = <T extends DataRow>(
  data: T[],
  dataType: PercentageFormat = "string",
): Array<T & { postotak_od_prosle_liste: string }> => {
  const prevRate: Record<string, number> = {};

  return data.map((item) => {
    const current = parseRate(item.kupovni_tecaj);
    const prev = prevRate[item.valuta];

    prevRate[item.valuta] = current;

    return {
      ...item,
      postotak_od_prosle_liste: formatPercentage(
        prev ? percentageChange(current, prev) : 0,
        dataType,
      ),
    };
  });
};

export const addPercentageFixed = <T extends DataRow>(
  data: T[],
  reference: DataRow[],
  dataType: PercentageFormat = "string",
): Array<T & { postotak_od_pocetka: string }> => {
  const firstRateMap: Record<string, number> = {};

  for (const item of reference) {
    firstRateMap[item.valuta] = parseRate(item.kupovni_tecaj);
  }

  return data.map((item) => {
    const firstRate = firstRateMap[item.valuta];

    return {
      ...item,
      postotak_od_pocetka: formatPercentage(
        firstRate
          ? percentageChange(parseRate(item.kupovni_tecaj), firstRate)
          : 0,
        dataType,
      ),
    };
  });
};
