import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import Pagination from "./Pagination";

describe("Pagination", () => {
  it("renders nothing when totalPages is 1 or less", () => {
    const { container: c1 } = render(
      <Pagination currentPage={1} totalPages={1} onPageChange={jest.fn()} />
    );
    expect(c1.firstChild).toBeNull();

    const { container: c2 } = render(
      <Pagination currentPage={1} totalPages={0} onPageChange={jest.fn()} />
    );
    expect(c2.firstChild).toBeNull();
  });

  it("disables previous button on first page and calls onPageChange on next", () => {
    const onPageChange = jest.fn();
    render(
      <Pagination currentPage={1} totalPages={5} onPageChange={onPageChange} />
    );

    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
      "aria-current",
      "page"
    );

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getByRole("button", { name: "4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("caps TMDB totalPages at 500 and disables next on page 500", () => {
    const onPageChange = jest.fn();
    render(
      <Pagination
        currentPage={500}
        totalPages={1200}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "500" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.queryByRole("button", { name: "1200" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(499);
  });
});
