import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { AuthProvider, getDefaultRouteForRole, useAuth } from './hooks/useAuth';
import { UserRole } from './types';
import { StoreProvider } from './hooks/useStore';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

import NGODashboard from './pages/ngo/NGODashboard';
import Inventory from './pages/ngo/Inventory';
import CommunityRequests from './pages/ngo/CommunityRequests';
import SmartMatching from './pages/ngo/SmartMatching';
import ResourceSharing from './pages/ngo/ResourceSharing';
import Reports from './pages/ngo/Reports';

import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import ReportNeeds from './pages/volunteer/ReportNeeds';
import AssignedTasks from './pages/volunteer/AssignedTasks';
import DeliveryTracking from './pages/volunteer/DeliveryTracking';

import DonorDashboard from './pages/donor/DonorDashboard';
import DonationHistory from './pages/donor/DonationHistory';

import AdminDashboard from './pages/admin/AdminDashboard';
import NGOManagement from './pages/admin/NGOManagement';
import RequestVerification from './pages/admin/RequestVerification';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}


function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: UserRole[] }) {
  const { user, authLoading } = useAuth();
  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[#5e7184]">Checking your session…</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* NGO */}
            <Route path="/ngo" element={<ProtectedRoute allowedRoles={['ngo']}><NGODashboard /></ProtectedRoute>} />
            <Route path="/ngo/inventory" element={<ProtectedRoute allowedRoles={['ngo']}><Inventory /></ProtectedRoute>} />
            <Route path="/ngo/requests" element={<ProtectedRoute allowedRoles={['ngo']}><CommunityRequests /></ProtectedRoute>} />
            <Route path="/ngo/matching" element={<ProtectedRoute allowedRoles={['ngo']}><SmartMatching /></ProtectedRoute>} />
            <Route path="/ngo/sharing" element={<ProtectedRoute allowedRoles={['ngo']}><ResourceSharing /></ProtectedRoute>} />
            <Route path="/ngo/reports" element={<ProtectedRoute allowedRoles={['ngo']}><Reports /></ProtectedRoute>} />

            {/* Volunteer / Community Rep */}
            <Route path="/volunteer" element={<ProtectedRoute allowedRoles={['volunteer']}><VolunteerDashboard /></ProtectedRoute>} />
            <Route path="/volunteer/report-needs" element={<ProtectedRoute allowedRoles={['volunteer', 'community']}><ReportNeeds /></ProtectedRoute>} />
            <Route path="/volunteer/tasks" element={<ProtectedRoute allowedRoles={['volunteer']}><AssignedTasks /></ProtectedRoute>} />
            <Route path="/volunteer/deliveries" element={<ProtectedRoute allowedRoles={['volunteer', 'community']}><DeliveryTracking /></ProtectedRoute>} />

            {/* Donor */}
            <Route path="/donor" element={<ProtectedRoute allowedRoles={['donor']}><DonorDashboard /></ProtectedRoute>} />
            <Route path="/donor/history" element={<ProtectedRoute allowedRoles={['donor']}><DonationHistory /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/ngos" element={<ProtectedRoute allowedRoles={['admin']}><NGOManagement /></ProtectedRoute>} />
            <Route path="/admin/requests" element={<ProtectedRoute allowedRoles={['admin']}><RequestVerification /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </StoreProvider>
    </AuthProvider>
  );
}
