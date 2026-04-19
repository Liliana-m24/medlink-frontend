import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function ForgotPassword() {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

    const handleSubmit = async e => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            await api.post('/auth/forgot-password', { email })
            setSuccess(true)
        } catch (err) {
            setError(err.response?.data?.message || 'Error al procesar la solicitud.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-teal-700 px-6 py-4 flex items-center justify-between">
                <button onClick={() => window.history.back()} className="text-white hover:text-teal-200 transition">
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
                    {success ? (
                        <div className="text-center py-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="#16a34a" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 mb-2">Correo enviado</h2>
                            <p className="text-gray-500 text-sm mb-2">
                                Si ese correo esta registrado recibiras un enlace para restablecer tu contraseña.
                            </p>
                            <p className="text-gray-400 text-xs mb-6">Revisa tu bandeja de entrada y spam.</p>
                            <Link to="/login" className="block w-full bg-teal-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-teal-800 transition text-center">
                                Regresar al login
                            </Link>
                        </div>
                    ) : (
                        <div>
                            <div className="text-center mb-6">
                                <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#0f766e" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                    </svg>
                                </div>
                                <h1 className="text-xl font-bold text-gray-800">Recuperar Contraseña</h1>
                                <p className="text-gray-500 text-sm mt-1">
                                    Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Correo electronico</label>
                                    <input
                                        type="email"
                                        placeholder="tu@ejemplo.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        required
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition"
                                    />
                                </div>
                                <motion.button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-teal-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-teal-800 transition disabled:opacity-60"
                                    whileTap={{ scale: 0.98 }}
                                >
                                    {loading ? 'Enviando...' : 'Enviar enlace'}
                                </motion.button>
                            </form>

                            <div className="mt-4 text-center">
                                <Link to="/login" className="text-xs text-gray-400 hover:text-teal-600">
                                    Regresar al login
                                </Link>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-4">2026 MedLink</footer>
        </div>
    )
}