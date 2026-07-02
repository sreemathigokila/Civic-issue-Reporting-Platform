import React, { useState } from 'react';
import { Calendar, MapPin, Phone, Mail, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
export default function Profile() {
    const { profile, refreshProfile } = useAuth();
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        full_name: profile?.full_name || '',
        mobile: profile?.mobile || '',
        email: profile?.email || '',
        location: profile?.location || '',
        city: profile?.city || '',
        date_of_birth: profile?.date_of_birth || '',
        gender: profile?.gender || '',
        address: profile?.address || '',
        pincode: profile?.pincode || '',
        state: profile?.state || '',
    });
    function reset() {
        setForm({
            full_name: profile?.full_name || '',
            mobile: profile?.mobile || '',
            email: profile?.email || '',
            location: profile?.location || '',
            city: profile?.city || '',
            date_of_birth: profile?.date_of_birth || '',
            gender: profile?.gender || '',
            address: profile?.address || '',
            pincode: profile?.pincode || '',
            state: profile?.state || '',
        });
        setEditing(false);
    }
    async function save() {
        if (!profile)
            return;
        setSaving(true);
        await supabase.from('profiles').update({
            ...form,
            updated_at: new Date().toISOString(),
        }).eq('id', profile.id);
        await refreshProfile();
        setSaving(false);
        setEditing(false);
    }
    const photoUrl = profile?.avatar_url || profile?.photo_url || profile?.image_url || null;
    const initials = profile?.full_name
        ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';
    return (<div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">View and manage your personal information</p>
        </div>
        {!editing ? (<button onClick={() => setEditing(true)} className="flex items-center gap-2 text-sm font-medium text-blue-600 border border-blue-200 px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors">
            <Edit2 size={15}/> Edit Profile
          </button>) : (<div className="flex gap-2">
            <button onClick={reset} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 border border-gray-200 px-3 py-2 rounded-xl hover:bg-gray-50">
              <X size={15}/> Cancel
            </button>
            <button onClick={save} disabled={saving} className="flex items-center gap-1.5 text-sm font-medium text-white bg-blue-600 px-3 py-2 rounded-xl hover:bg-blue-700 disabled:opacity-60">
              <Save size={15}/> {saving ? 'Saving...' : 'Save'}
            </button>
          </div>)}
      </div>

      {/* Avatar card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center bg-blue-600 text-white text-2xl font-bold flex-shrink-0">
            {photoUrl ? (<img src={photoUrl} alt="Profile" className="w-full h-full object-cover"/>) : initials}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{profile?.full_name}</h2>
            <p className="text-sm text-blue-600 font-medium capitalize">{profile?.role === 'dept_head' ? 'Department Head' : profile?.role}</p>
            {profile?.city && (<p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={13}/> {profile.city}
              </p>)}
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
              <Calendar size={12}/> Member since {profile?.member_since ? new Date(profile.member_since).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-5 uppercase text-xs tracking-wider text-gray-500">Personal Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            { key: 'full_name', label: 'Full Name', icon: null },
            { key: 'mobile', label: 'Mobile Number', icon: Phone },
            { key: 'email', label: 'Email Address', icon: Mail },
            { key: 'location', label: 'Location', icon: MapPin },
            { key: 'city', label: 'City', icon: MapPin },
            { key: 'date_of_birth', label: 'Date of Birth', icon: Calendar },
            { key: 'gender', label: 'Gender', icon: null },
            { key: 'address', label: 'Address', icon: null },
            { key: 'pincode', label: 'Pincode', icon: null },
            { key: 'state', label: 'State', icon: null },
        ].map(field => (<div key={field.key}>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                {field.label}
              </label>
              {editing ? (<input type="text" value={form[field.key]} onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>) : (<p className="text-sm font-medium text-gray-800">{profile?.[field.key] || '—'}</p>)}
            </div>))}
        </div>

        {(profile?.role === 'worker' || profile?.role === 'dept_head') && (<div className="mt-6 pt-6 border-t border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4 uppercase text-xs tracking-wider text-gray-500">Account Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {profile.worker_id && (<div>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Worker ID</p>
                  <p className="font-medium text-gray-800">{profile.worker_id}</p>
                </div>)}
              {profile.designation && (<div>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Designation</p>
                  <p className="font-medium text-gray-800">{profile.designation}</p>
                </div>)}
            </div>
          </div>)}
      </div>
    </div>);
}
