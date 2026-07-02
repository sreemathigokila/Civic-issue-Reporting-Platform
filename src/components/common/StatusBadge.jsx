import React from 'react';
const config = {
    Pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
    Assigned: { label: 'Assigned', className: 'bg-blue-100 text-blue-800' },
    'In Progress': { label: 'In Progress', className: 'bg-purple-100 text-purple-800' },
    Resolved: { label: 'Resolved', className: 'bg-green-100 text-green-800' },
    Rejected: { label: 'Rejected', className: 'bg-red-100 text-red-800' },
};
export default function StatusBadge({ status }) {
    const c = config[status] ?? { label: status, className: 'bg-gray-100 text-gray-800' };
    return (<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.className}`}>
      {c.label}
    </span>);
}
