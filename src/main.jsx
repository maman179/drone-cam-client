import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import Login from "./ui/Login.jsx";
import Dashboard from "./ui/Dashboard.jsx";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // PERIKSA SESSION LOGIN
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();

        if (data.success && data.user?.role) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("AUTH CHECK ERROR:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />

          <p className="text-sm text-slate-400">Memeriksa autentikasi...</p>
        </div>
      </div>
    );
  }

  // BELUM LOGIN
  if (!user) {
    return <Login />;
  }

  // MENGGUNAKAN DASHBOARD YANG SAMA
  return <Dashboard user={user} />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
