import { useState, useEffect } from "react";
import { listarTomas, cambiarEstadoToma } from "../services/api";

export default function TomasPage({ usuario }) {
  const [tomas, setTomas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  
  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");

  const esPaciente = usuario?.rol === "paciente";
  const pacienteGuardado = localStorage.getItem("pacienteAsignadoId");
  const pacienteAsignadoId = pacienteGuardado ? Number(pacienteGuardado) : null;
  const pacienteId = esPaciente ? usuario?.id : pacienteAsignadoId;

  const obtenerTomas = async () => {
    try {
      const datos = await listarTomas(pacienteId);
      setTomas(datos);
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

  if (!pacienteId) {
    return (
      <div className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
        <p className="text-gray-600">No hay un paciente asignado. {esPaciente ? "" : "Ve al Dashboard para seleccionar uno."}</p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-medicent-dark font-medium animate-pulse">Cargando alarmas médicas...</p>
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-600 mt-10">{error}</p>;
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-medicent-dark mb-2">
          {esPaciente ? "Mis Tomas y Alarmas" : "Tomas del Paciente"}
        </h1>
        <p className="text-gray-500">Hola, {usuario?.nombre}. Aquí está tu cronograma.</p>
      </div>

      {mensajeExito && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-start gap-2">
            <span>✅</span> <p>{mensajeExito}</p>
        </div>
      )}
      {mensajeError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start gap-2">
            <span>⚠️</span> <p>{mensajeError}</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {tomas.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
            <p>No tienes tomas programadas o pendientes por ahora. 🎉</p>
          </div>
        ) : (
          tomas.map((toma) => (
            <div 
              key={toma.id} 
              className={`p-5 rounded-2xl border transition-all ${
                toma.estado === "tomada" 
                  ? "bg-green-50/50 border-green-100" 
                  : "bg-orange-50/50 border-orange-200 shadow-sm hover:shadow-md"
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded-lg ${toma.estado === "tomada" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg">Tratamiento ID: {toma.tratamiento_id}
                      {toma.medicamento_nombre || "Medicamento"}
                    </h3>
                    
                    {toma.estado === "tomada" && (
                      <span className="bg-green-200 text-green-800 text-xs font-bold px-3 py-1 rounded-full">
                        Completada
                      </span>
                    )}
                  </div>
                  
                  <p className="text-gray-600 text-sm ml-12">
                    <strong>Programada para:</strong> {toma.fecha_hora_programada}
                  </p>
                  <p>Estado: <span className="font-medium capitalize">{toma.estado}</span></p>
                  
                  {/* EL ID DEL TRATAMIENTO SOLO SE LO MOSTRAMOS AL CUIDADOR */}
                  {!esPaciente && (
                    <p className="bg-gray-100 text-xs px-2 py-0.5 rounded text-gray-500">
                      Ref ID: {toma.tratamiento_id}
                    </p>
                  )}
                </div>
                {/* Aquí está el botón con su condicional y apertura correcta */}
                {toma.estado === "pendiente" && (
                  <button
                    onClick={() => handleMarcarTomada(toma.id)}
                    className="w-full sm:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Confirmar Toma Ahora
                  </button>
                )}
                
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}