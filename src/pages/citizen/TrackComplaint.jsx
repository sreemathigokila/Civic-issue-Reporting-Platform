import React, { useState } from 'react';
import { Search, ArrowRight, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
import ProgressTracker from '../../components/common/ProgressTracker';
export default function TrackComplaint() {
    const [complaintId, setComplaintId] = useState('');
    const [result, setResult] = useState(null);
    const [notFound, setNotFound] = useState(false);
    const [loading, setLoading] = useState(false);
    async function handleTrack(e) {
        e.preventDefault();
        if (!complaintId.trim())
            return;
        setLoading(true);
        setNotFound(false);
        setResult(null);
        const { data } = await supabase
            .from('complaints')
            .select('*, department:departments(name)')
            .ilike('complaint_no', complaintId.trim())
            .maybeSingle();
        setLoading(false);
        if (!data) {
            setNotFound(true);
            return;
        }
        setResult(data);
    }
    return (<div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Track Complaint</h1>
        <p className="text-gray-500 text-sm mt-1">Enter your complaint ID to track the status</p>
      </div>

      <form onSubmit={handleTrack} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input type="text" value={complaintId} onChange={e => setComplaintId(e.target.value)} placeholder="Enter complaint ID (e.g. C1001)" className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <button type="submit" disabled={loading} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60">
          {loading ? 'Searching...' : <><span>Track</span><ArrowRight size={16}/></>}
        </button>
      </form>

      {notFound && (<div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 text-center">
          <AlertTriangle size={32} className="mx-auto mb-2 text-orange-400"/>
          <p className="font-semibold text-gray-800">Complaint not found</p>
          <p className="text-sm text-gray-500 mt-1">Please check the complaint ID and try again</p>
        </div>)}

      {result && (<div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
              <p className="text-sm text-blue-200 mb-1">Complaint Details</p>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{result.title}</h2>
                <StatusBadge status={result.status}/>
              </div>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Complaint ID</p>
                <p className="font-semibold text-gray-900">{result.complaint_no}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Issue Type</p>
                <p className="font-semibold text-gray-900">{result.category}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Location</p>
                <p className="font-semibold text-gray-900 text-sm">{result.location || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Submitted On</p>
                <p className="font-semibold text-gray-900 text-sm">
                  {new Date(result.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Assigned Department</p>
                <p className="font-semibold text-gray-900 text-sm">{result.department?.name || 'Pending Assignment'}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-5">Progress Status</h3>
            <ProgressTracker status={result.status}/>
          </div>
        </div>)}
    </div>);
}
