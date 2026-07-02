import React, { useEffect, useState } from 'react';
import { Link } from "../../lib/router";
import { Wrench, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
export default function WorkerDashboard() {
    const { profile } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (!profile)
            return;
        supabase
            .from('complaints')
            .select('*')
            .eq('assigned_to', profile.id)
            .order('created_at', { ascending: false })
            .limit(5)
            .then(({ data }) => {
            setTasks(data || []);
            setLoading(false);
        });
    }, [profile]);
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Resolved').length;
    const inProgress = tasks.filter(t => t.status === 'In Progress').length;
    return (<div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome {profile?.full_name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 mt-1">Here are your assigned tasks</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <TrendingUp size={20} className="text-blue-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{total}</p>
          <p className="text-sm text-gray-500 mt-1">Total Assigned</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <CheckCircle2 size={20} className="text-green-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{completed}</p>
          <p className="text-sm text-gray-500 mt-1">Completed</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <Clock size={20} className="text-amber-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{inProgress}</p>
          <p className="text-sm text-gray-500 mt-1">In Progress</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">My Tasks</h2>
          <Link to="/worker/tasks" className="text-sm text-blue-600 hover:underline font-medium">View all</Link>
        </div>
        {loading ? (<div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/>
          </div>) : tasks.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <Wrench size={32} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No tasks assigned yet</p>
          </div>) : (<div className="divide-y divide-gray-50">
            {tasks.map(t => (<Link key={t.id} to={`/worker/tasks/${t.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{t.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t.complaint_no} · {t.location}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={t.status}/>
                  <span className="text-xs text-gray-400">{new Date(t.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                </div>
              </Link>))}
          </div>)}
      </div>
    </div>);
}
