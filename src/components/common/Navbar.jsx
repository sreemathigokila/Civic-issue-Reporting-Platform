import React from 'react';
import { Link, useNavigate } from "../../lib/router";
import { Bell, Menu, X, ChevronDown, LogOut, User, Settings, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
export default function Navbar({ sidebarOpen, onToggleSidebar }) {
    const { user, profile, signOut } = useAuth();
    const navigate = useNavigate();
    const [dropdownOpen, setDropdownOpen] = React.useState(false);
    const initials = profile?.full_name
        ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';
    async function handleSignOut() {
        await signOut();
        navigate('/login');
    }
    const roleLabel = {
        citizen: 'Citizen',
        worker: 'Worker',
        dept_head: 'Department Head',
        admin: 'Administrator',
    }[profile?.role ?? 'citizen'];
    return (<header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-16">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (<button onClick={onToggleSidebar} className="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden">
              {sidebarOpen ? <X size={20}/> : <Menu size={20}/>}
            </button>)}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CC</span>
            </div>
            <span className="font-bold text-gray-900 text-lg">CivicConnect</span>
          </Link>
        </div>

        {user && profile ? (<div className="flex items-center gap-3">
            <Link to={`/${profile.role === 'citizen' ? 'citizen' : profile.role === 'worker' ? 'worker' : profile.role === 'dept_head' ? 'depthead' : 'admin'}/notifications`} className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Bell size={20} className="text-gray-600"/>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"/>
            </Link>
            <div className="relative">
              <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {initials}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900 leading-tight">{profile.full_name || 'User'}</p>
                  <p className="text-xs text-gray-500">{roleLabel}</p>
                </div>
                <ChevronDown size={16} className="text-gray-500"/>
              </button>
              {dropdownOpen && (<div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                  <Link to={`/${profile.role === 'citizen' ? 'citizen' : profile.role === 'worker' ? 'worker' : profile.role === 'dept_head' ? 'depthead' : 'admin'}/dashboard`} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
                    <LayoutDashboard size={15}/> Dashboard
                  </Link>
                  <Link to={`/${profile.role === 'citizen' ? 'citizen' : profile.role === 'worker' ? 'worker' : profile.role === 'dept_head' ? 'depthead' : 'admin'}/profile`} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
                    <User size={15}/> My Profile
                  </Link>
                  <Link to={`/${profile.role === 'citizen' ? 'citizen' : profile.role === 'worker' ? 'worker' : profile.role === 'dept_head' ? 'depthead' : 'admin'}/settings`} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
                    <Settings size={15}/> Settings
                  </Link>
                  <hr className="my-1 border-gray-100"/>
                  <button onClick={handleSignOut} className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left">
                    <LogOut size={15}/> Sign Out
                  </button>
                </div>)}
            </div>
          </div>) : (<div className="flex items-center gap-2">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2">
              Login
            </Link>
            <Link to="/register" className="text-sm font-medium bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Register
            </Link>
          </div>)}
      </div>
    </header>);
}
