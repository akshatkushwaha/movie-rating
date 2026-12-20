import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { getSeasonsDetails } from "../api/tv";
import VotingsHeatMapView from "./VotingsHeatMap";

jest.mock("../api/tv", () => ({
  getSeasonsDetails: jest.fn(),
}));

describe("VotingsHeatMapView", () => {
  beforeEach(() => {
    getSeasonsDetails.mockReset();
  });

  it("does not fetch seasons while hidden", () => {
    render(
      <VotingsHeatMapView
        tvId={1396}
        tvName="Breaking Bad"
        numberOfSeasons={2}
        display={false}
        setDisplay={jest.fn()}
      />
    );

    expect(getSeasonsDetails).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("fetches seasons in parallel when opened, formats ratings, and sorts rows", async () => {
    getSeasonsDetails
      .mockResolvedValueOnce({
        id: 20,
        season_number: 2,
        episodes: [
          {
            id: 201,
            episode_number: 1,
            name: "Seven Thirty-Seven",
            vote_average: 0,
          },
        ],
      })
      .mockResolvedValueOnce({
        id: 10,
        season_number: 1,
        episodes: [
          {
            id: 101,
            episode_number: 1,
            name: "Pilot",
            vote_average: 8.74,
          },
        ],
      });

    render(
      <VotingsHeatMapView
        tvId={1396}
        tvName="Breaking Bad"
        numberOfSeasons={2}
        display={true}
        setDisplay={jest.fn()}
      />
    );

    await waitFor(() => {
      expect(getSeasonsDetails).toHaveBeenCalledTimes(2);
    });

    expect(await screen.findByText("8.7")).toBeInTheDocument();
    expect(screen.getByText("–")).toBeInTheDocument();

    const rows = screen.getAllByRole("row");
    expect(rows[1]).toHaveTextContent("S1");
    expect(rows[2]).toHaveTextContent("S2");
  });

  it("closes via close button and Escape key", async () => {
    const setDisplay = jest.fn();
    getSeasonsDetails.mockRejectedValue(new Error("boom"));

    render(
      <VotingsHeatMapView
        tvId={42}
        tvName="Test Show"
        numberOfSeasons={1}
        display={true}
        setDisplay={setDisplay}
      />
    );

    expect(
      await screen.findByText("Could not load episode ratings for this show.")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close heatmap" }));
    expect(setDisplay).toHaveBeenCalledWith(false);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(setDisplay).toHaveBeenCalledTimes(2);
  });
});
