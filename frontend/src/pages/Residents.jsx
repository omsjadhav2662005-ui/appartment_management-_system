import { useEffect, useState } from "react";
import { residentAPI, wingAPI, flatAPI } from "../services/api";
import { Modal, Loader, ConfirmDialog, DataTable, StatusBadge, SearchBar, FormField, Toast } from "../components/UI";

function ResidentForm({ data, onChange, wings, flats }) {
  const wingFlats = flats.filter(f => f.wing?._id === data.wing || f.wing === data.wing);
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Full Name" required>
          <input className="input-field" value={data.name || ""} onChange={e => onChange({ ...data, name: e.target.value })} placeholder="e.g., Rajesh Kumar" />
        </FormField>
      </div>
      <FormField label="Email">
        <input type="email" className="input-field" value={data.email || ""} onChange={e => onChange({ ...data, email: e.target.value })} placeholder="email@example.com" />
      </FormField>
      <FormField label="Phone">
        <input className="input-field" value={data.phone || ""} onChange={e => onChange({ ...data, phone: e.target.value })} placeholder="9876543210" />
      </FormField>
      <FormField label="Wing" required>
        <select className="input-field" value={data.wing || ""} onChange={e => onChange({ ...data, wing: e.target.value, flat: "" })}>
          <option value="">Select Wing</option>
          {wings.map(w => <option key={w._id} value={w._id}>{w.wingName} Wing</option>)}
        </select>
      </FormField>
      <FormField label="Flat" required>
        <select className="input-field" value={data.flat || ""} onChange={e => onChange({ ...data, flat: e.target.value })}>
          <option value="">Select Flat</option>
          {wingFlats.map(f => <option key={f._id} value={f._id}>{f.flatNumber} ({f.flatType})</option>)}
        </select>
      </FormField>
      <FormField label="Occupancy Type" required>
        <select className="input-field" value={data.occupancyType || ""} onChange={e => onChange({ ...data, occupancyType: e.target.value })}>
          <option value="">Select Type</option>
          <option value="Owner">Owner</option>
          <option value="Tenant">Tenant</option>
        </select>
      </FormField>
      <FormField label="Family Members">
        <input type="number" className="input-field" value={data.familyMembers || ""} onChange={e => onChange({ ...data, familyMembers: e.target.value })} placeholder="1" min="1" />
      </FormField>
      <FormField label="Status">
        <select className="input-field" value={data.residentStatus || "Active"} onChange={e => onChange({ ...data, residentStatus: e.target.value })}>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Left">Left</option>
        </select>
      </FormField>
      <FormField label="Move-in Date">
        <input type="date" className="input-field" value={data.moveInDate ? data.moveInDate.split("T")[0] : ""} onChange={e => onChange({ ...data, moveInDate: e.target.value })} />
      </FormField>
      <div className="col-span-2">
        <FormField label="Notes">
          <textarea className="input-field resize-none" rows={2} value={data.notes || ""} onChange={e => onChange({ ...data, notes: e.target.value })} placeholder="Any additional notes..." />
        </FormField>
      </div>
    </div>
  );
}

export default function Residents() {
  const [residents, setResidents] = useState([]);
  const [wings, setWings] = useState([]);
  const [flats, setFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ status: "", type: "", wing: "" });
  const [modal, setModal] = useState({ show: false, mode: "add", data: {} });
  const [confirm, setConfirm] = useState({ show: false, id: null });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg, type = "success") => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rRes, wRes, fRes] = await Promise.all([residentAPI.getAll({ ...filter, search }), wingAPI.getAll(), flatAPI.getAll()]);
      setResidents(rRes.data.data);
      setWings(wRes.data.data);
      setFlats(fRes.data.data);
    } catch { showToast("Failed to load data", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filter]);

  const handleSearch = (val) => { setSearch(val); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === "add") await residentAPI.create(modal.data);
      else await residentAPI.update(modal.data._id, modal.data);
      showToast(`Resident ${modal.mode === "add" ? "added" : "updated"} successfully`);
      setModal({ show: false, mode: "add", data: {} });
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || "Operation failed", "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await residentAPI.delete(confirm.id);
      showToast("Resident deleted");
      setConfirm({ show: false, id: null });
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || "Delete failed", "error"); }
    finally { setSaving(false); }
  };

  const filtered = residents.filter(r =>
    r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.email?.toLowerCase().includes(search.toLowerCase()) ||
    r.phone?.includes(search)
  );

  const cols = [
    { label: "Resident" }, { label: "Contact" }, { label: "Wing / Flat" },
    { label: "Type" }, { label: "Family" }, { label: "Status" }, { label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Residents</h2>
          <p className="text-slate-500 text-sm">{residents.length} residents total</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ show: true, mode: "add", data: { residentStatus: "Active" } })}>+ Add Resident</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={handleSearch} placeholder="Search residents..." />
        <select className="input-field w-36" value={filter.wing} onChange={e => setFilter({ ...filter, wing: e.target.value })}>
          <option value="">All Wings</option>
          {wings.map(w => <option key={w._id} value={w._id}>{w.wingName} Wing</option>)}
        </select>
        <select className="input-field w-36" value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Left">Left</option>
        </select>
        <select className="input-field w-36" value={filter.type} onChange={e => setFilter({ ...filter, type: e.target.value })}>
          <option value="">All Types</option>
          <option value="Owner">Owner</option>
          <option value="Tenant">Tenant</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={cols} loading={loading} empty={filtered.length === 0 ? "No residents found" : null}>
          {filtered.map(r => (
            <tr key={r._id} className="hover:bg-slate-50 transition-colors">
              <td className="table-cell">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center font-bold text-primary-700 text-sm">{r.name[0]}</div>
                  <span className="font-medium text-slate-800">{r.name}</span>
                </div>
              </td>
              <td className="table-cell">
                <div className="text-xs">{r.phone}</div>
                <div className="text-xs text-slate-400">{r.email}</div>
              </td>
              <td className="table-cell">
                <span className="font-mono text-xs text-primary-700 font-medium">{r.wing?.wingName}-{r.flat?.flatNumber}</span>
                <div className="text-xs text-slate-400">{r.flat?.flatType}</div>
              </td>
              <td className="table-cell"><StatusBadge status={r.occupancyType} /></td>
              <td className="table-cell text-center">{r.familyMembers}</td>
              <td className="table-cell"><StatusBadge status={r.residentStatus} /></td>
              <td className="table-cell">
                <div className="flex gap-1">
                  <button onClick={() => setModal({ show: true, mode: "edit", data: { ...r, wing: r.wing?._id, flat: r.flat?._id } })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors text-xs">✏️</button>
                  <button onClick={() => setConfirm({ show: true, id: r._id })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-xs">🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      <Modal show={modal.show} onClose={() => setModal({ ...modal, show: false })} title={modal.mode === "add" ? "Add Resident" : "Edit Resident"} size="lg">
        <ResidentForm data={modal.data} onChange={(d) => setModal({ ...modal, data: d })} wings={wings} flats={flats} />
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button className="btn-secondary" onClick={() => setModal({ ...modal, show: false })}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : modal.mode === "add" ? "Add Resident" : "Save Changes"}</button>
        </div>
      </Modal>

      <ConfirmDialog show={confirm.show} onClose={() => setConfirm({ show: false, id: null })} onConfirm={handleDelete} loading={saving} title="Delete Resident?" message="This will also delete all vehicles linked to this resident." />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
