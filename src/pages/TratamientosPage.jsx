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

    // Inputs un poco más altos y suaves
    const inputClass = "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-medicent-dark focus:border-transparent transition-all bg-white";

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
                pacienteId, medicamentoId, dosis, frecuenciaHoras, fechaInicio, fechaFin, horaInicial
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
            <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
                <p className="text-gray-600">No hay un paciente asignado. {esPaciente ? "" : "Selecciona un paciente en el dashboard."}</p>
            </div>
        );
    }

    if (cargando) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-medicent-dark font-medium animate-pulse">Cargando catálogo...</p>
            </div>
        );
    }

    if (error) {
        return <p className="text-center text-red-600 mt-10">{error}</p>;
    }

    return (
        <div className="max-w-2xl mx-auto py-8 px-4">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-medicent-dark">Gestionar Tratamientos</h1>
                <p className="text-gray-500 mt-2">Crea un nuevo tratamiento de forma sencilla.</p>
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

            {/* Contenedor tipo "cristal" o más suave, menos cuadrático */}
            <div className="bg-white/70 backdrop-blur-md rounded-3xl shadow-lg border border-white/50 p-8 sm:p-10">
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Medicamento</label>
                        <select value={medicamentoId} onChange={(e) => setMedicamentoId(e.target.value)} required className={inputClass}>
                            {medicamentos.map((med) => (
                                <option key={med.id} value={med.id}>{med.nombre} - {med.forma_farmaceutica}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Dosis</label>
                            <input type="text" value={dosis} onChange={(e) => setDosis(e.target.value)} required className={inputClass} placeholder="Ej: 1 tableta, 5ml" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Cada cuántas horas</label>
                            <input type="number" value={frecuenciaHoras} onChange={(e) => setFrecuenciaHoras(e.target.value)} required min="1" className={inputClass} placeholder="Ej: 8" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Inicio</label>
                            <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} required className={inputClass} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Finalización</label>
                            <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} required className={inputClass} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Hora de la primera toma</label>
                        <input type="time" value={horaInicial} onChange={(e) => setHoraInicial(e.target.value)} required className={inputClass} />
                    </div>

                    <button type="submit" className="mt-4 w-full bg-medicent-dark hover:bg-opacity-90 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md">
                        Registrar Tratamiento
                    </button>
                </form>
            </div>
        </div>
    ); 
}