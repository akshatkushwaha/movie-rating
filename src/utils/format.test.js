import {
  formatCurrency,
  formatFullDate,
  formatRating,
  formatRuntime,
  formatShortDate,
  getRatingToneClass,
} from "./format";

describe("format helpers", () => {
  describe("formatShortDate", () => {
    it("formats full ISO dates as short month and year", () => {
      expect(formatShortDate("2026-12-20")).toBe("Dec 2026");
      expect(formatShortDate("2024-01-05")).toBe("Jan 2024");
    });

    it("falls back to year when month is invalid", () => {
      expect(formatShortDate("2025-00-01")).toBe("2025");
      expect(formatShortDate("2025")).toBe("2025");
    });

    it("returns empty string for missing values", () => {
      expect(formatShortDate("")).toBe("");
      expect(formatShortDate(null)).toBe("");
      expect(formatShortDate(undefined)).toBe("");
    });
  });

  describe("formatRating", () => {
    it("rounds positive numbers to one decimal place", () => {
      expect(formatRating(8.456)).toBe("8.5");
      expect(formatRating(7)).toBe("7.0");
    });

    it("returns null for zero, negative, or non-numeric values", () => {
      expect(formatRating(0)).toBeNull();
      expect(formatRating(-1)).toBeNull();
      expect(formatRating(null)).toBeNull();
      expect(formatRating("8.2")).toBeNull();
    });
  });

  describe("getRatingToneClass", () => {
    it("maps score tiers to DaisyUI semantic text classes", () => {
      expect(getRatingToneClass(8.2)).toBe("text-success");
      expect(getRatingToneClass(7.5)).toBe("text-success");
      expect(getRatingToneClass(6.4)).toBe("text-warning");
      expect(getRatingToneClass(5.5)).toBe("text-warning");
      expect(getRatingToneClass(4.9)).toBe("text-error");
    });
  });

  describe("formatRuntime", () => {
    it("formats minutes into hours and minutes", () => {
      expect(formatRuntime(45)).toBe("45m");
      expect(formatRuntime(120)).toBe("2h");
      expect(formatRuntime(142)).toBe("2h 22m");
    });

    it("returns empty string for missing or non-positive values", () => {
      expect(formatRuntime(0)).toBe("");
      expect(formatRuntime(-10)).toBe("");
      expect(formatRuntime(null)).toBe("");
    });
  });

  describe("formatCurrency", () => {
    it("formats billions, millions, and smaller dollar amounts", () => {
      expect(formatCurrency(1_500_000_000)).toBe("$1.50B");
      expect(formatCurrency(2_000_000_000)).toBe("$2B");
      expect(formatCurrency(185_400_000)).toBe("$185.4M");
      expect(formatCurrency(10_000_000)).toBe("$10M");
      expect(formatCurrency(500_000)).toBe("$500,000");
    });

    it("returns empty string for zero or missing amounts", () => {
      expect(formatCurrency(0)).toBe("");
      expect(formatCurrency(undefined)).toBe("");
    });
  });

  describe("formatFullDate", () => {
    it("formats ISO dates in readable US format", () => {
      expect(formatFullDate("2026-03-15T12:00:00.000Z")).toBe("Mar 15, 2026");
    });

    it("returns empty string for empty input and falls back for invalid dates", () => {
      expect(formatFullDate("")).toBe("");
      expect(formatFullDate("not-a-date")).toBe("not-a-date");
    });
  });
});
