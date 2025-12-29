import { createContext, useContext, useState, useEffect } from "react";
import { api_url, app_settings } from "../constants/constant";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [appSettings, setAppSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const storedSettings = localStorage.getItem("appSettings");
    if (storedSettings) {
      setAppSettings(JSON.parse(storedSettings));
    }

    fetchAppSettings();
  }, []);

  //  App Settings
  const fetchAppSettings = async () => {
    try {
      const res = await fetch(`${api_url}${app_settings}`);
      const data = await res.json();

      if (data.status === 1) {
        setAppSettings(data.result);
        localStorage.setItem("appSettings", JSON.stringify(data.result));
      }
    } catch (err) {
      alert("sorry something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = (userData) => {
    setUser(userData);
    sessionStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        appSettings,
        setUser,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
