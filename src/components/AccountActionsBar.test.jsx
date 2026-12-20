import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import AuthContext from "../context/AuthContext";
import {
  getAccountStates,
  removeRating,
  setFavorite,
  submitRating,
} from "../api/account";
import AccountActionsBar from "./AccountActionsBar";

jest.mock("../api/auth", () => ({
  deleteSession: jest.fn(),
  getRequestToken: jest.fn(),
  getSessionId: jest.fn(),
}));

jest.mock("../api/account", () => ({
  getAccountStates: jest.fn(),
  setFavorite: jest.fn(),
  setWatchlist: jest.fn(),
  submitRating: jest.fn(),
  removeRating: jest.fn(),
}));

function renderWithAuth(authOverrides = {}) {
  const value = {
    sessionId: "sess-1",
    account: { id: 123, username: "alice" },
    loggedIn: true,
    loading: false,
    authError: "",
    clearAuthError: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    ...authOverrides,
  };

  render(
    <AuthContext.Provider value={value}>
      <AccountActionsBar mediaType="movie" mediaId={550} />
    </AuthContext.Provider>
  );

  return value;
}

describe("AccountActionsBar", () => {
  beforeEach(() => {
    getAccountStates.mockReset();
    setFavorite.mockReset();
    submitRating.mockReset();
    removeRating.mockReset();
  });

  it("prompts login when logged out user clicks Favorite", () => {
    const auth = renderWithAuth({
      sessionId: null,
      account: null,
      loggedIn: false,
    });

    fireEvent.click(screen.getByRole("button", { name: /Favorite/i }));
    expect(auth.login).toHaveBeenCalledTimes(1);
    expect(getAccountStates).not.toHaveBeenCalled();
  });

  it("loads account states and rolls back favorite toggle on error", async () => {
    getAccountStates.mockResolvedValue({
      favorite: false,
      watchlist: true,
      rated: { value: 8 },
    });
    setFavorite.mockRejectedValue(new Error("network"));

    renderWithAuth();

    expect(await screen.findByText("Watchlisted")).toBeInTheDocument();
    expect(screen.getByText("Rated 8/10")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Favorite/i }));

    await waitFor(() => {
      expect(setFavorite).toHaveBeenCalledWith(123, "sess-1", "movie", 550, true);
    });

    expect(await screen.findByText("Could not update favorite")).toBeInTheDocument();
    expect(screen.getByText("Favorite")).toBeInTheDocument();
  });

  it("submits and clears user rating from popover", async () => {
    getAccountStates.mockResolvedValue({
      favorite: false,
      watchlist: false,
      rated: false,
    });
    submitRating.mockResolvedValue({ success: true });
    removeRating.mockResolvedValue({ success: true });

    renderWithAuth();

    await waitFor(() => {
      expect(getAccountStates).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: /^Rate$/i }));
    fireEvent.click(screen.getByRole("button", { name: "9" }));

    await waitFor(() => {
      expect(submitRating).toHaveBeenCalledWith("movie", 550, "sess-1", 9);
    });
    const ratedButton = await screen.findByRole("button", {
      name: /Rated 9\/10/i,
    });
    await waitFor(() => {
      expect(ratedButton).toBeEnabled();
    });

    fireEvent.click(ratedButton);
    fireEvent.click(screen.getByRole("button", { name: /Clear rating/i }));

    await waitFor(() => {
      expect(removeRating).toHaveBeenCalledWith("movie", 550, "sess-1");
    });
    expect(
      await screen.findByRole("button", { name: /^Rate$/i })
    ).toBeInTheDocument();
  });
});
