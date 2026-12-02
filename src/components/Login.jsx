import { useState } from "react";
import { login } from "../services/api";
import { Link } from "react-router-dom";

function Login({ onLogin }) {
    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [mensajeError, setMensajeError] = useState('')
    const [cargando, setCargando] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMensajeError('')

        if (!correo.includes('@')) {
            setMensajeError("Por favor, ingresa un correo electrónico válido.");
            return; 
        }
        if (contrasena.length < 6) {
            setMensajeError("La contraseña debe tener al menos 6 caracteres.");
            return; 
        }

        setCargando(true)

        try {
            const data = await login(correo, contrasena)
            const usuarioData = 
                {id: data.usuario.id, nombre: data.usuario.nombre, rol: data.rol}

            localStorage.setItem('token', data.token)
            localStorage.setItem('usuario', JSON.stringify(usuarioData))

            if (usuarioData.rol === "cuidador" && data.usuario.pacienteAsignadoId) {
                localStorage.setItem('pacienteAsignadoId', data.usuario.pacienteAsignadoId)
            } else {
                // Si es paciente o no tiene asignado, limpiamos el localStorage
                localStorage.removeItem('pacienteAsignadoId')
            }

            onLogin(usuarioData)
        } catch (error) {
            setMensajeError(error.message || 'Error al iniciar sesión. Verifica tus credenciales')
        } finally {
            setCargando(false)
        }
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-medicent-dark">Bienvenido</h2>
                    <p className="text-gray-500 mt-2">Ingresa a tu cuenta de Medicent</p>
                </div>

                {mensajeError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start gap-2">
                        <span>⚠️</span>
                        <p>{mensajeError}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                        <input 
                            type="email"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            placeholder="correo@gmail.com"    
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-medicent-dark focus:border-transparent transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                        <input
                            type="password"
                            value={contrasena}
                            onChange={(e) => setContrasena(e.target.value)}
                            placeholder="Ingresa tu contraseña"
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-medicent-dark focus:border-transparent transition-all"
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={cargando}
                        className="mt-2 w-full bg-medicent-dark hover:bg-opacity-90 text-white font-semibold py-3 px-4 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
                    >
                        {cargando ? 'Entrando...' : 'Iniciar Sesión'}
                    </button>
                </form> 
                
                <div className="mt-8 text-center text-sm text-gray-600">
                    <p>¿Aún no tienes una cuenta?</p>
                    <Link to="/register" className="text-medicent-teal font-semibold hover:underline mt-1 inline-block">Regístrate aquí</Link>
                </div>
            </div>
        </div>
    )
}
export default Login