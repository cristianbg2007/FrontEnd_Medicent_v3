import { useEffect, useState } from "react"
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Header from "./components/Header"
import LoginPage from "./pages/LoginPage" 
import DashboardPage from './pages/DashboardPage'
import Register from "./components/Register"
import MedicamentosPage from "./pages/MedicamentosPage"
import TratamientosPage from "./pages/TratamientosPage"
import TomasPage from './pages/TomasPage'


function App(){
  const [usuario,setUsuario]= useState(null)

  //para ver sialgun usuario esta guardado en el token
  useEffect(() =>{
    const usuarioGuardado = localStorage.getItem('usuario')
    if(usuarioGuardado){
      setUsuario(JSON.parse(usuarioGuardado))
    }
  },[])

  const handleLogin = (usuarioData) => {
    setUsuario(usuarioData)
  }

  const handleLogout = () =>{
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    localStorage.removeItem("pacienteAsignadoId");
    setUsuario(null)
  }


  return(
    <BrowserRouter>
    {/* 1. El Header va aquí, dentro del Router y recibiendo las props */}
      <Header usuario={usuario} onLogout={handleLogout} />
      <div>
        <main style={{ padding: '20px' }}>
          <Routes>
            {/* 2. Si ya hay usuario, el login redirige al dashboard */}
            <Route 
              path="/login" 
              element={usuario ? <Navigate to="/dashboard" /> : <LoginPage onLogin={handleLogin} />} 
            />

            {/* 3. Rutas protegidas: si no hay usuario, van al login */}
            <Route 
              path="/dashboard" 
              element={usuario ? <DashboardPage usuario={usuario} /> : <Navigate to="/login" />} 
            />

            {/* Ruta pública para registrarse */}
            <Route 
              path="/register" 
              element={usuario ? <Navigate to="/dashboard" /> : <Register />} 
            />

            <Route 
              path="/tratamientos" 
              element={usuario ? <TratamientosPage usuario={usuario} /> : <Navigate to="/login" />} 
            />

            <Route 
              path="/medicamentos" 
              element={usuario ? <MedicamentosPage usuario={usuario} /> : <Navigate to="/login" />} 
            />

            <Route 
              path="/tomas" 
              element={usuario ? <TomasPage usuario={usuario} /> : <Navigate to="/login" />} 
            />

            {/* (Agrega aquí tus otras rutas como /medicamentos) */}

            {/* 4. Redirección por defecto: la raíz (/) va al dashboard o login */}
            <Route path="/" element={<Navigate to={usuario ? "/dashboard" : "/login"} />} />

            {/* 5. Cualquier ruta inválida va al dashboard o login */}
            <Route path="*" element={<Navigate to={usuario ? "/dashboard" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;