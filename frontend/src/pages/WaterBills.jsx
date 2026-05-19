import { useEffect, useState } from "react";
import { waterBillAPI, residentAPI, wingAPI } from "../services/api";
import { Modal, Loader, ConfirmDialog, DataTable, StatusBadge, SearchBar, FormField, Toast } from "../components/UI";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const YEARS = [2023, 2024, 2025, 2026];

function WaterBillForm({ data, onChange, residents }) {
  const unitConsumed = (data.currentReading || 0) - (data.previousReading || 0);
  const rate = data.ratePerUnit || 5;
  const calcAmount = unitConsumed > 0 ? unitConsumed * rate : 0;

  const handleChange = (updates) => {
    const merged = { ...data, ...updates };
    const units = (merged.currentReading || 0) - (merged.previousReading || 0);
    merged.amount = units > 0 ? units * (merged.ratePerUnit || 5) : 0;
    onChange(merged);
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Resident" required>
          <select className="input-field" value={data.residentId || ""} onChange={e => {
            const r = residents.find(r => r._id === e.target.value);
            onChange({ ...data, residentId: e.target.value, flatId: r?.flat?._id, wingId: r?.wing?._id });
          }}>
            <option value="">Select Resident</option>
            {residents.map(r => <option key={r._id} value={r._id}>{r.name} — {r.flat?.flatNumber} ({r.wing?.wingName})</option>)}
          </select>
        </FormField>
      </div>
      <FormField label="Month" required>
        <select className="input-field" value={data.month || ""} onChange={e => handleChange({ month: e.target.value })}>
          <option value="">Select Month</option>
          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </FormField>
      <FormField label="Year" required>
        <select className="input-field" value={data.year || new Date().getFullYear()} onChange={e => handleChange({ year: Number(e.target.value) })}>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </FormField>
      <FormField label="Previous Reading (Units)">
        <input type="number" className="input-field" value={data.previousReading || ""} onChange={e => handleChange({ previousReading: Number(e.target.value) })} placeholder="100" />
      </FormField>
      <FormField label="Current Reading (Units)" required>
        <input type="number" className="input-field" value={data.currentReading || ""} onChange={e => handleChange({ currentReading: Number(e.target.value) })} placeholder="125" />
      </FormField>
      <FormField label="Rate per Unit (₹)">
        <input type="number" className="input-field" value={data.ratePerUnit || 5} onChange={e => handleChange({ ratePerUnit: Number(e.target.value) })} />
      </FormField>
      <FormField label="Calculated Amount (₹)">
        <div className="input-field bg-slate-50 text-slate-600 flex items-center gap-2">
          <span className="font-semibold text-primary-600">₹{calcAmount.toLocaleString()}</span>
          <span className="text-xs text-slate-400">({unitConsumed} units × ₹{rate})</span>
        </div>
      </FormField>

      {/* Override amount */}
      <div className="col-span-2">
        <FormField label="Bill Amount (₹) — override if needed" required>
          <input type="number" className="input-field" value={data.amount || ""} onChange={e => onChange({ ...data, amount: Number(e.target.value) })} placeholder={calcAmount} />
        </FormField>
      </div>

      <FormField label="Due Date">
        <input type="date" className="input-field" value={data.dueDate ? data.dueDate.split("T")[0] : ""} onChange={e => onChange({ ...data, dueDate: e.target.value })} />
      </FormField>
      <FormField label="Payment Status">
        <select className="input-field" value={data.paymentStatus || "Pending"} onChange={e => onChange({ ...data, paymentStatus: e.target.value })}>
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
        </select>
      </FormField>
      <FormField label="Payment Method">
        <select className="input-field" value={data.paymentMethod || ""} onChange={e => onChange({ ...data, paymentMethod: e.target.value })}>
          <option value="">Select Method</option>
          {["Cash","UPI","Online","Cheque"].map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </FormField>
      {data.paymentStatus === "Paid" && (
        <FormField label="Paid Date">
          <input type="date" className="input-field" value={data.paidDate ? data.paidDate.split("T")[0] : ""} onChange={e => onChange({ ...data, paidDate: e.target.value })} />
        </FormField>
      )}
      <div className="col-span-2">
        <FormField label="Notes">
          <textarea className="input-field resize-none" rows={2} value={data.notes || ""} onChange={e => onChange({ ...data, notes: e.target.value })} />
        </FormField>
      </div>
    </div>
  );
}

export default function WaterBills() {
  const [bills, setBills] = useState([]);
  const [residents, setResidents] = useState([]);
  const [wings, setWings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ status: "", month: "", year: "", wing: "" });
  const [modal, setModal] = useState({ show: false, mode: "add", data: {} });
  const [confirm, setConfirm] = useState({ show: false, id: null });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState([]);

  const showToast = (msg, type = "success") => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter.status) params.status = filter.status;
      if (filter.month) params.month = filter.month;
      if (filter.year) params.year = filter.year;
      if (filter.wing) params.wing = filter.wing;
      const [bRes, rRes, wRes, sRes] = await Promise.all([
        waterBillAPI.getAll(params),
        residentAPI.getAll({ status: "Active" }),
        wingAPI.getAll(),
        waterBillAPI.getSummary({ year: new Date().getFullYear() }),
      ]);
      setBills(bRes.data.data);
      setResidents(rRes.data.data);
      setWings(wRes.data.data);
      setSummary(sRes.data.data);
    } catch { showToast("Failed to load data", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filter]);

  const filtered = bills.filter(b =>
    b.residentId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    b.month?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === "add") await waterBillAPI.create(modal.data);
      else await waterBillAPI.update(modal.data._id, modal.data);
      showToast(`Water bill ${modal.mode === "add" ? "created" : "updated"} successfully`);
      setModal({ show: false, mode: "add", data: {} });
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || "Failed", "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await waterBillAPI.delete(confirm.id);
      showToast("Water bill deleted");
      setConfirm({ show: false, id: null });
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || "Delete failed", "error"); }
    finally { setSaving(false); }
  };

  const markPaid = async (bill) => {
    try {
      await waterBillAPI.update(bill._id, { paymentStatus: "Paid", paidDate: new Date().toISOString() });
      showToast("Marked as paid");
      fetchData();
    } catch { showToast("Failed to update", "error"); }
  };

  const totalPending = summary.find(s => s._id === "Pending")?.total || 0;
  const totalPaid = summary.find(s => s._id === "Paid")?.total || 0;
  const pendingCount = summary.find(s => s._id === "Pending")?.count || 0;

  const cols = [
    { label: "Resident" }, { label: "Period" }, { label: "Meter Reading" },
    { label: "Units" }, { label: "Amount" }, { label: "Due Date" },
    { label: "Status" }, { label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Water Bills</h2>
          <p className="text-slate-500 text-sm">{bills.length} bills total</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ show: true, mode: "add", data: { paymentStatus: "Pending", year: new Date().getFullYear(), previousReading: 0, currentReading: 0, ratePerUnit: 5, amount: 0 } })}>+ Create Bill</button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 border-l-4 border-l-blue-500">
          <div className="text-xs text-slate-400 mb-1">💧 Collected (This Year)</div>
          <div className="font-display font-bold text-xl text-blue-600">₹{totalPaid.toLocaleString()}</div>
        </div>
        <div className="card p-4 border-l-4 border-l-amber-400">
          <div className="text-xs text-slate-400 mb-1">Pending Amount</div>
          <div className="font-display font-bold text-xl text-amber-600">₹{totalPending.toLocaleString()}</div>
        </div>
        <div className="card p-4 border-l-4 border-l-rose-400">
          <div className="text-xs text-slate-400 mb-1">Pending Bills</div>
          <div className="font-display font-bold text-xl text-rose-600">{pendingCount} Bills</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by resident..." />
        <select className="input-field w-36" value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Overdue">Overdue</option>
        </select>
        <select className="input-field w-36" value={filter.month} onChange={e => setFilter({ ...filter, month: e.target.value })}>
          <option value="">All Months</option>
          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="input-field w-28" value={filter.year} onChange={e => setFilter({ ...filter, year: e.target.value })}>
          <option value="">All Years</option>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select className="input-field w-36" value={filter.wing} onChange={e => setFilter({ ...filter, wing: e.target.value })}>
          <option value="">All Wings</option>
          {wings.map(w => <option key={w._id} value={w._id}>{w.wingName} Wing</option>)}
        </select>
        {(filter.status || filter.month || filter.year || filter.wing || search) && (
          <button onClick={() => { setFilter({ status: "", month: "", year: "", wing: "" }); setSearch(""); }} className="btn-secondary text-xs">Clear ×</button>
        )}
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={cols} loading={loading} empty={filtered.length === 0 ? "No water bills found" : null}>
          {filtered.map(b => (
            <tr key={b._id} className="hover:bg-slate-50 transition-colors">
              <td className="table-cell">
                <div className="font-medium text-slate-800">{b.residentId?.name}</div>
                <div className="text-xs text-slate-400">{b.residentId?.flat?.flatNumber} · {b.residentId?.wing?.wingName}</div>
              </td>
              <td className="table-cell">
                <div className="font-medium">{b.month}</div>
                <div className="text-xs text-slate-400">{b.year}</div>
              </td>
              <td className="table-cell text-xs text-slate-500">
                <div>{b.previousReading} → {b.currentReading}</div>
                <div className="text-slate-400">prev → curr</div>
              </td>
              <td className="table-cell">
                <span className="badge-occupied">{(b.currentReading - b.previousReading) || b.unitConsumed || 0} u</span>
              </td>
              <td className="table-cell font-semibold text-slate-900">₹{b.amount?.toLocaleString()}</td>
              <td className="table-cell text-sm">{b.dueDate ? new Date(b.dueDate).toLocaleDateString("en-IN") : "—"}</td>
              <td className="table-cell"><StatusBadge status={b.paymentStatus} /></td>
              <td className="table-cell">
                <div className="flex gap-1">
                  {b.paymentStatus !== "Paid" && (
                    <button onClick={() => markPaid(b)} title="Mark as Paid" className="w-7 h-7 flex items-center justify-center text-emerald-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors text-xs">✓</button>
                  )}
                  <button onClick={() => setModal({ show: true, mode: "edit", data: { ...b, residentId: b.residentId?._id, flatId: b.flatId?._id, wingId: b.wingId?._id } })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors text-xs">✏️</button>
                  <button onClick={() => setConfirm({ show: true, id: b._id })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-xs">🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      <Modal show={modal.show} onClose={() => setModal({ ...modal, show: false })} title={modal.mode === "add" ? "Create Water Bill" : "Edit Water Bill"} size="lg">
        <WaterBillForm data={modal.data} onChange={(d) => setModal({ ...modal, data: d })} residents={residents} />
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button className="btn-secondary" onClick={() => setModal({ ...modal, show: false })}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : modal.mode === "add" ? "Create Bill" : "Save Changes"}</button>
        </div>
      </Modal>

      <ConfirmDialog show={confirm.show} onClose={() => setConfirm({ show: false, id: null })} onConfirm={handleDelete} loading={saving} title="Delete Water Bill?" message="This water bill will be permanently deleted." />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
