import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useRef,
} from "react";

import Hero from "../components/layout/Hero";
import Container from "../components/layout/Container";

import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import StatusMessage from "../components/common/StatusMessage";

import { type ChartData, type Currency } from "../types/chart";

import { useGetListings } from "../hooks/useGetListing";
import { useChartData } from "../hooks/useChartData";

import { addDays, toISODate } from "../utils/dateUtils";
import {
  buildConversionUrl,
  buildDefaultHistoryUrl,
  buildRatesUrl,
} from "../utils/routes";

import { USE_MOCK_DATA } from "../services/api/hnbApi";
import { CURRENCIES, isCurrencyCode } from "../constants/currencies";

const Chart = lazy(() => import("../components/common/Chart"));

const CHART_PERIOD_DAYS = 60;

const WIDE_SCREEN_QUERY = "(min-width: 1280px)";

const Home: React.FC = () => {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [currency, setCurrency] = useState<Currency>();

  const nextSectionRef = useRef<HTMLHeadingElement>(null);
  const hasRequestedChart = useRef(false);

  const { getCurrencyHistory, loading, error } = useGetListings();
  const { getCurrency, convertToChartData } = useChartData();

  const fetchData = useCallback(async () => {
    const toDate = new Date();
    const fromDate = addDays(toDate, -CHART_PERIOD_DAYS);

    const historyList = await getCurrencyHistory(
      toISODate(fromDate),
      toISODate(toDate),
    );

    if (!historyList?.length) return;

    const curr = getCurrency(historyList);

    if (!isCurrencyCode(curr)) return;

    setCurrency(curr);
    setChartData(convertToChartData(historyList, curr) as ChartData[]);
  }, [getCurrencyHistory, getCurrency, convertToChartData]);

  const handleHeroButtonClick = useCallback(() => {
    const target = nextSectionRef.current;

    if (!target) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    target.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(WIDE_SCREEN_QUERY);

    const loadChartOnce = () => {
      if (hasRequestedChart.current || !mediaQuery.matches) return;

      hasRequestedChart.current = true;
      void fetchData();
    };

    loadChartOnce();
    mediaQuery.addEventListener("change", loadChartOnce);

    return () => {
      mediaQuery.removeEventListener("change", loadChartOnce);
      hasRequestedChart.current = false;
    };
  }, [fetchData]);

  const renderChart = () => {
    if (loading) return <Loader label="Učitavanje grafikona…" />;

    if (error)
      return (
        <StatusMessage variant="error" onRetry={fetchData}>
          {error}
        </StatusMessage>
      );

    if (!currency) return null;

    return (
      <figure className="flex h-full w-full flex-col gap-2">
        <figcaption className="text-lg font-semibold text-gray-800">
          Kretanje tečaja: {CURRENCIES[currency].label} ({currency}),
          posljednjih {CHART_PERIOD_DAYS} dana
        </figcaption>
        <div className="min-h-0 flex-1">
          <Suspense fallback={<Loader label="Učitavanje grafikona…" />}>
            <Chart chartData={chartData} currency={currency} />
          </Suspense>
        </div>
        {USE_MOCK_DATA && (
          <small>
            Ovaj graf koristi testne podatke te će biti ažuriran za prikaz
            stvarnih podataka
          </small>
        )}
      </figure>
    );
  };

  return (
    <>
      <title>HNB tečajne liste</title>
      <Hero className="relative overflow-hidden before:absolute before:inset-[-500px] before:bg-[url(/bg.webp)] before:bg-[length:600px_500px] before:bg-[position:10px_20px] before:z-[-10] before:-rotate-45 bg-gradient-to-br from-transparent to-white to-65%">
        <div className="grid gap-4">
          <h1 className="text-5xl md:text-6xl font-semibold text-gray-800 text-balance">
            Provjera tečaja u stvarnom vremenu
          </h1>
          <p className="text-xl text-gray-800">
            Svi službeni tečajevi Hrvatske narodne banke na jednom mjestu
          </p>

          <Button
            type="button"
            variant="primary"
            className="mt-6"
            onClick={handleHeroButtonClick}
          >
            Saznajte više
          </Button>
        </div>
        <div className="hidden relative xl:flex xl:flex-col w-[50%] h-[440px]">
          {renderChart()}
        </div>
      </Hero>
      <Container spacing="big" hasBackground>
        <h2
          ref={nextSectionRef}
          tabIndex={-1}
          className="scroll-mt-32 text-3xl text-gray-800 font-semibold outline-none"
        >
          Konverzija valuta
        </h2>

        <p className="text-lg text-gray-800 max-w-5xl">
          Brzo i jednostavno pretvorite iznos iz jedne valute u drugu uz pomoć
          aktualnih podataka o srednjim tečajevima HNB-a. Odaberite valute,
          unesite iznos i odmah saznajte njegovu vrijednost u odabranoj valuti.
        </p>

        <Button to={buildConversionUrl()} variant="primary" className="mt-5">
          Konvertiraj valutu
        </Button>
      </Container>
      <Container spacing="big">
        <h2 className="text-3xl text-gray-800 font-semibold">
          Provjera tečaja
        </h2>

        <p className="text-lg text-gray-800 max-w-5xl">
          Pratite najnovije tečajeve iz prve ruke. Naša tečajna lista ažurira se
          redovito, pa uvijek znate po kojem tečaju mijenjate valutu. Donosite
          financijske odluke s pouzdanjem.
        </p>

        <Button to={buildRatesUrl()} variant="primary" className="mt-5">
          Provjerite današnji tečaj
        </Button>
      </Container>
      <Container spacing="big" hasBackground>
        <h2 className="text-3xl text-gray-800 font-semibold">
          Pogledajte kretanje tečaja kroz vrijeme
        </h2>

        <p className="text-lg text-gray-800 max-w-5xl">
          Istražite kako su se tečajevi mijenjali kroz vrijeme. Pratite
          trendove, uspoređujte razdoblja i donosite informirane odluke za
          buduće transakcije.
        </p>

        <Button
          to={buildDefaultHistoryUrl()}
          variant="primary"
          className="mt-5"
        >
          Pogledajte povijest tečajeva
        </Button>
      </Container>
    </>
  );
};

export default Home;
