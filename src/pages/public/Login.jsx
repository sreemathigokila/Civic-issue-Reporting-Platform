import React, { useState } from 'react';
import { Link, useNavigate } from "../../lib/router";
import { Eye, EyeOff, User, Shield, ChevronRight, Building2, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
export default function Login() {
    const [loginType, setLoginType] = useState(null);
    const [adminType, setAdminType] = useState(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn, profile } = useAuth();
    const navigate = useNavigate();
    async function handleLogin(e) {
        e.preventDefault();
        if (!email || !password) {
            setError('Please fill in all fields');
            return;
        }
        setLoading(true);
        setError('');
        const { error: err } = await signIn(email, password);
        setLoading(false);
        if (err) {
            setError(err);
            return;
        }
    }
    React.useEffect(() => {
        if (profile) {
            const paths = {
                citizen: '/citizen/dashboard',
                worker: '/worker/dashboard',
                dept_head: '/depthead/dashboard',
                admin: '/admin/dashboard',
            };
            navigate(paths[profile.role] || '/citizen/dashboard', { replace: true });
        }
    }, [profile, navigate]);
    if (!loginType) {
        return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-lg">CC</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">CivicConnect</h1>
            <p className="text-gray-500 mt-1">Choose your login type</p>
          </div>
          <div className="space-y-3">
            <button onClick={() => setLoginType('user')} className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                  <User size={22} className="text-blue-600 group-hover:text-white transition-colors"/>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">User Login</p>
                  <p className="text-sm text-gray-500">Citizen portal</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400"/>
            </button>
            <button onClick={() => setLoginType('admin')} className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-500 transition-colors">
                  <Shield size={22} className="text-amber-600 group-hover:text-white transition-colors"/>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Admin Login</p>
                  <p className="text-sm text-gray-500">Staff & administrator portal</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400"/>
            </button>
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            New to CivicConnect?{' '}
            <Link to="/register" className="text-blue-600 font-semibold hover:underline">Register</Link>
          </p>
        </div>
      </div>);
    }
    if (loginType === 'admin' && !adminType) {
        return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
        <div className="w-full max-w-md">
          <button onClick={() => setLoginType(null)} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
            &larr; Back
          </button>
          <div className="text-center mb-8">
            <p className="text-gray-500">Choose admin type</p>
          </div>
          <div className="space-y-3">
            <button onClick={() => setAdminType('admin')} className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Shield size={22} className="text-slate-600"/>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Login as Administrator</p>
                  <p className="text-sm text-gray-500">Access admin dashboards</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400"/>
            </button>
            <button onClick={() => setAdminType('dept_head')} className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Building2 size={22} className="text-purple-600"/>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Login as Dept Head</p>
                  <p className="text-sm text-gray-500">Manage department complaints</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400"/>
            </button>
            <button onClick={() => setAdminType('worker')} className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Wrench size={22} className="text-green-600"/>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Login as Worker</p>
                  <p className="text-sm text-gray-500">Receive and update tasks</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400"/>
            </button>
          </div>
        </div>
      </div>);
    }
    return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
      <div className="w-full max-w-md">
        <button onClick={() => { setLoginType(null); setAdminType(null); setError(''); }} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
          &larr; Back
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-lg">CC</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900">Welcome Back!</h2>
            <p className="text-gray-500 text-sm mt-1">Login to continue</p>
          </div>

          {error && (<div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg mb-4 border border-red-200">
              {error}
            </div>)}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email / Mobile Number</label>
              <input type="text" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email address or Mobile Number" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"/>
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-blue-600 hover:underline">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-60">
              {loading ? 'Logging in...' : 'LOGIN'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-200"/>
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200"/>
          </div>

          <button className="w-full flex items-center justify-center gap-3 border border-gray-200 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <img src="https://www.google.com/favicon.ico" alt="" className="w-4 h-4"/>
            Continue with Google
          </button>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-semibold hover:underline">Register</Link>
          </p>
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">
          For your security, we will never share your details with anyone.
        </p>
      </div>
    </div>);
}
