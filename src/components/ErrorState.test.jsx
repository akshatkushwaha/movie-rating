import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import ErrorState from "./ErrorState";

describe("ErrorState", () => {
  it("renders default title, message, and home link", () => {
    render(
      <MemoryRouter>
        <ErrorState />
      </MemoryRouter>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go Home" })).toHaveAttribute(
      "href",
      "/"
    );
    expect(screen.queryByRole("button", { name: "Try Again" })).toBeNull();
  });

  it("renders custom content and triggers onRetry when clicked", () => {
    const onRetry = jest.fn();
    render(
      <MemoryRouter>
        <ErrorState
          title="Load Failed"
          message="Please retry shortly."
          onRetry={onRetry}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Load Failed")).toBeInTheDocument();
    expect(screen.getByText("Please retry shortly.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
