import { useState, useCallback, useEffect, useRef } from "react";

import { hnbApi, type HnbRate } from "../services/api/hnbApi";

type CurrencyData = HnbRate;

type ListingResult = Promise<CurrencyData[] | null>;

interface UseGetListingReturnProps {
  loading: boolean;
  error: string | null;
  getCurrencyHistory: (fromDate: string, toDate: string) => ListingResult;
  getListing: (date: string) => ListingResult;
}

const DEFAULT_ERROR_MESSAGE =
  "Nešto je pošlo po zlu tijekom dohvaćanja podataka. Molimo pokušajte ponovno ili kasnije.";

const OFFLINE_ERROR_MESSAGE =
  "Niste povezani s internetom. Provjerite vezu i pokušajte ponovno.";

const getErrorMessage = (): string =>
  typeof navigator !== "undefined" && !navigator.onLine
    ? OFFLINE_ERROR_MESSAGE
    : DEFAULT_ERROR_MESSAGE;

export const useGetListings = (): UseGetListingReturnProps => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const latestRequestId = useRef(0);

  useEffect(() => {
    const requestIds = latestRequestId;

    return () => {
      requestIds.current += 1;
      setLoading(false);
    };
  }, []);

  const executeRequest = useCallback(
    async (request: () => Promise<CurrencyData[]>): ListingResult => {
      const requestId = ++latestRequestId.current;
      const isLatest = () => requestId === latestRequestId.current;

      setLoading(true);
      setError(null);

      try {
        const result = await request();

        return isLatest() ? result : null;
      } catch (requestError: unknown) {
        if (!isLatest()) return null;

        console.error(requestError);
        setError(getErrorMessage());

        return [];
      } finally {
        if (isLatest()) setLoading(false);
      }
    },
    [],
  );

  const getListing = useCallback(
    (date: string) => executeRequest(() => hnbApi.getListData(date)),
    [executeRequest],
  );

  const getCurrencyHistory = useCallback(
    (fromDate: string, toDate: string) =>
      executeRequest(() => hnbApi.getPeriodData(fromDate, toDate)),
    [executeRequest],
  );

  return { loading, error, getCurrencyHistory, getListing };
};
