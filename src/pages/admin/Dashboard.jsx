import React, { useEffect, useState } from 'react';
import { Link } from "../../lib/router";
import { Users, Building2, FileText, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
export default function AdminDashboard() {
    const [stats, setStats] = useState({ total: 0, resolved: 0, inProgress: 0, departments: 0, workers: 0, citizens: 0 });
    const [recent, setRecent] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        Promise.all([
            supabase.from('complaints').select('id, status', { count: 'exact', head: false }),
            supabase.from('departments').select('id', { count: 'exact', head: false }),
            supabase.from('profiles').select('id, role'),
            supabase.from('complaints').select('*').order('created_at', { ascending: false }).limit(8),
        ]).then(([{ data: comp }, { count: deptCount }, { data: profs }, { data: rec }]) => {
            const resolved = comp?.filter(c => c.status === 'Resolved').length || 0;
            const inProgress = comp?.filter(c => c.status === 'In Progress').length || 0;
            const workers = profs?.filter(p => p.role === 'worker').length || 0;
            const citizens = profs?.filter(p => p.role === 'citizen').length || 0;
            setStats({ total: comp?.length || 0, resolved, inProgress, departments: deptCount || 0, workers, citizens });
            setRecent(rec || []);
            setLoading(false);
        });
    }, []);
    const statCards = [
        { label: 'Total Complaints', value: stats.total, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Departments', value: stats.departments, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Workers', value: stats.workers, icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
        { label: 'Citizens', value: stats.citizens, icon: Users, color: 'text-rose-600', bg: 'bg-rose-50' },
    ];
    return (<div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, Admin! 👋</h1>
        <p className="text-gray-500 mt-1">System overview and management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map(s => (<div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.bg}`}>
              <s.icon size={20} className={s.color}/>
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>))}
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
            { label: 'Departments', to: '/admin/departments', color: 'bg-purple-600' },
            { label: 'Workers', to: '/admin/workers', color: 'bg-teal-600' },
            { label: 'Citizens', to: '/admin/citizens', color: 'bg-rose-600' },
            { label: 'Complaints', to: '/admin/complaints', color: 'bg-blue-600' },
        ].map(n => (<Link key={n.label} to={n.to} className={`${n.color} text-white rounded-2xl p-5 hover:opacity-90 transition-opacity font-semibold text-sm`}>
            {n.label} →
          </Link>))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">Recent Complaints</h2>
          <Link to="/admin/complaints" className="text-sm text-blue-600 hover:underline font-medium">View all</Link>
        </div>
        {loading ? (<div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>) : recent.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <AlertTriangle size={28} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No complaints yet</p>
          </div>) : (<div className="divide-y divide-gray-50">
            {recent.map(c => (<Link key={c.id} to={`/admin/complaints/${c.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{c.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{c.complaint_no} · {c.location}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={c.status}/>
                  <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                </div>
              </Link>))}
          </div>)}
      </div>
    </div>);
}
