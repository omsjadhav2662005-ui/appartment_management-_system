import { useLocation } from "react-router-dom";

const pageNames = {
  "/": "Dashboard",
  "/wings": "Wings",
  "/flats": "Flats",
  "/residents": "Residents",
  "/vehicles": "Vehicles",
  "/maintenance": "Maintenance Bills",
  "/waterbills": "Water Bills",
  "/reports": "Reports",
};

export default function Navbar({ collapsed }) {
  const location = useLocation();
  const pageName = pageNames[location.pathname] || "Page";
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <header className={`fixed top-0 right-0 z-20 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 transition-all duration-300 ${collapsed ? "left-16" : "left-64"}`}>
      <div>
        <h1 className="font-display font-bold text-slate-900 text-lg leading-tight">{pageName}</h1>
        <p className="text-xs text-slate-400">{dateStr}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse-soft"></div>
          <span className="text-xs text-slate-500 font-medium">System Online</span>
        </div>
      </div>
    </header>
  );
}
