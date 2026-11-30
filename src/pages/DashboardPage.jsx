import { useState, useEffect } from "react"
import { asignarPaciente, listarTratamientosPorPaciente } from "../services/api"

function DashboardPage({ usuario }) {
  const [pacienteIdForm, setPacienteIdForm] = useState("")
  const [tratamientosPaciente, setTratamientosPaciente] = useState([])
  
  const [pacienteAsignadoId, setPacienteAsignadoId] = useState(() => {
    const guardado = localStorage.getItem('pacienteAsignadoId')
    return guardado ? Number(guardado) : null
  })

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

      setMensajeExito("¡Paciente asignado con éxito!")
      setTimeout(() => setMensajeExito(""), 4000)
      
      setPacienteIdForm("") 
    } catch {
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
          setTratamientosPaciente([]) 
        }
      }
    }
    cargarDatosPaciente()
  }, [pacienteAsignadoId, esCuidador])

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* Encabezado de Bienvenida */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-medicent-dark mb-2">Hola, {usuario.nombre} 👋</h1>
        <div className="flex gap-2 text-sm text-gray-600">
          <span className="bg-gray-200 px-3 py-1 rounded-full font-medium">ID: {usuario.id}</span>
          <span className="bg-medicent-teal/10 text-medicent-teal px-3 py-1 rounded-full font-bold uppercase tracking-wider">{usuario.rol}</span>
        </div>
      </div>

      {/* Mensajes globales */}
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

      {/* Sección para Cuidadores */}
      {esCuidador && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h3 className="text-xl font-semibold text-medicent-dark mb-4">Panel de Cuidador</h3>
          
          {pacienteAsignadoId ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div>
                <p className="text-gray-600 text-sm">Actualmente cuidando al paciente:</p>
                <p className="text-lg font-bold text-medicent-dark">ID: {pacienteAsignadoId}</p>
              </div>
              <button 
                onClick={handleDesvincular} 
                className="mt-3 sm:mt-0 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                Desvincular Paciente
              </button>
            </div>
          ) : (
            <form onSubmit={handleAsignar} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="w-full sm:w-64">
                <label className="block text-sm font-medium text-gray-700 mb-1">ID del Paciente</label>
                <input 
                  type="number" 
                  value={pacienteIdForm} 
                  onChange={(e) => setPacienteIdForm(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-medicent-dark focus:border-transparent transition-all"
                  placeholder="Ej. 1"
                />
              </div>
              <button 
                type="submit" 
                className="w-full sm:w-auto px-6 py-2 bg-medicent-dark hover:bg-opacity-90 text-white font-semibold rounded-xl transition-all shadow-md"
              >
                Vincular Paciente
              </button>
            </form>
          )}
        </div>
      )}

      {/* Sección de Tratamientos Supervisados */}
      {esCuidador && pacienteAsignadoId !== null && (
        <div>
          <h3 className="text-xl font-semibold text-medicent-dark mb-4">Tratamientos del Paciente (ID: {pacienteAsignadoId})</h3>
          
          {tratamientosPaciente.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
              <p>Este paciente no tiene tratamientos registrados actualmente.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {tratamientosPaciente.map((trat) => (
                <div key={trat.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 border-l-4 border-l-medicent-teal">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-800 text-lg">💊 Medicamento ID: {trat.medicamento_id}</h4>
                  </div>
                  <p className="text-gray-600 text-sm mb-2"><strong>Dosis:</strong> {trat.dosis} cada {trat.frecuencia_horas} horas</p>
                  <div className="text-xs text-gray-500 bg-gray-50 inline-block px-2 py-1 rounded">
                    Desde {trat.fecha_inicio} hasta {trat.fecha_fin}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Si es paciente, solo mostramos un mensaje de bienvenida */}
      {!esCuidador && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="text-5xl mb-4">🏥</div>
          <h3 className="text-xl font-semibold text-medicent-dark mb-2">Bienvenido a tu portal de salud</h3>
          <p className="text-gray-500 max-w-md mx-auto">Utiliza el menú superior para revisar tus tratamientos o ver tus próximas tomas programadas.</p>
        </div>
      )}

    </div>
  )
}

export default DashboardPage;