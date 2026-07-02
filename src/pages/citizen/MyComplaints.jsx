import React, { useEffect, useState } from 'react';
import { Link } from "../../lib/router";
import { Search, AlertTriangle, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
const statusFilters = ['All', 'Pending', 'Assigned', 'In Progress', 'Resolved'];
export default function MyComplaints() {
    const { profile } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [deletingId, setDeletingId] = useState(null);
    useEffect(() => {
        if (!profile)
            return;
        supabase
            .from('complaints')
            .select('*')
            .eq('submitted_by', profile.id)
            .order('created_at', { ascending: false })
            .then(({ data }) => {
            setComplaints(data || []);
            setLoading(false);
        });
    }, [profile]);
    const filtered = complaints.filter(c => {
        const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.complaint_no.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'All' || c.status === statusFilter;
        return matchSearch && matchStatus;
    });
    async function handleDelete(id) {
        if (!window.confirm('Delete this complaint? This action cannot be undone.'))
            return;
        setDeletingId(id);
        const { error } = await supabase.from('complaints').delete().eq('id', id);
        if (error) {
            alert('Unable to delete complaint.');
            setDeletingId(null);
            return;
        }
        setComplaints(prev => prev.filter(c => c.id !== id));
        setDeletingId(null);
    }
    return (<div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Complaints</h1>
        <p className="text-gray-500 text-sm mt-1">View all the issues you have reported</p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Type here to search..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {statusFilters.map(s => (<button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s}
            </button>))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (<div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/>
          </div>) : filtered.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <AlertTriangle size={32} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No complaints found</p>
            <Link to="/citizen/submit" className="mt-3 inline-block text-blue-600 text-sm font-medium hover:underline">
              Report an Issue
            </Link>
          </div>) : (<>
            <div className="hidden sm:grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-50">
              <span>ID / Issue</span>
              <span>Location</span>
              <span>Status</span>
              <span>Date</span>
              <span>Action</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(c => (<div key={c.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto_auto] gap-2 sm:gap-4 items-center px-6 py-4">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{c.complaint_no}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{c.title}</p>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{c.location}</p>
                  <StatusBadge status={c.status}/>
                  <p className="text-xs text-gray-400 whitespace-nowrap">
                    {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <div className="flex gap-3 items-center">
                    <Link to={`/citizen/complaints/${c.id}`} className="text-xs text-blue-600 font-medium hover:underline">
                      View
                    </Link>
                    <button type="button" onClick={() => handleDelete(c.id)} disabled={deletingId === c.id} className="text-xs text-red-600 font-medium hover:text-red-700 disabled:opacity-50">
                      <Trash2 size={14}/> Delete
                    </button>
                  </div>
                </div>))}
            </div>
          </>)}
      </div>
    </div>);
}
