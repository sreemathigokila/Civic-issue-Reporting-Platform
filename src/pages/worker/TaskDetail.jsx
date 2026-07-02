import React, { useEffect, useState } from 'react';
import { useParams, Link } from "../../lib/router";
import { ArrowLeft, MapPin, Calendar, Building2, Upload, X, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import ProgressTracker from '../../components/common/ProgressTracker';
export default function WorkerTaskDetail() {
    const { id } = useParams();
    const { profile } = useAuth();
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [remarks, setRemarks] = useState('');
    const [afterFile, setAfterFile] = useState(null);
    const [afterPreview, setAfterPreview] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        supabase.from('complaints').select('*, department:departments(name)').eq('id', id).maybeSingle().then(({ data }) => {
            setComplaint(data);
            setRemarks(data?.worker_remarks || '');
            setLoading(false);
        });
    }, [id]);
    function handleAfterPhoto(e) {
        const file = e.target.files?.[0];
        if (!file)
            return;
        setAfterFile(file);
        setAfterPreview(URL.createObjectURL(file));
    }
    async function startWork() {
        if (!complaint || !profile)
            return;
        setUpdatingStatus(true);
        await supabase.from('complaints').update({ status: 'In Progress' }).eq('id', complaint.id);
        await supabase.from('complaint_updates').insert({
            complaint_id: complaint.id,
            updated_by: profile.id,
            old_status: complaint.status,
            new_status: 'In Progress',
            note: 'Worker started working on this complaint.',
        });
        setComplaint(p => p ? { ...p, status: 'In Progress' } : p);
        setUpdatingStatus(false);
    }
    async function submitForReview() {
        if (!complaint || !profile)
            return;
        setSubmitting(true);
        let after_photo = complaint.after_photo;
        if (afterFile) {
            const path = `after/${complaint.id}-${Date.now()}.${afterFile.name.split('.').pop()}`;
            const { data: upload } = await supabase.storage.from('complaint-photos').upload(path, afterFile, { upsert: true });
            if (upload) {
                const { data: { publicUrl } } = supabase.storage.from('complaint-photos').getPublicUrl(path);
                after_photo = publicUrl;
            }
        }
        await supabase.from('complaints').update({
            status: 'Resolved',
            worker_remarks: remarks,
            after_photo,
        }).eq('id', complaint.id);
        await supabase.from('complaint_updates').insert({
            complaint_id: complaint.id,
            updated_by: profile.id,
            old_status: complaint.status,
            new_status: 'Resolved',
            note: remarks || 'Work completed and submitted for review.',
        });
        if (complaint.submitted_by) {
            await supabase.from('notifications').insert({
                user_id: complaint.submitted_by,
                title: 'Your complaint has been resolved!',
                message: `Complaint ${complaint.complaint_no} has been resolved. Please provide your feedback.`,
                complaint_id: complaint.id,
            });
        }
        setSubmitting(false);
        setSubmitted(true);
    }
    if (loading)
        return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>;
    if (!complaint)
        return <div className="text-center py-12 text-gray-500">Task not found</div>;
    if (submitted) {
        return (<div className="max-w-lg mx-auto text-center py-12">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-green-600"/>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Submitted for Review!</h2>
        <p className="text-gray-500 text-sm mb-6">Your work has been submitted. The department head will review and approve it.</p>
        <Link to="/worker/tasks" className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700">
          Back to Tasks
        </Link>
      </div>);
    }
    return (<div className="max-w-2xl mx-auto">
      <Link to="/worker/tasks" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16}/> Back to Tasks
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-5">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
          <p className="text-sm text-blue-200 mb-1">Complaint Details</p>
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
            <div className="flex items-center gap-1"><MapPin size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{complaint.location || 'N/A'}</p></div>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Submitted On</p>
            <div className="flex items-center gap-1"><Calendar size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{new Date(complaint.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Assigned Department</p>
            <div className="flex items-center gap-1"><Building2 size={13} className="text-gray-400"/><p className="font-semibold text-gray-900 text-sm">{complaint.department?.name || 'N/A'}</p></div>
          </div>
          {complaint.description && (<div className="col-span-2">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Description</p>
              <p className="text-sm text-gray-700">{complaint.description}</p>
            </div>)}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
        <h2 className="font-semibold text-gray-900 mb-4">Progress Status</h2>
        <ProgressTracker status={complaint.status}/>
      </div>

      {complaint.status === 'Assigned' && (<button onClick={startWork} disabled={updatingStatus} className="w-full bg-amber-500 text-white font-semibold py-3 rounded-xl hover:bg-amber-600 disabled:opacity-60 mb-5 flex items-center justify-center gap-2">
          {updatingStatus ? <><Loader2 size={16} className="animate-spin"/>Starting...</> : 'Start Working on This Task'}
        </button>)}

      {complaint.status === 'In Progress' && (<div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
          <h2 className="font-semibold text-gray-900 mb-4">Review & Finalize</h2>
          <p className="text-sm text-gray-500 mb-4">Please confirm the task details before marking as resolved.</p>

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">After Photo</label>
            {afterPreview ? (<div className="relative rounded-xl overflow-hidden border border-gray-200">
                <img src={afterPreview} alt="after" className="w-full h-40 object-cover"/>
                <button onClick={() => { setAfterFile(null); setAfterPreview(''); }} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1">
                  <X size={14}/>
                </button>
              </div>) : (<label className="flex flex-col items-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <Upload size={20} className="text-gray-400"/>
                <p className="text-sm text-gray-500">Upload after photo</p>
                <input type="file" accept="image/*" className="hidden" onChange={handleAfterPhoto}/>
              </label>)}
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Final Remarks</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)} rows={4} maxLength={500} placeholder="Describe the work performed or any follow-up actions required..." className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"/>
            <p className="text-xs text-gray-400 text-right mt-1">{remarks.length}/500</p>
          </div>

          <button onClick={submitForReview} disabled={submitting} className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl hover:bg-green-700 disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting ? <><Loader2 size={16} className="animate-spin"/>Submitting...</> : 'Send for Review'}
          </button>
        </div>)}
    </div>);
}
