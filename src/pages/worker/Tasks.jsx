import React, { useEffect, useState } from 'react';
import { Link } from "../../lib/router";
import { Search, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
const statusFilters = ['All', 'Assigned', 'In Progress', 'Resolved'];
export default function WorkerTasks() {
    const { profile } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    useEffect(() => {
        if (!profile)
            return;
        supabase
            .from('complaints')
            .select('*')
            .eq('assigned_to', profile.id)
            .order('created_at', { ascending: false })
            .then(({ data }) => {
            setTasks(data || []);
            setLoading(false);
        });
    }, [profile]);
    const filtered = tasks.filter(t => {
        const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.complaint_no.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'All' || t.status === statusFilter;
        return matchSearch && matchStatus;
    });
    return (<div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
        <p className="text-gray-500 text-sm mt-1">View and manage your assigned complaints</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search complaints..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <div className="flex gap-2">
          {statusFilters.map(s => (<button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s}
            </button>))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (<div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/>
          </div>) : filtered.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <AlertTriangle size={32} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No tasks found</p>
          </div>) : (<div className="divide-y divide-gray-50">
            {filtered.map(t => (<Link key={t.id} to={`/worker/tasks/${t.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div className="flex-1 min-w-0 mr-4">
                  <p className="font-semibold text-gray-900 text-sm">{t.complaint_no}</p>
                  <p className="text-sm text-gray-700 truncate">{t.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t.location}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={t.status}/>
                  <span className="text-xs text-gray-400">{new Date(t.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </Link>))}
          </div>)}
      </div>
    </div>);
}
