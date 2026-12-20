import "@testing-library/jest-dom";

if (typeof window !== "undefined" && !window.scrollTo) {
  window.scrollTo = jest.fn();
} else if (typeof window !== "undefined") {
  Object.defineProperty(window, "scrollTo", {
    value: jest.fn(),
    writable: true,
  });
}
