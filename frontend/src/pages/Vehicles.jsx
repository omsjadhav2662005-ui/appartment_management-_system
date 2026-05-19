import { useEffect, useState } from "react";
import { vehicleAPI, residentAPI } from "../services/api";
import { Modal, Loader, ConfirmDialog, DataTable, StatusBadge, SearchBar, FormField, Toast } from "../components/UI";

function VehicleForm({ data, onChange, residents }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Resident" required>
          <select className="input-field" value={data.residentId || ""} onChange={e => onChange({ ...data, residentId: e.target.value })}>
            <option value="">Select Resident</option>
            {residents.map(r => <option key={r._id} value={r._id}>{r.name} — {r.flat?.flatNumber}</option>)}
          </select>
        </FormField>
      </div>
      <FormField label="Vehicle Type" required>
        <select className="input-field" value={data.vehicleType || ""} onChange={e => onChange({ ...data, vehicleType: e.target.value })}>
          <option value="">Select Type</option>
          <option value="Car">🚗 Car</option>
          <option value="Bike">🏍 Bike</option>
        </select>
      </FormField>
      <FormField label="Vehicle Number" required>
        <input className="input-field uppercase" value={data.vehicleNumber || ""} onChange={e => onChange({ ...data, vehicleNumber: e.target.value.toUpperCase() })} placeholder="MH01AB1234" />
      </FormField>
      <FormField label="Vehicle Name / Model">
        <input className="input-field" value={data.vehicleName || ""} onChange={e => onChange({ ...data, vehicleName: e.target.value })} placeholder="Maruti Swift" />
      </FormField>
      <FormField label="Color">
        <input className="input-field" value={data.vehicleColor || ""} onChange={e => onChange({ ...data, vehicleColor: e.target.value })} placeholder="White" />
      </FormField>
      <div className="col-span-2">
        <FormField label="Parking Slot">
          <input className="input-field" value={data.parkingSlot || ""} onChange={e => onChange({ ...data, parkingSlot: e.target.value })} placeholder="P1" />
        </FormField>
      </div>
    </div>
  );
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [modal, setModal] = useState({ show: false, mode: "add", data: {} });
  const [confirm, setConfirm] = useState({ show: false, id: null });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg, type = "success") => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterType) params.type = filterType;
      const [vRes, rRes] = await Promise.all([vehicleAPI.getAll(params), residentAPI.getAll({ status: "Active" })]);
      setVehicles(vRes.data.data);
      setResidents(rRes.data.data);
    } catch { showToast("Failed to load data", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filterType]);

  const filtered = vehicles.filter(v =>
    v.vehicleNumber?.toLowerCase().includes(search.toLowerCase()) ||
    v.vehicleName?.toLowerCase().includes(search.toLowerCase()) ||
    v.residentId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    v.parkingSlot?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === "add") await vehicleAPI.create(modal.data);
      else await vehicleAPI.update(modal.data._id, modal.data);
      showToast(`Vehicle ${modal.mode === "add" ? "added" : "updated"} successfully`);
      setModal({ show: false, mode: "add", data: {} });
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || "Operation failed", "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await vehicleAPI.delete(confirm.id);
      showToast("Vehicle deleted");
      setConfirm({ show: false, id: null });
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || "Delete failed", "error"); }
    finally { setSaving(false); }
  };

  const cols = [
    { label: "Vehicle" }, { label: "Number" }, { label: "Resident" },
    { label: "Wing / Flat" }, { label: "Parking Slot" }, { label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Vehicles</h2>
          <p className="text-slate-500 text-sm">{vehicles.length} vehicles registered</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ show: true, mode: "add", data: {} })}>+ Add Vehicle</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search vehicles..." />
        <select className="input-field w-40" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="Car">🚗 Cars</option>
          <option value="Bike">🏍 Bikes</option>
        </select>

        {/* Stats */}
        <div className="ml-auto flex gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>🚗</span>
            <span className="font-medium text-slate-700">{vehicles.filter(v => v.vehicleType === "Car").length}</span>
            <span>Cars</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>🏍</span>
            <span className="font-medium text-slate-700">{vehicles.filter(v => v.vehicleType === "Bike").length}</span>
            <span>Bikes</span>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={cols} loading={loading} empty={filtered.length === 0 ? "No vehicles found" : null}>
          {filtered.map(v => (
            <tr key={v._id} className="hover:bg-slate-50 transition-colors">
              <td className="table-cell">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{v.vehicleType === "Car" ? "🚗" : "🏍"}</span>
                  <div>
                    <div className="font-medium text-slate-800">{v.vehicleName || v.vehicleType}</div>
                    <div className="text-xs text-slate-400">{v.vehicleColor}</div>
                  </div>
                </div>
              </td>
              <td className="table-cell font-mono text-sm font-medium text-primary-700">{v.vehicleNumber}</td>
              <td className="table-cell font-medium">{v.residentId?.name}</td>
              <td className="table-cell text-xs text-slate-500">
                {v.residentId?.wing?.wingName} Wing · {v.residentId?.flat?.flatNumber}
              </td>
              <td className="table-cell">
                {v.parkingSlot ? <span className="badge-occupied">{v.parkingSlot}</span> : <span className="text-slate-400 text-xs">—</span>}
              </td>
              <td className="table-cell">
                <div className="flex gap-1">
                  <button onClick={() => setModal({ show: true, mode: "edit", data: { ...v, residentId: v.residentId?._id } })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors text-xs">✏️</button>
                  <button onClick={() => setConfirm({ show: true, id: v._id })} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-xs">🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      <Modal show={modal.show} onClose={() => setModal({ ...modal, show: false })} title={modal.mode === "add" ? "Add Vehicle" : "Edit Vehicle"} size="lg">
        <VehicleForm data={modal.data} onChange={(d) => setModal({ ...modal, data: d })} residents={residents} />
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button className="btn-secondary" onClick={() => setModal({ ...modal, show: false })}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : modal.mode === "add" ? "Add Vehicle" : "Save Changes"}</button>
        </div>
      </Modal>

      <ConfirmDialog show={confirm.show} onClose={() => setConfirm({ show: false, id: null })} onConfirm={handleDelete} loading={saving} title="Delete Vehicle?" message="This will remove the vehicle from the system." />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
