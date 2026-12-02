import { describe, expect, it } from "vitest";

import { buildConversionUrl, buildHistoryUrl, buildRatesUrl } from "../routes";

describe("routes", () => {
  it("builds the exchange rate URL", () => {
    expect(buildRatesUrl(new Date(2025, 4, 6))).toBe(
      "/tecaj?datum_primjene=2025-05-06",
    );
  });

  it("encodes the currency list only once", () => {
    const url = buildHistoryUrl({
      currencies: ["AUD", "USD"],
      fromDate: new Date(2025, 0, 1),
      toDate: new Date(2025, 0, 10),
      view: "chart",
    });
    const params = new URL(url, "https://example.com").searchParams;

    expect(JSON.parse(params.get("valuta")!)).toEqual(["AUD", "USD"]);
    expect(params.get("datum_primjene_od")).toBe("2025-01-01");
    expect(params.get("prikaz")).toBe("chart");
  });

  it("has converter defaults", () => {
    expect(buildConversionUrl()).toBe(
      "/konverzija_tecaja?valuta_iz=EUR&iznos=1&valuta_u=AUD",
    );
  });
});
