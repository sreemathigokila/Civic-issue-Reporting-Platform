import React, { useEffect, useState } from 'react';
import { useParams, Link } from "../../lib/router";
import { ArrowLeft, MapPin, Calendar, Building2, UserPlus, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
import ProgressTracker from '../../components/common/ProgressTracker';
export default function AdminComplaintDetail() {
    const { id } = useParams();
    const [complaint, setComplaint] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [assignDept, setAssignDept] = useState('');
    const [assignWorker, setAssignWorker] = useState('');
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        Promise.all([
            supabase.from('complaints').select('*, department:departments(name), profile:profiles!complaints_submitted_by_fkey(full_name), assignee:profiles!complaints_assigned_to_fkey(full_name, worker_id)').eq('id', id).maybeSingle(),
            supabase.from('departments').select('*').order('name'),
            supabase.from('profiles').select('*').eq('role', 'worker'),
        ]).then(([{ data: c }, { data: d }, { data: w }]) => {
            setComplaint(c);
            setDepartments(d || []);
            setWorkers(w || []);
            setAssignDept(c?.department_id || '');
            setAssignWorker(c?.assigned_to || '');
            setLoading(false);
        });
    }, [id]);
    async function saveAssignment() {
        if (!complaint)
            return;
        setSaving(true);
        const updates = {};
        if (assignDept)
            updates.department_id = assignDept;
        if (assignWorker) {
            updates.assigned_to = assignWorker;
            updates.status = 'Assigned';
        }
        await supabase.from('complaints').update(updates).eq('id', complaint.id);
        setComplaint(p => p ? { ...p, ...updates } : p);
        setSaving(false);
    }
    if (loading)
        return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>;
    if (!complaint)
        return <div className="text-center py-12 text-gray-500">Complaint not found</div>;
    return (<div className="max-w-2xl mx-auto">
      <Link to="/admin/complaints" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16}/> Back to Complaints
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-5">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">{complaint.title}</h1>
            <StatusBadge status={complaint.status}/>
          </div>
        </div>
        <div className="p-6 grid grid-cols-2 gap-4">
          <div><p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Complaint ID</p><p className="font-semibold text-gray-900">{complaint.complaint_no}</p></div>
          <div><p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Issue Type</p><p className="font-semibold text-gray-900">{complaint.category}</p></div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Location</p>
            <div className="flex items-center gap-1"><MapPin size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{complaint.location}</p></div>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Submitted On</p>
            <div className="flex items-center gap-1"><Calendar size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{new Date(complaint.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Submitted By</p>
            <p className="font-semibold text-gray-900 text-sm">{complaint.profile?.full_name || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Assigned To</p>
            <p className="font-semibold text-gray-900 text-sm">{complaint.assignee?.full_name || 'Unassigned'}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Department</p>
            <div className="flex items-center gap-1"><Building2 size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{complaint.department?.name || 'Unassigned'}</p></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
        <h2 className="font-semibold text-gray-900 mb-4">Progress Status</h2>
        <ProgressTracker status={complaint.status}/>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><UserPlus size={18} className="text-blue-600"/> Assignment</h2>
        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Assign Department</label>
            <select value={assignDept} onChange={e => setAssignDept(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select department...</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Assign Worker</label>
            <select value={assignWorker} onChange={e => setAssignWorker(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select worker...</option>
              {workers.map(w => <option key={w.id} value={w.id}>{w.full_name} {w.worker_id ? `(${w.worker_id})` : ''}</option>)}
            </select>
          </div>
        </div>
        <button onClick={saveAssignment} disabled={saving} className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
          {saving ? <Loader2 size={16} className="animate-spin"/> : null} Save Assignment
        </button>
      </div>
    </div>);
}
