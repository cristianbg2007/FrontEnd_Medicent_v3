import { Link } from "react-router-dom";

function Header({ usuario, onLogout }) {
  const esPaciente = usuario?.rol === "paciente";

  return (
    <header style={{ padding: "1rem", borderBottom: "1px solid #ccc", marginBottom: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0 }}>Medicent</h1>
          <small>Gestión de medicamentos</small>
        </div>
        
        {/* Solo mostramos los datos del usuario si hay sesión activa */}
        {usuario && (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span>Hola, <strong>{usuario.nombre}</strong> ({usuario.rol})</span>
            <button onClick={onLogout} style={{ padding: "0.5rem 1rem", cursor: "pointer" }}>
              Cerrar sesión
            </button>
          </div>
        )}
      </div>

      {/* Menú de navegación dinámico según el rol */}
      {usuario && (
        <nav style={{ marginTop: "1rem", display: "flex", gap: "1.5rem" }}>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/medicamentos">Medicamentos</Link>
          <Link to="/tratamientos">
            {esPaciente ? "Mis Tratamientos" : "Tratamientos del Paciente"}
          </Link>
          <Link to="/tomas">
            {esPaciente ? "Mis Tomas" : "Tomas del Paciente"}
          </Link>
        </nav>
      )}
    </header>
  );
}

export default Header;