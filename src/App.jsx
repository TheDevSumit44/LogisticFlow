import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

const ProtectedRoute = lazy(() => import('./components/auth/ProtectedRoute'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

export default function App() {
  return (
    <Suspense
      fallback={(
        <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-600 text-sm">
          Loading...
        </div>
      )}
    >
      <Routes>
        {/* Public Routes - Week 1 Focus */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes - Placeholder for future weeks */}
        {/* 
          Week 2: Dashboard
          Week 3: Shipments & Tracking
          Week 4: Analytics & Reports
        */}

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
