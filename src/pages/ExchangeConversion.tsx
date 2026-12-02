import React, {
  useState,
  useEffect,
  useCallback,
  useId,
  useMemo,
  useRef,
} from "react";
import { FaExchangeAlt } from "react-icons/fa";
import { useSearchParams } from "react-router-dom";

import Container from "../components/layout/Container";

import List from "../components/common/List";
import {
  NOTE_LIABILITY,
  NOTE_NOT_FOR_NEW_CONTRACTS,
  NOTE_PURPOSE,
} from "../constants/notes";
import Select from "../components/common/Select";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Table, { type TableHeader } from "../components/common/Table";
import StatusMessage from "../components/common/StatusMessage";
import Loader from "../components/common/Loader";

import { useGetListings } from "../hooks/useGetListing";

import { formatISODate, toISODate } from "../utils/dateUtils";
import { parseRate } from "../utils/dataUtils";

import { USE_MOCK_DATA, type HnbRate } from "../services/api/hnbApi";
import {
  BASE_CURRENCY,
  CONVERSION_OPTIONS,
  isConversionCurrency,
} from "../constants/currencies";

const NOTES = [
  NOTE_PURPOSE,
  NOTE_NOT_FOR_NEW_CONTRACTS,
  NOTE_LIABILITY,
  <>
    Izračun konverzije temelji se na srednjim tečajevima HNB-a i{" "}
    <strong>informativnog</strong> je karaktera.
  </>,
  "Odabirom početne i ciljne valute i unosom iznosa možete provjeriti iznos u ciljanoj valuti.",
];

const HEADERS = [
  {
    title: "Valuta",
    value: "valuta",
    isNumber: false,
  },
  {
    title: "Država",
    value: "drzava",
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
] as const satisfies readonly TableHeader[];

const KEYS = ["valuta", "drzava"] as const;

const DEFAULT_FROM = BASE_CURRENCY;
const DEFAULT_TO = "AUD";
const DEFAULT_AMOUNT = "1";

const AMOUNT_URL_DELAY_MS = 300;

const AMOUNT_PATTERN = /^\d*[.,]?\d*$/;

const parseAmount = (value: string): number =>
  value.trim() === "" ? Number.NaN : Number(value.replace(",", "."));

const amountFormatter = new Intl.NumberFormat("hr-HR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

const rateFormatter = new Intl.NumberFormat("hr-HR", {
  maximumFractionDigits: 6,
});

const getRatePerEuro = (currency: string, rates: HnbRate[]): number => {
  if (currency === BASE_CURRENCY) return 1;

  return parseRate(
    rates.find((rate) => rate.valuta === currency)?.srednji_tecaj,
  );
};

const convertCurrency = (
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: HnbRate[],
): number | null => {
  if (!Number.isFinite(amount)) return null;
  if (fromCurrency === toCurrency) return amount;

  const fromRate = getRatePerEuro(fromCurrency, rates);
  const toRate = getRatePerEuro(toCurrency, rates);

  if (!fromRate || !toRate) return null;

  return (amount / fromRate) * toRate;
};

const ExchangeConversion: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const id = useId();
  const amountId = `${id}-amount`;
  const resultId = `${id}-result`;
  const fromLegendId = `${id}-from`;
  const toLegendId = `${id}-to`;

  const fromParam = searchParams.get("valuta_iz");
  const toParam = searchParams.get("valuta_u");
  const fromCurr = isConversionCurrency(fromParam) ? fromParam : DEFAULT_FROM;
  const toCurr = isConversionCurrency(toParam) ? toParam : DEFAULT_TO;
  const amountParam = searchParams.get("iznos");
  const amountFromUrl =
    amountParam !== null && AMOUNT_PATTERN.test(amountParam)
      ? amountParam
      : DEFAULT_AMOUNT;

  const [fromValue, setFromValue] = useState(amountFromUrl);
  const lastWrittenAmount = useRef(amountFromUrl);

  const [data, setData] = useState<HnbRate[]>([]);

  const { getListing, loading, error } = useGetListings();

  const updateParams = useCallback(
    (changes: Record<string, string>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          for (const [key, value] of Object.entries(changes)) {
            next.set(key, value);
          }

          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const toValue = useMemo(
    () => convertCurrency(parseAmount(fromValue), fromCurr, toCurr, data),
    [fromValue, fromCurr, toCurr, data],
  );

  const switchCurrencies = useCallback(() => {
    updateParams({ valuta_iz: toCurr, valuta_u: fromCurr });
  }, [fromCurr, toCurr, updateParams]);

  const handleValueChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value.replace(/\s/g, "");

      if (AMOUNT_PATTERN.test(value)) setFromValue(value);
    },
    [],
  );

  useEffect(() => {
    if (amountFromUrl !== lastWrittenAmount.current) {
      lastWrittenAmount.current = amountFromUrl;
      setFromValue(amountFromUrl);
    }
  }, [amountFromUrl]);

  useEffect(() => {
    if (fromValue === lastWrittenAmount.current) return;

    const timer = window.setTimeout(() => {
      lastWrittenAmount.current = fromValue;
      updateParams({ iznos: fromValue });
    }, AMOUNT_URL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [fromValue, updateParams]);

  const loadData = useCallback(async () => {
    const result = await getListing(toISODate(new Date()));

    if (result) setData(result);
  }, [getListing]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const rateSummary = useMemo(() => {
    if (!data.length || fromCurr === toCurr) return null;

    const rate = convertCurrency(1, fromCurr, toCurr, data);

    return rate === null
      ? null
      : `1 ${fromCurr} = ${rateFormatter.format(rate)} ${toCurr}`;
  }, [data, fromCurr, toCurr]);

  const renderResult = () => {
    if (loading) return "…";
    if (toValue === null) return "–";

    return `${amountFormatter.format(toValue)} ${toCurr}`;
  };

  const renderRates = () => {
    if (loading) return <Loader label="Učitavanje tečajne liste…" />;

    if (error)
      return (
        <StatusMessage variant="error" onRetry={loadData}>
          {error}
        </StatusMessage>
      );

    if (!data.length)
      return (
        <StatusMessage>Današnja tečajna lista još nije dostupna.</StatusMessage>
      );

    return (
      <>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-xl text-gray-800">
          <dt className="font-bold">Broj tečajnice:</dt>
          <dd>{data[0].broj_tecajnice}</dd>
          <dt className="font-bold">Datum primjene:</dt>
          <dd>{formatISODate(data[0].datum_primjene)}</dd>
        </dl>

        {USE_MOCK_DATA && (
          <small>
            Ova tablica koristi testne podatke te će biti ažurirana za prikaz
            stvarnih podataka
          </small>
        )}
        <Table
          headers={HEADERS}
          data={data}
          caption="Današnja tečajna lista HNB-a"
          filterable
          filterableKeys={KEYS}
        />
      </>
    );
  };

  const amountIsInvalid =
    fromValue !== "" && !Number.isFinite(parseAmount(fromValue));

  return (
    <>
      <title>Konverzija valuta | HNB tečajne liste</title>
      <Container spacing="medium">
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-800">
          Konverzija valuta
        </h1>

        <p className="text-lg text-gray-800 max-w-5xl">
          Konverzija valuta temelji se na službenim podacima Hrvatske narodne
          banke (HNB). Tečajevi se koriste kao referentne vrijednosti za izračun
          konverzije i informativnog su karaktera. Za točan izračun uvijek
          provjerite aktualne podatke i primjenjive uvjete svoje banke ili
          pružatelja usluge.
        </p>
      </Container>
      <Container hasBackground spacing="medium">
        <h2 className="text-xl font-bold text-red-700">Napomena</h2>

        <List content={NOTES} listType="decimal" />

        <form
          className="w-full md:max-w-3xl flex items-stretch md:items-end justify-center gap-4 mt-10 md:flex-row flex-col"
          onSubmit={(event) => event.preventDefault()}
        >
          <fieldset className="w-full flex flex-col gap-2">
            <legend
              id={fromLegendId}
              className="mb-2 text-lg text-red-700 font-bold"
            >
              Iz valute
            </legend>
            <Select
              labelId={fromLegendId}
              options={CONVERSION_OPTIONS}
              value={fromCurr}
              onChange={(value) => updateParams({ valuta_iz: value })}
            />
            <label htmlFor={amountId} className="font-semibold text-gray-800">
              Iznos
            </label>
            <Input
              id={amountId}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              enterKeyHint="done"
              value={fromValue}
              onChange={handleValueChange}
              aria-invalid={amountIsInvalid || undefined}
            />
          </fieldset>
          <Button
            variant="primary"
            type="button"
            onClick={switchCurrencies}
            className="self-center md:mb-1 min-h-11"
            aria-label="Zamijeni valute"
          >
            <FaExchangeAlt aria-hidden="true" />
          </Button>
          <fieldset className="w-full flex flex-col gap-2">
            <legend
              id={toLegendId}
              className="mb-2 text-lg text-red-700 font-bold"
            >
              U valutu
            </legend>
            <Select
              labelId={toLegendId}
              options={CONVERSION_OPTIONS}
              value={toCurr}
              onChange={(value) => updateParams({ valuta_u: value })}
            />
            <label htmlFor={resultId} className="font-semibold text-gray-800">
              Preračunati iznos
            </label>
            <output
              id={resultId}
              htmlFor={amountId}
              className="flex min-h-11 w-full items-center rounded-sm border border-gray-400 bg-gray-100 p-2 text-lg font-semibold tabular-nums"
            >
              {renderResult()}
            </output>
          </fieldset>
        </form>

        {rateSummary && (
          <p className="text-gray-800">
            Tečaj korišten za izračun:{" "}
            <strong className="tabular-nums">{rateSummary}</strong>
          </p>
        )}
      </Container>
      <Container spacing="medium" aria-busy={loading}>
        <h2 className="text-3xl text-gray-800 mb-6">Prikaz današnjeg tečaja</h2>

        {renderRates()}
      </Container>
    </>
  );
};

export default ExchangeConversion;
