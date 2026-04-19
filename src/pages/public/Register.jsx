import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function Register() {
    const navigate = useNavigate()
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        terms: false,
        privacy: false,
    })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = e => {
        const { name, value, type, checked } = e.target
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    }

    const handleSubmit = async e => {
        e.preventDefault()
        setError('')

        if (form.password !== form.confirmPassword) {
            return setError('Las contraseñas no coinciden')
        }
        if (!form.terms || !form.privacy) {
            return setError('Debes aceptar los terminos y la politica de privacidad')
        }
        if (form.password.length < 6) {
            return setError('La contraseña debe tener al menos 6 caracteres')
        }

        setLoading(true)
        try {
            await api.post('/auth/register', {
                name: form.name,
                email: form.email,
                password: form.password,
            })
            setSuccess('Registro exitoso. Revisa tu correo para verificar tu cuenta.')
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrarse')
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
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-md p-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="text-center mb-6">
                        <img src="/logo.png" alt="MedLink" className="h-20 w-20 object-contain mx-auto mb-2" />
                        <h1 className="text-2xl font-bold text-gray-800">REGISTRAR</h1>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                            {error}
                        </div>
                    )}

                    {success ? (
                        <div className="text-center py-6">
                            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-4 mb-6">
                                {success}
                            </div>
                            <Link
                                to="/login"
                                className="bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-teal-800 transition"
                            >
                                Ir al login
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div>
                                <label className="text-xs text-gray-500 mb-1 block">Correo electronico</label>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="tu@ejemplo.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 mb-1 block">Nombre y Apellidos</label>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Tu nombre completo"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Contraseña</label>
                                    <input
                                        type="password"
                                        name="password"
                                        placeholder="••••••••"
                                        value={form.password}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Confirma contraseña</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        placeholder="••••••••"
                                        value={form.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="terms"
                                        checked={form.terms}
                                        onChange={handleChange}
                                        className="w-4 h-4 accent-teal-600"
                                    />
                                    <span className="text-xs text-gray-500">I accept terms and conditions</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="privacy"
                                        checked={form.privacy}
                                        onChange={handleChange}
                                        className="w-4 h-4 accent-teal-600"
                                    />
                                    <span className="text-xs text-gray-500">I accept privacy terms</span>
                                </label>
                            </div>

                            <div className="flex gap-3 mt-2">
                                <Link
                                    to="/login"
                                    className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl text-sm font-semibold text-center hover:bg-gray-50 transition"
                                >
                                    CANCELAR
                                </Link>
                                <motion.button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-teal-700 text-white py-3 rounded-xl text-sm font-semibold hover:bg-teal-800 transition disabled:opacity-60"
                                    whileTap={{ scale: 0.98 }}
                                >
                                    {loading ? 'Registrando...' : 'REGISTRAR'}
                                </motion.button>
                            </div>
                        </form>
                    )}

                    <div className="mt-4 text-center">
                        <p className="text-xs text-gray-400">
                            Ya tienes una cuenta?{' '}
                            <Link to="/login" className="text-teal-600 hover:underline font-medium">
                                Inicia sesion
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-4">
                2026 MedLink
            </footer>
        </div>
    )
}