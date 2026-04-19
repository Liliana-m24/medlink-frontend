import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'

export default function ManageUsers() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [selectedUser, setSelectedUser] = useState(null)
    const [userAppointments, setUserAppointments] = useState(null)
    const [loadingDetail, setLoadingDetail] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const { data } = await api.get('/users')
            setUsers(data)
        } catch {
        } finally {
            setLoading(false)
        }
    }

    const fetchUserDetail = async (userId) => {
        setLoadingDetail(true)
        try {
            const [userRes, aptsRes] = await Promise.all([
                api.get(`/users/${userId}`),
                api.get(`/appointments/user/${userId}`)
            ])
            setSelectedUser(userRes.data)
            setUserAppointments(aptsRes.data)
        } catch {
            const { data } = await api.get(`/users/${userId}`)
            setSelectedUser(data)
            setUserAppointments([])
        } finally {
            setLoadingDetail(false)
        }
    }

    const calcIMC = (peso, estatura) => {
        if (!peso || !estatura) return null
        return (peso / (estatura * estatura)).toFixed(1)
    }

    const getIMCInfo = (imc) => {
        if (!imc) return null
        if (imc < 18.5) return { label: 'Bajo peso', color: 'text-blue-600 bg-blue-100' }
        if (imc < 25) return { label: 'Peso normal', color: 'text-green-600 bg-green-100' }
        if (imc < 30) return { label: 'Sobrepeso', color: 'text-yellow-600 bg-yellow-100' }
        return { label: 'Obesidad', color: 'text-red-600 bg-red-100' }
    }

    const getExpedienteInfo = (exp) => {
        if (!exp) return { label: 'Sin registrar', color: 'bg-gray-100 text-gray-500' }
        if (exp === 'NO_APLICA') return { label: 'No aplica', color: 'bg-gray-100 text-gray-500' }
        if (exp === 'PREGUNTAR_ENFERMERA') return { label: 'Pendiente — preguntar enfermera', color: 'bg-orange-100 text-orange-600' }
        return { label: exp, color: 'bg-teal-100 text-teal-700' }
    }

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const filtered = users.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    )

    const navLinks = [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/citas', label: 'Citas' },
        { to: '/admin/doctores', label: 'Doctores' },
        { to: '/admin/campanas', label: 'Campañas' },
        { to: '/admin/dias-servicio', label: 'Dias de Servicio' },
        { to: '/admin/usuarios', label: 'Usuarios' },
        { to: '/admin/reportes', label: 'Reportes' },
    ]

    const totalCitas = userAppointments?.length || 0
    const pendientes = userAppointments?.filter(a => a.status === 'pendiente').length || 0
    const completadas = userAppointments?.filter(a => a.status === 'completada').length || 0
    const confirmadas = userAppointments?.filter(a => a.status === 'confirmada').length || 0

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
                            <Link key={l.to} to={l.to} className={`hover:text-teal-600 transition ${l.to === '/admin/usuarios' ? 'text-teal-600 font-medium' : ''}`}>
                                {l.label}
                            </Link>
                        ))}
                    </div>
                    <div className="hidden md:flex items-center gap-3 relative">
                        <button onClick={() => setProfileOpen(!profileOpen)}
                            className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm hover:bg-teal-700 transition">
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
                            <Link key={l.to} to={l.to} className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>{l.label}</Link>
                        ))}
                        <hr className="border-gray-100" />
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">Cerrar sesion</button>
                    </div>
                )}
            </nav>

            <div className="max-w-7xl mx-auto px-4 py-8">

                {/* ENCABEZADO */}
                <motion.div
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                >
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Pacientes Registrados</h1>
                        <p className="text-gray-500 text-sm mt-1">
                            {users.length} paciente{users.length !== 1 ? 's' : ''} en el sistema
                        </p>
                    </div>
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por nombre o correo..."
                        className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-teal-400 transition w-full sm:w-72"
                    />
                </motion.div>

                {/* LISTA */}
                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando pacientes...</div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                        <p className="text-gray-500 text-sm">No se encontraron pacientes</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((u, i) => {
                            const expInfo = getExpedienteInfo(u.numero_expediente)
                            return (
                                <motion.div key={u.id}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 cursor-pointer hover:shadow-md transition"
                                    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.04 }}
                                    onClick={() => fetchUserDetail(u.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                                            {u.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800 text-sm">{u.name}</p>
                                            <p className="text-gray-400 text-xs">{u.email}</p>
                                            <p className="text-gray-400 text-xs mt-0.5">
                                                Registrado: {new Date(u.created_at).toLocaleDateString('es-MX')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className={`text-xs font-medium px-3 py-1 rounded-full ${expInfo.color}`}>
                                            {u.numero_expediente ? expInfo.label : 'Sin expediente'}
                                        </span>
                                        <span className="text-xs text-teal-600 font-medium hover:underline">
                                            Ver detalle →
                                        </span>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* MODAL DETALLE */}
            <AnimatePresence>
                {selectedUser && (
                    <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-screen overflow-y-auto"
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>

                            {loadingDetail ? (
                                <div className="text-center py-8 text-gray-400 text-sm">Cargando...</div>
                            ) : (
                                <>
                                    {/* HEADER */}
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-14 h-14 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-2xl shrink-0">
                                            {selectedUser.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-lg">{selectedUser.name}</p>
                                            <p className="text-gray-400 text-sm">{selectedUser.email}</p>
                                        </div>
                                    </div>

                                    {/* STATS CITAS */}
                                    <div className="grid grid-cols-4 gap-2 mb-5">
                                        {[
                                            { label: 'Total', value: totalCitas, bg: 'bg-teal-50', text: 'text-teal-700' },
                                            { label: 'Pendientes', value: pendientes, bg: 'bg-yellow-50', text: 'text-yellow-700' },
                                            { label: 'Confirmadas', value: confirmadas, bg: 'bg-green-50', text: 'text-green-700' },
                                            { label: 'Completadas', value: completadas, bg: 'bg-gray-50', text: 'text-gray-600' },
                                        ].map(s => (
                                            <div key={s.label} className={`${s.bg} rounded-xl p-3 text-center`}>
                                                <p className={`text-xl font-bold ${s.text}`}>{s.value}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* INFO PERSONAL */}
                                    <div className="bg-gray-50 rounded-xl p-4 space-y-2 mb-4">
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Informacion Personal</p>

                                        {selectedUser.phone && (
                                            <div className="flex justify-between">
                                                <span className="text-xs text-gray-500">Telefono</span>
                                                <span className="text-xs font-medium text-gray-700">{selectedUser.phone}</span>
                                            </div>
                                        )}
                                        {selectedUser.birth_date && (
                                            <div className="flex justify-between">
                                                <span className="text-xs text-gray-500">Fecha de nacimiento</span>
                                                <span className="text-xs font-medium text-gray-700">
                                                    {new Date(selectedUser.birth_date).toLocaleDateString('es-MX')}
                                                </span>
                                            </div>
                                        )}
                                        {selectedUser.curp && (
                                            <div className="flex justify-between">
                                                <span className="text-xs text-gray-500">CURP</span>
                                                <span className="text-xs font-medium text-gray-700 font-mono">{selectedUser.curp}</span>
                                            </div>
                                        )}
                                        {selectedUser.direccion && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-xs text-gray-500 shrink-0">Direccion</span>
                                                <span className="text-xs font-medium text-gray-700 text-right">{selectedUser.direccion}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* EXPEDIENTE */}
                                    <div className="mb-4">
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Expediente</p>
                                        {(() => {
                                            const expInfo = getExpedienteInfo(selectedUser.numero_expediente)
                                            return (
                                                <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${expInfo.color}`}>
                                                    {expInfo.label}
                                                </span>
                                            )
                                        })()}
                                    </div>

                                    {/* IMC */}
                                    {selectedUser.peso && selectedUser.estatura && (
                                        <div className="mb-5">
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Medidas Corporales</p>
                                            <div className="bg-gray-50 rounded-xl p-4">
                                                <div className="flex justify-between mb-2">
                                                    <span className="text-xs text-gray-500">Peso</span>
                                                    <span className="text-xs font-medium text-gray-700">{selectedUser.peso} kg</span>
                                                </div>
                                                <div className="flex justify-between mb-2">
                                                    <span className="text-xs text-gray-500">Estatura</span>
                                                    <span className="text-xs font-medium text-gray-700">{selectedUser.estatura} m</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-xs text-gray-500">IMC</span>
                                                    {(() => {
                                                        const imc = calcIMC(selectedUser.peso, selectedUser.estatura)
                                                        const imcInfo = getIMCInfo(imc)
                                                        return (
                                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${imcInfo?.color}`}>
                                                                {imc} — {imcInfo?.label}
                                                            </span>
                                                        )
                                                    })()}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => { setSelectedUser(null); setUserAppointments(null) }}
                                        className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
                                    >
                                        Cerrar
                                    </button>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}