import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'

export default function Contacto() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const items = [
        {
            icon: '📞',
            title: 'Telefono',
            desc: '441-129-7180',
            action: 'tel:4411297180',
            actionLabel: 'Llamar',
        },
        {
            icon: '📍',
            title: 'Direccion',
            desc: 'San Esteban, Landa de Matamoros, Qro.',
            action: 'https://maps.app.goo.gl/QjfVNJ5GxRBZNySx8',
            actionLabel: 'Ver en Maps',
        },
        {
            icon: '🚨',
            title: 'Emergencias',
            desc: 'Llama al 911',
            action: 'tel:911',
            actionLabel: 'Llamar al 911',
            emergency: true,
        },
    ]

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
                        <Link to="/patient/contacto" className="text-teal-600 font-medium">Contacto</Link>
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
                        <Link to="/patient/campanas" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Campañas</Link>
                        <Link to="/patient/contacto" className="text-teal-600 text-base font-medium" onClick={() => setMenuOpen(false)}>Contacto</Link>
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
                    <h1 className="text-2xl font-bold text-gray-800">Contacto</h1>
                    <p className="text-gray-500 text-sm mt-1">Comunicarte con nosotros</p>
                </motion.div>

                {/* TARJETAS */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    {items.map((item, i) => (
                        <motion.div
                            key={item.title}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                        >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${item.emergency ? 'bg-red-50' : 'bg-teal-50'}`}>
                                <span className="text-xl">{item.icon}</span>
                            </div>
                            <p className="font-semibold text-gray-800 mb-1">{item.title}</p>
                            <p className="text-gray-500 text-sm mb-3">{item.desc}</p>
                            <a
                                href={item.action}
                                target={item.action.startsWith('http') ? '_blank' : undefined}
                                rel="noreferrer"
                                className={`inline-block text-xs font-medium px-3 py-1.5 rounded-lg transition ${item.emergency ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-teal-50 text-teal-600 hover:bg-teal-100'}`}
                            >
                                {item.actionLabel}
                            </a>
                        </motion.div>
                    ))}
                </div>

                {/* MAPA */}
                <motion.div
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                >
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
                            height="300"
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
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                © 2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}