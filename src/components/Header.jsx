import { Link, useLocation }from "react-router-dom";

function Header({ usuario, onLogout }) {
  const esPaciente = usuario?.rol === "paciente";
  const location = useLocation();  
  const enDashboard = location.pathname === "/dashboard";

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-medicent-dark m-0 tracking-tight">Medicent</h1>
          <p className="text-xs text-gray-500 font-medium">Gestión de medicamentos</p>
        </div>
        
        {usuario && (
          <div className="flex items-center gap-4">
            <button 
              onClick={onLogout} 
              className="px-5 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-full transition-colors cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>

      {usuario && (
        <nav className="max-w-6xl mx-auto px-4 py-2 flex gap-6 border-t border-gray-100 overflow-x-auto">
          {/* BORRE EL LINK FIJO Y DEJASTE SOLO ESTE CONDICIONAL */}
          {!enDashboard && (
            <Link to="/dashboard" className="text-sm font-medium text-gray-600 hover:text-medicent-dark py-2 transition-colors">
              Dashboard
            </Link>
          )}
          
          <Link to="/medicamentos" className="text-sm font-medium text-gray-600 hover:text-medicent-dark py-2 transition-colors">
          Medicamentos</Link>
          <Link to="/tratamientos" className="text-sm font-medium text-gray-600 hover:text-medicent-dark py-2 transition-colors">
            {esPaciente ? "Mis Tratamientos" : "Tratamientos del Paciente"}
          </Link>
          <Link to="/tomas" className="text-sm font-medium text-gray-600 hover:text-medicent-dark py-2 transition-colors">
            {esPaciente ? "Mis Tomas" : "Tomas del Paciente"}
          </Link>
        </nav>
)}
    </header>
  );
}

export default Header ;