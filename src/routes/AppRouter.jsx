import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Home from '../pages/public/Home'
import Login from '../pages/public/Login'
import Register from '../pages/public/Register'
import ForgotPassword from '../pages/public/Forgotpassword'
import ResetPassword from '../pages/public/Resetpassword'

import PatientDashboard from '../pages/patient/PatientDashboard'
import BookAppointment from '../pages/patient/BookAppointment'
import PatientHorarios from '../pages/patient/Horarios'
import MyAppointments from '../pages/patient/MyAppointments'
import Contacto from '../pages/patient/Contacto'
import Campanas from '../pages/patient/Campanas'
import Perfil from '../pages/patient/Perfil'
import CambiarPassword from '../pages/patient/CambiarPassword'
import Configuracion from '../pages/patient/Configuracion'

import AdminDashboard from '../pages/admin/Dashboard'
import ManageAppointments from '../pages/admin/ManageAppointments'
import ManageDoctors from '../pages/admin/ManageDoctors'
import ManageCampaigns from '../pages/admin/ManageCampaigns'
import ManageServiceDays from '../pages/admin/ManageServiceDays'
import ManageUsers from '../pages/admin/ManageUsers'
import Reports from '../pages/admin/Reports'


const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth()
    if (loading) return null
    if (!user) return <Navigate to="/login" />
    if (role && user.role !== role) {
        return <Navigate to={user.role === 'admin' ? '/admin' : '/patient'} />
    }
    return children
}

const AppRouter = () => {
    const { user } = useAuth()
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={
                    user ? <Navigate to={user.role === 'admin' ? '/admin' : '/patient'} /> : <Login />
                } />
                <Route path="/register" element={
                    user ? <Navigate to="/patient" /> : <Register />
                } />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="*" element={<Navigate to="/" />} />

                {/* RUTAS DE PACIENTES */}
                <Route path="/patient" element={
                    <ProtectedRoute role="paciente"><PatientDashboard /></ProtectedRoute>
                } />
                <Route path="/patient/book" element={
                    <ProtectedRoute role="paciente"><BookAppointment /></ProtectedRoute>
                } />
                <Route path="/patient/horarios" element={
                    <ProtectedRoute role="paciente"><PatientHorarios /></ProtectedRoute>
                } />
                <Route path="/patient/historial" element={<MyAppointments />} />
                <Route path="/patient/contacto" element={<Contacto />} />
                <Route path="/patient/campanas" element={<Campanas />} />
                <Route path="/patient/perfil" element={
                    <ProtectedRoute role="paciente"><Perfil /></ProtectedRoute>
                } />
                <Route path="/patient/cambiar-password" element={
                    <ProtectedRoute role="paciente"><CambiarPassword /></ProtectedRoute>
                } />
                <Route path="/patient/configuracion" element={
                    <ProtectedRoute role="paciente"><Configuracion /></ProtectedRoute>
                } />

                {/* RUTAS DE ADMIN */}
                <Route path="/admin" element={
                    <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
                } />
                <Route path="/admin/citas" element={
                    <ProtectedRoute role="admin"><ManageAppointments /></ProtectedRoute>
                } />
                <Route path="/admin/doctores" element={
                    <ProtectedRoute role="admin"><ManageDoctors /></ProtectedRoute>
                } />
                <Route path="/admin/campanas" element={
                    <ProtectedRoute role="admin"><ManageCampaigns /></ProtectedRoute>
                } />
                <Route path="/admin/dias-servicio" element={
                    <ProtectedRoute role="admin"><ManageServiceDays /></ProtectedRoute>
                } />
                <Route path="/admin/usuarios" element={
                    <ProtectedRoute role="admin"><ManageUsers /></ProtectedRoute>
                } />
                <Route path="/admin/reportes" element={
                    <ProtectedRoute role="admin"><Reports /></ProtectedRoute>
                } />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRouter