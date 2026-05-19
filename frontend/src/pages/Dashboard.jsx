import { useEffect, useState } from "react";
import { dashboardAPI } from "../services/api";
import { StatCard, Loader, StatusBadge } from "../components/UI";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getStats()
      .then((res) => setStats(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (!stats) return <div className="text-slate-500 text-center py-16">Failed to load data</div>;

  const { overview, financials, monthlyCollection, recentResidents, recentMaintenance } = stats;

  const pieData = [
    { name: "Occupied", value: overview.occupiedFlats },
    { name: "Vacant", value: overview.vacantFlats },
  ];

  const finData = [
    { name: "Maintenance", collected: financials.maintenanceCollected, pending: financials.maintenancePending },
    { name: "Water", collected: financials.waterCollected, pending: financials.waterPending },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="page-title">Overview</h2>
        <p className="text-slate-500 text-sm mt-0.5">Society at a glance</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Wings" value={overview.totalWings} icon="🏢" color="primary" />
        <StatCard title="Total Flats" value={overview.totalFlats} subtitle={`${overview.occupiedFlats} occupied`} icon="🏠" color="violet" />
        <StatCard title="Active Residents" value={overview.activeResidents} subtitle={`${overview.totalResidents} total`} icon="👥" color="emerald" />
        <StatCard title="Total Vehicles" value={overview.totalVehicles} icon="🚗" color="amber" />
      </div>

      {/* Financial Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Collected" value={`₹${(financials.totalCollected / 1000).toFixed(0)}K`} subtitle="Total collections" icon="💰" color="emerald" />
        <StatCard title="Pending" value={`₹${(financials.totalPending / 1000).toFixed(0)}K`} subtitle={`${financials.maintenancePendingCount + financials.waterPendingCount} bills due`} icon="⏳" color="rose" />
        <StatCard title="Occupancy Rate" value={`${overview.occupancyRate}%`} subtitle={`${overview.vacantFlats} flats vacant`} icon="📊" color="primary" />
        <StatCard title="Water Pending" value={`₹${(financials.waterPending / 1000).toFixed(1)}K`} subtitle={`${financials.waterPendingCount} bills`} icon="💧" color="slate" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Monthly Collection */}
        <div className="card p-5 md:col-span-2">
          <h3 className="font-display font-bold text-slate-900 text-base mb-4">Monthly Collection (2025)</h3>
          {monthlyCollection.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyCollection}>
                <XAxis dataKey="_id" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }} />
                <Bar dataKey="total" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">No collection data</div>
          )}
        </div>

        {/* Flat Occupancy Pie */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 text-base mb-4">Flat Occupancy</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 text-center">
            <span className="text-2xl font-display font-bold text-slate-900">{overview.occupancyRate}%</span>
            <span className="text-slate-400 text-sm ml-1">occupied</span>
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-slate-900 text-base mb-4">Billing Summary</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={finData} layout="vertical">
            <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#94a3b8" }} width={80} />
            <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
            <Bar dataKey="collected" name="Collected" fill="#10b981" radius={[0, 6, 6, 0]} />
            <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[0, 6, 6, 0]} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 text-base mb-4">Recent Residents</h3>
          <div className="space-y-3">
            {recentResidents.map((r) => (
              <div key={r._id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center text-sm font-bold text-primary-700">{r.name[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800 truncate">{r.name}</div>
                  <div className="text-xs text-slate-400">{r.wing?.wingName} Wing · Flat {r.flat?.flatNumber}</div>
                </div>
                <StatusBadge status={r.residentStatus} />
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 text-base mb-4">Recent Payments</h3>
          <div className="space-y-3">
            {recentMaintenance.map((m) => (
              <div key={m._id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-sm">💳</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800 truncate">{m.residentId?.name}</div>
                  <div className="text-xs text-slate-400">{m.month} {m.year}</div>
                </div>
                <div className="text-sm font-semibold text-emerald-600">₹{m.amount?.toLocaleString()}</div>
              </div>
            ))}
            {recentMaintenance.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No recent payments</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
