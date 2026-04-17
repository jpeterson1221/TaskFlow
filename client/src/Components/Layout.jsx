 import { NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

function Layout({ onLogout, userRole }) {

  return (
    <div className="app">
      <header className="app-header">
        <h1>TaskFlow</h1>
       <h2 className="user-role">Role: {userRole}</h2>
          <button
          onClick={onLogout}
          className="logout-button"
        >
          Logout
        </button>
        <nav className="navbar">
          <NavLink to="/" end className={({ isActive }) => "nav-tab" + (isActive ? " active" : "")}>Home</NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => "nav-tab" + (isActive ? " active" : "")}>Dashboard</NavLink>
          <NavLink to="/projects" className={({ isActive }) => "nav-tab" + (isActive ? " active" : "")}>Projects</NavLink>
          <NavLink to="/tasks" className={({ isActive }) => "nav-tab" + (isActive ? " active" : "")}>Tasks</NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
