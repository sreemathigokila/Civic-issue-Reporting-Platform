import React, { useEffect, useState } from 'react';
import { useParams, Link } from "../../lib/router";
import { ArrowLeft, MapPin, Calendar, Building2, UserPlus, CheckCircle2, RotateCcw, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import ProgressTracker from '../../components/common/ProgressTracker';
export default function DeptHeadComplaintDetail() {
    const { id } = useParams();
    const { profile } = useAuth();
    const [complaint, setComplaint] = useState(null);
    const [workers, setWorkers] = useState([]);
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState(true);
    const [assignModal, setAssignModal] = useState(false);
    const [assigning, setAssigning] = useState(null);
    const [approving, setApproving] = useState(false);
    const [approved, setApproved] = useState(false);
    const [returning, setReturning] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        Promise.all([
            supabase.from('complaints').select('*, department:departments(name), assignee:profiles!complaints_assigned_to_fkey(full_name, worker_id)').eq('id', id).maybeSingle(),
            supabase.from('profiles').select('*').eq('role', 'worker'),
            supabase.from('feedback').select('*').eq('complaint_id', id).maybeSingle(),
        ]).then(([{ data: c }, { data: w }, { data: f }]) => {
            setComplaint(c);
            setWorkers(w || []);
            setFeedback(f);
            setLoading(false);
        });
    }, [id]);
    async function assignWorker(workerId) {
        if (!complaint)
            return;
        setAssigning(workerId);
        await supabase.from('complaints').update({ assigned_to: workerId, status: 'Assigned' }).eq('id', complaint.id);
        await supabase.from('complaint_updates').insert({ complaint_id: complaint.id, updated_by: profile.id, old_status: complaint.status, new_status: 'Assigned', note: 'Worker assigned by department head.' });
        if (complaint.submitted_by) {
            await supabase.from('notifications').insert({ user_id: complaint.submitted_by, title: 'Complaint Assigned', message: `Your complaint ${complaint.complaint_no} has been assigned to a worker.`, complaint_id: complaint.id });
        }
        setComplaint(p => p ? { ...p, status: 'Assigned', assigned_to: workerId } : p);
        setAssigning(null);
        setAssignModal(false);
    }
    async function approveResolution() {
        if (!complaint)
            return;
        setApproving(true);
        await supabase.from('complaints').update({ resolution_approved: true }).eq('id', complaint.id);
        if (complaint.submitted_by) {
            await supabase.from('notifications').insert({ user_id: complaint.submitted_by, title: 'Resolution Approved!', message: `Your complaint ${complaint.complaint_no} resolution has been approved.`, complaint_id: complaint.id });
        }
        setApproving(false);
        setApproved(true);
    }
    async function returnToWorker() {
        if (!complaint)
            return;
        setReturning(true);
        await supabase.from('complaints').update({ status: 'In Progress' }).eq('id', complaint.id);
        await supabase.from('complaint_updates').insert({ complaint_id: complaint.id, updated_by: profile.id, old_status: 'Resolved', new_status: 'In Progress', note: 'Returned for rework by department head.' });
        setComplaint(p => p ? { ...p, status: 'In Progress' } : p);
        setReturning(false);
    }
    if (loading)
        return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>;
    if (!complaint)
        return <div className="text-center py-12 text-gray-500">Complaint not found</div>;
    return (<div className="max-w-2xl mx-auto">
      <Link to="/depthead/complaints" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16}/> Back
      </Link>

      {approved && (<div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-5 flex items-center gap-3">
          <CheckCircle2 size={24} className="text-green-600 flex-shrink-0"/>
          <div>
            <p className="font-semibold text-green-800">Resolution Approved</p>
            <p className="text-sm text-green-600">Complaint {complaint.complaint_no} has been approved successfully.</p>
          </div>
        </div>)}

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
          <div className="col-span-2">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Assigned Department</p>
            <div className="flex items-center gap-1"><Building2 size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{complaint.department?.name || 'Unassigned'}</p></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
        <h2 className="font-semibold text-gray-900 mb-4">Progress Status</h2>
        <ProgressTracker status={complaint.status}/>
      </div>

      {/* Resolution review */}
      {complaint.status === 'Resolved' && (complaint.before_photo || complaint.after_photo || complaint.worker_remarks) && (<div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
          <h2 className="font-semibold text-gray-900 mb-4">Resolution Review</h2>
          {(complaint.before_photo || complaint.after_photo) && (<div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2 text-center">BEFORE</p>
                {complaint.before_photo ? <img src={complaint.before_photo} className="w-full h-28 object-cover rounded-xl" alt="before"/> : <div className="w-full h-28 bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-400">No photo</div>}
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2 text-center">AFTER</p>
                {complaint.after_photo ? <img src={complaint.after_photo} className="w-full h-28 object-cover rounded-xl" alt="after"/> : <div className="w-full h-28 bg-green-50 rounded-xl flex items-center justify-center text-xs text-gray-400">Pending</div>}
              </div>
            </div>)}
          {complaint.worker_remarks && (<div className="bg-gray-50 rounded-xl p-4 mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Worker Remarks</p>
              <p className="text-sm text-gray-700 italic">"{complaint.worker_remarks}"</p>
            </div>)}
          {feedback && (<div className="bg-blue-50 rounded-xl p-4 mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Citizen Feedback</p>
              <p className="text-sm text-gray-700 italic">"{feedback.comment}"</p>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map(n => <span key={n} className={`text-lg ${n <= feedback.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</span>)}
              </div>
            </div>)}
          {!complaint.resolution_approved && !approved && (<div className="flex gap-3">
              <button onClick={approveResolution} disabled={approving} className="flex-1 bg-green-600 text-white font-semibold py-3 rounded-xl hover:bg-green-700 disabled:opacity-60 flex items-center justify-center gap-2">
                {approving ? <Loader2 size={16} className="animate-spin"/> : <CheckCircle2 size={16}/>}
                Approve Resolution
              </button>
              <button onClick={returnToWorker} disabled={returning} className="flex-1 bg-orange-500 text-white font-semibold py-3 rounded-xl hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">
                {returning ? <Loader2 size={16} className="animate-spin"/> : <RotateCcw size={16}/>}
                Rework Required
              </button>
            </div>)}
        </div>)}

      {/* Assign worker */}
      {(complaint.status === 'Pending' || complaint.status === 'Assigned') && (<button onClick={() => setAssignModal(true)} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700">
          <UserPlus size={18}/> {complaint.assigned_to ? 'Reassign Worker' : 'Assign Worker'}
        </button>)}

      {/* Assign modal */}
      {assignModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Assign Worker</h3>
              <button onClick={() => setAssignModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
              {workers.length === 0 ? (<p className="text-center py-8 text-gray-400 text-sm">No workers available</p>) : workers.map(w => (<div key={w.id} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{w.full_name}</p>
                    <p className="text-xs text-gray-500">{w.worker_id} · {w.mobile}</p>
                  </div>
                  <button onClick={() => assignWorker(w.id)} disabled={assigning === w.id} className="flex items-center gap-1.5 text-sm font-medium text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 disabled:opacity-60">
                    {assigning === w.id ? <Loader2 size={14} className="animate-spin"/> : <UserPlus size={14}/>}
                    Assign
                  </button>
                </div>))}
            </div>
          </div>
        </div>)}
    </div>);
}
