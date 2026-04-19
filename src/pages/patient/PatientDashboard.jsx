import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function PatientDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [campaigns, setCampaigns] = useState([])
    const [serviceDays, setServiceDays] = useState([])
    const [activeTab, setActiveTab] = useState('todos')
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        api.get('/campaigns/public').then(r => setCampaigns(r.data)).catch(() => { })
        api.get('/service-days').then(r => setServiceDays(r.data)).catch(() => { })
    }, [])

    const days = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']
    const todayName = days[new Date().getDay()]
    const todayService = serviceDays.find(d => d.day_of_week === todayName)
    const isOpen = todayService?.is_active

    const handleLogout = () => {
        logout()
        navigate('/')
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
                                <Link to="/patient/configuracion" className="block px-4 py-2 text-sm text-gray-600 hover:text-teal-600 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                                    Configuracion
                                </Link>
                                <Link to="/patient/historial" className="block px-4 py-2 text-sm text-gray-600 hover:text-teal-600 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                                    Historial de citas
                                </Link>
                                <hr className="border-gray-100" />
                                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50">
                                    Cerrar sesion
                                </button>
                            </div>
                        )}
                    </div>
                    <button className="md:hidden text-teal-600 text-xl font-bold" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>
                {menuOpen && (
                    <div className="md:hidden bg-white border-t border-gray-100 px-6 py-5 flex flex-col gap-4">
                        <Link to="/patient" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Inicio</Link>
                        <Link to="/patient/horarios" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Horarios</Link>
                        <Link to="/patient/campanas" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Campañas</Link>
                        <Link to="/patient/contacto" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Contacto</Link>
                        <Link to="/patient/historial" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Historial</Link>
                        <Link to="/patient/configuracion" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Configuracion</Link>
                        <hr className="border-gray-100" />
                        <p className="text-sm text-gray-500">{user?.name}</p>
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">
                            Cerrar sesion
                        </button>
                    </div>
                )}
            </nav>

            {/* HERO */}
            <section id="inicio" className="relative min-h-[420px] md:h-[480px] overflow-hidden bg-teal-700">
                <motion.img
                    src="/centro-salud.png"
                    alt="Centro de Salud"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                    animate={{ scale: false ? 1.05 : 1 }}
                    transition={{ duration: 0.6 }}
                />
                <div className="absolute inset-0 bg-teal-800 bg-opacity-70 flex items-end md:items-center pb-8 md:pb-0">
                    <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col md:flex-row justify-between items-start md:items-center w-full gap-4 md:gap-8">
                        <motion.div
                            className="text-white w-full md:max-w-lg"
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                        >
                            <span className="bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full mb-2 inline-block">
                                Centro de Salud Comunitario
                            </span>
                            <h1 className="text-2xl md:text-4xl font-bold mb-1">Centro de Salud</h1>
                            <h1 className="text-2xl md:text-4xl font-bold text-teal-200 mb-2">Landa de Matamoros</h1>
                            <p className="text-white text-xs md:text-sm mb-1 opacity-90">
                                Atencion medica primaria y comunitaria para todos los habitantes de Landa de Matamoros.
                            </p>
                            <p className="text-teal-200 text-xs md:text-sm mb-4">San Esteban, 76360 Landa de Matamoros, Qro.</p>
                            <div className="flex flex-row flex-wrap gap-2">
                                <Link to="/patient/book" className="bg-white text-teal-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-teal-50 transition">
                                    Sacar Cita
                                </Link>
                                <Link to="/patient/horarios" className="border-2 border-white text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white hover:text-teal-700 transition">
                                    Ver Horarios
                                </Link>
                                <a href="#ubicacion" className="border-2 border-white text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white hover:text-teal-700 transition">
                                    Ubicacion
                                </a>
                            </div>
                        </motion.div>
                        <motion.div
                            className="hidden md:block bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-5 text-white w-64 shrink-0"
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7, delay: 0.2 }}
                        >
                            <p className="font-semibold text-lg mb-4">Informacion Rapida</p>
                            <div className="space-y-2 text-sm">
                                {[
                                    { label: 'Lunes a Viernes', hours: '8:00 a.m. - 15:30 p.m.' },
                                    { label: 'Sabado a Domingo', hours: '8:00 a.m. - 15:30 p.m.' },
                                ].map(({ label, hours }) => (
                                    <div key={label} className="flex justify-between items-center">
                                        <p className="text-teal-200 text-xs">{label}</p>
                                        <p className="font-medium text-xs">{hours}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-red-500 bg-opacity-40 rounded-xl p-3 mt-3">
                                <p className="font-semibold text-sm">Emergencias</p>
                                <p className="text-xs">Llama al 911</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ESTADO */}
            <motion.div
                className="max-w-6xl mx-auto px-4 py-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                    {isOpen
                        ? `Abierto hoy - ${todayService?.open_time?.slice(0, 5)} a ${todayService?.close_time?.slice(0, 5)}`
                        : (
                            <span>
                                Cerrado hoy
                                {todayService?.reason && (
                                    <span className="ml-2 text-xs opacity-80">— {todayService.reason}</span>
                                )}
                            </span>
                        )
                    }
                </div>
            </motion.div>

            {/* QUE DESEAS REALIZAR HOY */}
            <section className="max-w-6xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-xl font-bold text-gray-800">Que deseas realizar hoy?</h2>
                    <p className="text-gray-500 text-sm mb-4">Todo lo que necesitas, al alcance de un clic</p>
                    <div className="flex gap-2 mb-6 flex-wrap">
                        {['todos', 'consultas', 'campañas', 'horarios'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${activeTab === tab ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {[
                            { tab: 'consultas', icon: '+', title: 'Reservar consulta medica y dental', desc: 'Agenda tu cita con nuestros especialistas de forma rapida y segura.', to: '/patient/book', linkText: 'Agendar' },
                            { tab: 'campañas', icon: '!', title: 'Ver campañas activas', desc: 'Participa en nuestras campañas de prevencion y beneficios exclusivos.', to: '/patient/campanas', linkText: 'Ver campañas' },
                            { tab: 'horarios', icon: 'H', title: 'Horarios de servicio', desc: 'Consulta los horarios de atencion de nuestro centro de salud.', to: '/patient/horarios', linkText: 'Ver horarios' },
                        ].filter(c => activeTab === 'todos' || activeTab === c.tab).map((card, i) => (
                            <motion.div
                                key={card.tab}
                                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.1 }}
                                viewport={{ once: true }}
                                whileHover={{ scale: 1.02 }}
                            >
                                <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center mb-3">
                                    <span className="text-teal-600 font-bold text-lg">{card.icon}</span>
                                </div>
                                <h3 className="font-semibold text-gray-800 mb-1">{card.title}</h3>
                                <p className="text-gray-500 text-sm">{card.desc}</p>
                                <Link to={card.to} className="mt-3 inline-block text-teal-600 text-sm font-medium hover:underline">
                                    {card.linkText}
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* UBICACION */}
            <section id="ubicacion" className="max-w-6xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-xl font-bold text-gray-800 mb-1">Nuestra Ubicacion</h2>
                    <p className="text-gray-500 text-sm mb-4">Encuentranos en San Esteban, Landa de Matamoros, Queretaro.</p>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="relative">
                            <div className="absolute top-4 left-4 z-10">
                                <button
                                    onClick={() => window.open('https://maps.app.goo.gl/QjfVNJ5GxRBZNySx8', '_blank')}
                                    className="bg-white text-teal-600 border border-teal-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-teal-50 transition"
                                >
                                    Abrir en Maps
                                </button>
                            </div>
                            <iframe
                                title="Mapa Centro de Salud"
                                src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d221.0024391083386!2d-99.32183852678887!3d21.187915493007978!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1ses-419!2smx!4v1776586569417!5m2!1ses-419!2smx"
                                width="100%"
                                height="320"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                        <div className="p-5">
                            <p className="font-semibold text-gray-800">Centro de Salud Landa de Matamoros</p>
                            <p className="text-gray-500 text-sm">San Esteban, 76360 Landa de Matamoros, Qro.</p>
                        </div>
                    </div>
                </motion.div>
            </section>

            <footer className="text-center text-gray-400 text-xs py-6">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}