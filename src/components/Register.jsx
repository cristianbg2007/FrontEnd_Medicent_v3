import { useState } from 'react'
import { registro } from '../services/api'
import { Link } from 'react-router-dom'

function Register() {
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [confirmarContrasena, setConfirmarContrasena]=useState("")
  const [rol, setRol] = useState('paciente')
  const [mensajeExito, setMensajeExito] = useState('')
  const [mensajeError, setMensajeError] = useState('')

  const [cargando, setCargando] = useState(false)

  const inputStyle = { width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc", marginTop: "5px", boxSizing: "border-box" };


  const handleSubmit = async (e) => {
    e.preventDefault()
    setMensajeExito('')
    setMensajeError('')

    if (contrasena.length < 6) {
      setMensajeError("La contraseña debe tener al menos 6 caracteres.")
      return;
    }
    if (contrasena !== confirmarContrasena) {
      setMensajeError("Las contraseñas no coinciden. Por favor, verifícalas.")
      return;
    }

    setCargando(true)

    try {
      await registro(nombre, correo, contrasena, rol)

      setMensajeExito('Usuario registrado exitosamente. Ahora puedes iniciar sesión.')
      setNombre('')
      setCorreo('')
      setContrasena('')
      setRol('paciente')
      setConfirmarContrasena('')

      // Ocultamos el mensaje de éxito a los 5 segundos
      setTimeout(() => setMensajeExito(''), 5000);

      } catch (error) {
        setMensajeError(error.message||'Error al intentar registrarse')
      } finally {
        setCargando(false)
      }
  }

  return (
    <div>
      <h2>Crear cuenta</h2>

      {mensajeExito && (
        <div style={{ padding: "10px", backgroundColor: "#d4edda", color: "#155724", border: "1px solid #c3e6cb", borderRadius: "5px", marginBottom: "15px" }}>
        {mensajeExito}
        </div>
      )}
      {mensajeError && (
        <div style={{ padding: "10px", backgroundColor: "#f8d7da", color: "#721c24", border: "1px solid #f5c6cb", borderRadius: "5px", marginBottom: "15px" }}>
        {mensajeError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label>Nombre</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Tu nombre"
            required
          />
        </div>

        <div>
          <label>Correo</label>
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="correo@gmail.com"
            required
          />
        </div>

        <div>
          <label>Contraseña</label>
          <input
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            required
          />
        </div>

        <div>
          <label>Confirmar Contraseña</label>
          <input
            type="password"
            value={confirmarContrasena}
            onChange={(e) => setConfirmarContrasena(e.target.value)}
            placeholder="Repite tu contraseña"
            required
            style={inputStyle}
          />
        </div>

        <div>
          <label>Rol</label>
          <select value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="paciente">Paciente</option>
            <option value="cuidador">Cuidador</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button type="submit" disabled={cargando}>
          {cargando ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>

        <div>
          <p>ya tienes una cuenta?</p>
          <Link to="/login">Inicia sesión aqui</Link>
        </div>
    </div>
  )
}

export default Register
