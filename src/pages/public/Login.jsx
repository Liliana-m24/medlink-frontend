import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

export default function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async e => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const res = await api.post('/auth/login', form)
            login(res.data.user, res.data.token)
            navigate(res.data.user.role === 'admin' ? '/admin' : '/patient')
        } catch (err) {
            setError(err.response?.data?.message || 'Error al iniciar sesion')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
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

            <div className="flex-1 flex items-center justify-center px-4 py-12">
                <motion.div
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-sm p-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="text-center mb-6">
                        <img src="/logo.png" alt="MedLink" className="h-20 w-20 object-contain mx-auto mb-2" />
                        <h1 className="text-2xl font-bold text-gray-800">INICIO DE SESION</h1>
                        <p className="text-gray-500 text-sm mt-1">Bienvenido de nuevo a tu santuario digital</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">Correo electronico</label>
                            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 focus-within:border-teal-400 transition">
                                <span className="text-gray-400 mr-2 text-sm">@</span>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="tu@ejemplo.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    className="flex-1 outline-none text-sm text-gray-700 bg-transparent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">Contrasena</label>
                            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 focus-within:border-teal-400 transition">
                                <span className="text-gray-400 mr-2 text-sm">*</span>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    className="flex-1 outline-none text-sm text-gray-700 bg-transparent"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-gray-400 text-xs hover:text-teal-600 transition"
                                >
                                    {showPassword ? 'Ocultar' : 'Ver'}
                                </button>
                            </div>
                            <div className="text-right mt-1">
                                <Link to="/forgot-password" className="text-xs text-teal-600 hover:underline">
                                    Olvidaste tu contrasena?
                                </Link>
                            </div>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={loading}
                            className="bg-teal-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-teal-800 transition disabled:opacity-60"
                            whileTap={{ scale: 0.98 }}
                        >
                            {loading ? 'Iniciando...' : 'Iniciar sesion'}
                        </motion.button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-500 text-sm mb-3">Aun no tienes cuenta?</p>
                        <Link
                            to="/register"
                            className="block w-full border border-teal-600 text-teal-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-50 transition text-center"
                        >
                            REGISTRARSE
                        </Link>
                    </div>
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-4">
                2026 MedLink
            </footer>
        </div>
    )
}