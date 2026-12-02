import { useState, useEffect } from "react";
import { listarTomas, cambiarEstadoToma } from "../services/api";

export default function TomasPage({ usuario }) {
  const [tomas, setTomas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mostrarHistorial, setMostrarHistorial] = useState(false);

  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");

  const esPaciente = usuario?.rol === "paciente";
  const pacienteGuardado = localStorage.getItem("pacienteAsignadoId");
  const pacienteAsignadoId = pacienteGuardado ? Number(pacienteGuardado) : null;
  const pacienteId = esPaciente ? usuario?.id : pacienteAsignadoId;

  const obtenerTomas = async () => {
    try {
      const datos = await listarTomas(pacienteId);
      setTomas(Array.isArray(datos) ? datos : []);
    } catch {
      setError("No se pudieron cargar las alarmas médicas.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (pacienteId) {
      obtenerTomas();
    }
  }, [pacienteId]);

  const handleMarcarTomada = async (toma_id) => {
    setMensajeExito("");
    setMensajeError("");

    try {
      await cambiarEstadoToma(toma_id, "tomada");
      await obtenerTomas();

      setMensajeExito("¡Medicamento marcado como tomado!");
      setTimeout(() => setMensajeExito(""), 4000);
    } catch {
      setMensajeError("No se pudo actualizar el estado de la toma.");
    }
  };

  // Detecta si la toma coincide con la hora actual (ventana de +-15 min)
  const esHoraDeTomarla = (fechaHoraStr) => {
    if (!fechaHoraStr) return false;
    const fechaToma = new Date(fechaHoraStr.replace(" ", "T"));
    if (Number.isNaN(fechaToma.getTime())) return false;
    const diffMin = Math.abs(Date.now() - fechaToma.getTime()) / 60000;
    return diffMin <= 15;
  };

  const pendientes = tomas.filter((t) => t.estado === "pendiente");
  const proximasTres = pendientes.slice(0, 3);
  const historialTomadas = tomas.filter((t) => t.estado === "tomada");

  if (!pacienteId) {
    return (
      <div className="max-w-3xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 text-center">
        <p className="text-gray-600 dark:text-gray-300">
          No hay un paciente asignado. {esPaciente ? "" : "Ve al Dashboard para seleccionar uno."}
        </p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-medicent-dark dark:text-teal-400 font-medium animate-pulse">
          Cargando alarmas médicas...
        </p>
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-600 mt-10">{error}</p>;
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold text-medicent-dark dark:text-white mb-2">
            {esPaciente ? "Mis Tomas y Alarmas" : "Tomas del Paciente"}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Hola, {usuario?.nombre}. Mostrando tus próximas {proximasTres.length} tomas pendientes.
          </p>
        </div>

        {pendientes.length > 3 && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 self-start sm:self-auto">
            +{pendientes.length - 3} pendientes más después
          </span>
        )}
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

      {/* PRÓXIMAS 3 TOMAS PENDIENTES */}
      <div className="flex flex-col gap-4">
        {proximasTres.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
            <p>No tienes tomas pendientes por ahora. </p>
          </div>
        ) : (
          proximasTres.map((toma) => {
            const ahora = esHoraDeTomarla(toma.fecha_hora_programada);
            return (
              <div
                key={toma.id}
                className="p-5 rounded-2xl border bg-orange-50/60 dark:bg-orange-950/25 border-orange-200 dark:border-orange-800/60 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                      <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/60 text-orange-700 dark:text-orange-300">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                      </div>

                      <h3 className="font-bold text-gray-800 dark:text-white text-lg">
                        {toma.medicamento_nombre || "Medicamento"}
                      </h3>

                      {ahora && (
                        <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-sm">
                          ¡Hora de tomarla!
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 text-sm sm:ml-12">
                      <strong>Programada para:</strong> {toma.fecha_hora_programada}
                    </p>

                    {!esPaciente && (
                      <span className="inline-block mt-1 sm:ml-12 bg-gray-100 dark:bg-gray-800 text-xs px-2 py-0.5 rounded text-gray-500 dark:text-gray-400">
                        Ref ID: {toma.tratamiento_id}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleMarcarTomada(toma.id)}
                    className="w-full sm:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-all duration-300 hover:-translate-y-0.5 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Confirmar Toma Ahora
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* HISTORIAL DE HOY (TOMADAS COLAPSABLES) */}
      {historialTomadas.length > 0 && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setMostrarHistorial((prev) => !prev)}
            className="w-full py-3 px-4 rounded-xl border border-green-200 dark:border-green-800/60 bg-green-50/70 dark:bg-green-950/30 text-green-800 dark:text-green-300 font-semibold text-sm flex items-center justify-between hover:bg-green-100/70 dark:hover:bg-green-950/50 transition-all duration-300 cursor-pointer"
          >
            <span>Ver historial de hoy ({historialTomadas.length} tomadas)</span>
            <span>{mostrarHistorial ? "▲" : "▼"}</span>
          </button>

          {mostrarHistorial && (
            <div className="mt-4 flex flex-col gap-3">
              {historialTomadas.map((toma) => (
                <div
                  key={toma.id}
                  className="p-4 rounded-2xl border bg-green-50/50 dark:bg-green-950/20 border-green-100 dark:border-green-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2"
                >
                  <div>
                    <h4 className="font-bold text-gray-800 dark:text-gray-100">
                      {toma.medicamento_nombre || "Medicamento"}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Programada: {toma.fecha_hora_programada}
                    </p>
                  </div>
                  <span className="bg-green-200 dark:bg-green-900/70 text-green-800 dark:text-green-200 text-xs font-bold px-3 py-1 rounded-full">
                    Completada
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}