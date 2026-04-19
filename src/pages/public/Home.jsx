import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function Home() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [campaigns, setCampaigns] = useState([])
    const [serviceDays, setServiceDays] = useState([])
    const [activeTab, setActiveTab] = useState('todos')

    useEffect(() => {
        api.get('/campaigns/public').then(r => setCampaigns(r.data)).catch(() => { })
        api.get('/service-days').then(r => setServiceDays(r.data)).catch(() => { })
    }, [])

    const days = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']
    const todayName = days[new Date().getDay()]
    const todayService = serviceDays.find(d => d.day_of_week === todayName)
    const isOpen = todayService?.is_active

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar user={user} navigate={navigate} />
            <Hero serviceDays={serviceDays} user={user} />
            <Estado isOpen={isOpen} todayService={todayService} serviceDays={serviceDays} />
            <Acciones activeTab={activeTab} setActiveTab={setActiveTab} />
            <Campanas campaigns={campaigns} />
            <Horarios serviceDays={serviceDays} todayName={todayName} />
            <Ubicacion />
            <Contacto />
            {!user && <CTARegistro />}
            <footer className="text-center text-gray-400 text-xs py-6">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}

function Navbar({ user, navigate }) {
    const [menuOpen, setMenuOpen] = useState(false)
    return (
        <nav className="bg-white shadow-sm sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="MedLink" className="h-10 w-10 object-contain" />
                    <span className="text-teal-600 font-extrabold text-2xl tracking-tight">MedLink</span>
                </div>
                <div className="hidden md:flex gap-6 text-sm text-gray-600">
                    <a href="#inicio" className="hover:text-teal-600 transition">Inicio</a>
                    <a href="#horarios" className="hover:text-teal-600 transition">Horarios</a>
                    <a href="#ubicacion" className="hover:text-teal-600 transition">Ubicacion</a>
                    <a href="#contacto" className="hover:text-teal-600 transition">Contacto</a>
                </div>
                <div className="hidden md:flex gap-2 items-center">
                    {user ? (
                        <button
                            onClick={() => navigate(user.role === 'admin' ? '/admin' : '/patient')}
                            className="bg-teal-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-teal-700 transition"
                        >
                            Mi Panel
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="border border-teal-600 text-teal-600 px-4 py-2 rounded-full text-sm font-medium hover:bg-teal-50 transition"
                        >
                            Iniciar Sesion
                        </Link>
                    )}
                </div>
                <button
                    className="md:hidden text-teal-600 text-2xl font-bold leading-none"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    {menuOpen ? '✕' : '☰'}
                </button>
            </div>
            {menuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 px-6 py-5 flex flex-col gap-4">
                    <a href="#inicio" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Inicio</a>
                    <a href="#horarios" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Horarios</a>
                    <a href="#ubicacion" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Ubicacion</a>
                    <a href="#contacto" className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>Contacto</a>
                    <div className="pt-2 border-t border-gray-100">
                        {user ? (
                            <button
                                onClick={() => { navigate(user.role === 'admin' ? '/admin' : '/patient'); setMenuOpen(false) }}
                                className="w-full bg-teal-600 text-white px-4 py-3 rounded-full text-base font-medium text-center"
                            >
                                Mi Panel
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                className="block w-full border border-teal-600 text-teal-600 px-4 py-3 rounded-full text-base font-medium text-center hover:bg-teal-50"
                                onClick={() => setMenuOpen(false)}
                            >
                                Iniciar Sesion
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    )
}

function Hero({ serviceDays, user }) {
    const [hovered, setHovered] = useState(false)
    return (
        <section id="inicio" className="relative min-h-[450px] md:h-[500px] overflow-hidden bg-teal-700">
            <motion.img
                src="/centro-salud.png"
                alt="Centro de Salud Landa de Matamoros"
                className="absolute inset-0 w-full h-full object-cover object-center"
                animate={{ scale: hovered ? 1.05 : 1 }}
                transition={{ duration: 0.6 }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            />
            <div className="absolute inset-0 bg-teal-800 bg-opacity-70 flex items-center">
                <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col md:flex-row justify-between items-center w-full gap-8">
                    <motion.div
                        className="text-white max-w-lg"
                        initial={{ opacity: 0, x: -40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        <span className="bg-white bg-opacity-20 text-white text-sm px-3 py-1 rounded-full mb-3 inline-block">
                            Centro de Salud Comunitario
                        </span>
                        <h1 className="text-3xl md:text-4xl font-bold mb-1">Centro de Salud</h1>
                        <h1 className="text-3xl md:text-4xl font-bold text-teal-200 mb-3">Landa de Matamoros</h1>
                        <p className="text-white text-sm mb-1 opacity-90">
                            Atencion medica primaria y comunitaria para todos los habitantes de Landa de Matamoros y sus comunidades.
                        </p>
                        <p className="text-teal-200 text-sm mb-4">San Esteban, 76360 Landa de Matamoros, Qro.</p>
                        <div className="flex gap-3 flex-wrap">
                            <Link to={user ? (user.role === 'admin' ? '/admin' : '/patient') : '/register'}
                                className="bg-white text-teal-700 px-5 py-2 rounded-full font-medium hover:bg-teal-50 transition">
                                Sacar Cita
                            </Link>
                            <a href="#horarios" className="border-2 border-white text-white px-5 py-2 rounded-full font-medium hover:bg-white hover:text-teal-700 transition">
                                Ver Horarios
                            </a>
                            <a href="#ubicacion" className="border-2 border-white text-white px-5 py-2 rounded-full font-medium hover:bg-white hover:text-teal-700 transition">
                                Ubicacion
                            </a>
                        </div>
                    </motion.div>
                    <motion.div
                        className="hidden md:block bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-5 text-white w-64"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                    >
                        <p className="font-semibold text-lg mb-4">Informacion Rapida</p>
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="text-teal-200 text-xs">Horario Lun-Vie</p>
                                <p className="font-medium">8:00 a.m. - 15:30 p.m.</p>
                            </div>
                            <div>
                                <p className="text-teal-200 text-xs">Horario Sabado-Domingo</p>
                                <p className="font-medium">8:00 a.m. - 15:30 p.m.</p>
                            </div>
                            <div className="bg-red-500 bg-opacity-40 rounded-xl p-3 mt-2">
                                <p className="font-semibold text-sm">Emergencias</p>
                                <p className="text-xs">Llama al 911</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}

function Estado({ isOpen, todayService, serviceDays }) {
    const loaded = serviceDays.length > 0
    const open = loaded ? isOpen : true
    const openT = loaded ? todayService?.open_time?.slice(0, 5) : '08:00'
    const closeT = loaded ? todayService?.close_time?.slice(0, 5) : '15:30'

    return (
        <motion.div
            className="max-w-6xl mx-auto px-4 py-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                <span className={`w-2 h-2 rounded-full ${open ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                {open
                    ? `Abierto hoy - ${openT} a ${closeT}`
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
    )
}

function Acciones({ activeTab, setActiveTab }) {
    const tabs = ['todos', 'consultas', 'campañas', 'horarios']
    const cards = [
        { tab: 'consultas', icon: '+', title: 'Reservar consulta medica y dental', desc: 'Agenda tu cita con nuestros especialistas de forma rapida y segura.', link: '/register', linkText: 'Agendar' },
        { tab: 'campañas', icon: '!', title: 'Ver campañas activas', desc: 'Participa en nuestras campanas de prevencion y beneficios exclusivos.', link: '#campanas', linkText: 'Ver campañas' },
        { tab: 'horarios', icon: 'H', title: 'Horarios de servicio', desc: 'Consulta los horarios de atencion de nuestro centro de salud.', link: '#horarios', linkText: 'Ver horarios' },
    ]
    return (
        <section id="acciones" className="max-w-6xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                <h2 className="text-xl font-bold text-gray-800">Acciones Rapidas</h2>
                <p className="text-gray-500 text-sm mb-4">Todo lo que necesitas, al alcance de un clic</p>
                <div className="flex gap-2 mb-6 flex-wrap">
                    {tabs.map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${activeTab === tab ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {cards.filter(c => activeTab === 'todos' || activeTab === c.tab).map((card, i) => (
                        <motion.div key={card.tab}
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
                            {card.link.startsWith('/') ? (
                                <Link to={card.link} className="mt-3 inline-block text-teal-600 text-sm font-medium hover:underline">
                                    {card.linkText}
                                </Link>
                            ) : (
                                <a href={card.link} className="mt-3 inline-block text-teal-600 text-sm font-medium hover:underline">
                                    {card.linkText}
                                </a>
                            )}
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    )
}

function Campanas({ campaigns }) {
    if (campaigns.length === 0) return null
    return (
        <section id="campanas" className="max-w-6xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                <h2 className="text-xl font-bold text-gray-800 mb-1">Campañas Activas</h2>
                <p className="text-gray-500 text-sm mb-4">Servicios y eventos disponibles</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {campaigns.map((c, i) => (
                        <motion.div key={c.id}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.1 }}
                            viewport={{ once: true }}
                            whileHover={{ scale: 1.02 }}
                        >
                            <span className={`text-xs font-medium px-2 py-1 rounded-full mb-3 inline-block ${c.type === 'mes' ? 'bg-blue-100 text-blue-600' : c.type === 'semana' ? 'bg-yellow-100 text-yellow-600' : 'bg-teal-100 text-teal-600'}`}>
                                {c.type === 'mes' ? 'Mensual' : c.type === 'semana' ? 'Semanal' : 'Dia especial'}
                            </span>
                            <h3 className="font-semibold text-gray-800 mb-1">{c.title}</h3>
                            <p className="text-gray-500 text-sm">{c.description}</p>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    )
}

function Horarios({ serviceDays, todayName }) {
    const fallbackDays = [
        { id: 'lunes', day_of_week: 'lunes', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'martes', day_of_week: 'martes', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'miercoles', day_of_week: 'miercoles', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'jueves', day_of_week: 'jueves', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'viernes', day_of_week: 'viernes', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'sabado', day_of_week: 'sabado', is_active: true, open_time: '08:00', close_time: '15:30' },
        { id: 'domingo', day_of_week: 'domingo', is_active: true, open_time: '08:00', close_time: '15:30' },
    ]
    const days = serviceDays.length > 0 ? serviceDays : fallbackDays

    return (
        <section id="horarios" className="max-w-6xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                <h2 className="text-xl font-bold text-gray-800 mb-1">Horarios de Atencion</h2>
                <p className="text-gray-500 text-sm mb-4">Dias y horas en que el centro tiene servicio</p>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {days.map((day, i) => (
                        <motion.div key={day.id}
                            className={`flex justify-between items-center px-6 py-4 ${i !== days.length - 1 ? 'border-b border-gray-50' : ''} ${day.day_of_week === todayName ? 'bg-teal-50' : ''}`}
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
                                    <span className="text-gray-600 text-sm">
                                        {day.open_time?.slice(0, 5)} - {day.close_time?.slice(0, 5)}
                                    </span>
                                ) : (
                                    <div>
                                        <span className="text-red-400 text-sm">Cerrado</span>
                                        {day.reason && (
                                            <p className="text-orange-400 text-xs italic">{day.reason}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    )
}

function Ubicacion() {
    return (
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
                            title="Mapa Centro de Salud Landa de Matamoros"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.139!2d-99.3152!3d21.1823!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d5f7b1b1b1b1b1%3A0x0!2sCentro+de+Salud+Landa+de+Matamoros!5e0!3m2!1ses!2smx!4v1"
                            width="100%"
                            height="320"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                        />
                    </div>
                    <div className="p-5">
                        <p className="font-semibold text-gray-800">Centro de Salud Landa de Matamoros</p>
                        <p className="text-gray-500 text-sm">San Esteban, 76360 Landa de Matamoros, Qro.</p>
                        <p className="text-xs text-gray-400 mt-1">Codigo: 5MQH+56</p>
                    </div>
                </div>
            </motion.div>
        </section>
    )
}

function Contacto() {
    const items = [
        { title: 'Telefono', desc: '441-129-7180' },
        { title: 'Direccion', desc: 'San Esteban, Landa de Matamoros, Qro.' },
        { title: 'Emergencias', desc: 'Llama al 911' },
    ]
    return (
        <section id="contacto" className="max-w-6xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                <h2 className="text-xl font-bold text-gray-800 mb-1">Contacto</h2>
                <p className="text-gray-500 text-sm mb-4">Comunicarte con nosotros</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {items.map((item, i) => (
                        <motion.div key={item.title}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.1 }}
                            viewport={{ once: true }}
                            whileHover={{ scale: 1.02 }}
                        >
                            <p className="font-semibold text-gray-800 mb-1">{item.title}</p>
                            <p className="text-gray-500 text-sm">{item.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    )
}

function CTARegistro() {
    return (
        <section className="max-w-6xl mx-auto px-4 py-8">
            <motion.div
                className="bg-teal-800 rounded-2xl p-8 flex flex-col md:flex-row justify-between items-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                <div className="text-white">
                    <h3 className="text-xl font-bold mb-2">Primera vez en MedLink?</h3>
                    <p className="text-teal-100 text-sm max-w-md">
                        Crea tu perfil gratuito y accede a historial medico digital, recordatorios de citas y una red exclusiva de especialistas de confianza.
                    </p>
                </div>
                <Link to="/register"
                    className="bg-white text-teal-700 px-6 py-3 rounded-xl font-semibold hover:bg-teal-50 transition whitespace-nowrap">
                    Crear perfil
                </Link>
            </motion.div>
        </section>
    )
}