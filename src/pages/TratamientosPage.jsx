import { useState, useEffect } from "react";
import { crearTratamiento, listarMedicamentos } from "../services/api";

export default function TratamientosPage({ usuario }) {

    const [medicamentos, setMedicamentos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState("")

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

    // Retornos condicionales (solo una vez)
    if (!pacienteId) {
        return (
            <p>
                No hay un paciente asignado. {esPaciente ? "" : "Selecciona un paciente en el dashboard."}
            </p>
        );
    }

    if (cargando) {
        return <p>Cargando catálogo y preparando el formulario...</p>;
    }

    if (error) {
        return <p style={{ color: "red" }}>Error: {error}</p>;
    }

    return (
        <div>
            <h1>Gestionar tus Tratamientos</h1>

            {mensajeExito && (
                <div style={{ padding: "10px", backgroundColor: "#d4edda", color: "#155724", border: "1px solid #c3e6cb", borderRadius: "5px", marginBottom: "15px", maxWidth: "400px" }}>
                    ✅ {mensajeExito}
                </div>
            )}
            {mensajeError && (
                <div style={{ padding: "10px", backgroundColor: "#f8d7da", color: "#721c24", border: "1px solid #f5c6cb", borderRadius: "5px", marginBottom: "15px", maxWidth: "400px" }}>
                    ❌ {mensajeError}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "400px" }}>
                
                <div>
                    <label>Selecciona el Medicamento: </label>
                    <select 
                        value={medicamentoId} 
                        onChange={(e) => setMedicamentoId(e.target.value)}
                        required
                        style={{ width: "100%", padding: "5px" }}
                    >
                        {medicamentos.map((med) => (
                            <option key={med.id} value={med.id}>
                                {med.nombre} - {med.forma_farmaceutica}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Dosis (ej: 1 tableta, 5ml): </label>
                    <input 
                        type="text" 
                        value={dosis} 
                        onChange={(e) => setDosis(e.target.value)} 
                        required 
                        style={{ width: "100%", padding: "5px" }}
                    />
                </div>

                <div>
                    <label>Cada cuántas horas: </label>
                    <input 
                        type="number" 
                        value={frecuenciaHoras} 
                        onChange={(e) => setFrecuenciaHoras(e.target.value)} 
                        required 
                        min="1"
                        style={{ width: "100%", padding: "5px" }}
                    />
                </div>

                <div>
                    <label>Fecha de Inicio: </label>
                    <input 
                        type="date" 
                        value={fechaInicio} 
                        onChange={(e) => setFechaInicio(e.target.value)} 
                        required 
                        style={{ width: "100%", padding: "5px" }}
                    />
                </div>

                <div>
                    <label>Fecha de Finalización: </label>
                    <input 
                        type="date" 
                        value={fechaFin} 
                        onChange={(e) => setFechaFin(e.target.value)} 
                        required 
                        style={{ width: "100%", padding: "5px" }}
                    />
                </div>

                <div>
                    <label>Hora de la primera toma: </label>
                    <input 
                        type="time" 
                        value={horaInicial} 
                        onChange={(e) => setHoraInicial(e.target.value)} 
                        required 
                        style={{ width: "100%", padding: "5px" }}
                    />
                </div>

                <button type="submit" style={{ marginTop: "15px", padding: "10px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
                    Registrar Tratamiento
                </button>
            </form>
        </div>
    ); 
}