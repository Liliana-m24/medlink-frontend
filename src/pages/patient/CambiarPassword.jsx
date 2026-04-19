import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function CambiarPassword() {
    const { logout } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleSubmit = async e => {
        e.preventDefault()
        setError('')
        setSuccess('')
        if (form.newPassword !== form.confirmPassword) {
            return setError('Las contraseñas no coinciden.')
        }
        if (form.newPassword.length < 6) {
            return setError('La contraseña debe tener al menos 6 caracteres.')
        }
        setLoading(true)
        try {
            await api.post('/auth/change-password', {
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            })
            setSuccess('Contraseña actualizada. Por seguridad vuelve a iniciar sesion.')
            setTimeout(() => {
                logout()
                navigate('/login')
            }, 2500)
        } catch (err) {
            setError(err.response?.data?.message || 'Error al cambiar contraseña.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <img src="/logo.png" alt="MedLink" className="h-10 w-10 object-contain" />
                        <span className="text-teal-600 font-extrabold text-2xl tracking-tight">MedLink</span>
                    </div>
                    <Link to="/patient/configuracion" className="text-sm text-teal-600 hover:underline flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        Configuracion
                    </Link>
                </div>
            </nav>

            <div className="max-w-2xl mx-auto px-4 py-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-2xl font-bold text-gray-800 mb-1">Cambiar Contraseña</h1>
                    <p className="text-gray-500 text-sm mb-6">Por seguridad ingresa tu contraseña actual</p>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 mb-4">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Contraseña actual</label>
                            <input
                                type="password"
                                value={form.currentPassword}
                                onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                                required
                                placeholder="••••••••"
                                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Nueva contraseña</label>
                            <input
                                type="password"
                                value={form.newPassword}
                                onChange={e => setForm({ ...form, newPassword: e.target.value })}
                                required
                                placeholder="••••••••"
                                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Confirmar nueva contraseña</label>
                            <input
                                type="password"
                                value={form.confirmPassword}
                                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                                required
                                placeholder="••••••••"
                                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                            />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Link
                                to="/patient/configuracion"
                                className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl text-sm font-medium text-center hover:bg-gray-50 transition"
                            >
                                Cancelar
                            </Link>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-teal-700 text-white py-3 rounded-xl text-sm font-semibold hover:bg-teal-800 transition disabled:opacity-60"
                            >
                                {loading ? 'Guardando...' : 'Actualizar Contrasena'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-6">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}