import { useState, useEffect } from "react";
import { crearTratamiento, listarMedicamentos } from "../services/api";

export default function TratamientosPage({ usuario }) {
  const [medicamentos, setMedicamentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [medicamentoId, setMedicamentoId] = useState("");
  const [dosis, setDosis] = useState("");
  const [frecuenciaHoras, setFrecuenciaHoras] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [horaInicial, setHoraInicial] = useState("");

  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");

  const esPaciente = usuario?.rol === "paciente";
  const pacienteGuardado = localStorage.getItem("pacienteAsignadoId");
  const pacienteAsignadoId = pacienteGuardado ? Number(pacienteGuardado) : null;
  const pacienteId = esPaciente ? usuario.id : pacienteAsignadoId;

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-medicent-dark dark:focus:ring-teal-500 focus:border-transparent transition-all duration-300 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 dark:[color-scheme:dark]";

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        const datos = await listarMedicamentos();
        setMedicamentos(datos);
        if (datos.length > 0) {
          setMedicamentoId(datos[0].id);
        }
      } catch {
        setError("No se pudo cargar el catálogo de medicamentos.");
      } finally {
        setCargando(false);
      }
    };
    cargarCatalogo();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMensajeExito("");
    setMensajeError("");

    if (Number(frecuenciaHoras) <= 0) {
      setMensajeError("La frecuencia debe ser mayor a 0 horas.");
      return;
    }
    if (fechaFin < fechaInicio) {
      setMensajeError("La fecha de finalización no puede ser anterior a la fecha de inicio.");
      return;
    }

    try {
      await crearTratamiento(
        pacienteId,
        medicamentoId,
        dosis,
        frecuenciaHoras,
        fechaInicio,
        fechaFin,
        horaInicial
      );

      setDosis("");
      setFrecuenciaHoras("");
      setFechaInicio("");
      setFechaFin("");
      setHoraInicial("");

      setMensajeExito("¡Tratamiento registrado con éxito!");
      setTimeout(() => setMensajeExito(""), 4000);
    } catch {
      setMensajeError("Hubo un error al registrar el tratamiento. Intenta de nuevo.");
    }
  };

  if (!pacienteId) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 text-center">
        <p className="text-gray-600 dark:text-gray-300">
          No hay un paciente asignado.{" "}
          {esPaciente ? "" : "Selecciona un paciente en el dashboard."}
        </p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-medicent-dark dark:text-teal-400 font-medium animate-pulse">
          Cargando catálogo...
        </p>
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-600 dark:text-red-400 mt-10">{error}</p>;
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-medicent-dark dark:text-white">
          Gestionar Tratamientos
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Crea un nuevo tratamiento de forma sencilla.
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

      <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-3xl shadow-lg border border-gray-100 dark:border-gray-800 p-6 sm:p-10 transition-colors duration-300">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Medicamento
            </label>
            <select
              value={medicamentoId}
              onChange={(e) => setMedicamentoId(e.target.value)}
              required
              className={inputClass}
            >
              {medicamentos.map((med) => (
                <option
                  key={med.id}
                  value={med.id}
                  className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  {med.nombre} - {med.forma_farmaceutica}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Dosis
              </label>
              <input
                type="text"
                value={dosis}
                onChange={(e) => setDosis(e.target.value)}
                required
                className={inputClass}
                placeholder="Ej: 1 tableta, 5ml"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cada cuántas horas
              </label>
              <input
                type="number"
                value={frecuenciaHoras}
                onChange={(e) => setFrecuenciaHoras(e.target.value)}
                required
                min="1"
                className={inputClass}
                placeholder="Ej: 8"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fecha de Inicio
              </label>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fecha de Finalización
              </label>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Hora de la primera toma
            </label>
            <input
              type="time"
              value={horaInicial}
              onChange={(e) => setHoraInicial(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="mt-4 w-full bg-medicent-dark hover:bg-opacity-90 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 hover:-translate-y-0.5 shadow-md cursor-pointer"
          >
            Registrar Tratamiento
          </button>
        </form>
      </div>
    </div>
  );
}