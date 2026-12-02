import React, { useCallback, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import Container from "../components/layout/Container";

import List from "../components/common/List";
import {
  NOTE_LIABILITY,
  NOTE_NOT_FOR_NEW_CONTRACTS,
  NOTE_PURPOSE,
  NOTE_RATES_PER_EUR,
} from "../constants/notes";
import DatePicker from "../components/common/DatePicker";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import Table, {
  type LinkColumn,
  type TableHeader,
} from "../components/common/Table";
import StatusMessage from "../components/common/StatusMessage";

import { useGetListings } from "../hooks/useGetListing";

import {
  compareDate,
  convertToDateString,
  formatISODate,
  parseISODate,
  toISODate,
} from "../utils/dateUtils";

import { USE_MOCK_DATA, type HnbRate } from "../services/api/hnbApi";

const NOTES = [
  NOTE_RATES_PER_EUR,
  NOTE_PURPOSE,
  NOTE_NOT_FOR_NEW_CONTRACTS,
  NOTE_LIABILITY,
  "Pritiskom na valutu u tablici možete provjeriti povijest tečaja odabrane valute.",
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
    title: "Država ISO",
    value: "drzava_iso",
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
    title: "Šifra valute",
    value: "sifra_valute",
    isNumber: true,
  },
] as const satisfies readonly TableHeader[];

const FILTERABLE_KEYS = [
  "drzava",
  "drzava_iso",
  "sifra_valute",
  "valuta",
] as const;

const MIN_DATE = new Date(2023, 0, 1);

/** Reads `?datum_primjene=` and falls back to today for missing/invalid values. */
const getAppliedDate = (value: string | null, today: Date): Date => {
  const date = parseISODate(value);

  if (
    !date ||
    compareDate("day", date, MIN_DATE, "less") ||
    compareDate("day", date, today, "greater")
  ) {
    return today;
  }

  return date;
};

const ExchangeRate: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Stable for the lifetime of the page so memoised children don't re-render.
  const today = useMemo(() => new Date(), []);

  // The URL is the single source of truth for the list being shown; the
  // date picker only holds the (possibly not yet submitted) selection.
  const appliedDateKey = toISODate(
    getAppliedDate(searchParams.get("datum_primjene"), today),
  );
  const appliedDate = useMemo(
    () => parseISODate(appliedDateKey) ?? today,
    [appliedDateKey, today],
  );

  const [date, setDate] = useState<Date>(appliedDate);
  const [syncedDateKey, setSyncedDateKey] = useState(appliedDateKey);
  const [data, setData] = useState<HnbRate[]>([]);

  // Keep the picker in sync when the URL changes (back/forward, nav links).
  if (syncedDateKey !== appliedDateKey) {
    setSyncedDateKey(appliedDateKey);
    setDate(appliedDate);
  }

  const { getListing, loading, error } = useGetListings();

  const linkCols = useMemo<LinkColumn[]>(
    () => [
      {
        targetCol: "valuta",
        startLink: "/povijest?",
        selectedDate: appliedDate,
      },
    ],
    [appliedDate],
  );

  const loadData = useCallback(async () => {
    const newData = await getListing(appliedDateKey);

    if (newData) setData(newData);
  }, [getListing, appliedDateKey]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const selectedDate = toISODate(date);

      // Only request a new list when the date actually changed; updating
      // the URL triggers the fetch above.
      if (selectedDate === appliedDateKey) return;

      setSearchParams({ datum_primjene: selectedDate });
    },
    [date, appliedDateKey, setSearchParams],
  );

  const renderResults = () => {
    if (loading) return <Loader label="Učitavanje tečajne liste…" />;

    if (error)
      return (
        <StatusMessage variant="error" onRetry={loadData}>
          {error}
        </StatusMessage>
      );

    if (!data.length)
      return (
        <StatusMessage>
          Za {convertToDateString(appliedDate, "DD.MM.YYYY")} nema objavljene
          tečajne liste. Odaberite drugi datum.
        </StatusMessage>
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
          caption={`Tečajna lista HNB-a za ${formatISODate(data[0].datum_primjene)}`}
          sortable
          filterable
          filterableKeys={FILTERABLE_KEYS}
          linkCols={linkCols}
        />
      </>
    );
  };

  return (
    <>
      <Container spacing="medium">
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-800">
          Provjera tečajne liste
        </h1>

        <p className="text-lg text-gray-800 max-w-5xl">
          Pogledajte trenutne tečajeve i isplanirajte svoje sljedeće valutno
          poslovanje unaprijed. Naša lista ažurira se redovno izravno iz HNB-a,
          tako da uvijek imate pristup najsvježijim podacima. Donosite odluke s
          potpunim uvjerenjem i iskoristite povoljne trenutke na tržištu.
        </p>
      </Container>
      <Container hasBackground spacing="medium">
        <h2 className="text-xl font-bold text-red-600">Napomena</h2>

        <List content={NOTES} listType="decimal" />

        <form
          className="w-full sm:w-xl flex flex-col gap-3 mt-6"
          onSubmit={handleSubmit}
        >
          <label
            htmlFor="datepicker"
            className="text-lg text-red-600 font-bold"
          >
            Datum primjene
          </label>
          <div className="flex gap-3 w-full sm:flex-row flex-col">
            <DatePicker
              value={date}
              onChange={setDate}
              min={MIN_DATE}
              max={today}
              id="datepicker"
            />
            <Button
              type="submit"
              variant="primary"
              className="max-w-none justify-center"
            >
              Prikaži listu
            </Button>
          </div>
        </form>
      </Container>
      <Container spacing="medium" aria-busy={loading}>
        <h2 className="text-3xl text-gray-800 mb-6">Prikaz tečaja</h2>

        {renderResults()}
      </Container>
    </>
  );
};

export default ExchangeRate;
