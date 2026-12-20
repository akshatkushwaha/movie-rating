import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { getAccountDetails } from "../api/account";
import { deleteSession, getRequestToken, getSessionId } from "../api/auth";

const AuthContext = createContext({
  sessionId: null,
  account: null,
  loggedIn: false,
  loading: false,
  authError: "",
  clearAuthError: () => {},
  login: async () => {},
  logout: async () => {},
});

function stripAuthParams() {
  const url = new URL(window.location.href);
  url.searchParams.delete("request_token");
  url.searchParams.delete("approved");
  url.searchParams.delete("denied");
  window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
}

export function AuthProvider({ children }) {
  const [sessionId, setSessionId] = useState(() =>
    localStorage.getItem("session_id")
  );
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestToken = params.get("request_token");
    const approved = params.get("approved");
    const denied = params.get("denied");

    if (denied === "true") {
      stripAuthParams();
      return;
    }

    if (!requestToken || approved !== "true") {
      return;
    }

    let ignore = false;
    setLoading(true);
    setAuthError("");

    getSessionId(requestToken)
      .then((data) => {
        if (ignore) return;
        if (data?.success && data?.session_id) {
          localStorage.setItem("session_id", data.session_id);
          setSessionId(data.session_id);
          stripAuthParams();
        } else {
          setAuthError("Could not complete sign in with TMDB.");
          setLoading(false);
        }
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to create session:", err);
        setAuthError("Could not complete sign in with TMDB.");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setAccount(null);
      setLoading(false);
      return;
    }

    let ignore = false;
    setLoading(true);

    getAccountDetails(sessionId)
      .then((data) => {
        if (ignore) return;
        if (data?.id) {
          setAccount(data);
        } else {
          localStorage.removeItem("session_id");
          setSessionId(null);
          setAccount(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to fetch account details:", err);
        localStorage.removeItem("session_id");
        setSessionId(null);
        setAccount(null);
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [sessionId]);

  const login = useCallback(async () => {
    try {
      setAuthError("");
      const data = await getRequestToken();
      if (data?.success && data?.request_token) {
        const redirectTo = encodeURIComponent(window.location.href);
        window.location.href = `https://www.themoviedb.org/authenticate/${data.request_token}?redirect_to=${redirectTo}`;
      } else {
        setAuthError("Could not start TMDB sign in.");
      }
    } catch (err) {
      console.error("Failed to initiate TMDB login:", err);
      setAuthError("Could not start TMDB sign in.");
    }
  }, []);

  const logout = useCallback(async () => {
    const activeSession = sessionId;
    localStorage.removeItem("session_id");
    setSessionId(null);
    setAccount(null);

    if (activeSession) {
      try {
        await deleteSession(activeSession);
      } catch (err) {
        console.error("Failed to revoke TMDB session:", err);
      }
    }
  }, [sessionId]);

  const clearAuthError = useCallback(() => setAuthError(""), []);

  return (
    <AuthContext.Provider
      value={{
        sessionId,
        account,
        loggedIn: Boolean(sessionId && account),
        loading,
        authError,
        clearAuthError,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
