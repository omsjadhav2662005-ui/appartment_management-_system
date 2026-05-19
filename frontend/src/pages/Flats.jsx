import { useEffect, useState } from "react";
import { flatAPI, wingAPI } from "../services/api";
import { Modal, Loader, EmptyState, ConfirmDialog, DataTable, StatusBadge, SearchBar, FormField, Toast } from "../components/UI";

function FlatForm({ data, onChange, wings }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <FormField label="Flat Number" required>
        <input className="input-field" value={data.flatNumber || ""} onChange={e => onChange({ ...data, flatNumber: e.target.value })} placeholder="A101" />
      </FormField>
      <FormField label="Wing" required>
        <select className="input-field" value={data.wing || ""} onChange={e => onChange({ ...data, wing: e.target.value })}>
          <option value="">Select Wing</option>
          {wings.map(w => <option key={w._id} value={w._id}>{w.wingName} Wing</option>)}
        </select>
      </FormField>
      <FormField label="Floor Number">
        <input type="number" className="input-field" value={data.floorNumber || ""} onChange={e => onChange({ ...data, floorNumber: e.target.value })} placeholder="1" />
      </FormField>
      <FormField label="Flat Type" required>
        <select className="input-field" value={data.flatType || ""} onChange={e => onChange({ ...data, flatType: e.target.value })}>
          <option value="">Select Type</option>
          {["1BHK", "2BHK", "3BHK"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </FormField>
      <FormField label="Occupancy Status">
        <select className="input-field" value={data.occupancyStatus || "Vacant"} onChange={e => onChange({ ...data, occupancyStatus: e.target.value })}>
          <option value="Vacant">Vacant</option>
          <option value="Occupied">Occupied</option>
        </select>
      </FormField>
      <FormField label="Square Feet">
        <input type="number" className="input-field" value={data.squareFeet || ""} onChange={e => onChange({ ...data, squareFeet: e.target.value })} placeholder="900" />
      </FormField>
      <div className="col-span-2">
        <FormField label="Monthly Maintenance (₹)">
          <input type="number" className="input-field" value={data.monthlyMaintenance || ""} onChange={e => onChange({ ...data, monthlyMaintenance: e.target.value })} placeholder="2500" />
        </FormField>
      </div>
    </div>
  );
}

export default function Flats() {
  const [flats, setFlats] = useState([]);
  const [wings, setWings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ wing: "", status: "", type: "" });
  const [modal, setModal] = useState({ show: false, mode: "add", data: {} });
  const [confirm, setConfirm] = useState({ show: false, id: null });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [flatsRes, wingsRes] = await Promise.all([flatAPI.getAll(filter), wingAPI.getAll()]);
      setFlats(flatsRes.data.data);
      setWings(wingsRes.data.data);
    } catch { showToast("Failed to load data", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filter]);

  const filtered = flats.filter(f =>
    f.flatNumber?.toLowerCase().includes(search.toLowerCase()) ||
    f.wing?.wingName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === "add") await flatAPI.create(modal.data);
      else await flatAPI.update(modal.data._id, modal.data);
      showToast(`Flat ${modal.mode === "add" ? "created" : "updated"} successfully`);
      setModal({ show: false, mode: "add", data: {} });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Operation failed", "error");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await flatAPI.delete(confirm.id);
      showToast("Flat deleted");
      setConfirm({ show: false, id: null });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Delete failed", "error");
    } finally { setSaving(false); }
  };

  const cols = [
    { label: "Flat Number" }, { label: "Wing" }, { label: "Floor" },
    { label: "Type" }, { label: "Status" }, { label: "Maintenance" }, { label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Flats</h2>
          <p className="text-slate-500 text-sm">{flats.length} flats total</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ show: true, mode: "add", data: {} })}>+ Add Flat</button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search flats..." />
        <select className="input-field w-40" value={filter.wing} onChange={e => setFilter({ ...filter, wing: e.target.value })}>
          <option value="">All Wings</option>
          {wings.map(w => <option key={w._id} value={w._id}>{w.wingName} Wing</option>)}
        </select>
        <select className="input-field w-40" value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="Occupied">Occupied</option>
          <option value="Vacant">Vacant</option>
        </select>
        <select className="input-field w-40" value={filter.type} onChange={e => setFilter({ ...filter, type: e.target.value })}>
          <option value="">All Types</option>
          {["1BHK", "2BHK", "3BHK"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        {(filter.wing || filter.status || filter.type || search) && (
          <button onClick={() => { setFilter({ wing: "", status: "", type: "" }); setSearch(""); }} className="btn-secondary text-xs">Clear ×</button>
        )}
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={cols} loading={loading} empty={filtered.length === 0 ? "No flats found" : null}>
          {filtered.map(f => (
            <tr key={f._id} className="hover:bg-slate-50 transition-colors">
              <td className="table-cell font-medium font-mono text-primary-700">{f.flatNumber}</td>
              <td className="table-cell">{f.wing?.wingName} Wing</td>
              <td className="table-cell">{f.floorNumber}</td>
              <td className="table-cell"><span className="badge-pending">{f.flatType}</span></td>
              <td className="table-cell"><StatusBadge status={f.occupancyStatus} /></td>
              <td className="table-cell">₹{f.monthlyMaintenance?.toLocaleString()}</td>
              <td className="table-cell">
                <div className="flex gap-1">
                  <button onClick={() => setModal({ show: true, mode: "edit", data: { ...f, wing: f.wing?._id } })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors text-xs">✏️</button>
                  <button onClick={() => setConfirm({ show: true, id: f._id })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-xs">🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      <Modal show={modal.show} onClose={() => setModal({ ...modal, show: false })} title={modal.mode === "add" ? "Add Flat" : "Edit Flat"} size="lg">
        <FlatForm data={modal.data} onChange={(d) => setModal({ ...modal, data: d })} wings={wings} />
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button className="btn-secondary" onClick={() => setModal({ ...modal, show: false })}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : modal.mode === "add" ? "Create Flat" : "Save Changes"}</button>
        </div>
      </Modal>

      <ConfirmDialog show={confirm.show} onClose={() => setConfirm({ show: false, id: null })} onConfirm={handleDelete} loading={saving} title="Delete Flat?" message="Flat must have no residents before deletion." />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
