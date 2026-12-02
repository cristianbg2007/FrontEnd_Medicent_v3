import { useState } from "react";
import { registro } from "../services/api";
import { Link } from "react-router-dom";

function Register() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [rol, setRol] = useState("paciente");
  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(false);

  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-medicent-dark dark:focus:ring-teal-500 focus:border-transparent transition-all duration-300";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeExito("");
    setMensajeError("");

    if (contrasena.length < 6) {
      setMensajeError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (contrasena !== confirmarContrasena) {
      setMensajeError("Las contraseñas no coinciden. Por favor, verifícalas.");
      return;
    }

    setCargando(true);

    try {
      await registro(nombre, correo, contrasena, rol);

      setMensajeExito("Usuario registrado exitosamente. Ahora puedes iniciar sesión.");
      setNombre("");
      setCorreo("");
      setContrasena("");
      setRol("paciente");
      setConfirmarContrasena("");

      setTimeout(() => setMensajeExito(""), 5000);
    } catch (error) {
      setMensajeError(error.message || "Error al intentar registrarse");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-50 dark:from-gray-950 dark:via-gray-900 dark:to-slate-950 transition-colors duration-300">
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-xl shadow-slate-200/70 dark:shadow-black/40 border border-white/70 dark:border-gray-800 w-full max-w-md transition-all duration-300">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full bg-teal-50 text-medicent-teal dark:bg-teal-950/60 dark:text-teal-300">
            Medicent
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-medicent-dark dark:text-white">
            Crear cuenta
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Regístrate para organizar tus tomas y tratamientos
          </p>
        </div>

        {mensajeExito && (
          <div className="mb-6 p-4 bg-green-50/90 dark:bg-green-950/50 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-2xl text-sm flex items-start gap-2.5">
            <span className="mt-0.5">✅</span>
            <p>{mensajeExito}</p>
          </div>
        )}

        {mensajeError && (
          <div className="mb-6 p-4 bg-red-50/90 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-2xl text-sm flex items-start gap-2.5">
            <span className="mt-0.5">⚠️</span>
            <p>{mensajeError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Nombre
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Correo
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="correo@gmail.com"
              required
              className={inputClass}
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
              placeholder="Mínimo 6 caracteres"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Confirmar Contraseña
            </label>
            <input
              type="password"
              value={confirmarContrasena}
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              placeholder="Repite tu contraseña"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Rol
            </label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className={inputClass}
            >
              <option
                value="paciente"
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              >
                Paciente
              </option>
              <option
                value="cuidador"
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              >
                Cuidador
              </option>
              <option
                value="admin"
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              >
                Admin
              </option>
            </select>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="mt-2 w-full bg-medicent-dark hover:bg-opacity-95 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 shadow-md cursor-pointer"
          >
            {cargando ? "Registrando..." : "Registrarse"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>¿Ya tienes una cuenta?</p>
          <Link
            to="/login"
            className="text-medicent-teal dark:text-teal-400 font-semibold hover:underline mt-1 inline-block transition-colors"
          >
            Inicia sesión aquí
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;