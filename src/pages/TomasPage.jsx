import { useState, useEffect } from "react";
import { listarTomas, cambiarEstadoToma } from "../services/api";

export default function TomasPage({ usuario }) {
  const [tomas, setTomas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // 1. Derivamos el pacienteId según el rol (igual que en TratamientosPage)
  const esPaciente = usuario?.rol === "paciente";
  const pacienteGuardado = localStorage.getItem("pacienteAsignadoId");
  const pacienteAsignadoId = pacienteGuardado ? Number(pacienteGuardado) : null;
  const pacienteId = esPaciente ? usuario?.id : pacienteAsignadoId;

  // 2. La función ahora recibe el pacienteId correcto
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

  // Función para cambiar el estado de la toma a "Tomada"
  const handleMarcarTomada = async (toma_id) => {
    try {
      await cambiarEstadoToma(toma_id, "tomada");

      await obtenerTomas();

      alert("¡Medicamento marcado como tomado!");
    } catch {
      alert("No se pudo actualizar el estado de la toma.");
    }
  };

   // 4. Retorno condicional DESPUÉS de los hooks
  if (!pacienteId) {
    return (
      <p>
        No hay un paciente asignado. {esPaciente ? "" : "Ve al Dashboard para seleccionar uno."}
      </p>
    );
  }

  // Controles de estado de la pantalla antes del return
  if (cargando) {
    return <p>Cargando tus alarmas médicas...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <div>
      <h1>{esPaciente ? "Mis Tomas y Alarmas" : "Tomas del Paciente Supervisado"}</h1>
      <h2>Hola, {usuario?.nombre}</h2>

      <hr />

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

              {/* Si la toma está pendiente, mostramos el botón para tomarla */}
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
