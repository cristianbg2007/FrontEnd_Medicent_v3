import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

function Header({ usuario, onLogout }) {
  const esPaciente = usuario?.rol === "paciente";
  const location = useLocation();
  const enDashboard = location.pathname === "/dashboard";
  const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem("theme") === "dark";
});

useEffect(() => {
  const root = document.documentElement;
  if (darkMode) {
    root.classList.add("dark");
    localStorage.setItem("theme", "dark");
  } else {
    root.classList.remove("dark");
    localStorage.setItem("theme", "light");
  }
}, [darkMode]);

  return (
    <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-medicent-dark dark:text-white m-0 tracking-tight">
            Medicent
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Gestión de medicamentos
          </p>
        </div>

        {usuario && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Cambiar tema"
              title={darkMode ? "Modo claro" : "Modo oscuro"}
              className="p-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-amber-300 hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              {darkMode ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m8.66-10h-1M4.34 12h-1m15.02 6.36-.7-.7M6.34 6.34l-.7-.7m12.72 0-.7.7M6.34 17.66l-.7.7M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
              )}
            </button>

            <button
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold tracking-wide text-red-600 dark:text-red-400 bg-red-50/90 dark:bg-red-950/40 border border-red-200/80 dark:border-red-800/60 hover:bg-red-600 hover:text-white hover:border-red-600 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-500/20 rounded-full transition-all duration-300 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        )}
      </div>

      {usuario && (
        <nav className="max-w-6xl mx-auto px-4 py-2 flex gap-6 border-t border-gray-100 dark:border-gray-800 overflow-x-auto">
          {!enDashboard && (
            <Link
              to="/dashboard"
              className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-medicent-dark dark:hover:text-white py-2 transition-colors whitespace-nowrap"
            >
              Dashboard
            </Link>
          )}

          <Link
            to="/medicamentos"
            className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-medicent-dark dark:hover:text-white py-2 transition-colors whitespace-nowrap"
          >
            Medicamentos
          </Link>
          <Link
            to="/tratamientos"
            className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-medicent-dark dark:hover:text-white py-2 transition-colors whitespace-nowrap"
          >
            {esPaciente ? "Mis Tratamientos" : "Tratamientos del Paciente"}
          </Link>
          <Link
            to="/tomas"
            className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-medicent-dark dark:hover:text-white py-2 transition-colors whitespace-nowrap"
          >
            {esPaciente ? "Mis Tomas" : "Tomas del Paciente"}
          </Link>
        </nav>
      )}
    </header>
  );
}

export default Header;