import React from 'react';
import { NavLink, useNavigate } from "../../lib/router";
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
export default function Sidebar({ items, open, onClose }) {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();
    const initials = profile?.full_name
        ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';
    const roleLabel = {
        citizen: 'Civic Contributor',
        worker: 'Field Worker',
        dept_head: 'Department Head',
        admin: 'Administrator',
    }[profile?.role ?? 'citizen'];
    async function handleSignOut() {
        await signOut();
        navigate('/login');
    }
    return (<>
      {open && (<div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose}/>)}
      <aside className={`
        fixed top-16 left-0 bottom-0 w-64 bg-white border-r border-gray-200 z-40
        flex flex-col transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <div className="flex flex-col items-center py-6 border-b border-gray-100 px-4">
          <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold mb-2">
            {initials}
          </div>
          <p className="font-semibold text-gray-900 text-sm">{profile?.full_name || 'User'}</p>
          <span className="text-xs text-blue-600 font-medium mt-0.5">{roleLabel}</span>
          {profile?.city && (<p className="text-xs text-gray-500 mt-0.5">{profile.city}</p>)}
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {items.map((item) => (<NavLink key={item.to} to={item.to} onClick={onClose} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm font-medium transition-colors ${isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              <item.icon size={18}/>
              {item.label}
            </NavLink>))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
            <LogOut size={18}/>
            Logout
          </button>
        </div>
      </aside>
    </>);
}
