// Modal
export function Modal({ show, onClose, title, children, size = "md" }) {
  if (!show) return null;
  const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-modal w-full ${sizes[size]} animate-slide-up max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="font-display font-bold text-slate-900 text-lg">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-lg">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// Loader
export function Loader({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" style={{ borderWidth: 3 }} />
      <p className="text-sm text-slate-400">{text}</p>
    </div>
  );
}

// Status Badge
export function StatusBadge({ status }) {
  const map = {
    Paid: "badge-paid", Pending: "badge-pending", Overdue: "badge-overdue",
    Active: "badge-active", Inactive: "badge-inactive", Left: "badge-left",
    Occupied: "badge-occupied", Vacant: "badge-vacant",
    Owner: "badge-active", Tenant: "badge-pending",
    Car: "badge-occupied", Bike: "badge-pending",
  };
  return <span className={map[status] || "badge-inactive"}>{status}</span>;
}

// Search Bar
export function SearchBar({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-9 w-64"
      />
    </div>
  );
}

// Dashboard Stat Card
export function StatCard({ title, value, subtitle, icon, color = "primary", trend }) {
  const colors = {
    primary: "from-primary-500 to-primary-600",
    emerald: "from-emerald-500 to-emerald-600",
    amber: "from-amber-400 to-amber-500",
    rose: "from-rose-400 to-rose-500",
    violet: "from-violet-500 to-violet-600",
    slate: "from-slate-400 to-slate-500",
  };
  return (
    <div className="card p-5 hover:shadow-glass transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-lg shadow-sm`}>{icon}</div>
        {trend !== undefined && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${trend >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
            {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="font-display font-bold text-2xl text-slate-900 mb-0.5">{value}</div>
      <div className="text-sm font-medium text-slate-600">{title}</div>
      {subtitle && <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>}
    </div>
  );
}

// Empty State
export function EmptyState({ message = "No data found", action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-3xl">📭</div>
      <p className="text-slate-500 text-sm">{message}</p>
      {action}
    </div>
  );
}

// Confirm Delete Dialog
export function ConfirmDialog({ show, onClose, onConfirm, title = "Delete?", message = "This action cannot be undone.", loading }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-modal w-full max-w-sm animate-slide-up p-6">
        <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">⚠️</div>
        <h3 className="font-display font-bold text-center text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-xl transition-all duration-200 disabled:opacity-60">
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Form Field
export function FormField({ label, error, children, required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

// Table wrapper
export function DataTable({ columns, children, loading, empty }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className={`table-head text-left ${col.className || ""}`}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {loading && <Loader />}
      {!loading && empty && <EmptyState message={empty} />}
    </div>
  );
}

// Toast Notification (simple)
export function Toast({ message, type = "success", onClose }) {
  const colors = { success: "bg-emerald-600", error: "bg-rose-600", info: "bg-primary-600" };
  return (
    <div className={`fixed bottom-6 right-6 z-50 ${colors[type]} text-white px-5 py-3 rounded-xl shadow-modal flex items-center gap-3 animate-slide-up`}>
      <span>{type === "success" ? "✓" : type === "error" ? "✗" : "ℹ"}</span>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="text-white/70 hover:text-white ml-2">×</button>
    </div>
  );
}
