import React, { useState } from 'react';
import { Outlet } from "../../lib/router";
import Navbar from './Navbar';
import Sidebar from './Sidebar';
export default function AppLayout({ sidebarItems }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    return (<div className="min-h-screen bg-gray-50">
      <Navbar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}/>
      <Sidebar items={sidebarItems} open={sidebarOpen} onClose={() => setSidebarOpen(false)}/>
      <main className="lg:ml-64 pt-16 min-h-screen">
        <div className="p-4 lg:p-6">
          <Outlet />
        </div>
      </main>
    </div>);
}
