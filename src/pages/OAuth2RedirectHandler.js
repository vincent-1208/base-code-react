import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../api/auth";

/**
 * Redirect handler for external OAuth providers (Google in our case).
 *
 * The backend should redirect to something like:
 *   http://localhost:8080/oauth2/redirect?code=...        (or)
 *   http://localhost:8080/oauth2/redirect?accessToken=...&refreshToken=...&user={...}
 *
 * This component reads whatever the backend sends, negotiates if necessary,
 * persists tokens and then navigates back to the home page.  If the exchange
 * fails it will bounce the user back to the sign‑in page.
 */
export default function OAuth2RedirectHandler() {
  const navigate = useNavigate();
  const { setAuthData } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // typical strategy: backend performs the Google "code" exchange and then
    // redirects with tokens already attached in the query string.  If you only
    // receive a code you may need to call the backend again to finish the
    // exchange (see commented block below).
    const accessToken = params.get("accessToken") || params.get("token");
    const refreshToken = params.get("refreshToken");
    const userParam = params.get("user");
    let user = null;
    if (userParam) {
      try {
        user = JSON.parse(decodeURIComponent(userParam));
      } catch (e) {
        // if user is not JSON, just leave it as string
        user = userParam;
      }
    }

    if (accessToken) {
      setAuthData({ accessToken, refreshToken, user });
      navigate("/");
      return;
    }

    // fallback: maybe the backend gave us a code and we must fetch tokens
    const code = params.get("code");
    if (code) {
      fetch(`${API_URL}/api/v1/auth/google/callback?code=${code}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.accessToken) {
            setAuthData(data);
            navigate("/");
          } else {
            throw new Error("no token received");
          }
        })
        .catch((err) => {
          console.error("OAuth exchange failed", err);
          navigate("/signin");
        });
      return;
    }

    // nothing useful in query, go back to sign in
    navigate("/signin");
  }, [navigate, setAuthData]);

  return <div>Processing login...</div>;
}
