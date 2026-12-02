import { useState } from "react";
import { login } from "../services/api";
import { Link } from "react-router-dom";

function Login({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeError("");

    if (!correo.includes("@")) {
      setMensajeError("Por favor, ingresa un correo electrónico válido.");
      return;
    }
    if (contrasena.length < 6) {
      setMensajeError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setCargando(true);

    try {
      const data = await login(correo, contrasena);
      const usuarioData = {
        id: data.usuario.id,
        nombre: data.usuario.nombre,
        rol: data.rol,
      };

      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(usuarioData));

      if (usuarioData.rol === "cuidador" && data.usuario.pacienteAsignadoId) {
        localStorage.setItem("pacienteAsignadoId", data.usuario.pacienteAsignadoId);
      } else {
        localStorage.removeItem("pacienteAsignadoId");
      }

      onLogin(usuarioData);
    } catch (error) {
      setMensajeError(error.message || "Error al iniciar sesión. Verifica tus credenciales");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-50 dark:from-gray-950 dark:via-gray-900 dark:to-slate-950">
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-xl shadow-slate-200/70 dark:shadow-black/40 border border-white/70 dark:border-gray-800 w-full max-w-md transition-all duration-300">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full bg-teal-50 text-medicent-teal dark:bg-teal-950/60 dark:text-teal-300">
            Medicent
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-medicent-dark dark:text-white">
            Bienvenido
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Ingresa a tu cuenta para gestionar tus tratamientos
          </p>
        </div>

        {mensajeError && (
          <div className="mb-6 p-4 bg-red-50/90 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-2xl text-sm flex items-start gap-2.5">
            <span className="mt-0.5">⚠️</span>
            <p>{mensajeError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="correo@gmail.com"
              required
              className="w-full px-4 py-3 rounded-xl bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-medicent-dark dark:focus:ring-teal-500 focus:border-transparent transition-all duration-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Contraseña
            </label>
            <input
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Ingresa tu contraseña"
              required
              className="w-full px-4 py-3 rounded-xl bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-medicent-dark dark:focus:ring-teal-500 focus:border-transparent transition-all duration-300"
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-medicent-dark hover:bg-opacity-95 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 shadow-md cursor-pointer"
          >
            {!cargando && (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
            )}
            <span>{cargando ? "Entrando..." : "Iniciar Sesión"}</span>
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>¿Aún no tienes una cuenta?</p>
          <Link
            to="/register"
            className="text-medicent-teal dark:text-teal-400 font-semibold hover:underline mt-1 inline-block transition-colors"
          >
            Regístrate aquí
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;