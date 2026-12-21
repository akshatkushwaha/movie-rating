import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";

import ScrollManager, { clearScrollPositions } from "./ScrollManager";

function ListPage() {
  return (
    <div>
      <h1>List</h1>
      <Link to="/movie/42">Open Movie</Link>
    </div>
  );
}

function DetailPage() {
  const navigate = useNavigate();
  return (
    <div>
      <h1>Movie 42</h1>
      <button type="button" onClick={() => navigate(-1)}>
        Back
      </button>
    </div>
  );
}

describe("ScrollManager", () => {
  beforeEach(() => {
    clearScrollPositions();
    window.scrollTo.mockClear();
    Object.defineProperty(window, "scrollY", {
      value: 0,
      writable: true,
      configurable: true,
    });
  });

  it("scrolls to top on PUSH navigation and restores saved position on POP", () => {
    render(
      <MemoryRouter initialEntries={["/movie/popular/1"]}>
        <ScrollManager />
        <Routes>
          <Route path="/movie/popular/1" element={<ListPage />} />
          <Route path="/movie/42" element={<DetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    act(() => {
      window.scrollY = 640;
      fireEvent.scroll(window);
    });

    window.scrollTo.mockClear();
    fireEvent.click(screen.getByRole("link", { name: "Open Movie" }));
    expect(screen.getByText("Movie 42")).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    window.scrollTo.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("List")).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 640);
  });
});
