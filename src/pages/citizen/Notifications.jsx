import React, { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 60)
        return `${mins} mins ago`;
    if (hours < 24)
        return `${hours} hours ago`;
    return `${days} days ago`;
}
export default function Notifications() {
    const { profile } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (!profile)
            return;
        loadNotifications();
    }, [profile]);
    async function loadNotifications() {
        const { data } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', profile.id)
            .order('created_at', { ascending: false });
        setNotifications(data || []);
        setLoading(false);
    }
    async function markAllRead() {
        await supabase.from('notifications').update({ read: true }).eq('user_id', profile.id);
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
    async function markRead(id) {
        await supabase.from('notifications').update({ read: true }).eq('id', id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }
    const unread = notifications.filter(n => !n.read).length;
    return (<div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">Stay updated on your complaints</p>
        </div>
        {unread > 0 && (<button onClick={markAllRead} className="flex items-center gap-1.5 text-sm text-blue-600 font-medium hover:underline">
            <CheckCheck size={16}/> Mark all as read
          </button>)}
      </div>

      {loading ? (<div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/>
        </div>) : notifications.length === 0 ? (<div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
          <Bell size={32} className="mx-auto mb-2 text-gray-300"/>
          <p className="text-gray-500 text-sm">No notifications yet</p>
        </div>) : (<div className="space-y-3">
          {notifications.map(n => (<div key={n.id} onClick={() => !n.read && markRead(n.id)} className={`bg-white rounded-2xl border px-5 py-4 cursor-pointer transition-all hover:shadow-sm ${n.read ? 'border-gray-100' : 'border-blue-200 bg-blue-50/30'}`}>
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${n.read ? 'bg-gray-100' : 'bg-blue-100'}`}>
                  <Bell size={16} className={n.read ? 'text-gray-400' : 'text-blue-600'}/>
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${n.read ? 'text-gray-700' : 'text-gray-900'}`}>{n.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs text-gray-400">{timeAgo(n.created_at)}</span>
                    {!n.read && (<span className="w-2 h-2 bg-blue-500 rounded-full"/>)}
                  </div>
                </div>
                {!n.read && (<button onClick={e => { e.stopPropagation(); markRead(n.id); }} className="text-blue-600 hover:text-blue-700 flex-shrink-0" title="Mark as read">
                    <Check size={16}/>
                  </button>)}
              </div>
            </div>))}
        </div>)}
    </div>);
}
