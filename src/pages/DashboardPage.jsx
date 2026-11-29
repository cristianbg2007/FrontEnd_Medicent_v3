import { useState, useEffect } from "react"
import { asignarPaciente, listarTratamientosPorPaciente } from "../services/api"

function DashboardPage({ usuario }) {

  const [pacienteIdForm, setPacienteIdForm] = useState("")
  const [tratamientosPaciente, setTratamientosPaciente] = useState([])
  
  const [pacienteAsignadoId, setPacienteAsignadoId] = useState(() => {
    const guardado = localStorage.getItem('pacienteAsignadoId')
    return guardado ? Number(guardado) : null
  })

  // NUEVOS ESTADOS: Para los mensajes en pantalla
  const [mensajeExito, setMensajeExito] = useState("")
  const [mensajeError, setMensajeError] = useState("")

  const esCuidador = usuario?.rol === 'cuidador'

  const handleAsignar = async (e) => {
    e.preventDefault()
    setMensajeExito("")
    setMensajeError("")

    try {
      const idNumerico = Number(pacienteIdForm)
      await asignarPaciente(usuario.id, idNumerico)
      
      setPacienteAsignadoId(idNumerico) 
      localStorage.setItem('pacienteAsignadoId', idNumerico)

      // Mensaje visual de éxito
      setMensajeExito("¡Paciente asignado con éxito!")
      setTimeout(() => setMensajeExito(""), 4000)
      
      setPacienteIdForm("") 
    } catch {
      // Mensaje visual de error
      setMensajeError("No se pudo asignar el paciente. Revisa que el ID sea correcto.")
    }
  }

  const handleDesvincular = () => {
    setPacienteAsignadoId(null)
    localStorage.removeItem('pacienteAsignadoId')
    setTratamientosPaciente([])
    setMensajeExito("Paciente desvinculado correctamente.")
    setTimeout(() => setMensajeExito(""), 4000)
  }

   useEffect(() => {
    const cargarDatosPaciente = async () => {
      if (esCuidador && pacienteAsignadoId !== null) {
        try {
          const datos = await listarTratamientosPorPaciente(pacienteAsignadoId)
          setTratamientosPaciente(datos)
        } catch {
          console.log("Aún no hay tratamientos para este paciente o no se pudieron cargar.")
          setTratamientosPaciente([]) 
        }
      }
    }
    cargarDatosPaciente()
  }, [pacienteAsignadoId, esCuidador])

  return (
     <div>
      <h1>Dashboard</h1>
      <h2>Bienvenido, {usuario.nombre}</h2>
      <p>Mi ID de Usuario: <strong>{usuario.id}</strong></p>
      <p>Rol: <strong>{usuario.rol}</strong></p>
      
      {/* MOSTRAMOS LOS MENSAJES AQUÍ */}
      {mensajeExito && (
          <div style={{ padding: "10px", backgroundColor: "#d4edda", color: "#155724", border: "1px solid #c3e6cb", borderRadius: "5px", marginTop: "15px", display: "inline-block" }}>
              ✅ {mensajeExito}
          </div>
      )}
      {mensajeError && (
          <div style={{ padding: "10px", backgroundColor: "#f8d7da", color: "#721c24", border: "1px solid #f5c6cb", borderRadius: "5px", marginTop: "15px", display: "inline-block" }}>
              ❌ {mensajeError}
          </div>
      )}

      <hr />

      {esCuidador && (
        <div style={{ marginTop: '20px', marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '8px', maxWidth: '300px' }}>
          <h3>Asignar un Paciente a tu Cuidado</h3>
          
          {pacienteAsignadoId ? (
            <div>
              <p>Actualmente cuidando al paciente ID: <strong>{pacienteAsignadoId}</strong></p>
              <button 
                onClick={handleDesvincular} 
                style={{ backgroundColor: '#ffcccc', color: '#d32f2f', padding: '8px 12px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Desvincular Paciente
              </button>
            </div>
          ) : (
            <form onSubmit={handleAsignar}>
              <div>
                <label>ID del Paciente: </label>
                <input 
                  type="number" 
                  value={pacienteIdForm} 
                  onChange={(e) => setPacienteIdForm(e.target.value)} 
                  required 
                  style={{ width: "100%", padding: "5px", marginTop: "5px" }}
                />
              </div>
              <button 
                type="submit" 
                style={{ marginTop: '15px', padding: '8px 12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Vincular Paciente
              </button>
            </form>
          )}
        </div>
      )}

      {esCuidador && pacienteAsignadoId !== null && (
        <div style={{ marginTop: '20px', marginBottom: '20px' }}>
          <h3>Tratamientos del Paciente Supervisado (ID: {pacienteAsignadoId})</h3>
          
          {tratamientosPaciente.length === 0 ? (
            <p>Este paciente no tiene tratamientos médicos registrados actualmente.</p>
          ) : (
            <ul style={{ paddingLeft: '20px' }}>
              {tratamientosPaciente.map((trat) => (
                <li key={trat.id} style={{ marginBottom: '10px', padding: '10px', borderLeft: '4px solid #007bff', backgroundColor: '#f8f9fa' }}>
                  <strong>Medicamento ID:</strong> {trat.medicamento_id} — 
                  <strong> Dosis:</strong> {trat.dosis} cada 
                  <strong> {trat.frecuencia_horas} horas</strong> <br />
                  <small style={{ color: '#555' }}>
                    Vigencia: Desde {trat.fecha_inicio} hasta {trat.fecha_fin}
                  </small>
                </li>
              ))}
            </ul>
          )}
          <hr />
        </div>
      )}
    </div>
  )
}

export default DashboardPage