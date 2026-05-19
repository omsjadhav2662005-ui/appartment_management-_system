import { useEffect, useState } from "react";
import { maintenanceAPI, waterBillAPI, residentAPI, flatAPI, wingAPI } from "../services/api";
import { Loader } from "../components/UI";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from "recharts";

const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6", "#06b6d4"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState({
    maintenance: [], water: [], residents: [],
    flats: [], wings: [], mainSummary: [], waterSummary: []
  });

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [mRes, wRes, rRes, fRes, wgRes, msRes, wsRes] = await Promise.all([
          maintenanceAPI.getAll({ year }),
          waterBillAPI.getAll({ year }),
          residentAPI.getAll(),
          flatAPI.getAll(),
          wingAPI.getAll(),
          maintenanceAPI.getSummary({ year }),
          waterBillAPI.getSummary({ year }),
        ]);
        setData({
          maintenance: mRes.data.data,
          water: wRes.data.data,
          residents: rRes.data.data,
          flats: fRes.data.data,
          wings: wgRes.data.data,
          mainSummary: msRes.data.data,
          waterSummary: wsRes.data.data,
        });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [year]);

  if (loading) return <Loader text="Generating reports..." />;

  // Monthly maintenance collection
  const monthlyMaint = MONTHS.map(m => {
    const bills = data.maintenance.filter(b => b.month === m);
    return {
      month: m.slice(0, 3),
      collected: bills.filter(b => b.paymentStatus === "Paid").reduce((s, b) => s + b.amount, 0),
      pending: bills.filter(b => b.paymentStatus !== "Paid").reduce((s, b) => s + b.amount, 0),
    };
  }).filter(m => m.collected > 0 || m.pending > 0);

  // Monthly water collection
  const monthlyWater = MONTHS.map(m => {
    const bills = data.water.filter(b => b.month === m);
    return {
      month: m.slice(0, 3),
      collected: bills.filter(b => b.paymentStatus === "Paid").reduce((s, b) => s + b.amount, 0),
      pending: bills.filter(b => b.paymentStatus !== "Paid").reduce((s, b) => s + b.amount, 0),
    };
  }).filter(m => m.collected > 0 || m.pending > 0);

  // Flat type distribution
  const flatTypes = ["1BHK","2BHK","3BHK"].map(t => ({
    name: t,
    value: data.flats.filter(f => f.flatType === t).length,
  }));

  // Resident type distribution
  const residentTypes = [
    { name: "Owner", value: data.residents.filter(r => r.occupancyType === "Owner").length },
    { name: "Tenant", value: data.residents.filter(r => r.occupancyType === "Tenant").length },
  ];

  // Resident status distribution
  const residentStatus = [
    { name: "Active", value: data.residents.filter(r => r.residentStatus === "Active").length },
    { name: "Inactive", value: data.residents.filter(r => r.residentStatus === "Inactive").length },
    { name: "Left", value: data.residents.filter(r => r.residentStatus === "Left").length },
  ].filter(s => s.value > 0);

  // Wing-wise occupancy
  const wingOccupancy = data.wings.map(w => ({
    name: `${w.wingName} Wing`,
    total: data.flats.filter(f => f.wing?._id === w._id || f.wing === w._id).length,
    occupied: data.flats.filter(f => (f.wing?._id === w._id || f.wing === w._id) && f.occupancyStatus === "Occupied").length,
  }));

  const totalMaintCollected = data.mainSummary.find(s => s._id === "Paid")?.total || 0;
  const totalMaintPending = data.mainSummary.find(s => s._id === "Pending")?.total || 0;
  const totalWaterCollected = data.waterSummary.find(s => s._id === "Paid")?.total || 0;
  const totalWaterPending = data.waterSummary.find(s => s._id === "Pending")?.total || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Reports & Analytics</h2>
          <p className="text-slate-500 text-sm">Comprehensive society data overview</p>
        </div>
        <select className="input-field w-32" value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Maintenance Collected", value: `₹${(totalMaintCollected/1000).toFixed(1)}K`, color: "emerald", icon: "🔧" },
          { label: "Maintenance Pending", value: `₹${(totalMaintPending/1000).toFixed(1)}K`, color: "amber", icon: "⏳" },
          { label: "Water Collected", value: `₹${(totalWaterCollected/1000).toFixed(1)}K`, color: "blue", icon: "💧" },
          { label: "Water Pending", value: `₹${(totalWaterPending/1000).toFixed(1)}K`, color: "rose", icon: "💸" },
        ].map((k, i) => (
          <div key={i} className="card p-5">
            <div className="text-2xl mb-2">{k.icon}</div>
            <div className={`font-display font-bold text-xl text-${k.color}-600`}>{k.value}</div>
            <div className="text-sm text-slate-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Monthly Maintenance ({year})</h3>
          {monthlyMaint.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyMaint}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="collected" name="Collected" fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-48 text-slate-400">No data for {year}</div>}
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Monthly Water Bills ({year})</h3>
          {monthlyWater.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyWater}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="collected" name="Collected" fill="#0ea5e9" radius={[4,4,0,0]} />
                <Bar dataKey="pending" name="Pending" fill="#f43f5e" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-48 text-slate-400">No data for {year}</div>}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Flat Type Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={flatTypes} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {flatTypes.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Owner vs Tenant</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={residentTypes} cx="50%" cy="50%" innerRadius={35} outerRadius={70} dataKey="value" paddingAngle={4}>
                {residentTypes.map((_, i) => <Cell key={i} fill={COLORS[i + 1]} />)}
              </Pie>
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Resident Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={residentStatus} cx="50%" cy="50%" outerRadius={70} dataKey="value" paddingAngle={3}>
                {residentStatus.map((_, i) => <Cell key={i} fill={["#10b981","#94a3b8","#f43f5e"][i]} />)}
              </Pie>
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Wing-wise Occupancy */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-slate-900 mb-4">Wing-wise Occupancy</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={wingOccupancy} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: "#64748b" }} width={70} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="total" name="Total Flats" fill="#e2e8f0" radius={[0,4,4,0]} />
            <Bar dataKey="occupied" name="Occupied" fill="#0ea5e9" radius={[0,4,4,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-display font-bold text-slate-900">Billing Summary by Wing</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {["Wing","Total Bills","Paid Bills","Paid Amount","Pending Bills","Pending Amount","Collection Rate"].map(h => (
                  <th key={h} className="table-head text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.wings.map(w => {
                const wMaint = data.maintenance.filter(b => b.wingId?._id === w._id || b.wingId === w._id || b.residentId?.wing?._id === w._id);
                const paid = wMaint.filter(b => b.paymentStatus === "Paid");
                const pending = wMaint.filter(b => b.paymentStatus !== "Paid");
                const paidAmt = paid.reduce((s, b) => s + b.amount, 0);
                const pendingAmt = pending.reduce((s, b) => s + b.amount, 0);
                const rate = wMaint.length > 0 ? Math.round((paid.length / wMaint.length) * 100) : 0;
                return (
                  <tr key={w._id} className="hover:bg-slate-50">
                    <td className="table-cell font-medium">{w.wingName} Wing</td>
                    <td className="table-cell">{wMaint.length}</td>
                    <td className="table-cell text-emerald-600">{paid.length}</td>
                    <td className="table-cell font-semibold text-emerald-600">₹{paidAmt.toLocaleString()}</td>
                    <td className="table-cell text-amber-600">{pending.length}</td>
                    <td className="table-cell font-semibold text-amber-600">₹{pendingAmt.toLocaleString()}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                          <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${rate}%` }} />
                        </div>
                        <span className="text-xs font-medium text-slate-600">{rate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
