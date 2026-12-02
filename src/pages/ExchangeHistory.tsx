import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";

import Container from "../components/layout/Container";

import List from "../components/common/List";
import {
  NOTE_LIABILITY,
  NOTE_NOT_FOR_NEW_CONTRACTS,
  NOTE_PURPOSE,
  NOTE_RATES_PER_EUR,
} from "../constants/notes";
import Select from "../components/common/Select";
import DatePicker from "../components/common/DatePicker";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import Table, { type TableHeader } from "../components/common/Table";
import StatusMessage from "../components/common/StatusMessage";
import Tabs from "../components/common/Tabs";

import { type ChartData, type Currency } from "../types/chart";
import { type HnbRate } from "../services/api/hnbApi";

import {
  addDays,
  compareDate,
  convertToDateString,
  parseISODate,
  toISODate,
} from "../utils/dateUtils";
import {
  sortData,
  getSpecificItemList,
  getUniqueList,
  addPercentageChange,
  addPercentageFixed,
} from "../utils/dataUtils";

import { useGetListings } from "../hooks/useGetListing";
import { useChartData } from "../hooks/useChartData";

import { BASE_DATA as baseData } from "../utils/baseData";
import { CURRENCY_OPTIONS, isCurrencyCode } from "../constants/currencies";

const NOTES = [
  NOTE_RATES_PER_EUR,
  NOTE_PURPOSE,
  NOTE_NOT_FOR_NEW_CONTRACTS,
  NOTE_LIABILITY,
  <>
    Za prikaz povijesti tečaja potrebno je odabrati dva datuma koja moraju biti
    udaljena najmanje <strong>2 dana</strong>.
  </>,
];

const HEADERS = [
  {
    title: "Država",
    value: "drzava",
    isNumber: false,
  },
  {
    title: "Valuta",
    value: "valuta",
    isNumber: false,
  },
  {
    title: "Broj tečajnice",
    value: "broj_tecajnice",
    isNumber: true,
  },
  {
    title: "Datum primjene",
    value: "datum_primjene",
    isNumber: false,
  },
  {
    title: "Kupovni tečaj",
    value: "kupovni_tecaj",
    isNumber: true,
  },
  {
    title: "Srednji tečaj",
    value: "srednji_tecaj",
    isNumber: true,
  },
  {
    title: "Prodajni tečaj",
    value: "prodajni_tecaj",
    isNumber: true,
  },
  {
    title: "Rast/pad tečaja kroz vrijeme",
    value: "postotak_od_prosle_liste",
    isNumber: true,
  },
  {
    title: "Rast/pad tečaja od uvođenja EUR",
    value: "postotak_od_pocetka",
    isNumber: true,
  },
] as const satisfies readonly TableHeader[];

const SORTABLE_KEYS = ["drzava", "valuta", "broj_tecajnice"] as const;

const ROW_KEYS = ["valuta", "datum_primjene", "broj_tecajnice"] as const;

type ViewMode = "table" | "chart";

// Recharts is only needed once the chart tab is opened.
const Chart = lazy(() => import("../components/common/Chart"));

const MIN_DATE = new Date(2023, 0, 1);

/** Both dates must be at least this many days apart. */
const MIN_RANGE_DAYS = 2;

const DEFAULT_RANGE_DAYS = 2;

interface HistoryQuery {
  currencies: Currency[];
  fromDate: Date;
  toDate: Date;
  view: ViewMode;
}

const getViewMode = (value: string | null): ViewMode =>
  value === "chart" ? "chart" : "table";

const parseCurrencies = (value: string | null): Currency[] => {
  if (!value) return [];

  // Older links encoded the JSON twice, so fall back to decoding once more.
  for (const candidate of [value, safeDecode(value)]) {
    try {
      const parsed: unknown = JSON.parse(candidate);

      // Ignore anything that is not a known currency code, so a hand-edited
      // URL such as ?valuta=["XYZ"] cannot crash the chart.
      if (Array.isArray(parsed)) return parsed.filter(isCurrencyCode);
    } catch {
      // Try the next candidate.
    }
  }

  return [];
};

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const isBefore = (first: Date, second: Date) =>
  compareDate("day", first, second, "less");

const isAfter = (first: Date, second: Date) =>
  compareDate("day", first, second, "greater");

/** Reads the query string and normalises it into a valid range. */
const parseHistoryQuery = (
  searchParams: URLSearchParams,
  today: Date,
): HistoryQuery => {
  let toDate = parseISODate(searchParams.get("datum_primjene_do")) ?? today;
  if (isAfter(toDate, today)) toDate = today;
  if (isBefore(toDate, addDays(MIN_DATE, MIN_RANGE_DAYS)))
    toDate = addDays(MIN_DATE, MIN_RANGE_DAYS);

  let fromDate =
    parseISODate(searchParams.get("datum_primjene_od")) ??
    addDays(toDate, -DEFAULT_RANGE_DAYS);
  if (isAfter(fromDate, addDays(toDate, -MIN_RANGE_DAYS)))
    fromDate = addDays(toDate, -MIN_RANGE_DAYS);
  if (isBefore(fromDate, MIN_DATE)) fromDate = MIN_DATE;

  return {
    currencies: parseCurrencies(searchParams.get("valuta")),
    fromDate,
    toDate,
    view: getViewMode(searchParams.get("prikaz")),
  };
};

const createHistoryParams = ({
  currencies,
  fromDate,
  toDate,
  view,
}: HistoryQuery) =>
  new URLSearchParams({
    // URLSearchParams already encodes values; encoding twice made the URLs
    // unreadable (%255B%2522AUD…).
    valuta: JSON.stringify(currencies),
    datum_primjene_od: toISODate(fromDate),
    datum_primjene_do: toISODate(toDate),
    prikaz: view,
  });

const buildTableData = (rows: HnbRate[]): HnbRate[] => {
  let tableData = getUniqueList(rows, ["broj_tecajnice", "valuta"]);

  tableData = addPercentageChange(tableData);
  tableData = addPercentageFixed(tableData, baseData);

  // Newest list first.
  tableData = sortData(tableData, "broj_tecajnice", "desc", true);

  return sortData(tableData, "datum_primjene", "desc", false);
};

const ExchangeHistory: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const today = useMemo(() => new Date(), []);

  // The URL holds the submitted query; the form holds the draft.
  const query = useMemo(
    () => parseHistoryQuery(searchParams, today),
    [searchParams, today],
  );

  const queryKey = [
    query.currencies.join(","),
    toISODate(query.fromDate),
    toISODate(query.toDate),
  ].join("|");

  const [selectedCurrency, setSelectedCurrency] = useState<Currency[]>(
    query.currencies,
  );
  const [fromDate, setFromDate] = useState<Date>(query.fromDate);
  const [toDate, setToDate] = useState<Date>(query.toDate);
  const [syncedQueryKey, setSyncedQueryKey] = useState(queryKey);
  const [currencyError, setCurrencyError] = useState<string | null>(null);
  const [response, setResponse] = useState<HnbRate[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const currencySelectRef = useRef<HTMLDivElement>(null);

  // Reset the form when the URL changes (back/forward, links).
  if (syncedQueryKey !== queryKey) {
    setSyncedQueryKey(queryKey);
    setSelectedCurrency(query.currencies);
    setFromDate(query.fromDate);
    setToDate(query.toDate);
  }

  const { convertToChartData } = useChartData();
  const { getCurrencyHistory, loading, error } = useGetListings();

  const hasQuery = query.currencies.length > 0;

  const fromKey = toISODate(query.fromDate);
  const toKey = toISODate(query.toDate);

  // The response covers every currency, so only the dates (not the view or
  // the currency selection) decide whether a new request is needed.
  const loadData = useCallback(async () => {
    if (!hasQuery) {
      setResponse([]);
      return;
    }

    const result = await getCurrencyHistory(fromKey, toKey);

    // null means a newer request is in flight; let it update the state.
    if (result) setResponse(result);
  }, [hasQuery, fromKey, toKey, getCurrencyHistory]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredData = useMemo(
    () => getSpecificItemList(response, "valuta", query.currencies),
    [response, query.currencies],
  );

  const tableData = useMemo(() => buildTableData(filteredData), [filteredData]);

  const chartData = useMemo(
    () =>
      convertToChartData(filteredData, query.currencies, true) as ChartData[],
    [convertToChartData, filteredData, query.currencies],
  );

  // Each picker's limits keep the range at least MIN_RANGE_DAYS long.
  const fromMax = useMemo(() => addDays(toDate, -MIN_RANGE_DAYS), [toDate]);
  const toMin = useMemo(() => addDays(fromDate, MIN_RANGE_DAYS), [fromDate]);

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();

      if (!selectedCurrency.length) {
        setCurrencyError("Odaberite barem jednu valutu.");
        currencySelectRef.current?.focus();
        return;
      }

      const nextParams = createHistoryParams({
        currencies: selectedCurrency,
        fromDate,
        toDate,
        view: query.view,
      });

      if (nextParams.toString() === searchParams.toString()) return;

      setSearchParams(nextParams);
    },
    [
      selectedCurrency,
      fromDate,
      toDate,
      query.view,
      searchParams,
      setSearchParams,
    ],
  );

  const handleCurrencyChange = useCallback((value: string) => {
    if (!isCurrencyCode(value)) return;

    setCurrencyError(null);
    setSelectedCurrency((prevState) =>
      prevState.includes(value)
        ? prevState.filter((curr) => curr !== value)
        : [...prevState, value],
    );
  }, []);

  const handleExport = useCallback(async () => {
    if (!tableData.length) return;

    setIsExporting(true);

    try {
      // SheetJS is ~400 kB, so only download it when someone exports.
      const XLSX = await import("xlsx");

      const exportHeaders = HEADERS.map((header) => header.title);

      const rows = tableData.map((item) => [
        item.drzava,
        item.valuta,
        item.broj_tecajnice,
        item.datum_primjene,
        item.kupovni_tecaj,
        item.srednji_tecaj,
        item.prodajni_tecaj,
        `${item.postotak_od_prosle_liste}%`,
        `${item.postotak_od_pocetka}%`,
      ]);
      const excelData = [exportHeaders, ...rows];

      const columnWidths = exportHeaders.map((_, columnIndex) => ({
        wch:
          Math.max(
            ...excelData.map((row) => String(row[columnIndex] ?? "").length),
          ) + 2,
      }));

      const worksheet = XLSX.utils.aoa_to_sheet(excelData);

      worksheet["!autofilter"] = {
        ref: `A1:I${tableData.length + 1}`,
      };

      worksheet["!cols"] = columnWidths;

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Izvještaj");

      XLSX.writeFile(
        workbook,
        `Izvjestaj_tecajeva_${toISODate(query.fromDate)}_${toISODate(query.toDate)}.xlsx`,
      );
    } finally {
      setIsExporting(false);
    }
  }, [tableData, query.fromDate, query.toDate]);

  const handleDisplayChange = useCallback(
    (view: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("prikaz", getViewMode(view));

          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const renderResults = () => {
    if (!hasQuery)
      return (
        <StatusMessage>
          Odaberite barem jednu valutu i razdoblje te pritisnite „Prikaži”.
        </StatusMessage>
      );

    if (loading) return <Loader label="Učitavanje povijesti tečaja…" />;

    if (error)
      return (
        <StatusMessage variant="error" onRetry={loadData}>
          {error}
        </StatusMessage>
      );

    if (!tableData.length)
      return (
        <StatusMessage>
          Za odabrano razdoblje nema podataka. Pokušajte s drugim datumima.
        </StatusMessage>
      );

    return (
      <Tabs
        value={query.view}
        onChange={handleDisplayChange}
        label="Prikaz podataka"
        actionButton={
          <Button
            variant="primary"
            type="button"
            onClick={handleExport}
            className="md:max-w-fit max-w-none justify-center w-full"
            disabled={isExporting}
            aria-busy={isExporting}
          >
            {isExporting ? "Priprema datoteke…" : "Preuzmi Excel datoteku"}
          </Button>
        }
        tabs={[
          {
            value: "table",
            label: "Tablica",
            content: (
              <Table
                headers={HEADERS}
                data={tableData}
                caption={`Povijest tečaja (${query.currencies.join(", ")}) od ${convertToDateString(query.fromDate, "DD.MM.YYYY")} do ${convertToDateString(query.toDate, "DD.MM.YYYY")}`}
                rowKeys={ROW_KEYS}
                sortable
                sortableKeys={SORTABLE_KEYS}
              />
            ),
          },
          {
            value: "chart",
            label: "Grafikon",
            content: (
              <div className="md:h-120 h-200 w-full">
                <Suspense fallback={<Loader label="Učitavanje grafikona…" />}>
                  <Chart
                    chartData={chartData}
                    currency={query.currencies}
                    multiple
                  />
                </Suspense>
              </div>
            ),
          },
        ]}
      />
    );
  };

  return (
    <>
      <Container spacing="medium">
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-800">
          Povijest tečaja
        </h1>

        <p className="text-lg text-gray-800 max-w-5xl">
          Istražite kako su se tečajevi mijenjali kroz vrijeme. Naša arhiva
          sadrži sve povijesne podatke HNB-a, što vam omogućuje da prepoznate
          trendove i donesete bolje odluke za buduće transakcije.
        </p>
      </Container>
      <Container hasBackground spacing="medium">
        <h2 className="text-xl font-bold text-red-600">Napomena</h2>

        <List content={NOTES} listType="decimal" />

        <form
          className="w-full md:max-w-6/12 flex flex-col gap-6 mt-10"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="flex flex-col gap-2">
            <span
              id="currencySelect-label"
              className="text-lg text-red-600 font-bold"
            >
              Valute
            </span>

            <Select
              ref={currencySelectRef}
              options={CURRENCY_OPTIONS}
              value={selectedCurrency}
              placeholder="Odaberi valute…"
              onChange={handleCurrencyChange}
              id="currencySelect"
              labelId="currencySelect-label"
              errorId={currencyError ? "currencySelect-error" : undefined}
              multiple
            />

            {currencyError && (
              <p
                id="currencySelect-error"
                role="alert"
                className="text-red-700 font-semibold"
              >
                {currencyError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 items-start">
            <label
              htmlFor="fromDate"
              className="text-lg text-red-600 font-bold"
            >
              Datum primjene od
            </label>
            <DatePicker
              value={fromDate}
              onChange={setFromDate}
              min={MIN_DATE}
              max={fromMax}
              id="fromDate"
            />
          </div>

          <div className="flex flex-col gap-2 items-start">
            <label htmlFor="toDate" className="text-lg text-red-600 font-bold">
              Datum primjene do
            </label>
            <DatePicker
              value={toDate}
              onChange={setToDate}
              min={toMin}
              max={today}
              id="toDate"
            />
          </div>

          <Button type="submit" className="self-end" variant="primary">
            Prikaži
          </Button>
        </form>
      </Container>
      <Container spacing="medium" aria-busy={loading}>
        <h2 className="text-3xl text-gray-800 mb-6">Prikaz povijesti tečaja</h2>

        {renderResults()}
      </Container>
    </>
  );
};

export default ExchangeHistory;
