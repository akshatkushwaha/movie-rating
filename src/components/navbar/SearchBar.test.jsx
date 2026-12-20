import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import { searchMulti } from "../../api/movies";
import SearchBar from "./SearchBar";

jest.mock("../../api/movies", () => ({
  searchMulti: jest.fn(),
}));

function SearchProbe() {
  const location = useLocation();
  return <div data-testid="search-probe">{`${location.pathname}${location.search}`}</div>;
}

function renderSearchBar() {
  return render(
    <MemoryRouter initialEntries={["/movie/popular/1"]}>
      <SearchBar id="search-test" />
      <Routes>
        <Route path="/search/:page" element={<SearchProbe />} />
        <Route path="*" element={null} />
      </Routes>
    </MemoryRouter>
  );
}

describe("SearchBar", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    searchMulti.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("debounces live search and renders leading-slash result links", async () => {
    searchMulti.mockResolvedValue({
      results: [
        {
          id: 438631,
          title: "Dune",
          media_type: "movie",
          release_date: "2021-09-15",
        },
        {
          id: 100,
          name: "Unknown",
          media_type: "collection",
        },
      ],
    });

    renderSearchBar();
    const input = screen.getByPlaceholderText("Search movies, shows, people...");

    fireEvent.change(input, { target: { value: "Dune" } });
    expect(searchMulti).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(searchMulti).toHaveBeenCalledTimes(1);
    });
    expect(searchMulti.mock.calls[0][0]).toBe("Dune");
    expect(searchMulti.mock.calls[0][1]).toBe(1);

    const link = await screen.findByRole("link", { name: /Dune/i });
    expect(link).toHaveAttribute("href", "/movie/438631");
    expect(screen.queryByText("Unknown")).toBeNull();
  });

  it("navigates to encoded search route on Enter and ignores empty input", () => {
    renderSearchBar();
    const input = screen.getByPlaceholderText("Search movies, shows, people...");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByTestId("search-probe")).toBeNull();

    fireEvent.change(input, { target: { value: "  Star Wars  " } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(screen.getByTestId("search-probe")).toHaveTextContent(
      "/search/1?search=Star%20Wars"
    );
  });

  it("clears input and dropdown when clear button is clicked", async () => {
    searchMulti.mockResolvedValue({
      results: [{ id: 1, title: "Arrival", media_type: "movie" }],
    });

    renderSearchBar();
    const input = screen.getByPlaceholderText("Search movies, shows, people...");
    fireEvent.change(input, { target: { value: "Arrival" } });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(await screen.findByText("Arrival")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(screen.queryByText("Arrival")).toBeNull();
  });
});
