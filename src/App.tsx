import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { PlayerProvider } from '@/contexts/PlayerContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import PlayerControls from '@/components/PlayerControls'
import NewsAgentPopup from '@/components/NewsAgentPopup'

import Login from '@/pages/auth/Login'
import Signup from '@/pages/auth/Signup'
import Onboarding from '@/pages/onboarding/Onboarding'
import Home from '@/pages/dashboard/Home'
import Settings from '@/pages/dashboard/Settings'
import Player from '@/pages/briefing/Player'
import Quiz from '@/pages/quiz/Quiz'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PlayerProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Onboarding */}
            <Route path="/onboarding" element={
              <ProtectedRoute><Onboarding /></ProtectedRoute>
            } />

            {/* Protected dashboard routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute><DashboardLayout><Home /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute><DashboardLayout><Settings /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/quiz" element={
              <ProtectedRoute><DashboardLayout><Quiz /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/briefing/:id" element={
              <ProtectedRoute><DashboardLayout><Player /></DashboardLayout></ProtectedRoute>
            } />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>

          {/* Persistent player bar */}
          <PlayerControls />

          {/* Daily scheduled news agent popup */}
          <NewsAgentPopup />
        </PlayerProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
