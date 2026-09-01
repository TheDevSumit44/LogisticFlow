import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, WifiOff, Wifi } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const { currentUser, loading } = useAuth();

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <Navbar />

        {/* Connection Status Bar - Following ShipGuardAI pattern */}
        {!isOnline && (
          <div className="mx-3 sm:mx-4 md:mx-6 mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 flex items-center gap-2 text-amber-800">
            <WifiOff className="w-4 h-4" />
            <p className="text-xs sm:text-sm font-medium">Offline mode: live updates may be delayed until connection is restored.</p>
          </div>
        )}
        {isOnline && (
          <div className="mx-3 sm:mx-4 md:mx-6 mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 flex items-center gap-2 text-emerald-700">
            <Wifi className="w-4 h-4" />
            <p className="text-xs sm:text-sm font-medium">Connection restored. Real-time sync is active.</p>
          </div>
        )}

        {/* Mobile Header with Menu Button */}
        <div className="h-16 border-b border-slate-200 bg-white flex items-center px-4 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Page Content - Scrollable with padding */}
        <div className="flex-1 overflow-auto">
          <main className="p-3 sm:p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </main>
    </div>
  );
}
