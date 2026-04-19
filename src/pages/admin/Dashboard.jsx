import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function AdminDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        api.get('/reports/dashboard').then(r => setStats(r.data)).catch(() => { })
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const navLinks = [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/citas', label: 'Citas' },
        { to: '/admin/doctores', label: 'Doctores' },
        { to: '/admin/campanas', label: 'Campañas' },
        { to: '/admin/dias-servicio', label: 'Días de Servicio' },
        { to: '/admin/usuarios', label: 'Usuarios' },
        { to: '/admin/reportes', label: 'Reportes' },
    ]

    const statCards = [
        {
            label: 'Citas hoy',
            value: stats?.total ?? '—',
            icon: '📋',
            bg: 'bg-teal-50',
            text: 'text-teal-700',
            border: 'border-teal-100',
        },
        {
            label: 'Confirmadas',
            value: stats?.confirmadas ?? '—',
            icon: '✅',
            bg: 'bg-green-50',
            text: 'text-green-700',
            border: 'border-green-100',
        },
        {
            label: 'Pendientes',
            value: stats?.pendientes ?? '—',
            icon: '⏳',
            bg: 'bg-yellow-50',
            text: 'text-yellow-700',
            border: 'border-yellow-100',
        },
        {
            label: 'Canceladas',
            value: stats?.canceladas ?? '—',
            icon: '❌',
            bg: 'bg-red-50',
            text: 'text-red-600',
            border: 'border-red-100',
        },
    ]

    const sections = [
        {
            to: '/admin/citas',
            icon: '🗓️',
            title: 'Citas',
            desc: 'Ver, confirmar, cancelar y reprogramar citas del centro.',
            color: 'bg-teal-50 border-teal-100',
        },
        {
            to: '/admin/doctores',
            icon: '👨‍⚕️',
            title: 'Doctores',
            desc: 'Gestionar doctores, especialidades y horarios de atención.',
            color: 'bg-blue-50 border-blue-100',
        },
        {
            to: '/admin/campanas',
            icon: '📢',
            title: 'Campañas',
            desc: 'Crear y administrar campañas de salud activas.',
            color: 'bg-purple-50 border-purple-100',
        },
        {
            to: '/admin/dias-servicio',
            icon: '🕐',
            title: 'Días de Servicio',
            desc: 'Configurar horarios y días de atención del centro.',
            color: 'bg-orange-50 border-orange-100',
        },
        {
            to: '/admin/usuarios',
            icon: '👥',
            title: 'Usuarios',
            desc: 'Ver pacientes registrados y gestionar sus cuentas.',
            color: 'bg-indigo-50 border-indigo-100',
        },
        {
            to: '/admin/reportes',
            icon: '📊',
            title: 'Reportes',
            desc: 'Consultar estadísticas y reportes por período.',
            color: 'bg-green-50 border-green-100',
        },
    ]

    return (
        <div className="min-h-screen bg-gray-50">

            {/* NAVBAR */}
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <img src="/logo.png" alt="MedLink" className="h-10 w-10 object-contain" />
                        <span className="text-teal-600 font-extrabold text-2xl tracking-tight">MedLink</span>
                        <span className="hidden md:block ml-2 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
                    </div>
                    <div className="hidden md:flex gap-5 text-sm text-gray-600">
                        {navLinks.map(l => (
                            <Link
                                key={l.to}
                                to={l.to}
                                className={`hover:text-teal-600 transition ${l.to === '/admin' ? 'text-teal-600 font-medium' : ''}`}
                            >
                                {l.label}
                            </Link>
                        ))}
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
                        {navLinks.map(l => (
                            <Link key={l.to} to={l.to} className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>
                                {l.label}
                            </Link>
                        ))}
                        <hr className="border-gray-100" />
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">Cerrar sesion</button>
                    </div>
                )}
            </nav>

            {/* HERO */}
            <div className="relative bg-teal-800 px-6 py-16 overflow-hidden">
                <img
                    src="/centro-salud.png"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-20"
                />
                <div className="relative max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <p className="text-teal-300 text-sm mb-1">Bienvenido de vuelta,</p>
                        <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">{user?.name}</h1>
                        <p className="text-teal-200 text-sm">Panel de administración — Centro de Salud Landa de Matamoros</p>
                    </motion.div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">

                {/* STATS HOY */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="mb-8"
                >
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Resumen de hoy</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {statCards.map((card, i) => (
                            <motion.div
                                key={card.label}
                                className={`${card.bg} border ${card.border} rounded-2xl p-5`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                            >
                                <span className="text-2xl mb-2 block">{card.icon}</span>
                                <p className={`text-3xl font-bold ${card.text}`}>{card.value}</p>
                                <p className="text-gray-500 text-xs mt-1">{card.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* SECCIONES */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Gestión del centro</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {sections.map((s, i) => (
                            <motion.div
                                key={s.to}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                                whileHover={{ scale: 1.02 }}
                            >
                                <Link
                                    to={s.to}
                                    className={`block bg-white border ${s.color} rounded-2xl p-5 shadow-sm hover:shadow-md transition`}
                                >
                                    <span className="text-3xl mb-3 block">{s.icon}</span>
                                    <p className="font-bold text-gray-800 mb-1">{s.title}</p>
                                    <p className="text-gray-500 text-sm">{s.desc}</p>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* ACCESO RAPIDO */}
                <motion.div
                    className="bg-teal-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-4 mt-8"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                >
                    <div className="text-white">
                        <h3 className="text-lg font-bold mb-1">Citas de hoy</h3>
                        <p className="text-teal-200 text-sm">Revisa y gestiona las citas programadas para hoy.</p>
                    </div>
                    <Link
                        to="/admin/citas"
                        className="bg-white text-teal-700 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-teal-50 transition whitespace-nowrap"
                    >
                        Ver citas de hoy
                    </Link>
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                © 2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}