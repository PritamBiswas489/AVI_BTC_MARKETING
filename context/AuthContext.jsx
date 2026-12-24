import { createContext, useContext, useEffect, useState } from "react";
import {
  clearSession,
  getAccessToken,
  loginMarketingAdmin,
  saveSession,
} from "../lib/auth";

const AuthContext = createContext({
  loggedIn: false,
  ready: false,
  login: async () => false,
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [ready, setReady] = useState(false);

  // Restore session on first load so a page refresh on a dashboard route doesn't kick the user out.
  // A missing or expired token means the session is over, so clear the auth cookie too.
  useEffect(() => {
    const authenticated = Boolean(getAccessToken());
    if (!authenticated) clearSession();
    setLoggedIn(authenticated);
    setReady(true);
  }, []);

  const login = async (username, password) => {
    const session = await loginMarketingAdmin(username, password);
    saveSession(session);
    setLoggedIn(true);
    return true;
  };

  const logout = () => {
    setLoggedIn(false);
    clearSession();
  };


  return (
    <AuthContext.Provider value={{ loggedIn, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
