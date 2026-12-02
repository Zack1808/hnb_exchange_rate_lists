const HNB_API_URL = "/api";

const MOCK_API_DELAY_MS = 500;

export type HnbRate = Record<string, string>;

type HnbResponse = HnbRate[];

export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === "true";

const request = async (
  params: Record<string, string>,
): Promise<HnbResponse> => {
  const searchParams = new URLSearchParams(params);

  const response = await fetch(`${HNB_API_URL}?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error(
      `HNB API request failed: ${response.status} ${response.statusText}`,
    );
  }
  return response.json() as Promise<HnbResponse>;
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
