import React, { useEffect, useState } from 'react';
import { Plus, AlertTriangle, Loader2, X, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
export default function AdminDeptHeads() {
    const [deptHeads, setDeptHeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ full_name: '', email: '', mobile: '', worker_id: '', designation: '', password: '' });
    useEffect(() => { loadDeptHeads(); }, []);
    async function loadDeptHeads() {
        const { data } = await supabase.from('profiles').select('*').eq('role', 'dept_head').order('full_name');
        setDeptHeads(data || []);
        setLoading(false);
    }
    async function create(e) {
        e.preventDefault();
        if (!form.full_name || !form.email || !form.password) {
            setError('Name, email and password are required');
            return;
        }
        setSaving(true);
        setError('');
        const { data, error: authErr } = await supabase.auth.signUp({ email: form.email, password: form.password });
        if (authErr || !data.user) {
            setError(authErr?.message || 'Failed to create dept head');
            setSaving(false);
            return;
        }
        await supabase.from('profiles').upsert({ id: data.user.id, full_name: form.full_name, email: form.email, mobile: form.mobile, role: 'dept_head', worker_id: form.worker_id, designation: form.designation });
        await loadDeptHeads();
        setSaving(false);
        setShowModal(false);
        setForm({ full_name: '', email: '', mobile: '', worker_id: '', designation: '', password: '' });
    }
    const filtered = deptHeads.filter(d => !search || d.full_name.toLowerCase().includes(search.toLowerCase()) || d.email.toLowerCase().includes(search.toLowerCase()));
    return (<div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Department Heads</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all department heads</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-700 text-sm">
          <Plus size={16}/> Add Department Head
        </button>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search department heads..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (<div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>) : filtered.length === 0 ? (<div className="py-12 text-center text-gray-400"><AlertTriangle size={28} className="mx-auto mb-2 opacity-40"/><p className="text-sm">No department heads found</p></div>) : (<>
            <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_1fr] gap-4 px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-50">
              <span>Name</span><span>Email</span><span>Mobile</span><span>Designation</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(d => (<div key={d.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_1fr] gap-2 sm:gap-4 items-center px-6 py-4">
                  <p className="font-semibold text-gray-900 text-sm">{d.full_name}</p>
                  <p className="text-sm text-gray-500 truncate">{d.email}</p>
                  <p className="text-sm text-gray-500">{d.mobile || '—'}</p>
                  <p className="text-sm text-gray-500">{d.designation || '—'}</p>
                </div>))}
            </div>
          </>)}
      </div>

      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h3 className="font-bold text-gray-900">Create Department Head</h3>
              <button onClick={() => setShowModal(false)}><X size={20} className="text-gray-400"/></button>
            </div>
            <form onSubmit={create} className="p-6 space-y-4">
              {error && <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg border border-red-200">{error}</div>}
              {[
                { key: 'full_name', label: 'Full Name *', placeholder: 'Enter full name' },
                { key: 'email', label: 'Email *', placeholder: 'Enter email' },
                { key: 'password', label: 'Password *', placeholder: 'Create password', type: 'password' },
                { key: 'mobile', label: 'Mobile Number', placeholder: 'Enter mobile number' },
                { key: 'designation', label: 'Designation', placeholder: 'Enter designation' },
            ].map(f => (<div key={f.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                  <input type={f.type || 'text'} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>))}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving ? <Loader2 size={16} className="animate-spin"/> : null} Create
                </button>
              </div>
            </form>
          </div>
        </div>)}
    </div>);
}
