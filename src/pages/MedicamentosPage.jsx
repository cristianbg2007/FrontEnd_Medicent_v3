import { useState, useEffect } from "react";
import { crearMedicamento, listarMedicamentos } from "../services/api";

export default function MedicamentosPage({ usuario }) {
  const [medicamentos, setMedicamentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [formaFarmaceutica, setFormaFarmaceutica] = useState("");

  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-medicent-dark dark:focus:ring-teal-500 focus:border-transparent transition-all duration-300 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500";

  const obtenerMedicamentos = async () => {
    try {
      const datos = await listarMedicamentos();
      setMedicamentos(datos);
      setError("");
    } catch {
      setError("No se pudo cargar el catálogo de medicamentos.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    obtenerMedicamentos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeExito("");
    setMensajeError("");

    try {
      await crearMedicamento(nombre, descripcion, formaFarmaceutica);

      setNombre("");
      setDescripcion("");
      setFormaFarmaceutica("");

      await obtenerMedicamentos();

      setMensajeExito("¡Medicamento creado exitosamente!");
      setTimeout(() => setMensajeExito(""), 4000);
    } catch (err) {
      setMensajeError(err.message || "No se pudo crear el medicamento.");
    }
  };

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-medicent-dark dark:text-teal-400 font-medium animate-pulse">
          Cargando catálogo de medicamentos...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 text-center">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-medicent-dark dark:text-white mb-2">
          Catálogo de Medicamentos
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Hola, {usuario?.nombre}. Aquí puedes ver y agregar medicamentos.
        </p>
      </div>

      {mensajeExito && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-xl text-sm flex items-start gap-2">
          <span>✅</span>
          <p>{mensajeExito}</p>
        </div>
      )}
      {mensajeError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-sm flex items-start gap-2">
          <span>⚠️</span>
          <p>{mensajeError}</p>
        </div>
      )}

      {/* Formulario de creación */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 sm:p-8 mb-10 transition-colors duration-300">
        <h2 className="text-xl font-semibold text-medicent-dark dark:text-white mb-6">
          Agregar nuevo medicamento
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Nombre *
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              className={inputClass}
              placeholder="Ej: Paracetamol, Ibuprofeno..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Descripción
            </label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className={inputClass}
              placeholder="Ej: Analgésico y antipirético"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Forma farmacéutica
            </label>
            <input
              type="text"
              value={formaFarmaceutica}
              onChange={(e) => setFormaFarmaceutica(e.target.value)}
              className={inputClass}
              placeholder="Ej: Tableta, Jarabe, Cápsula..."
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full sm:w-auto self-start px-8 py-3 bg-medicent-dark hover:bg-opacity-90 text-white font-semibold rounded-xl transition-all duration-300 hover:-translate-y-0.5 shadow-md cursor-pointer"
          >
            Guardar Medicamento
          </button>
        </form>
      </div>

      {/* Listado */}
      <div>
        <h2 className="text-xl font-semibold text-medicent-dark dark:text-white mb-4">
          Listado de medicamentos ({medicamentos.length})
        </h2>

        {medicamentos.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
            <p>No hay medicamentos registrados todavía.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {medicamentos.map((med) => (
              <div
                key={med.id}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 border-l-4 border-l-medicent-teal hover:scale-[1.02] transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-800 dark:text-white text-lg">
                    {med.nombre}
                  </h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    ID: {med.id}
                  </span>
                </div>

                {med.forma_farmaceutica && (
                  <p className="text-sm text-medicent-teal dark:text-teal-400 font-medium mb-1">
                    {med.forma_farmaceutica}
                  </p>
                )}

                {med.descripcion && (
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    {med.descripcion}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}