import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Header from "./components/Header";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import Register from "./components/Register";
import MedicamentosPage from "./pages/MedicamentosPage";
import TratamientosPage from "./pages/TratamientosPage";
import TomasPage from "./pages/TomasPage";

function AppContent({ usuario, onLogin, onLogout }) {
  const location = useLocation();
  const esRutaAuth = location.pathname === "/login" || location.pathname === "/register";
  const mostrarHeader = Boolean(usuario) && !esRutaAuth;

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300">
      {mostrarHeader && <Header usuario={usuario} onLogout={onLogout} />}

      <main className={mostrarHeader ? "p-4 md:p-6" : ""}>
        <Routes>
          <Route
            path="/login"
            element={usuario ? <Navigate to="/dashboard" /> : <LoginPage onLogin={onLogin} />}
          />

          <Route
            path="/dashboard"
            element={usuario ? <DashboardPage usuario={usuario} /> : <Navigate to="/login" />}
          />

          <Route
            path="/register"
            element={usuario ? <Navigate to="/dashboard" /> : <Register />}
          />

          <Route
            path="/tratamientos"
            element={usuario ? <TratamientosPage usuario={usuario} /> : <Navigate to="/login" />}
          />

          <Route
            path="/medicamentos"
            element={usuario ? <MedicamentosPage usuario={usuario} /> : <Navigate to="/login" />}
          />

          <Route
            path="/tomas"
            element={usuario ? <TomasPage usuario={usuario} /> : <Navigate to="/login" />}
          />

          <Route path="/" element={<Navigate to={usuario ? "/dashboard" : "/login"} />} />
          <Route path="*" element={<Navigate to={usuario ? "/dashboard" : "/login"} />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("usuario");
    if (usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
    }
  }, []);

  const handleLogin = (usuarioData) => {
    setUsuario(usuarioData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("pacienteAsignadoId");
    setUsuario(null);
  };

  return (
    <BrowserRouter>
      <AppContent usuario={usuario} onLogin={handleLogin} onLogout={handleLogout} />
    </BrowserRouter>
  );
}

export default App;