import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { AlgoHeader } from './AlgoHeader';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <TopNav />
      <div className="flex flex-1 min-h-0">
        <Sidebar open={sidebarOpen} />
        <div className="flex flex-col flex-1 min-w-0">
          <AlgoHeader onToggleSidebar={() => setSidebarOpen((v) => !v)} />
          <main className="flex-1 overflow-hidden">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
