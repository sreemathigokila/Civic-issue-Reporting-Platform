import React, { useEffect, useState } from 'react';
import { Plus, Trash2, AlertTriangle, Loader2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
export default function AdminDepartments() {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', code: '', description: '' });
    const [saving, setSaving] = useState(false);
    useEffect(() => { loadDepts(); }, []);
    async function loadDepts() {
        const { data } = await supabase.from('departments').select('*').order('name');
        setDepartments(data || []);
        setLoading(false);
    }
    async function saveDept(e) {
        e.preventDefault();
        if (!form.name.trim())
            return;
        setSaving(true);
        await supabase.from('departments').insert({ name: form.name, code: form.code, description: form.description });
        await loadDepts();
        setSaving(false);
        setShowModal(false);
        setForm({ name: '', code: '', description: '' });
    }
    async function deleteDept(id) {
        if (!confirm('Delete this department?'))
            return;
        await supabase.from('departments').delete().eq('id', id);
        setDepartments(p => p.filter(d => d.id !== id));
    }
    return (<div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all departments and their information</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-700 text-sm">
          <Plus size={16}/> Add Department
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (<div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>) : departments.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <AlertTriangle size={28} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No departments yet</p>
          </div>) : (<>
            <div className="hidden sm:grid grid-cols-[auto_1fr_auto_auto] gap-4 px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-50">
              <span>Code</span><span>Name</span><span>Description</span><span>Actions</span>
            </div>
            <div className="divide-y divide-gray-50">
              {departments.map(d => (<div key={d.id} className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto] gap-2 sm:gap-4 items-center px-6 py-4">
                  <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">{d.code || '—'}</span>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{d.name}</p>
                    {d.description && <p className="text-xs text-gray-500 mt-0.5">{d.description}</p>}
                  </div>
                  <p className="text-xs text-gray-400 hidden sm:block">—</p>
                  <button onClick={() => deleteDept(d.id)} className="text-red-400 hover:text-red-600 transition-colors">
                    <Trash2 size={16}/>
                  </button>
                </div>))}
            </div>
          </>)}
      </div>

      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Add Department</h3>
              <button onClick={() => setShowModal(false)}><X size={20} className="text-gray-400"/></button>
            </div>
            <form onSubmit={saveDept} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department Name *</label>
                <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Enter department name" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department Code</label>
                <input type="text" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} placeholder="e.g. RD, SD" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} placeholder="Brief description" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"/>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving ? <Loader2 size={16} className="animate-spin"/> : null} Save
                </button>
              </div>
            </form>
          </div>
        </div>)}
    </div>);
}
