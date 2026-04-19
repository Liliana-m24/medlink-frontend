import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function MyAppointments() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('todas')
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [cancelling, setCancelling] = useState(null)

    useEffect(() => {
        fetchAppointments()
    }, [])

    const fetchAppointments = async () => {
        setLoading(true)
        try {
            const { data } = await api.get('/appointments/my')
            setAppointments(data)
        } catch {
        } finally {
            setLoading(false)
        }
    }

    const handleCancel = async (id) => {
        if (!window.confirm('¿Seguro que deseas cancelar esta cita?')) return
        setCancelling(id)
        try {
            await api.patch(`/appointments/my/${id}/cancel`)
            setAppointments(prev =>
                prev.map(a => a.id === id ? { ...a, status: 'cancelada' } : a)
            )
        } catch {
        } finally {
            setCancelling(null)
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const statusConfig = {
        pendiente: { label: 'Pendiente', bg: 'bg-yellow-100', text: 'text-yellow-700' },
        confirmada: { label: 'Confirmada', bg: 'bg-green-100', text: 'text-green-700' },
        cancelada: { label: 'Cancelada', bg: 'bg-red-100', text: 'text-red-600' },
        completada: { label: 'Completada', bg: 'bg-gray-100', text: 'text-gray-600' },
    }

    const filters = ['todas', 'pendiente', 'confirmada', 'cancelada', 'completada']

    const filtered = filter === 'todas'
        ? appointments
        : appointments.filter(a => a.status === filter)

    const formatDate = (dateStr) => {
        if (!dateStr) return ''
        const [y, m, d] = dateStr.split('T')[0].split('-')
        const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d))
        const days = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado']
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
        return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
    }

    const specialtyIcons = {
        'Consulta General': '🩺',
        'Dental': '🦷',
        'Nutriologia': '🥗',
    }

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
                        <Link to="/patient/campanas" className="hover:text-teal-600 transition">Campañas</Link>
                        <Link to="/patient/contacto" className="hover:text-teal-600 transition">Contacto</Link>
                        <Link to="/patient/historial" className="text-teal-600 font-medium">Historial</Link>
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
                        <Link to="/patient/campanas" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Campañas</Link>
                        <Link to="/patient/contacto" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Contacto</Link>
                        <Link to="/patient/historial" className="text-teal-600 text-base font-medium" onClick={() => setMenuOpen(false)}>Historial</Link>
                        <Link to="/patient/configuracion" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Configuracion</Link>
                        <hr className="border-gray-100" />
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">Cerrar sesion</button>
                    </div>
                )}
            </nav>

            {/* CONTENIDO */}
            <div className="max-w-6xl mx-auto px-4 py-8">

                {/* ENCABEZADO */}
                <motion.div
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Mis Citas</h1>
                        <p className="text-gray-500 text-sm mt-1">Historial y seguimiento de tus consultas médicas</p>
                    </div>
                    <Link
                        to="/patient/book"
                        className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition whitespace-nowrap"
                    >
                        + Nueva cita
                    </Link>
                </motion.div>

                {/* FILTROS */}
                <div className="flex gap-2 flex-wrap mb-6">
                    {filters.map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${filter === f ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* LISTA */}
                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando citas...</div>
                ) : filtered.length === 0 ? (
                    <motion.div
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <span className="text-4xl mb-4 block">📋</span>
                        <p className="text-gray-500 font-medium mb-1">No tienes citas {filter !== 'todas' ? filter + 's' : ''}</p>
                        <p className="text-gray-400 text-sm mb-5">Agenda una consulta para verla aquí</p>
                        <Link
                            to="/patient/book"
                            className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition"
                        >
                            Agendar cita
                        </Link>
                    </motion.div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((a, i) => {
                            const st = statusConfig[a.status] || statusConfig.pendiente
                            const canCancel = a.status === 'pendiente'
                            return (
                                <motion.div
                                    key={a.id}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.05 }}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-xl shrink-0">
                                            {specialtyIcons[a.specialty] || '🏥'}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800 text-sm">{a.specialty}</p>
                                            <p className="text-gray-400 text-xs">{a.doctor_name}</p>
                                            <p className="text-gray-500 text-xs mt-0.5">
                                                {formatDate(a.date)} · {a.time?.slice(0, 5)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 sm:shrink-0">
                                        <span className={`text-xs font-medium px-3 py-1 rounded-full ${st.bg} ${st.text}`}>
                                            {st.label}
                                        </span>
                                        {canCancel && (
                                            <button
                                                onClick={() => handleCancel(a.id)}
                                                disabled={cancelling === a.id}
                                                className="text-xs text-red-500 border border-red-200 px-3 py-1 rounded-full hover:bg-red-50 transition disabled:opacity-50"
                                            >
                                                {cancelling === a.id ? 'Cancelando...' : 'Cancelar'}
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-8">
                © 2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}