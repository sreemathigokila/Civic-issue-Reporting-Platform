import React, { useState } from 'react';
import { Link, useNavigate } from "../../lib/router";
import { Eye, EyeOff, ChevronRight, User, Shield, Wrench, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
const roles = [
    { key: 'citizen', label: 'Citizen', desc: 'Report issues and track their status', icon: User, color: 'bg-blue-100 text-blue-600' },
    { key: 'admin', label: 'Administrator', desc: 'Access admin tools and overview dashboards', icon: Shield, color: 'bg-slate-100 text-slate-600' },
    { key: 'worker', label: 'Worker', desc: 'Receive tasks and update progress', icon: Wrench, color: 'bg-green-100 text-green-600' },
    { key: 'dept_head', label: 'Department Head', desc: 'Manage departments and complaints', icon: Building2, color: 'bg-purple-100 text-purple-600' },
];
export default function Register() {
    const [step, setStep] = useState('role');
    const [role, setRole] = useState('citizen');
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { signUp } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        full_name: '',
        mobile: '',
        email: '',
        password: '',
        confirm_password: '',
        location: '',
        worker_id: '',
        department_id_text: '',
        aadhar_id: '',
        designation: '',
        agreed: false,
    });
    function setField(key, value) {
        setForm(p => ({ ...p, [key]: value }));
    }
    async function handleRegister(e) {
        e.preventDefault();
        setError('');
        if (!form.full_name.trim()) {
            setError('Full name is required');
            return;
        }
        if (!form.email.trim()) {
            setError('Email is required');
            return;
        }
        if (!form.password) {
            setError('Password is required');
            return;
        }
        if (form.password !== form.confirm_password) {
            setError('Passwords do not match');
            return;
        }
        if (!form.agreed) {
            setError('Please agree to Terms & Conditions');
            return;
        }
        setLoading(true);
        const { error: err } = await signUp(form.email, form.password, {
            full_name: form.full_name,
            mobile: form.mobile,
            role,
            location: form.location,
            city: form.location,
            worker_id: form.worker_id,
            designation: form.designation,
            aadhar_id: form.aadhar_id,
        });
        setLoading(false);
        if (err) {
            setError(err);
            return;
        }
        const paths = {
            citizen: '/citizen/dashboard',
            worker: '/worker/dashboard',
            dept_head: '/depthead/dashboard',
            admin: '/admin/dashboard',
        };
        navigate(paths[role]);
    }
    if (step === 'role') {
        return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-lg">CC</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="text-gray-500 mt-1">Register as</p>
          </div>
          <div className="space-y-3">
            {roles.map(r => (<button key={r.key} onClick={() => { setRole(r.key); setStep('form'); }} className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all group">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${r.color}`}>
                    <r.icon size={22}/>
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">{r.label}</p>
                    <p className="text-sm text-gray-500">{r.desc}</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-gray-400"/>
              </button>))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-semibold hover:underline">Login</Link>
          </p>
        </div>
      </div>);
    }
    const selectedRole = roles.find(r => r.key === role);
    return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
      <div className="w-full max-w-md">
        <button onClick={() => setStep('role')} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
          &larr; Back
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-6">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${selectedRole.color}`}>
              <selectedRole.icon size={22}/>
            </div>
            <h2 className="text-xl font-bold text-gray-900">Create your account</h2>
            <p className="text-gray-500 text-sm mt-1">{selectedRole.desc}</p>
          </div>

          {error && (<div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg mb-4 border border-red-200">{error}</div>)}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input type="text" value={form.full_name} onChange={e => setField('full_name', e.target.value)} placeholder="Enter your full name" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile Number</label>
              <input type="tel" value={form.mobile} onChange={e => setField('mobile', e.target.value)} placeholder="Enter your mobile number" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input type="email" value={form.email} onChange={e => setField('email', e.target.value)} placeholder="Enter your email address" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
              <input type="text" value={form.location} onChange={e => setField('location', e.target.value)} placeholder="Enter your city or area" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>

            {(role === 'worker' || role === 'dept_head') && (<>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {role === 'worker' ? 'Worker ID' : 'Department ID'}
                  </label>
                  <input type="text" value={form.worker_id} onChange={e => setField('worker_id', e.target.value)} placeholder={role === 'worker' ? 'Enter your Worker ID' : 'Enter your Department ID'} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                  <input type="text" value={form.department_id_text} onChange={e => setField('department_id_text', e.target.value)} placeholder="Enter your Department" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Aadhar ID</label>
                  <input type="text" value={form.aadhar_id} onChange={e => setField('aadhar_id', e.target.value)} placeholder="Enter your Aadhar ID" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Designation</label>
                  <input type="text" value={form.designation} onChange={e => setField('designation', e.target.value)} placeholder="Enter your Designation" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
              </>)}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setField('password', e.target.value)} placeholder="Create a password" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"/>
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <input type={showConfirm ? 'text' : 'password'} value={form.confirm_password} onChange={e => setField('confirm_password', e.target.value)} placeholder="Confirm your password" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"/>
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showConfirm ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={form.agreed} onChange={e => setField('agreed', e.target.checked)} className="mt-0.5 w-4 h-4 text-blue-600"/>
              <span className="text-xs text-gray-500">
                I agree to the{' '}
                <span className="text-blue-600 font-medium">Terms & Conditions</span>{' '}
                and{' '}
                <span className="text-blue-600 font-medium">Privacy Policy</span>
              </span>
            </label>

            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-60">
              {loading ? 'Creating account...' : 'REGISTER'}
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

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-semibold hover:underline">Login</Link>
          </p>
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">
          For your security, we will never share your details with anyone.
        </p>
      </div>
    </div>);
}
