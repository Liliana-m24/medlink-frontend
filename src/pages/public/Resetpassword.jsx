import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'

export default function ResetPassword() {
    const { token } = useParams()
    const navigate = useNavigate()
    const [form, setForm] = useState({ password: '', confirmPassword: '' })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)

    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value })
        setError('')
    }

    const handleSubmit = async e => {
        e.preventDefault()
        setError('')

        if (form.password !== form.confirmPassword) {
            return setError('Las contraseñas no coinciden.')
        }
        if (form.password.length < 6) {
            return setError('La contraseña debe tener al menos 6 caracteres.')
        }

        setLoading(true)
        try {
            const { data } = await api.post('/auth/reset-password', {
                token,
                password: form.password,
            })
            setSuccess(data.message)
            setTimeout(() => navigate('/login'), 3000)
        } catch (err) {
            setError(err.response?.data?.message || 'Error al restablecer la contraseña.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            {/* Header */}
            <header className="bg-teal-700 px-6 py-4 flex items-center justify-between">
                <button
                    onClick={() => window.history.back()}
                    className="text-white hover:text-teal-200 transition"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
            </header>

            {/* Card */}
            <div className="flex-1 flex items-center justify-center px-4 py-10">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-sm p-8">

                    {/* Ícono */}
                    <div className="flex justify-center mb-4">
                        <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center">
                            <span className="text-2xl">🔒</span>
                        </div>
                    </div>

                    <h1 className="text-xl font-bold text-gray-800 text-center mb-1">Nueva Contraseña</h1>
                    <p className="text-gray-400 text-sm text-center mb-6">
                        Ingresa tu nueva contraseña para restablecer el acceso
                    </p>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                            {error}
                        </div>
                    )}

                    {success ? (
                        <div className="text-center">
                            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-4 mb-5">
                                <p className="font-semibold mb-1">¡Contraseña restablecida!</p>
                                <p>{success}</p>
                                <p className="text-xs mt-2 text-green-600">Redirigiendo al inicio de sesión...</p>
                            </div>
                            <Link
                                to="/login"
                                className="block w-full bg-teal-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-teal-800 transition text-center"
                            >
                                Ir a iniciar sesión
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Nueva contraseña */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Nueva contraseña</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                        className="w-full px-4 pr-16 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-gray-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs hover:text-gray-600"
                                    >
                                        {showPassword ? 'Ocultar' : 'Ver'}
                                    </button>
                                </div>
                            </div>

                            {/* Confirmar contraseña */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Confirmar contraseña</label>
                                <div className="relative">
                                    <input
                                        type={showConfirm ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={form.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                        className="w-full px-4 pr-16 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-gray-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs hover:text-gray-600"
                                    >
                                        {showConfirm ? 'Ocultar' : 'Ver'}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-teal-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-teal-800 transition disabled:opacity-60"
                            >
                                {loading ? 'Guardando...' : 'Restablecer contraseña'}
                            </button>

                            <Link
                                to="/login"
                                className="block w-full text-center border border-gray-300 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:border-gray-400 transition"
                            >
                                REGRESAR
                            </Link>
                        </form>
                    )}
                </div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-4">
                © 2026 MedLink
            </footer>
        </div>
    )
}