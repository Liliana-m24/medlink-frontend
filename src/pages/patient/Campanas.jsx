import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function Campanas() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [campaigns, setCampaigns] = useState([])
    const [loading, setLoading] = useState(true)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        api.get('/campaigns/public')
            .then(r => setCampaigns(r.data))
            .catch(() => { })
            .finally(() => setLoading(false))
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const typeConfig = {
        mes: { label: 'Mensual', bg: 'bg-blue-100', text: 'text-blue-600' },
        semana: { label: 'Semanal', bg: 'bg-yellow-100', text: 'text-yellow-600' },
        dia: { label: 'Día especial', bg: 'bg-teal-100', text: 'text-teal-600' },
    }

    const icons = ['🏥', '🦷', '🥗', '💉', '❤️', '🧠', '🐾', '🩺', '💊', '🌿']

    return (
        <div className="min-h-screen bg-gray-50">

            {/* NAVBAR */}
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <img src="/logo.png" alt="MedLink" className="h-10 w-10 object-contain" />
                        <span className="text-teal-600 font-extrabold text-2xl tracking-tight">MedLink</span>
                    </div>
                    <div className="hidden md:flex gap-6 text-sm text-gray-600">
                        <Link to="/patient" className="hover:text-teal-600 transition">Inicio</Link>
                        <Link to="/patient/horarios" className="hover:text-teal-600 transition">Horarios</Link>
                        <Link to="/patient/campanas" className="text-teal-600 font-medium">Campañas</Link>
                        <Link to="/patient/contacto" className="hover:text-teal-600 transition">Contacto</Link>
                        <Link to="/patient/historial" className="hover:text-teal-600 transition">Historial</Link>
                        <Link to="/patient/configuracion" className="hover:text-teal-600 transition">Configuracion</Link>
                    </div>
                    <div className="hidden md:flex items-center gap-3 relative">
                        <button
                            onClick={() => setProfileOpen(!profileOpen)}
                            className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm hover:bg-teal-700 transition"
                        >
                            {user?.name?.charAt(0).toUpperCase()}
                        </button>
                        {profileOpen && (
                            <div className="absolute right-0 top-12 bg-white rounded-xl shadow-lg border border-gray-100 w-48 py-2 z-50">
                                <p className="px-4 py-2 text-sm font-medium text-gray-800">{user?.name}</p>
                                <p className="px-4 pb-2 text-xs text-gray-400">{user?.email}</p>
                                <hr className="border-gray-100" />
                                <Link to="/patient/configuracion" className="block px-4 py-2 text-sm text-gray-600 hover:text-teal-600 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>Configuracion</Link>
                                <Link to="/patient/historial" className="block px-4 py-2 text-sm text-gray-600 hover:text-teal-600 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>Historial de citas</Link>
                                <hr className="border-gray-100" />
                                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50">Cerrar sesion</button>
                            </div>
                        )}
                    </div>
                    <button className="md:hidden text-teal-600 text-xl font-bold" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>
                {menuOpen && (
                    <div className="md:hidden bg-white border-t border-gray-100 px-6 py-5 flex flex-col gap-4">
                        <Link to="/patient" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Inicio</Link>
                        <Link to="/patient/horarios" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Horarios</Link>
                        <Link to="/patient/campanas" className="text-teal-600 text-base font-medium" onClick={() => setMenuOpen(false)}>Campañas</Link>
                        <Link to="/patient/contacto" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Contacto</Link>
                        <Link to="/patient/historial" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Historial</Link>
                        <Link to="/patient/configuracion" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Configuracion</Link>
                        <hr className="border-gray-100" />
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">Cerrar sesion</button>
                    </div>
                )}
            </nav>

            {/* CONTENIDO */}
            <div className="max-w-6xl mx-auto px-4 py-10">

                {/* ENCABEZADO */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                >
                    <h1 className="text-2xl font-bold text-gray-800">Campañas de Salud Activas</h1>
                    <p className="text-gray-500 text-sm mt-1 max-w-lg">
                        Participa en nuestras iniciativas de prevención y bienestar diseñadas para cuidar de ti. Descubre cómo fortalecer tu salud con MedLink.
                    </p>
                </motion.div>

                {/* LOADING */}
                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando campañas...</div>

                ) : campaigns.length === 0 ? (
                    /* ESTADO VACÍO */
                    <motion.div
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-14 text-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <span className="text-5xl mb-4 block">📋</span>
                        <p className="text-gray-700 font-semibold text-lg mb-1">No hay campañas por el momento</p>
                        <p className="text-gray-400 text-sm mb-6">Mantente atento, pronto habrá nuevas iniciativas de salud para ti.</p>
                        <Link
                            to="/patient"
                            className="bg-teal-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition"
                        >
                            Regresar al inicio
                        </Link>
                    </motion.div>

                ) : (
                    /* GRID DE CAMPAÑAS */
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                            {campaigns.map((c, i) => {
                                const tc = typeConfig[c.type] || typeConfig.dia
                                const icon = icons[i % icons.length]
                                const isFeatured = i === 0
                                return (
                                    <motion.div
                                        key={c.id}
                                        className={`rounded-2xl p-5 border shadow-sm flex flex-col justify-between ${isFeatured ? 'border-teal-200 bg-white md:col-span-2' : 'bg-white border-gray-100'}`}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: i * 0.08 }}
                                        whileHover={{ scale: 1.02 }}
                                    >
                                        <div>
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-xl">
                                                    {icon}
                                                </div>
                                                {isFeatured && (
                                                    <span className="text-xs bg-teal-600 text-white px-2 py-1 rounded-full font-medium">
                                                        Prioridad Alta
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="font-bold text-gray-800 text-base mb-1">{c.title}</h3>
                                            <p className="text-gray-500 text-sm mb-3">{c.description}</p>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-gray-400 text-xs">📅</span>
                                                <span className="text-gray-400 text-xs">
                                                    Vigencia: {new Date(c.start_date).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })} - {new Date(c.end_date).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${tc.bg} ${tc.text}`}>
                                                {tc.label}
                                            </span>
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>

                        {/* BOTÓN REGRESAR */}
                        <div className="text-center">
                            <Link
                                to="/patient"
                                className="inline-block border border-teal-600 text-teal-600 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-50 transition"
                            >
                                ← Regresar al inicio
                            </Link>
                        </div>
                    </>
                )}
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                © 2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}