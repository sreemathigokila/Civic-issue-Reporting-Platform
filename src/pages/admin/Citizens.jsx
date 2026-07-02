import React, { useEffect, useState } from 'react';
import { Search, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
export default function AdminCitizens() {
    const [citizens, setCitizens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    useEffect(() => {
        supabase.from('profiles').select('*').eq('role', 'citizen').order('full_name').then(({ data }) => {
            setCitizens(data || []);
            setLoading(false);
        });
    }, []);
    const filtered = citizens.filter(c => !search || c.full_name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));
    return (<div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Citizens</h1>
        <p className="text-gray-500 text-sm mt-1">Manage all citizens and their information</p>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search citizens..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (<div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/></div>) : filtered.length === 0 ? (<div className="py-12 text-center text-gray-400">
            <AlertTriangle size={28} className="mx-auto mb-2 opacity-40"/>
            <p className="text-sm">No citizens found</p>
          </div>) : (<>
            <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-50">
              <span>Name</span><span>Email</span><span>Mobile</span><span>City</span><span>Member Since</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(c => (<div key={c.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 sm:gap-4 items-center px-6 py-4">
                  <p className="font-semibold text-gray-900 text-sm">{c.full_name}</p>
                  <p className="text-sm text-gray-500 truncate">{c.email}</p>
                  <p className="text-sm text-gray-500">{c.mobile || '—'}</p>
                  <p className="text-sm text-gray-500">{c.city || '—'}</p>
                  <p className="text-xs text-gray-400">{c.member_since ? new Date(c.member_since).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</p>
                </div>))}
            </div>
          </>)}
      </div>
    </div>);
}
