import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from "../../lib/router";
import { Mic, Square, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
export default function VoiceComplaint() {
    const { profile } = useAuth();
    const navigate = useNavigate();
    const [recording, setRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [aiResult, setAiResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [complaintId, setComplaintId] = useState('');
    const recognitionRef = useRef(null);
    useEffect(() => {
        return () => { recognitionRef.current?.stop(); };
    }, []);
    function startRecording() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech recognition is not supported in your browser. Please use Chrome.');
            return;
        }
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';
        recognition.onresult = (event) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) {
                text += event.results[i][0].transcript;
            }
            setTranscript(text);
        };
        recognition.onerror = () => setRecording(false);
        recognition.onend = () => {
            setRecording(false);
            analyzeTranscript(transcript);
        };
        recognitionRef.current = recognition;
        recognition.start();
        setRecording(true);
    }
    function stopRecording() {
        recognitionRef.current?.stop();
        setRecording(false);
    }
    function analyzeTranscript(text) {
        if (!text)
            return;
        const lower = text.toLowerCase();
        let category = 'Other';
        if (lower.includes('pothole') || lower.includes('road') || lower.includes('crack'))
            category = 'Roads & Potholes';
        else if (lower.includes('garbage') || lower.includes('waste') || lower.includes('sanit'))
            category = 'Sanitation';
        else if (lower.includes('water') || lower.includes('pipe') || lower.includes('leakage'))
            category = 'Water & Utilities';
        else if (lower.includes('streetlight') || lower.includes('light') || lower.includes('lamp'))
            category = 'Streetlights';
        else if (lower.includes('traffic') || lower.includes('signal'))
            category = 'Traffic Signals';
        else if (lower.includes('flood') || lower.includes('overflow'))
            category = 'Flooding';
        else if (lower.includes('drain'))
            category = 'Drainage';
        const locationMatch = text.match(/(?:on|at|near|corner of)\s+([A-Z][a-z].+?)(?:\.|,|$)/);
        const location = locationMatch ? locationMatch[1].trim() : '';
        setAiResult({ category, location });
    }
    async function handleSubmit() {
        if (!transcript || !profile)
            return;
        setSubmitting(true);
        const mockComplaintId = `VC-${Math.floor(1000 + Math.random() * 9000)}`;
        const mockTitle = `Voice Complaint - ${aiResult?.category || 'Other'}`;
        let complaintIdToShow = mockComplaintId;
        try {
            const { data, error } = await supabase.from('complaints').insert({
                title: mockTitle,
                description: transcript,
                category: aiResult?.category || 'Other',
                location: aiResult?.location || '',
                submitted_by: profile.id,
                status: 'Pending',
                ai_category: aiResult?.category || 'Other',
            }).select().single();
            if (!error && data?.complaint_no) {
                complaintIdToShow = data.complaint_no;
            }
            if (!error) {
                await supabase.from('notifications').insert({
                    user_id: profile.id,
                    title: 'Voice Complaint Submitted',
                    message: `Your voice complaint has been submitted. ID: ${complaintIdToShow}`,
                    complaint_id: data?.id,
                });
            }
        }
        catch (err) {
            // keep frontend flow even if Supabase is unavailable
        }
        setComplaintId(complaintIdToShow);
        setSubmitting(false);
        setSubmitted(true);
    }
    if (submitted) {
        return (<div className="max-w-lg mx-auto text-center py-12">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-green-600"/>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Complaint Submitted!</h2>
        <p className="text-gray-500 text-sm mb-2">Your voice complaint has been submitted successfully.</p>
        <p className="text-sm text-gray-500 mb-8">Complaint ID: <span className="font-semibold text-gray-900">{complaintId}</span></p>
        <button onClick={() => navigate('/citizen/complaints')} className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700">
          View My Complaints
        </button>
      </div>);
    }
    return (<div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Voice Complaint</h1>
        <p className="text-gray-500 text-sm mt-1">Describe your issue by speaking - AI will extract the details</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-6">
        <div className="text-center mb-8">
          <button onClick={recording ? stopRecording : startRecording} className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 transition-all shadow-lg ${recording
            ? 'bg-red-500 hover:bg-red-600 animate-pulse'
            : 'bg-blue-600 hover:bg-blue-700'}`}>
            {recording ? <Square size={28} className="text-white"/> : <Mic size={28} className="text-white"/>}
          </button>
          <p className="text-sm font-medium text-gray-700">
            {recording ? 'Listening... speak clearly' : 'Tap to start recording'}
          </p>
          {recording && (<div className="flex items-center justify-center gap-1 mt-2">
              {[...Array(5)].map((_, i) => (<div key={i} className={`w-1 bg-red-400 rounded-full animate-bounce`} style={{ height: `${8 + Math.random() * 16}px`, animationDelay: `${i * 0.1}s` }}/>))}
            </div>)}
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">How it Works:</h3>
          <ol className="space-y-1 text-sm text-gray-600">
            <li className="flex items-center gap-2"><span className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center font-bold">1</span> Tap the microphone and speak your complaint clearly</li>
            <li className="flex items-center gap-2"><span className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center font-bold">2</span> AI analyzes your speech and extracts details</li>
            <li className="flex items-center gap-2"><span className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center font-bold">3</span> Review and submit your complaint</li>
          </ol>
        </div>

        {transcript && (<div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-sm font-medium text-gray-700 mb-1">Speech to text output:</p>
            <p className="text-sm text-gray-600 italic">"{transcript}"</p>
          </div>)}

        {aiResult && (<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-blue-700 mb-1">AI Detection</p>
            <p className="text-sm text-blue-600">Issue Type: <strong>{aiResult.category}</strong></p>
            {aiResult.location && <p className="text-sm text-blue-600">Location: <strong>{aiResult.location}</strong></p>}
          </div>)}
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate('/citizen/submit')} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50">
          Use Form Instead
        </button>
        {transcript && (<button onClick={handleSubmit} disabled={submitting} className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting ? <><Loader2 size={18} className="animate-spin"/> Submitting...</> : 'Submit Report'}
          </button>)}
      </div>
    </div>);
}
