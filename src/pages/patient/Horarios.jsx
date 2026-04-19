import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function Horarios() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [serviceDays, setServiceDays] = useState([])
    const [announcement, setAnnouncement] = useState(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        api.get('/service-days').then(r => setServiceDays(r.data)).catch(() => { })
        // Si tienes endpoint de anuncios del admin, cámbialo aquí
        api.get('/campaigns/public').then(r => {
            const active = r.data.find(c => c.type === 'dia')
            if (active) setAnnouncement(active)
        }).catch(() => { })
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const days = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']
    const todayName = days[new Date().getDay()]

    const specialties = [
        {
            name: 'Citas Médicas',
            sub: 'ATENCIÓN PRIMARIA',
            icon: '🩺',
            iconBg: 'bg-teal-50',
            iconColor: 'text-teal-600',
            frecuencia: 'Todos los días',
            horario: '8:00 AM — 3:30 PM',
        },
        {
            name: 'Citas Dentales',
            sub: 'SALUD ORAL',
            icon: '🦷',
            iconBg: 'bg-teal-600',
            iconColor: 'text-white',
            frecuencia: 'Todos los días',
            horario: '9:00 AM — 5:00 PM',
        },
        {
            name: 'Nutrición',
            sub: 'BIENESTAR CONSCIENTE',
            icon: '🥗',
            iconBg: 'bg-orange-50',
            iconColor: 'text-orange-500',
            frecuencia: 'Lunes a Viernes',
            horario: '8:00 AM — 3:30 PM',
        },
    ]

    const fallbackDays = [
        { id: 'lunes', day_of_week: 'lunes', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'martes', day_of_week: 'martes', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'miercoles', day_of_week: 'miercoles', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'jueves', day_of_week: 'jueves', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'viernes', day_of_week: 'viernes', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'sabado', day_of_week: 'sabado', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'domingo', day_of_week: 'domingo', is_active: true, open_time: '08:00', close_time: '15:30' },
    ]

    const displayDays = serviceDays.length > 0 ? serviceDays : fallbackDays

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
                        <Link to="/patient/horarios" className="text-teal-600 font-medium">Horarios</Link>
                        <Link to="/patient/campanas" className="hover:text-teal-600 transition">Campañas</Link>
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
                        <Link to="/patient/horarios" className="text-teal-600 text-base font-medium" onClick={() => setMenuOpen(false)}>Horarios</Link>
                        <Link to="/patient/campanas" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Campañas</Link>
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
                    <h1 className="text-3xl font-bold text-gray-800">Nuestros Horarios</h1>
                    <p className="text-teal-600 text-xl italic font-medium">de Atención</p>
                    <p className="text-gray-500 text-sm mt-2 max-w-md">
                        Diseñamos nuestra disponibilidad pensando en su bienestar. Encuentre el momento ideal para su próxima consulta en nuestro centro de salud.
                    </p>
                </motion.div>

                {/* ANUNCIO DEL ADMIN */}
                {announcement && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="bg-yellow-50 border border-yellow-200 rounded-2xl px-5 py-4 mb-6 flex items-start gap-3"
                    >
                        <span className="text-yellow-500 text-xl mt-0.5">📢</span>
                        <div>
                            <p className="font-semibold text-yellow-800 text-sm">{announcement.title}</p>
                            <p className="text-yellow-700 text-xs mt-0.5">{announcement.description}</p>
                        </div>
                    </motion.div>
                )}

                {/* TARJETAS DE ESPECIALIDADES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mb-10">
                    {specialties.map((s, i) => (
                        <motion.div
                            key={s.name}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                        >
                            <div className={`w-12 h-12 ${s.iconBg} rounded-xl flex items-center justify-center mb-3`}>
                                <span className="text-2xl">{s.icon}</span>
                            </div>
                            <h3 className="font-bold text-gray-800 text-base">{s.name}</h3>
                            <p className="text-gray-400 text-xs font-medium mb-4">{s.sub}</p>

                            <div className="space-y-2">
                                <div className="bg-gray-50 rounded-xl px-3 py-2 flex items-center gap-2">
                                    <span className="text-gray-400 text-sm">📅</span>
                                    <div>
                                        <p className="text-gray-400 text-xs">Frecuencia</p>
                                        <p className="text-gray-700 text-xs font-medium">{s.frecuencia}</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-xl px-3 py-2 flex items-center gap-2">
                                    <span className="text-gray-400 text-sm">🕐</span>
                                    <div>
                                        <p className="text-gray-400 text-xs">Horario de Atención</p>
                                        <p className="text-gray-700 text-xs font-medium">{s.horario}</p>
                                    </div>
                                </div>
                            </div>

                            <Link
                                to="/patient/book"
                                className="mt-4 block w-full text-center bg-teal-600 text-white py-2 rounded-xl text-xs font-semibold hover:bg-teal-700 transition"
                            >
                                Agendar cita
                            </Link>
                        </motion.div>
                    ))}
                </div>

                {/* HORARIOS POR DÍA — desde el API */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-xl font-bold text-gray-800 mb-1">Horarios de Atención</h2>
                    <p className="text-gray-500 text-sm mb-4">Días y horas en que el centro tiene servicio</p>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        {displayDays.map((day, i) => (
                            <motion.div
                                key={day.id}
                                className={`flex justify-between items-center px-6 py-4 ${i !== displayDays.length - 1 ? 'border-b border-gray-50' : ''} ${day.day_of_week === todayName ? 'bg-teal-50' : ''}`}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: i * 0.05 }}
                                viewport={{ once: true }}
                            >
                                <div className="flex items-center gap-3">
                                    <span className={`w-2 h-2 rounded-full ${day.is_active ? 'bg-green-400' : 'bg-red-400'}`}></span>
                                    <span className="font-medium text-gray-700 capitalize">{day.day_of_week}</span>
                                    {day.day_of_week === todayName && (
                                        <span className="text-xs bg-teal-600 text-white px-2 py-0.5 rounded-full">Hoy</span>
                                    )}
                                </div>
                                <div className="text-right">
                                    {day.is_active ? (
                                        <span className="text-gray-600 text-sm">{day.open_time?.slice(0, 5)} - {day.close_time?.slice(0, 5)}</span>
                                    ) : (
                                        <span className="text-red-400 text-sm">{day.reason_closed || 'Cerrado'}</span>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* CTA AGENDAR */}
                <motion.div
                    className="bg-teal-800 rounded-2xl p-8 flex flex-col md:flex-row justify-between items-center gap-4 mt-8"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                >
                    <div className="text-white">
                        <h3 className="text-xl font-bold mb-2">¿Listo para agendar?</h3>
                        <p className="text-teal-100 text-sm max-w-md">
                            Reserva tu consulta médica, dental o de nutrición en solo unos pasos.
                        </p>
                    </div>
                    <Link
                        to="/patient/book"
                        className="bg-white text-teal-700 px-6 py-3 rounded-xl font-semibold hover:bg-teal-50 transition whitespace-nowrap"
                    >
                        Agendar cita
                    </Link>
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                © 2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}