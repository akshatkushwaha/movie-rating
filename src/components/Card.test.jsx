import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import GenreDBContext from "../context/GenreDBContext";
import Card from "./Card";

const MOCK_GENRES = {
  all: [
    { id: 28, name: "Action" },
    { id: 12, name: "Adventure" },
    { id: 878, name: "Sci-Fi" },
  ],
  movie: [
    { id: 28, name: "Action" },
    { id: 12, name: "Adventure" },
    { id: 878, name: "Sci-Fi" },
  ],
  tv: [],
  byId: {
    28: "Action",
    12: "Adventure",
    878: "Sci-Fi",
  },
};

function renderCard(props) {
  return render(
    <MemoryRouter>
      <GenreDBContext.Provider value={MOCK_GENRES}>
        <Card {...props} />
      </GenreDBContext.Provider>
    </MemoryRouter>
  );
}

describe("Card", () => {
  it("renders movie title, rounded rating, short date, and all genres in a scrollable row", () => {
    renderCard({
      id: 42,
      title: "Interstellar",
      mediaType: "movie",
      poster_path: "/poster.jpg",
      release_date: "2014-11-07",
      vote_average: 8.43,
      genre_ids: [28, 12, 878],
    });

    expect(screen.getByText("Interstellar")).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(screen.getByText("Nov 2014")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Action" })).toHaveAttribute(
      "href",
      "/movie/genre/28/1"
    );
    expect(screen.getByRole("link", { name: "Adventure" })).toHaveAttribute(
      "href",
      "/movie/genre/12/1"
    );
    const sciFiLink = screen.getByRole("link", { name: "Sci-Fi" });
    expect(sciFiLink).toHaveAttribute("href", "/movie/genre/878/1");
    expect(sciFiLink.parentElement).toHaveClass("overflow-x-auto");
  });

  it("supports TV show name fallback, hides zero ratings, and shows media type pill", () => {
    renderCard({
      id: 99,
      name: "Severance",
      mediaType: "tv",
      first_air_date: "2022-02-18",
      vote_average: 0,
      showMediaType: true,
    });

    expect(screen.getByText("Severance")).toBeInTheDocument();
    expect(screen.getByText("TV")).toBeInTheDocument();
    expect(screen.getByText("Feb 2022")).toBeInTheDocument();
    expect(screen.queryByText("0.0")).toBeNull();
  });

  it("renders crew subtitle instead of genre pills when subtitle is provided", () => {
    renderCard({
      id: 7,
      title: "Oppenheimer",
      mediaType: "movie",
      genre_ids: [28],
      subtitle: "Director, Writer",
    });

    expect(screen.getByText("Director, Writer")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Action" })).toBeNull();
  });

  it("does not nest anchor tags inside each other", () => {
    renderCard({
      id: 1,
      title: "Inception",
      mediaType: "movie",
      genre_ids: [28, 878],
    });

    const links = screen.getAllByRole("link");
    links.forEach((link) => {
      expect(link.closest("a")).toBe(link);
      expect(link.parentElement.closest("a")).toBeNull();
    });
  });
});
