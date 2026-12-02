import { describe, expect, it } from "vitest";

import {
  addDays,
  formatISODate,
  generateCalendarDays,
  parseISODate,
  setYearMonthClamped,
  toISODate,
} from "../dateUtils";

describe("parseISODate", () => {
  it("parses YYYY-MM-DD as a local calendar date", () => {
    const date = parseISODate("2025-01-05");

    expect(date?.getFullYear()).toBe(2025);
    expect(date?.getMonth()).toBe(0);
    expect(date?.getDate()).toBe(5);
  });

  it.each(["", "abc", "2025-1-5", "2025-02-31", "2025-13-01", null])(
    "rejects %j",
    (value) => {
      expect(parseISODate(value)).toBeNull();
    },
  );
});

describe("formatting", () => {
  it("round-trips ISO dates", () => {
    expect(toISODate(new Date(2024, 1, 29))).toBe("2024-02-29");
  });

  it("formats API dates for display", () => {
    expect(formatISODate("2023-01-01")).toBe("01.01.2023");
  });

  it("adds days across month boundaries", () => {
    expect(toISODate(addDays(new Date(2025, 0, 31), 1))).toBe("2025-02-01");
  });
});

describe("generateCalendarDays", () => {
  const firstDayIndex = (month: number, year: number) =>
    generateCalendarDays(month, year).findIndex(
      (day) => day.isActiveMonth && day.value === 1,
    );

  it("always returns six full weeks", () => {
    expect(generateCalendarDays(1, 2026)).toHaveLength(42);
  });

  it("puts a month starting on Monday in the first column", () => {
    expect(firstDayIndex(8, 2025)).toBe(0);
  });

  it("puts a month starting on Sunday in the last column", () => {
    expect(firstDayIndex(5, 2025)).toBe(6);
  });
});

describe("setYearMonthClamped", () => {
  it("clamps the day to the target month", () => {
    expect(toISODate(setYearMonthClamped(new Date(2025, 0, 31), 2025, 1))).toBe(
      "2025-02-28",
    );
  });

  it("handles leap days when changing year", () => {
    expect(toISODate(setYearMonthClamped(new Date(2024, 1, 29), 2025, 1))).toBe(
      "2025-02-28",
    );
  });

  it("rolls the year over for month 12", () => {
    expect(
      toISODate(setYearMonthClamped(new Date(2025, 11, 15), 2025, 12)),
    ).toBe("2026-01-15");
  });
});
