import React from 'react';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
const steps = [
    { key: 'Submitted', label: 'Complaint Submitted' },
    { key: 'Assigned', label: 'Assigned to Department' },
    { key: 'In Progress', label: 'Work in Progress' },
    { key: 'Resolved', label: 'Resolved' },
];
const statusToStep = {
    Pending: 0,
    Assigned: 1,
    'In Progress': 2,
    Resolved: 3,
    Rejected: 0,
};
export default function ProgressTracker({ status }) {
    const currentStep = statusToStep[status] ?? 0;
    return (<div className="flex items-center w-full">
      {steps.map((step, i) => (<React.Fragment key={step.key}>
          <div className="flex flex-col items-center flex-shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${i < currentStep ? 'bg-green-500 text-white' :
                i === currentStep ? 'bg-blue-600 text-white' :
                    'bg-gray-200 text-gray-400'}`}>
              {i < currentStep ? <CheckCircle2 size={16}/> :
                i === currentStep ? <Clock size={16}/> :
                    <Circle size={16}/>}
            </div>
            <p className={`text-xs mt-1 text-center max-w-[70px] leading-tight ${i <= currentStep ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>{step.label}</p>
          </div>
          {i < steps.length - 1 && (<div className={`flex-1 h-0.5 mx-1 mb-5 ${i < currentStep ? 'bg-green-500' : 'bg-gray-200'}`}/>)}
        </React.Fragment>))}
    </div>);
}
