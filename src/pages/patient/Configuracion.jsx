import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'

export default function Configuracion() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [activeSection, setActiveSection] = useState(null)

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const sections = [
        { id: 'perfil', icon: '👤', label: 'Mi Perfil', desc: 'Ver y editar tu informacion personal', to: '/patient/perfil' },
        { id: 'password', icon: '🔒', label: 'Cambiar Contraseña', desc: 'Actualiza tu contrasena de acceso', to: '/patient/cambiar-password' },
        { id: 'privacidad', icon: '🛡️', label: 'Politicas de Privacidad', desc: 'Conoce como manejamos tu informacion' },
        { id: 'datos', icon: '🔐', label: 'Como protegemos tus datos', desc: 'Medidas de seguridad de MedLink' },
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
                        <Link to="/patient/contacto" className="hover:text-teal-600 transition">Contacto</Link>
                        <Link to="/patient/historial" className="hover:text-teal-600 transition">Historial</Link>
                        <Link to="/patient/configuracion" className="text-teal-600 font-medium">Configuracion</Link>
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
                        <Link to="/patient/historial" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Historial</Link>
                        <Link to="/patient/configuracion" className="text-teal-600 text-base font-medium" onClick={() => setMenuOpen(false)}>Configuracion</Link>
                        <hr className="border-gray-100" />
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">Cerrar sesion</button>
                    </div>
                )}
            </nav>

            <div className="max-w-2xl mx-auto px-4 py-10">

                {/* PERFIL RESUMEN */}
                <motion.div
                    className="bg-teal-700 rounded-2xl p-6 flex items-center gap-4 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-white font-bold text-2xl shrink-0">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-white">
                        <p className="font-bold text-lg">{user?.name}</p>
                        <p className="text-teal-200 text-sm">{user?.email}</p>
                    </div>
                </motion.div>

                {/* OPCIONES */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
                    {sections.map((section, i) => {
                        const isLast = i === sections.length - 1
                        const content = (
                            <motion.div
                                key={section.id}
                                className={`flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition ${!isLast ? 'border-b border-gray-50' : ''}`}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: i * 0.08 }}
                                onClick={() => !section.to && setActiveSection(activeSection === section.id ? null : section.id)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 bg-teal-50 rounded-xl flex items-center justify-center text-lg shrink-0">
                                        {section.icon}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800 text-sm">{section.label}</p>
                                        <p className="text-gray-400 text-xs">{section.desc}</p>
                                    </div>
                                </div>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="text-gray-300">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                </svg>
                            </motion.div>
                        )

                        if (section.to) {
                            return <Link to={section.to} key={section.id}>{content}</Link>
                        }

                        return (
                            <div key={section.id}>
                                {content}
                                {activeSection === section.id && (
                                    <motion.div
                                        className="px-5 pb-4 bg-gray-50"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {section.id === 'privacidad' && (
                                            <div className="text-gray-600 text-sm space-y-2 pt-2">
                                                <p className="font-medium text-gray-700">Politicas de Privacidad</p>
                                                <p>En MedLink recopilamos unicamente la informacion necesaria para brindarte el servicio de gestion de citas medicas. Tu informacion personal como nombre, correo y datos de salud son tratados con total confidencialidad.</p>
                                                <p>No compartimos tu informacion con terceros sin tu consentimiento. Tus datos son utilizados exclusivamente para coordinar tus citas con el Centro de Salud Landa de Matamoros.</p>
                                                <p>Tienes derecho a solicitar la eliminacion de tus datos en cualquier momento contactando al centro de salud.</p>
                                            </div>
                                        )}
                                        {section.id === 'datos' && (
                                            <div className="text-gray-600 text-sm space-y-2 pt-2">
                                                <p className="font-medium text-gray-700">Como protegemos tus datos</p>
                                                <p>Todas las contraseñas son encriptadas con bcrypt antes de almacenarse. Nunca guardamos contraseñas en texto plano.</p>
                                                <p>La comunicacion entre la app y el servidor se realiza mediante HTTPS con tokens JWT que expiran automaticamente.</p>
                                                <p>El acceso a la informacion medica esta restringido por roles. Solo el personal autorizado del centro puede ver los datos clinicos.</p>
                                                <p>Las sesiones expiran automaticamente para proteger tu cuenta en caso de inactividad.</p>
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* CERRAR SESION */}
                <motion.button
                    onClick={handleLogout}
                    className="w-full bg-white border border-red-200 text-red-500 py-4 rounded-2xl font-semibold text-sm hover:bg-red-50 transition flex items-center justify-center gap-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Cerrar Sesion
                </motion.button>

                <p className="text-center text-gray-400 text-xs mt-6">
                    Necesitas ayuda?{' '}
                    <a
                        href="https://wa.me/527205714639?text=Hola,%20necesito%20ayuda%20con%20MedLink"
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-600 hover:underline"
                    >
                        Contacta Soporte Tecnico
                    </a>
                </p>
            </div>

            <footer className="text-center text-gray-400 text-xs py-6">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}