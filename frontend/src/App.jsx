import { Navigate, Route, Routes } from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import CandidateDashboardPage from './pages/CandidateDashboard'
import CandidateList from './pages/CandidateList'
import CandidateProfile from './pages/CandidateProfile'
import JobApplications from './pages/JobApplications'
import JobBrowse from './pages/JobBrowse'
import JobCreate from './pages/JobCreate'
import JobList from './pages/JobList'
import Login from './pages/Login'
import MyApplications from './pages/MyApplications'
import RecruiterDashboardPage from './pages/RecruiterDashboard'
import Register from './pages/Register'

function RecruiterDashboardPlaceholder() {
  return <h1>Recruiter Dashboard</h1>
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/recruiter/dashboard"
          element={
            <ProtectedRoute allowedRole="recruiter">
              <RecruiterDashboardPage />
            </ProtectedRoute>
          }
        >
          <Route index element={<JobList />} />
          <Route path="jobs/new" element={<JobCreate />} />
          <Route path="jobs/:job_id/applications" element={<JobApplications />} />
          <Route path="candidates" element={<CandidateList />} />
        </Route>
        <Route
          path="/candidate/dashboard"
          element={
            <ProtectedRoute allowedRole="candidate">
              <CandidateDashboardPage />
            </ProtectedRoute>
          }
        >
          <Route index element={<JobBrowse />} />
          <Route path="profile" element={<CandidateProfile />} />
          <Route path="applications" element={<MyApplications />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
