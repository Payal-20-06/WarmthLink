import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { AuthProvider } from './hooks/useAuth';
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
            <Route path="/ngo" element={<NGODashboard />} />
            <Route path="/ngo/inventory" element={<Inventory />} />
            <Route path="/ngo/requests" element={<CommunityRequests />} />
            <Route path="/ngo/matching" element={<SmartMatching />} />
            <Route path="/ngo/sharing" element={<ResourceSharing />} />
            <Route path="/ngo/reports" element={<Reports />} />

            {/* Volunteer / Community Rep */}
            <Route path="/volunteer" element={<VolunteerDashboard />} />
            <Route path="/volunteer/report-needs" element={<ReportNeeds />} />
            <Route path="/volunteer/tasks" element={<AssignedTasks />} />
            <Route path="/volunteer/deliveries" element={<DeliveryTracking />} />

            {/* Donor */}
            <Route path="/donor" element={<DonorDashboard />} />
            <Route path="/donor/history" element={<DonationHistory />} />

            {/* Admin */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/ngos" element={<NGOManagement />} />
            <Route path="/admin/requests" element={<RequestVerification />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </StoreProvider>
    </AuthProvider>
  );
}
