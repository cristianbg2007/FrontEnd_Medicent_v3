import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { asignarPaciente, listarTratamientosPorPaciente, listarTomas } from "../services/api";

function DashboardPage({ usuario }) {
  const [pacienteIdForm, setPacienteIdForm] = useState("");
  const [tratamientosPaciente, setTratamientosPaciente] = useState([]);
  const [tomasPaciente, setTomasPaciente] = useState([]);

  const [pacienteAsignadoId, setPacienteAsignadoId] = useState(() => {
    const guardado = localStorage.getItem("pacienteAsignadoId");
    return guardado ? Number(guardado) : null;
  });

  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");

  const esCuidador = usuario?.rol === "cuidador";
  const esPaciente = usuario?.rol === "paciente";

  const handleAsignar = async (e) => {
    e.preventDefault();
    setMensajeExito("");
    setMensajeError("");

    try {
      const idNumerico = Number(pacienteIdForm);
      await asignarPaciente(usuario.id, idNumerico);

      setPacienteAsignadoId(idNumerico);
      localStorage.setItem("pacienteAsignadoId", idNumerico);

      setMensajeExito("¡Paciente asignado con éxito!");
      setTimeout(() => setMensajeExito(""), 4000);
      setPacienteIdForm("");
    } catch (error) {
      if (error.message && error.message.includes("ya existe")) {
        const idNumerico = Number(pacienteIdForm);
        setPacienteAsignadoId(idNumerico);
        localStorage.setItem("pacienteAsignadoId", idNumerico);

        setMensajeExito("Paciente recuperado correctamente (ya estaba asignado).");
        setTimeout(() => setMensajeExito(""), 4000);
        setPacienteIdForm("");
      } else {
        setMensajeError(error.message || "No se pudo asignar el paciente.");
      }
    }
  };

  const handleDesvincular = () => {
    setPacienteAsignadoId(null);
    localStorage.removeItem("pacienteAsignadoId");
    setTratamientosPaciente([]);
    setMensajeExito("Paciente desvinculado correctamente.");
    setTimeout(() => setMensajeExito(""), 4000);
  };

  useEffect(() => {
    const cargarDatos = async () => {
      if (esCuidador && pacienteAsignadoId !== null) {
        try {
          const datos = await listarTratamientosPorPaciente(pacienteAsignadoId);
          setTratamientosPaciente(datos);
        } catch {
          setTratamientosPaciente([]);
        }
      }

      if (esPaciente && usuario?.id) {
        try {
          const tomas = await listarTomas(usuario.id);
          setTomasPaciente(Array.isArray(tomas) ? tomas : []);
        } catch {
          setTomasPaciente([]);
        }
      }
    };
    cargarDatos();
  }, [pacienteAsignadoId, esCuidador, esPaciente, usuario?.id]);

  // Cálculos para los widgets del Paciente
  const tomasPendientes = tomasPaciente.filter((t) => t.estado === "pendiente");
  const tomasCompletadas = tomasPaciente.filter((t) => t.estado === "tomada");
  const proximaToma = tomasPendientes[0] || null;
  const adherencia =
    tomasPaciente.length > 0
      ? Math.round((tomasCompletadas.length / tomasPaciente.length) * 100)
      : 0;

  return (
    <div className="max-w-5xl mx-auto py-6 sm:py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-medicent-dark dark:text-white mb-2">
          Hola, {usuario.nombre}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Bienvenido a tu panel de control de Medicent.
        </p>
      </div>

      {mensajeExito && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-xl text-sm flex items-start gap-2">
          <span>✅</span> <p>{mensajeExito}</p>
        </div>
      )}
      {mensajeError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm flex items-start gap-2">
          <span>⚠️</span> <p>{mensajeError}</p>
        </div>
      )}

      {/* WIDGETS DEL PACIENTE */}
      {esPaciente && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Tarjeta gigante: Próxima toma (ocupa 2 columnas en escritorio) */}
          <div className="md:col-span-2 bg-gradient-to-br from-medicent-dark to-teal-800 text-white rounded-3xl p-6 sm:p-8 shadow-lg hover:scale-[1.02] transition-all duration-300 flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-white/15 rounded-full mb-4">
                Próxima Toma
              </span>
              {proximaToma ? (
                <>
                  <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                    Tu próxima toma es{" "}
                    <span className="text-teal-200">
                      {proximaToma.medicamento_nombre || "Medicamento"}
                    </span>{" "}
                    a las{" "}
                    <span className="underline decoration-teal-300">
                      {proximaToma.fecha_hora_programada}
                    </span>
                  </h2>
                  <p className="text-teal-100 text-sm mt-3">
                    Tienes {tomasPendientes.length} toma(s) pendiente(s) en tu cronograma.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold">¡Estás al día con tus medicamentos!</h2>
                  <p className="text-teal-100 text-sm mt-2">
                    No tienes tomas pendientes programadas en este momento.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6">
              <Link
                to="/tomas"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-medicent-dark font-semibold text-sm rounded-xl shadow hover:-translate-y-0.5 transition-all duration-300"
              >
                Ir a Mis Tomas →
              </Link>
            </div>
          </div>

          {/* Tarjeta de Adherencia */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-md border border-gray-100 dark:border-gray-800 hover:scale-105 transition-all duration-300 flex flex-col justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                Adherencia al tratamiento
              </p>
              <p className="text-4xl font-extrabold text-medicent-dark dark:text-teal-400 mt-2">
                {adherencia}%
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Has tomado el {adherencia}% de tus pastillas ({tomasCompletadas.length} de{" "}
                {tomasPaciente.length}).
              </p>
            </div>

            <div className="mt-6">
              <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-medicent-teal rounded-full transition-all duration-500"
                  style={{ width: `${adherencia}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN PARA CUIDADORES */}
      {esCuidador && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 mb-8 transition-colors duration-300">
          <h3 className="text-xl font-semibold text-medicent-dark dark:text-white mb-4">
            Panel de Cuidador
          </h3>

          {pacienteAsignadoId ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 dark:bg-gray-800/70 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 hover:scale-105 transition-all duration-300 shadow-sm">
                <p className="text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">
                  Paciente Asignado
                </p>
                <p className="text-2xl font-extrabold text-medicent-dark dark:text-white mt-1">
                  ID: {pacienteAsignadoId}
                </p>
                <button
                  onClick={handleDesvincular}
                  className="mt-4 px-4 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-600 hover:text-white rounded-full transition-all duration-300 cursor-pointer"
                >
                  Desvincular Paciente
                </button>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/70 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 hover:scale-105 transition-all duration-300 shadow-sm">
                <p className="text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">
                  Tratamientos Activos
                </p>
                <p className="text-3xl font-extrabold text-medicent-teal mt-1">
                  {tratamientosPaciente.length}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Supervisados actualmente
                </p>
              </div>

              <div className="bg-teal-50/70 dark:bg-teal-950/40 p-5 rounded-2xl border border-teal-200/70 dark:border-teal-800/60 hover:scale-105 transition-all duration-300 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-medicent-dark dark:text-teal-300 text-sm font-bold">
                    Control de Tomas
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Revisa y confirma las dosis pendientes del paciente.
                  </p>
                </div>
                <Link
                  to="/tomas"
                  className="mt-4 inline-flex items-center justify-center px-4 py-2.5 bg-medicent-dark text-white text-sm font-semibold rounded-xl shadow hover:-translate-y-0.5 transition-all duration-300"
                >
                  Ver sus tomas →
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAsignar} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="w-full sm:w-64">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ID del Paciente
                </label>
                <input
                  type="number"
                  value={pacienteIdForm}
                  onChange={(e) => setPacienteIdForm(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-medicent-dark transition-all"
                  placeholder="Ej. 1"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2 bg-medicent-dark hover:bg-opacity-90 text-white font-semibold rounded-xl transition-all duration-300 hover:-translate-y-0.5 shadow-md cursor-pointer"
              >
                Vincular Paciente
              </button>
            </form>
          )}
        </div>
      )}

      {/* SECCIÓN DE TRATAMIENTOS SUPERVISADOS */}
      {esCuidador && pacienteAsignadoId !== null && (
        <div>
          <h3 className="text-xl font-semibold text-medicent-dark dark:text-white mb-4">
            Tratamientos del Paciente (ID: {pacienteAsignadoId})
          </h3>

          {tratamientosPaciente.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
              <p>Este paciente no tiene tratamientos registrados actualmente.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tratamientosPaciente.map((trat) => (
                <div
                  key={trat.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 border-l-4 border-l-medicent-teal hover:scale-105 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-800 dark:text-white text-lg">
                      Medicamento ID: {trat.medicamento_id}
                    </h4>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
                    <strong>Dosis:</strong> {trat.dosis} cada {trat.frecuencia_horas} horas
                  </p>
                  <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 inline-block px-2 py-1 rounded">
                    Desde {trat.fecha_inicio} hasta {trat.fecha_fin}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DashboardPage;