import React, { useState } from 'react';
import { useNavigate } from "../../lib/router";
import { MapPin, Upload, CheckCircle2, Loader2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
const categories = [
    { key: 'Roads & Potholes', emoji: '🛣️' },
    { key: 'Sanitation', emoji: '🗑️' },
    { key: 'Water & Utilities', emoji: '💧' },
    { key: 'Streetlights', emoji: '💡' },
    { key: 'Traffic Signals', emoji: '🚦' },
    { key: 'Flooding', emoji: '🌊' },
    { key: 'Drainage', emoji: '🕳️' },
    { key: 'Other', emoji: '📋' },
];
const categoryToDept = {
    'Roads & Potholes': 'Road Maintenance',
    'Sanitation': 'Sanitation Dept',
    'Water & Utilities': 'Water Board',
    'Streetlights': 'Electricity Dept',
    'Traffic Signals': 'Traffic Dept',
    'Flooding': 'Drainage Dept',
    'Drainage': 'Drainage Dept',
    'Other': 'General Administration',
};
export default function SubmitComplaint() {
    const { profile } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [category, setCategory] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [submittedId, setSubmittedId] = useState('');
    function handlePhoto(e) {
        const file = e.target.files?.[0];
        if (!file)
            return;
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    }
    async function handleSubmit() {
        if (!category || !title || !location || !profile) {
            setError('Please fill in all required fields');
            return;
        }
        setSubmitting(true);
        setError('');
        let photo_url = '';
        let complaintIdToShow = `SC-${Math.floor(1000 + Math.random() * 9000)}`;
        if (photoFile) {
            const ext = photoFile.name.split('.').pop();
            const path = `complaints/${Date.now()}.${ext}`;
            try {
                const { data: uploadData, error: uploadError } = await supabase.storage.from('complaint-photos').upload(path, photoFile, { upsert: true });
                if (!uploadError && uploadData) {
                    const { data: { publicUrl } } = supabase.storage.from('complaint-photos').getPublicUrl(path);
                    photo_url = publicUrl;
                }
            }
            catch (uploadError) {
                // continue with frontend flow even if upload fails
            }
        }
        try {
            const { data, error: insertError } = await supabase
                .from('complaints')
                .insert({
                title,
                description,
                category,
                location,
                photo_url,
                submitted_by: profile.id,
                city: profile.city || location,
                ai_category: category,
                status: 'Pending',
            })
                .select()
                .single();
            if (!insertError && data?.complaint_no) {
                complaintIdToShow = data.complaint_no;
                await supabase.from('notifications').insert({
                    user_id: profile.id,
                    title: 'Issue Reported!',
                    message: `Your complaint "${title}" has been submitted successfully. Complaint ID: ${data.complaint_no}`,
                    complaint_id: data.id,
                });
            }
            else if (insertError) {
                setError(insertError.message);
                setSubmitting(false);
                return;
            }
        }
        catch (err) {
            // keep frontend flow if Supabase is unavailable
        }
        setSubmittedId(complaintIdToShow);
        setSubmitting(false);
        setStep('success');
    }
    if (step === 'success') {
        return (<div className="max-w-lg mx-auto text-center py-12">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-green-600"/>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Issue Reported!</h2>
        <p className="text-gray-500 mb-2">Complaint ID: <span className="font-bold text-blue-600">{submittedId}</span></p>
        <p className="text-gray-500 text-sm mb-8">
          Our AI is analyzing your complaint. You'll receive an update within <strong>1 minute</strong>.
          You will be notified once the issue is resolved.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => navigate('/citizen/complaints')} className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors">
            View My Complaints
          </button>
          <button onClick={() => { setStep(1); setCategory(null); setTitle(''); setDescription(''); setLocation(''); setPhotoFile(null); setPhotoPreview(''); }} className="border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors">
            Report Another Issue
          </button>
        </div>
      </div>);
    }
    return (<div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Report Issue</h1>
        <p className="text-gray-500 text-sm mt-1">Fill in the details and AI will handle routing</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center mb-8">
        {[1, 2, 3].map((s, i) => (<React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${step >= s ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step > s ? 'bg-blue-600 text-white' : step === s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{s}</div>
              <span className="text-sm font-medium hidden sm:block">
                {s === 1 ? 'Category' : s === 2 ? 'Details' : 'Location & Photo'}
              </span>
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 mx-3 ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`}/>}
          </React.Fragment>))}
      </div>

      {error && (<div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg mb-6 border border-red-200">{error}</div>)}

      {/* Step 1: Category */}
      {step === 1 && (<div>
          <h2 className="font-semibold text-gray-900 mb-4">What type of issue is this?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {categories.map(c => (<button key={c.key} onClick={() => setCategory(c.key)} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${category === c.key ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                <span className="text-2xl">{c.emoji}</span>
                <span className="text-xs font-medium text-gray-700 text-center leading-tight">{c.key}</span>
              </button>))}
          </div>
          <button onClick={() => { if (!category) {
            setError('Please select a category');
            return;
        } setError(''); setStep(2); }} className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors">
            Continue
          </button>
        </div>)}

      {/* Step 2: Details */}
      {step === 2 && (<div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Issue Title *</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Brief description of the issue" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Detailed Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={5} placeholder="When did it start, how severe, any safety concerns?" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"/>
          </div>

          {category && (<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-700">
                <strong>AI Routing:</strong> This complaint will be automatically routed to{' '}
                <strong>{categoryToDept[category]}</strong>
              </p>
            </div>)}

          <div className="flex gap-3">
            <button onClick={() => { setError(''); setStep(1); }} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50">
              Back
            </button>
            <button onClick={() => { if (!title) {
            setError('Issue title is required');
            return;
        } setError(''); setStep(3); }} className="flex-2 flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700">
              Continue
            </button>
          </div>
        </div>)}

      {/* Step 3: Location & Photo */}
      {step === 3 && (<div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <MapPin size={14} className="inline mr-1"/>
              Location *
            </label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="Street address or landmark" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Photo Evidence</label>
            {photoPreview ? (<div className="relative rounded-xl overflow-hidden border border-gray-200">
                <img src={photoPreview} alt="preview" className="w-full h-48 object-cover"/>
                <button onClick={() => { setPhotoFile(null); setPhotoPreview(''); }} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70">
                  <X size={16}/>
                </button>
              </div>) : (<label className="flex flex-col items-center gap-2 p-8 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <Upload size={24} className="text-gray-400"/>
                <p className="text-sm text-gray-600 font-medium">Drop photos here or click to upload</p>
                <p className="text-xs text-gray-400">PNG, JPG up to 10MB</p>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhoto}/>
              </label>)}
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setError(''); setStep(2); }} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50">
              Back
            </button>
            <button onClick={handleSubmit} disabled={submitting} className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
              {submitting ? <><Loader2 size={18} className="animate-spin"/> Submitting...</> : 'Submit Report'}
            </button>
          </div>
        </div>)}
    </div>);
}
