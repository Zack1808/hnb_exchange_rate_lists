import { describe, expect, it } from "vitest";

import {
  addPercentageChange,
  addPercentageFixed,
  getUniqueList,
  parseRate,
  sortData,
} from "../dataUtils";

const row = (valuta: string, kupovni_tecaj: string, datum = "2025-01-01") => ({
  valuta,
  kupovni_tecaj,
  datum_primjene: datum,
  broj_tecajnice: "1",
});

describe("parseRate", () => {
  it("understands decimal commas", () => {
    expect(parseRate("1,571700")).toBeCloseTo(1.5717);
  });
});

describe("sortData", () => {
  const data = [row("USD", "10,5"), row("AUD", "2,0"), row("ČKK", "100,0")];

  it("sorts numbers ascending and descending", () => {
    expect(
      sortData(data, "kupovni_tecaj", "asc", true).map((r) => r.valuta),
    ).toEqual(["AUD", "USD", "ČKK"]);
    expect(
      sortData(data, "kupovni_tecaj", "desc", true).map((r) => r.valuta),
    ).toEqual(["ČKK", "USD", "AUD"]);
  });

  it("sorts text with Croatian collation", () => {
    expect(sortData(data, "valuta", "asc", false).map((r) => r.valuta)).toEqual(
      ["AUD", "ČKK", "USD"],
    );
  });

  it("does not mutate the input", () => {
    const copy = [...data];
    sortData(data, "valuta", "asc", false);
    expect(data).toEqual(copy);
  });
});

describe("percentages", () => {
  it("uses two decimals instead of two significant digits", () => {
    const [, second] = addPercentageChange([
      row("USD", "1,0"),
      row("USD", "2,2345"),
    ]);

    expect(second.postotak_od_prosle_liste).toBe("123,45");
  });

  it("starts every currency at zero", () => {
    const result = addPercentageChange([row("USD", "1,0")], "number");
    expect(result[0].postotak_od_prosle_liste).toBe("0.00");
  });

  it("compares against the reference list without mutating input", () => {
    const input = [row("USD", "1,1")];
    const result = addPercentageFixed(input, [row("USD", "1,0")], "number");

    expect(result[0].postotak_od_pocetka).toBe("10.00");
    expect(input[0]).not.toHaveProperty("postotak_od_pocetka");
  });
});

describe("getUniqueList", () => {
  it("keeps the earliest date of each list number", () => {
    const result = getUniqueList(
      [row("USD", "1", "2025-01-04"), row("USD", "1", "2025-01-03")],
      ["broj_tecajnice", "valuta"],
    );

    expect(result).toHaveLength(1);
    expect(result[0].datum_primjene).toBe("2025-01-03");
  });
});
