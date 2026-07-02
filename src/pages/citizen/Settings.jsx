import React, { useState } from 'react';
import { Bell, Shield, Eye, ChevronRight, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from "../../lib/router";
export default function Settings() {
    const { signOut } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState({ push: true, email: true, sms: false });
    async function handleSignOut() {
        await signOut();
        navigate('/login');
    }
    return (<div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account settings, preferences and privacy</p>
      </div>

      {/* Account Settings */}
      <div className="bg-white rounded-2xl border border-gray-100 mb-5 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Shield size={18} className="text-blue-600"/> Account Settings
          </h2>
        </div>
        {[
            { label: 'Change Password', desc: 'Update your login password', to: '/forgot-password' },
        ].map(item => (<button key={item.label} onClick={() => navigate(item.to)} className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">{item.label}</p>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
            <ChevronRight size={16} className="text-gray-400"/>
          </button>))}
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-gray-100 mb-5 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Bell size={18} className="text-blue-600"/> Notifications
          </h2>
        </div>
        {[
            { key: 'push', label: 'Push Notifications', desc: 'Get notified about complaint updates' },
            { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
            { key: 'sms', label: 'SMS Notifications', desc: 'Get SMS alerts for important updates' },
        ].map(item => (<div key={item.key} className="flex items-center justify-between px-5 py-4 border-b border-gray-50 last:border-0">
            <div>
              <p className="text-sm font-medium text-gray-900">{item.label}</p>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
            <button onClick={() => setNotifications(p => ({ ...p, [item.key]: !p[item.key] }))} className={`relative w-11 h-6 rounded-full transition-colors ${notifications[item.key] ? 'bg-blue-600' : 'bg-gray-200'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${notifications[item.key] ? 'left-6' : 'left-1'}`}/>
            </button>
          </div>))}
      </div>

      {/* Privacy */}
      <div className="bg-white rounded-2xl border border-gray-100 mb-5 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Eye size={18} className="text-blue-600"/> Privacy
          </h2>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-gray-500 leading-relaxed">
            For your security, we will never share your personal details with anyone. Your data is encrypted and stored securely.
          </p>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl border border-red-100 overflow-hidden">
        <div className="px-5 py-4">
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 text-red-600 hover:text-red-700">
            <LogOut size={18}/>
            <div className="text-left">
              <p className="text-sm font-semibold">Logout</p>
              <p className="text-xs text-red-400">Sign out of your account</p>
            </div>
          </button>
        </div>
      </div>
    </div>);
}
