import { NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

const Layout = ({ onLogout, userRole }) => {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-title">TaskFlow</div>
        <div className="role-badge">Role: {userRole}</div>

        <nav className="navbar">
          
          <NavLink to="/dashboard" className="nav-tab">
            Dashboard
          </NavLink>
          <NavLink to="/projects" className="nav-tab">
            Projects
          </NavLink>
          <NavLink to="/tasks" className="nav-tab">
            Tasks
          </NavLink>
          <NavLink to="/" className="nav-tab">
            Profile
          </NavLink>
        </nav>

        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <main className="app-main">
        <div className="topbar">
          <h1>Project Management Dashboard</h1>
        </div>

        <div className="page-body">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;