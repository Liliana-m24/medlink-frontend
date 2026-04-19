import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

const DAYS = [
    { key: 'lunes', label: 'Lunes' },
    { key: 'martes', label: 'Martes' },
    { key: 'miercoles', label: 'Miercoles' },
    { key: 'jueves', label: 'Jueves' },
    { key: 'viernes', label: 'Viernes' },
    { key: 'sabado', label: 'Sabado' },
    { key: 'domingo', label: 'Domingo' },
]

export default function ManageServiceDays() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [serviceDays, setServiceDays] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [editingDay, setEditingDay] = useState(null)
    const [editForm, setEditForm] = useState({
        open_time: '', close_time: '', is_active: true, reason: ''
    })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchServiceDays()
    }, [])

    const fetchServiceDays = async () => {
        setLoading(true)
        try {
            const { data } = await api.get('/service-days')
            setServiceDays(data)
        } catch {
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (day) => {
        setEditingDay(day.id)
        setEditForm({
            open_time: day.open_time?.slice(0, 5) || '08:00',
            close_time: day.close_time?.slice(0, 5) || '15:00',
            is_active: Boolean(day.is_active),
            reason: day.reason || '',
        })
        setError('')
        setSuccess('')
    }

    const handleSave = async (id) => {
        setSaving(id)
        setError('')
        setSuccess('')
        try {
            await api.patch(`/service-days/${id}`, {
                open_time: editForm.open_time + ':00',
                close_time: editForm.close_time + ':00',
                is_active: editForm.is_active,
                reason: editForm.reason || null,
            })
            setEditingDay(null)
            setSuccess('Dia de servicio actualizado correctamente.')
            fetchServiceDays()
        } catch (err) {
            setError(err.response?.data?.message || 'Error al actualizar.')
        } finally {
            setSaving(null)
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const getCurrentDayLabel = (id) => {
        const day = serviceDays.find(d => d.id === id)
        return DAYS.find(d => d.key === day?.day_of_week)?.label || ''
    }

    const navLinks = [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/citas', label: 'Citas' },
        { to: '/admin/doctores', label: 'Doctores' },
        { to: '/admin/campanas', label: 'Campañas' },
        { to: '/admin/dias-servicio', label: 'Dias de Servicio' },
        { to: '/admin/usuarios', label: 'Usuarios' },
        { to: '/admin/reportes', label: 'Reportes' },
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
                            <Link key={l.to} to={l.to} className={`hover:text-teal-600 transition ${l.to === '/admin/dias-servicio' ? 'text-teal-600 font-medium' : ''}`}>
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

            <div className="max-w-3xl mx-auto px-4 py-8">

                {/* ENCABEZADO */}
                <motion.div
                    className="mb-6"
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                >
                    <h1 className="text-2xl font-bold text-gray-800">Dias de Servicio</h1>
                    <p className="text-gray-500 text-sm mt-1">Configura los horarios de atencion del centro de salud</p>
                </motion.div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
                )}
                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 mb-4">{success}</div>
                )}

                {/* LISTA */}
                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando...</div>
                ) : (
                    <div className="space-y-3">
                        {DAYS.map((dayConfig, i) => {
                            const day = serviceDays.find(d => d.day_of_week === dayConfig.key)
                            if (!day) return null
                            const isEditing = editingDay === day.id

                            return (
                                <motion.div key={day.id}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4"
                                    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.05 }}>

                                    {isEditing ? (
                                        <div>
                                            {/* HEADER EDICION */}
                                            <div className="flex items-center justify-between mb-4">
                                                <p className="font-semibold text-gray-800">{dayConfig.label}</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-gray-500">
                                                        {editForm.is_active ? 'Abierto' : 'Cerrado'}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditForm(f => ({ ...f, is_active: !f.is_active, reason: '' }))}
                                                        className={`w-10 h-5 rounded-full transition-colors relative ${editForm.is_active ? 'bg-teal-500' : 'bg-gray-300'}`}
                                                    >
                                                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${editForm.is_active ? 'translate-x-5' : 'translate-x-0'}`} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* RAZON DE CIERRE */}
                                            {!editForm.is_active && (
                                                <div className="mb-4">
                                                    <label className="text-xs text-gray-500 mb-1 block">
                                                        Razon de cierre (opcional)
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={editForm.reason}
                                                        onChange={e => setEditForm(f => ({ ...f, reason: e.target.value }))}
                                                        placeholder="Ej: Dia festivo, Mantenimiento, Capacitacion..."
                                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition"
                                                    />
                                                    <div className="bg-orange-50 rounded-xl px-3 py-2 mt-2">
                                                        <p className="text-xs text-orange-600">
                                                            Se cancelaran todas las citas de los proximos {getCurrentDayLabel(day.id)} y se notificara a los pacientes por correo.
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* HORARIOS */}
                                            {editForm.is_active && (
                                                <div className="grid grid-cols-2 gap-3 mb-4">
                                                    <div>
                                                        <label className="text-xs text-gray-500 mb-1 block">Hora de apertura</label>
                                                        <input type="time" value={editForm.open_time}
                                                            onChange={e => setEditForm(f => ({ ...f, open_time: e.target.value }))}
                                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500 mb-1 block">Hora de cierre</label>
                                                        <input type="time" value={editForm.close_time}
                                                            onChange={e => setEditForm(f => ({ ...f, close_time: e.target.value }))}
                                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                                                    </div>
                                                </div>
                                            )}

                                            {/* BOTONES */}
                                            <div className="flex gap-3">
                                                <button onClick={() => setEditingDay(null)}
                                                    className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                                                    Cancelar
                                                </button>
                                                <button onClick={() => handleSave(day.id)} disabled={saving === day.id}
                                                    className="flex-1 bg-teal-600 text-white py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition disabled:opacity-50">
                                                    {saving === day.id ? 'Guardando...' : 'Guardar'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        /* VISTA NORMAL */
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-3 h-3 rounded-full shrink-0 ${day.is_active ? 'bg-green-500' : 'bg-red-400'}`} />
                                                <div>
                                                    <p className="font-semibold text-gray-800 text-sm">{dayConfig.label}</p>
                                                    {day.is_active ? (
                                                        <p className="text-gray-400 text-xs">
                                                            {day.open_time?.slice(0, 5)} — {day.close_time?.slice(0, 5)}
                                                        </p>
                                                    ) : (
                                                        <div>
                                                            <p className="text-red-400 text-xs">Cerrado</p>
                                                            {day.reason && (
                                                                <p className="text-orange-400 text-xs italic mt-0.5">"{day.reason}"</p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-xs font-medium px-3 py-1 rounded-full ${day.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                                                    {day.is_active ? 'Abierto' : 'Cerrado'}
                                                </span>
                                                <button onClick={() => handleEdit(day)}
                                                    className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700 transition">
                                                    Editar
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}