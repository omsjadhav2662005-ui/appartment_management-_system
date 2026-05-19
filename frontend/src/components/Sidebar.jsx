import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/wings", label: "Wings", icon: "🏢" },
  { to: "/flats", label: "Flats", icon: "🏠" },
  { to: "/residents", label: "Residents", icon: "👥" },
  { to: "/vehicles", label: "Vehicles", icon: "🚗" },
  { to: "/maintenance", label: "Maintenance", icon: "🔧" },
  { to: "/waterbills", label: "Water Bills", icon: "💧" },
  { to: "/reports", label: "Reports", icon: "📈" },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-slate-900 text-white flex flex-col transition-all duration-300 z-30 ${collapsed ? "w-16" : "w-64"}`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-700/50 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-lg flex-shrink-0 shadow-lg">🏛️</div>
        {!collapsed && (
          <div>
            <div className="font-display font-bold text-white text-sm leading-tight">ApartmentMS</div>
            <div className="text-slate-400 text-xs">Admin Portal</div>
          </div>
        )}
      </div>

      {/* Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-14 w-6 h-6 bg-slate-700 hover:bg-slate-600 rounded-full flex items-center justify-center text-xs shadow-md transition-colors"
      >
        {collapsed ? "›" : "‹"}
      </button>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {!collapsed && <div className="px-4 mb-2 section-label text-slate-500 text-xs">Navigation</div>}
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl transition-all duration-150 group mb-0.5 ${
                isActive
                  ? "bg-primary-600 text-white shadow-sm"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              } ${collapsed ? "justify-center px-2" : ""}`
            }
            title={collapsed ? item.label : ""}
          >
            <span className="text-base">{item.icon}</span>
            {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Admin info */}
      <div className={`border-t border-slate-700/50 p-4 ${collapsed ? "flex justify-center" : ""}`}>
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {admin?.fullName?.[0] || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{admin?.fullName || "Admin"}</div>
              <div className="text-xs text-slate-400 truncate">{admin?.username}</div>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-rose-400 transition-colors text-sm" title="Logout">⎋</button>
          </div>
        ) : (
          <button onClick={handleLogout} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-900/30 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors" title="Logout">⎋</button>
        )}
      </div>
    </aside>
  );
}
