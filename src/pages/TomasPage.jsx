import { useState, useEffect } from "react";
import { listarTomas, cambiarEstadoToma } from "../services/api";

export default function TomasPage({ usuario }) {
  const [tomas, setTomas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  
  // NUEVOS ESTADOS: Mensajes en pantalla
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
    // Limpiamos mensajes previos
    setMensajeExito("");
    setMensajeError("");

    try {
      await cambiarEstadoToma(toma_id, "tomada");
      await obtenerTomas();

      // Mostramos mensaje de éxito
      setMensajeExito("¡Medicamento marcado como tomado!");
      setTimeout(() => setMensajeExito(""), 4000);

    } catch {
      setMensajeError("No se pudo actualizar el estado de la toma.");
    }
  };

  // Retornos condicionales
  if (!pacienteId) {
    return (
      <p>
        No hay un paciente asignado. {esPaciente ? "" : "Ve al Dashboard para seleccionar uno."}
      </p>
    );
  }

  if (cargando) {
    return <p>Cargando tus alarmas médicas...</p>;
  }

  if (error) {
    return <p style={{ color: "red" }}>Error: {error}</p>;
  }

  return (
    <div>
      <h1>{esPaciente ? "Mis Tomas y Alarmas" : "Tomas del Paciente Supervisado"}</h1>
      <h2>Hola, {usuario?.nombre}</h2>

      <hr />

      {/* AQUÍ MOSTRAMOS LOS MENSAJES */}
      {mensajeExito && (
        <div style={{ padding: "10px", backgroundColor: "#d4edda", color: "#155724", border: "1px solid #c3e6cb", borderRadius: "5px", marginBottom: "15px", display: "inline-block" }}>
          ✅ {mensajeExito}
        </div>
      )}
      {mensajeError && (
        <div style={{ padding: "10px", backgroundColor: "#f8d7da", color: "#721c24", border: "1px solid #f5c6cb", borderRadius: "5px", marginBottom: "15px", display: "inline-block" }}>
          ❌ {mensajeError}
        </div>
      )}

      <h3>Listado de Alertas</h3>
      {tomas.length === 0 ? (
        <p>No tienes tomas programadas o pendientes.</p>
      ) : (
        <ul
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            padding: 0,
          }}
        >
          {tomas.map((toma) => (
            <li
              key={toma.id}
              style={{
                listStyle: "none",
                padding: "15px",
                border: "1px solid #ccc",
                borderRadius: "5px",
                backgroundColor: toma.estado === "tomada" ? "#e2f0d9" : "#fff",
              }}
            >
              <div>
                <strong>Tratamiento ID:</strong> {toma.tratamiento_id} <br />
                <strong>Programada para:</strong> {toma.fecha_hora_programada} <br />
                <strong>Estado actual:</strong> <span>{toma.estado}</span>
              </div>

              {toma.estado === "pendiente" && (
                <button
                  onClick={() => handleMarcarTomada(toma.id)}
                  style={{
                    marginTop: "10px",
                    padding: "5px 10px",
                    backgroundColor: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                  }}
                >
                  Marcar como Tomada
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}