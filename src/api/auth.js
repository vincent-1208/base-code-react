export const API_URL = "http://localhost:8080";

/**
 * Helper for resolving the Google OAuth entry point on the backend.
 *
 * The backend is expected to expose an endpoint that begins the OAuth flow
 * (e.g. `/api/v1/auth/google`) and a callback that will eventually return
 * tokens or redirect back to the front‑end.
 */
export function getGoogleOAuthUrl() {
  return `${API_URL}/api/v1/auth/google`;
}

async function handleResponse(res) {
  const text = await res.text();
  try {
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) {
      const err = (data && data.message) || res.statusText;
      throw new Error(err);
    }
    return data;
  } catch (e) {
    if (!res.ok) throw new Error(res.statusText);
    throw e;
  }
}

export async function signup({ email, userName, password, passwordConfirm }) {
  const body = { email, userName, password, passwordConfirm };
  const res = await fetch(`${API_URL}/api/v1/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

export async function signin({ userName, password }) {
  const res = await fetch(`${API_URL}/api/v1/auth/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userName, password }),
  });
  return handleResponse(res);
}

export async function logout(refreshToken) {
  const res = await fetch(`${API_URL}/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  return handleResponse(res);
}

export async function refreshToken(refreshToken) {
  const res = await fetch(`${API_URL}/refreshtoken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  return handleResponse(res);
}

export default { signup, signin, logout, refreshToken };
