import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import LandingPage from './pages/LandingPage';
import SearchPage from './pages/SearchPage';
import VenueDetailPage from './pages/VenueDetailPage';
import PaymentPage from './pages/PaymentPage';
import MyBookingsPage from './pages/MyBookingsPage';
import CommunityPage from './pages/CommunityPage';
import ComplaintsPage from './pages/ComplaintsPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import OwnerRegisterPage from './pages/OwnerRegisterPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminConfigPage from './pages/AdminConfigPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Protected Route Guard
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/venues/:id" element={<VenueDetailPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Customer Routes */}
              <Route path="/payment/:bookingId" element={
                <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
                  <PaymentPage />
                </ProtectedRoute>
              } />
              <Route path="/my-bookings" element={
                <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
                  <MyBookingsPage />
                </ProtectedRoute>
              } />
              <Route path="/complaints" element={
                <ProtectedRoute allowedRoles={['customer', 'owner', 'admin']}>
                  <ComplaintsPage />
                </ProtectedRoute>
              } />

              {/* Owner Routes */}
              <Route path="/owner/dashboard" element={
                <ProtectedRoute allowedRoles={['owner', 'admin']}>
                  <OwnerDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/owner/register-venue" element={
                <ProtectedRoute allowedRoles={['owner', 'admin']}>
                  <OwnerRegisterPage />
                </ProtectedRoute>
              } />

              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/config" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminConfigPage />
                </ProtectedRoute>
              } />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
