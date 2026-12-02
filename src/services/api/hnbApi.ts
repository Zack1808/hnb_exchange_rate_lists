const HNB_API_URL = "/api";

const MOCK_API_DELAY_MS = 500;

export type HnbRate = Record<string, string>;

type HnbResponse = HnbRate[];

export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === "true";

const responseCache = new Map<string, Promise<HnbResponse>>();

const fetchJson = async (url: string): Promise<HnbResponse> => {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `HNB API request failed: ${response.status} ${response.statusText}`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("HNB API returned an unexpected response.");
  }

  return data as HnbResponse;
};

const request = (params: Record<string, string>): Promise<HnbResponse> => {
  const url = `${HNB_API_URL}?${new URLSearchParams(params).toString()}`;

  const cached = responseCache.get(url);
  if (cached) return cached;

  const pending = fetchJson(url).catch((error: unknown) => {
    responseCache.delete(url);
    throw error;
  });

  responseCache.set(url, pending);

  return pending;
};

const loadMockData = async () => {
  const [mock] = await Promise.all([
    import("../mock/mockData"),
    new Promise<void>((resolve) => setTimeout(resolve, MOCK_API_DELAY_MS)),
  ]);

  return mock;
};

export const hnbApi = {
  getListData: async (date: string): Promise<HnbResponse> => {
    if (USE_MOCK_DATA) return (await loadMockData()).mockExchangeRateList;

    return request({
      "datum-primjene": date,
    });
  },

  getPeriodData: async (
    fromDate: string,
    toDate: string,
  ): Promise<HnbResponse> => {
    if (USE_MOCK_DATA)
      return (await loadMockData()).mockExchangeRateHistoryList;

    return request({
      "datum-primjene-od": fromDate,
      "datum-primjene-do": toDate,
    });
  },
};
