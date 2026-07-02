import React, { useEffect, useState } from 'react';
import { Link } from "../../lib/router";
import { FileText, CheckCircle2, Clock, Users, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
export default function DeptHeadDashboard() {
    const { profile } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (!profile?.dept_fk_id) {
            supabase.from('complaints').select('*').order('created_at', { ascending: false }).limit(20).then(({ data }) => {
                setComplaints(data || []);
                setLoading(false);
            });
        }
        else {
            supabase.from('complaints').select('*').eq('department_id', profile.dept_fk_id).order('created_at', { ascending: false }).limit(20).then(({ data }) => {
                setComplaints(data || []);
                setLoading(false);
            });
        }
    }, [profile]);
    const total = complaints.length;
    const assigned = complaints.filter(c => c.status === 'Assigned').length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    const inProgress = complaints.filter(c => c.status === 'In Progress').length;
    return (<div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome {profile?.full_name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 mt-1">Department complaints overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <FileText size={20} className="text-blue-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{total}</p>
          <p className="text-sm text-gray-500 mt-1">Total Complaints</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <Users size={20} className="text-purple-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{assigned}</p>
          <p className="text-sm text-gray-500 mt-1">Assigned</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <Clock size={20} className="text-amber-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{inProgress}</p>
          <p className="text-sm text-gray-500 mt-1">In Progress</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <CheckCircle2 size={20} className="text-green-600 mb-2"/>
          <p className="text-3xl font-bold text-gray-900">{resolved}</p>
          <p className="text-sm text-gray-500 mt-1">Resolved</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">Recent Complaints</h2>
          <Link to="/depthead/complaints" className="text-sm text-blue-600 hover:underline font-medium">View all</Link>
        </div>
        {loading ? (<div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>) : complaints.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <AlertTriangle size={32} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No complaints in your department</p>
          </div>) : (<div className="divide-y divide-gray-50">
            {complaints.slice(0, 8).map(c => (<Link key={c.id} to={`/depthead/complaints/${c.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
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
