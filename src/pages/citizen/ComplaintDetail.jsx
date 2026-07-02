import React, { useEffect, useState } from 'react';
import { useParams, Link } from "../../lib/router";
import { ArrowLeft, MapPin, Calendar, Building2, Star, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';
import ProgressTracker from '../../components/common/ProgressTracker';
import { useAuth } from '../../context/AuthContext';
export default function ComplaintDetail() {
    const { id } = useParams();
    const { profile } = useAuth();
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(5);
    const [feedbackText, setFeedbackText] = useState('');
    const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
    const [submittingFeedback, setSubmittingFeedback] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        supabase
            .from('complaints')
            .select('*, department:departments(name)')
            .eq('id', id)
            .maybeSingle()
            .then(({ data }) => {
            setComplaint(data);
            setLoading(false);
        });
        supabase.from('feedback').select('*').eq('complaint_id', id).maybeSingle().then(({ data }) => {
            if (data)
                setFeedbackSubmitted(true);
        });
    }, [id]);
    async function submitFeedback() {
        if (!complaint || !profile)
            return;
        setSubmittingFeedback(true);
        await supabase.from('feedback').insert({
            complaint_id: complaint.id,
            submitted_by: profile.id,
            rating,
            comment: feedbackText,
        });
        setSubmittingFeedback(false);
        setFeedbackSubmitted(true);
    }
    if (loading) {
        return (<div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"/>
      </div>);
    }
    if (!complaint) {
        return (<div className="text-center py-12">
        <p className="text-gray-500">Complaint not found</p>
        <Link to="/citizen/complaints" className="text-blue-600 hover:underline text-sm mt-2 inline-block">
          Back to complaints
        </Link>
      </div>);
    }
    return (<div className="max-w-2xl mx-auto">
      <Link to="/citizen/complaints" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16}/> Back to Complaints
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-blue-200 mb-1">Complaint Details</p>
              <h1 className="text-xl font-bold">{complaint.title}</h1>
            </div>
            <StatusBadge status={complaint.status}/>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Complaint ID</p>
              <p className="font-semibold text-gray-900">{complaint.complaint_no}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Issue Type</p>
              <p className="font-semibold text-gray-900">{complaint.category}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Location</p>
              <div className="flex items-center gap-1">
                <MapPin size={14} className="text-gray-400"/>
                <p className="font-semibold text-gray-900 text-sm">{complaint.location || 'N/A'}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Submitted On</p>
              <div className="flex items-center gap-1">
                <Calendar size={14} className="text-gray-400"/>
                <p className="font-semibold text-gray-900 text-sm">
                  {new Date(complaint.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Assigned Department</p>
              <div className="flex items-center gap-1">
                <Building2 size={14} className="text-gray-400"/>
                <p className="font-semibold text-gray-900 text-sm">{complaint.department?.name || 'Pending Assignment'}</p>
              </div>
            </div>
          </div>

          {complaint.description && (<div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">Description</p>
              <p className="text-sm text-gray-700 leading-relaxed">{complaint.description}</p>
            </div>)}

          {complaint.photo_url && (<div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">Photo</p>
              <img src={complaint.photo_url} alt="Complaint" className="w-full rounded-xl object-cover max-h-48"/>
            </div>)}
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-5">Progress Status</h2>
        <ProgressTracker status={complaint.status}/>
      </div>

      {/* Before / After if resolved */}
      {complaint.status === 'Resolved' && (complaint.before_photo || complaint.after_photo) && (<div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Visual Comparison</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2 text-center">BEFORE</p>
              {complaint.before_photo
                ? <img src={complaint.before_photo} alt="Before" className="w-full h-32 object-cover rounded-xl"/>
                : <div className="w-full h-32 bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-400">No photo</div>}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2 text-center">AFTER</p>
              {complaint.after_photo
                ? <img src={complaint.after_photo} alt="After" className="w-full h-32 object-cover rounded-xl"/>
                : <div className="w-full h-32 bg-green-50 rounded-xl flex items-center justify-center text-xs text-gray-400">Pending</div>}
            </div>
          </div>
        </div>)}

      {/* Feedback section */}
      {complaint.status === 'Resolved' && (<div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Give your Feedback</h2>
          {feedbackSubmitted ? (<div className="text-center py-4 text-green-600">
              <p className="font-medium">Thank you for your feedback!</p>
            </div>) : (<>
              <div className="flex items-center gap-2 mb-4">
                <p className="text-sm text-gray-600 mr-2">Rating:</p>
                {[1, 2, 3, 4, 5].map(n => (<button key={n} onClick={() => setRating(n)} className={`text-xl transition-transform hover:scale-110 ${n <= rating ? 'text-amber-400' : 'text-gray-300'}`}>
                    <Star size={22} className={n <= rating ? 'fill-amber-400' : ''}/>
                  </button>))}
              </div>
              <textarea value={feedbackText} onChange={e => setFeedbackText(e.target.value)} rows={3} placeholder="Share your experience..." className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"/>
              <button onClick={submitFeedback} disabled={submittingFeedback} className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
                {submittingFeedback ? <><Loader2 size={16} className="animate-spin"/> Submitting...</> : 'Submit Feedback'}
              </button>
            </>)}
        </div>)}
    </div>);
}
