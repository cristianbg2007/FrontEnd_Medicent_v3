import { useState, useEffect } from "react"
import { asignarPaciente, listarTratamientosPorPaciente } from "../services/api"

function DashboardPage({ usuario }) {

  const [pacienteIdForm, setPacienteIdForm] = useState("")
  const [tratamientosPaciente, setTratamientosPaciente] = useState([])
  
  const [pacienteAsignadoId, setPacienteAsignadoId] = useState(() => {
    const guardado = localStorage.getItem('pacienteAsignadoId')
    return guardado ? Number(guardado) : null
  })

  const handleAsignar = async (e) => {
    e.preventDefault()
    try {
      const idNumerico = Number(pacienteIdForm)
      await asignarPaciente(usuario.id, idNumerico)
      
      setPacienteAsignadoId(idNumerico) 
      localStorage.setItem('pacienteAsignadoId', idNumerico)

      alert("¡Paciente asignado con éxito!")
      setPacienteIdForm("") 
    } catch {
      alert("No se pudo asignar el paciente. Revisa el ID.")
    }
  }

  const handleDesvincular = () => {
    setPacienteAsignadoId(null)
    localStorage.removeItem('pacienteAsignadoId')
    setTratamientosPaciente([])
  }

   useEffect(() => {
    const cargarDatosPaciente = async () => {
      if (usuario.rol === 'cuidador' && pacienteAsignadoId !== null) {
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
  }, [pacienteAsignadoId, usuario])

  return (
     <div>
      <h1>Dashboard</h1>
      <h2>Bienvenido, {usuario.nombre}</h2>
      <p>Mi ID de Usuario: <strong>{usuario.id}</strong></p>
      <p>Rol: <strong>{usuario.rol}</strong></p>
      <hr />

      {usuario.rol === 'cuidador' && (
        <div style={{ marginTop: '20px', marginBottom: '20px', padding: '15px', border: '1px solid #ccc', maxWidth: '300px' }}>
          <h3>Asignar un Paciente a tu Cuidado</h3>
          
          {pacienteAsignadoId ? (
            <div>
              <p>Actualmente cuidando al paciente ID: <strong>{pacienteAsignadoId}</strong></p>
              <button onClick={handleDesvincular} style={{ backgroundColor: '#ffcccc', color: 'red' }}>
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
                />
              </div>
              <button type="submit" style={{ marginTop: '10px' }}>Vincular Paciente</button>
            </form>
          )}
        </div>
      )}

      {usuario.rol === 'cuidador' && pacienteAsignadoId !== null && (
        <div style={{ marginTop: '20px', marginBottom: '20px' }}>
          <h3>Tratamientos del Paciente Supervisado (ID: {pacienteAsignadoId})</h3>
          
          {tratamientosPaciente.length === 0 ? (
            <p>Este paciente no tiene tratamientos médicos registrados actualmente.</p>
          ) : (
            <ul style={{ paddingLeft: '20px' }}>
              {tratamientosPaciente.map((trat) => (
                <li key={trat.id} style={{ marginBottom: '10px' }}>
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