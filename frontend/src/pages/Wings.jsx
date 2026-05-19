import { useEffect, useState } from "react";
import { wingAPI } from "../services/api";
import { Modal, Loader, EmptyState, ConfirmDialog, FormField, Toast } from "../components/UI";

function WingForm({ data, onChange }) {
  return (
    <div className="space-y-4">
      <FormField label="Wing Name" required>
        <input className="input-field" value={data.wingName || ""} onChange={e => onChange({ ...data, wingName: e.target.value })} placeholder="e.g., A" />
      </FormField>
      <FormField label="Total Floors">
        <input type="number" className="input-field" value={data.totalFloors || ""} onChange={e => onChange({ ...data, totalFloors: e.target.value })} placeholder="5" />
      </FormField>
      <FormField label="Description">
        <textarea className="input-field resize-none" rows={3} value={data.description || ""} onChange={e => onChange({ ...data, description: e.target.value })} placeholder="Brief description..." />
      </FormField>
    </div>
  );
}

export default function Wings() {
  const [wings, setWings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ show: false, mode: "add", data: {} });
  const [confirm, setConfirm] = useState({ show: false, id: null });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchWings = async () => {
    setLoading(true);
    try {
      const { data } = await wingAPI.getAll();
      setWings(data.data);
    } catch { showToast("Failed to load wings", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWings(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === "add") await wingAPI.create(modal.data);
      else await wingAPI.update(modal.data._id, modal.data);
      showToast(`Wing ${modal.mode === "add" ? "created" : "updated"} successfully`);
      setModal({ show: false, mode: "add", data: {} });
      fetchWings();
    } catch (err) {
      showToast(err.response?.data?.message || "Operation failed", "error");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await wingAPI.delete(confirm.id);
      showToast("Wing deleted");
      setConfirm({ show: false, id: null });
      fetchWings();
    } catch (err) {
      showToast(err.response?.data?.message || "Delete failed", "error");
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Wings</h2>
          <p className="text-slate-500 text-sm">Manage society wings</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ show: true, mode: "add", data: {} })}>+ Add Wing</button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {wings.length === 0 ? <div className="md:col-span-3"><EmptyState message="No wings found. Add your first wing!" /></div> :
            wings.map((w) => (
              <div key={w._id} className="card p-6 hover:shadow-glass transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center font-display font-bold text-primary-700 text-xl">{w.wingName}</div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setModal({ show: true, mode: "edit", data: { ...w } })} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors text-sm">✏️</button>
                    <button onClick={() => setConfirm({ show: true, id: w._id })} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-sm">🗑️</button>
                  </div>
                </div>
                <h3 className="font-display font-bold text-slate-900 text-lg">{w.wingName} Wing</h3>
                {w.description && <p className="text-slate-500 text-sm mt-1 mb-4">{w.description}</p>}
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
                  <div className="text-center">
                    <div className="font-bold text-slate-900">{w.totalFloors || 0}</div>
                    <div className="text-xs text-slate-400">Floors</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-slate-900">{w.totalFlats || 0}</div>
                    <div className="text-xs text-slate-400">Flats</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-emerald-600">{w.occupiedFlats || 0}</div>
                    <div className="text-xs text-slate-400">Occupied</div>
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      )}

      <Modal show={modal.show} onClose={() => setModal({ ...modal, show: false })} title={modal.mode === "add" ? "Add Wing" : "Edit Wing"}>
        <WingForm data={modal.data} onChange={(d) => setModal({ ...modal, data: d })} />
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button className="btn-secondary" onClick={() => setModal({ ...modal, show: false })}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : modal.mode === "add" ? "Create Wing" : "Save Changes"}</button>
        </div>
      </Modal>

      <ConfirmDialog show={confirm.show} onClose={() => setConfirm({ show: false, id: null })} onConfirm={handleDelete} loading={saving} title="Delete Wing?" message="All flats associated with this wing must be removed first." />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
