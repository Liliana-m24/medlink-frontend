import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'

const getTodayStr = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function ManageAppointments() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('todas')
    const [dateFilter, setDateFilter] = useState(getTodayStr)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [modal, setModal] = useState(null)
    const [comment, setComment] = useState('')
    const [newDate, setNewDate] = useState('')
    const [newTime, setNewTime] = useState('')
    const [availableSlots, setAvailableSlots] = useState([])
    const [loadingSlots, setLoadingSlots] = useState(false)
    const [actionLoading, setActionLoading] = useState(false)
    const [stats, setStats] = useState({ total: 0, pendientes: 0, confirmadas: 0, canceladas: 0 })

    useEffect(() => {
        fetchAppointments()
    }, [dateFilter])

    const fetchAppointments = async () => {
        setLoading(true)
        try {
            const { data } = await api.get(`/appointments?date=${dateFilter}`)
            setAppointments(data)
            setStats({
                total: data.length,
                pendientes: data.filter(a => a.status === 'pendiente').length,
                confirmadas: data.filter(a => a.status === 'confirmada').length,
                canceladas: data.filter(a => a.status === 'cancelada').length,
            })
        } catch {
        } finally {
            setLoading(false)
        }
    }

    const fetchSlots = async (doctor_id, date) => {
        setLoadingSlots(true)
        try {
            const { data } = await api.get(`/appointments/availability?doctor_id=${doctor_id}&date=${date}`)
            setAvailableSlots(data.slots || [])
        } catch {
            setAvailableSlots([])
        } finally {
            setLoadingSlots(false)
        }
    }

    const handleAction = async () => {
        if (!modal) return
        if (modal.type === 'cancelar' && !comment.trim()) return
        setActionLoading(true)
        try {
            if (modal.type === 'confirmar') {
                await api.patch(`/appointments/${modal.appointment.id}/status`, {
                    status: 'confirmada',
                    notes: comment.trim() || null,
                })
            } else if (modal.type === 'cancelar') {
                await api.patch(`/appointments/${modal.appointment.id}/status`, {
                    status: 'cancelada',
                    notes: comment.trim(),
                })
            } else if (modal.type === 'completar') {
                await api.patch(`/appointments/${modal.appointment.id}/status`, {
                    status: 'completada',
                    notes: comment.trim() || null,
                })
            } else if (modal.type === 'reprogramar') {
                await api.patch(`/appointments/${modal.appointment.id}/reschedule`, {
                    new_date: newDate,
                    new_time: newTime,
                    notes: comment.trim() || null,
                })
            }
            setModal(null)
            setComment('')
            setNewDate('')
            setNewTime('')
            setAvailableSlots([])
            fetchAppointments()
        } catch (err) {
            alert(err.response?.data?.message || 'Error al procesar la accion')
        } finally {
            setActionLoading(false)
        }
    }

    const openModal = (type, appointment) => {
        setModal({ type, appointment })
        setComment('')
        setNewDate('')
        setNewTime('')
        setAvailableSlots([])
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

    const specialtyIcons = {
        'Consulta General': '🩺',
        'Dental': '🦷',
        'Nutriologia': '🥗',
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

    const filtered = filter === 'todas'
        ? appointments
        : appointments.filter(a => a.status === filter)

    const formatDate = (dateStr) => {
        if (!dateStr) return ''
        const [y, m, d] = dateStr.split('-')
        const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d))
        const days = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab']
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
        return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`
    }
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
                            <Link key={l.to} to={l.to} className={`hover:text-teal-600 transition ${l.to === '/admin/citas' ? 'text-teal-600 font-medium' : ''}`}>
                                {l.label}
                            </Link>
                        ))}
                    </div>
                    <div className="hidden md:flex items-center gap-3 relative">
                        <button onClick={() => setProfileOpen(!profileOpen)} className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm hover:bg-teal-700 transition">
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
                            <Link key={l.to} to={l.to} className="text-gray-700 text-base font-medium hover:text-teal-600" onClick={() => setMenuOpen(false)}>{l.label}</Link>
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
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Gestion de Citas</h1>
                        <p className="text-gray-500 text-sm mt-1">Confirma, cancela o reprograma las citas del centro</p>
                    </div>
                    <input
                        type="date"
                        value={dateFilter}
                        onChange={e => setDateFilter(e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition"
                    />
                </motion.div>

                {/* STATS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: 'Total', value: stats.total, bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-100' },
                        { label: 'Pendientes', value: stats.pendientes, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-100' },
                        { label: 'Confirmadas', value: stats.confirmadas, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100' },
                        { label: 'Canceladas', value: stats.canceladas, bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
                    ].map((s, i) => (
                        <motion.div
                            key={s.label}
                            className={`${s.bg} border ${s.border} rounded-2xl p-4`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.08 }}
                        >
                            <p className={`text-3xl font-bold ${s.text}`}>{s.value}</p>
                            <p className="text-gray-500 text-xs mt-1">{s.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* FILTROS */}
                <div className="flex gap-2 flex-wrap mb-5">
                    {['todas', 'pendiente', 'confirmada', 'cancelada', 'completada'].map(f => (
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
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                        <p className="text-gray-500 font-medium mb-1">No hay citas para esta fecha</p>
                        <p className="text-gray-400 text-sm">Selecciona otra fecha o cambia el filtro</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((a, i) => {
                            const st = statusConfig[a.status] || statusConfig.pendiente
                            const isToday = dateFilter === getTodayStr()
                            return (
                                <motion.div
                                    key={a.id}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.05 }}
                                >
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-xl shrink-0">
                                                {specialtyIcons[a.specialty] || '🏥'}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-800 text-sm">{a.patient_name}</p>
                                                <p className="text-gray-500 text-xs">{a.specialty} · {a.doctor_name}</p>
                                                <p className="text-gray-400 text-xs mt-0.5">{formatDate(a.date)} · {a.time?.slice(0, 5)}</p>
                                                {a.notes && (
                                                    <p className="text-teal-600 text-xs mt-1 italic">"{a.notes}"</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                                            <span className={`text-xs font-medium px-3 py-1 rounded-full ${st.bg} ${st.text}`}>
                                                {st.label}
                                            </span>
                                            {a.status === 'pendiente' && (
                                                <button
                                                    onClick={() => openModal('confirmar', a)}
                                                    className="text-xs bg-green-600 text-white px-3 py-1 rounded-full hover:bg-green-700 transition"
                                                >
                                                    Confirmar
                                                </button>
                                            )}
                                            {(a.status === 'pendiente' || a.status === 'confirmada') && (
                                                <>
                                                    <button
                                                        onClick={() => openModal('reprogramar', a)}
                                                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700 transition"
                                                    >
                                                        Reprogramar
                                                    </button>
                                                    <button
                                                        onClick={() => openModal('cancelar', a)}
                                                        className="text-xs bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600 transition"
                                                    >
                                                        Cancelar
                                                    </button>
                                                </>
                                            )}
                                            {a.status === 'confirmada' && isToday && (
                                                <button
                                                    onClick={() => openModal('completar', a)}
                                                    className="text-xs bg-gray-600 text-white px-3 py-1 rounded-full hover:bg-gray-700 transition"
                                                >
                                                    Completar
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* MODAL */}
            <AnimatePresence>
                {modal && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center px-4"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                        >
                            <h2 className="text-lg font-bold text-gray-800 mb-1 capitalize">
                                {modal.type === 'confirmar' && 'Confirmar cita'}
                                {modal.type === 'cancelar' && 'Cancelar cita'}
                                {modal.type === 'completar' && 'Completar cita'}
                                {modal.type === 'reprogramar' && 'Reprogramar cita'}
                            </h2>
                            <p className="text-gray-500 text-sm mb-3">
                                {modal.appointment.patient_name} · {modal.appointment.specialty} · {modal.appointment.time?.slice(0, 5)}
                            </p>

                            {/* INFO DEL PACIENTE */}
                            <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-1">
                                {modal.appointment.numero_expediente && (
                                    <p className="text-xs text-gray-600">
                                        <span className="font-medium">Expediente:</span> {modal.appointment.numero_expediente}
                                    </p>
                                )}
                                {modal.appointment.curp && (
                                    <p className="text-xs text-gray-600">
                                        <span className="font-medium">CURP:</span> {modal.appointment.curp}
                                    </p>
                                )}
                                {modal.appointment.direccion && (
                                    <p className="text-xs text-gray-600">
                                        <span className="font-medium">Direccion:</span> {modal.appointment.direccion}
                                    </p>
                                )}
                                {modal.appointment.peso && modal.appointment.estatura && (
                                    <p className="text-xs text-gray-600">
                                        <span className="font-medium">Peso:</span> {modal.appointment.peso} kg ·
                                        <span className="font-medium"> Estatura:</span> {modal.appointment.estatura} m ·
                                        <span className="font-medium"> IMC:</span> {(modal.appointment.peso / (modal.appointment.estatura * modal.appointment.estatura)).toFixed(1)}
                                    </p>
                                )}
                                {modal.appointment.notes && (
                                    <p className="text-xs text-gray-600">
                                        <span className="font-medium">Condiciones:</span> {modal.appointment.notes}
                                    </p>
                                )}
                            </div>

                            {modal.type === 'reprogramar' && (
                                <div className="space-y-3 mb-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">Nueva fecha</label>
                                        <input
                                            type="date"
                                            value={newDate}
                                            min={getTodayStr()}
                                            onChange={e => {
                                                setNewDate(e.target.value)
                                                setNewTime('')
                                                if (e.target.value) fetchSlots(modal.appointment.doctor_id, e.target.value)
                                            }}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition"
                                        />
                                    </div>
                                    {newDate && (
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-2">Nuevo horario</label>
                                            {loadingSlots ? (
                                                <p className="text-xs text-gray-400">Cargando horarios...</p>
                                            ) : availableSlots.length === 0 ? (
                                                <p className="text-xs text-red-500">No hay horarios disponibles ese dia</p>
                                            ) : (
                                                <div className="grid grid-cols-4 gap-2">
                                                    {availableSlots.map(slot => (
                                                        <button
                                                            key={slot}
                                                            onClick={() => setNewTime(slot)}
                                                            className={`py-1.5 rounded-lg text-xs font-medium transition ${newTime === slot ? 'bg-teal-600 text-white' : 'bg-gray-50 text-gray-700 hover:bg-teal-50 border border-gray-200'}`}
                                                        >
                                                            {slot.slice(0, 5)}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="mb-4">
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                    {modal.type === 'cancelar' ? 'Motivo de cancelacion (obligatorio)' : 'Comentario para el paciente (opcional)'}
                                </label>
                                <textarea
                                    value={comment}
                                    onChange={e => setComment(e.target.value)}
                                    rows={3}
                                    placeholder={
                                        modal.type === 'confirmar' ? 'Ej: Recuerda llegar 10 minutos antes...' :
                                            modal.type === 'cancelar' ? 'Ej: El doctor no podra atenderte ese dia...' :
                                                modal.type === 'reprogramar' ? 'Ej: Se reprograma por jornada de vacunacion...' :
                                                    'Comentario adicional...'
                                    }
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition resize-none"
                                />
                                {modal.type === 'cancelar' && !comment.trim() && (
                                    <p className="text-xs text-red-500 mt-1">El motivo es obligatorio para cancelar</p>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => { setModal(null); setComment(''); setNewDate(''); setNewTime('') }}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleAction}
                                    disabled={
                                        actionLoading ||
                                        (modal.type === 'cancelar' && !comment.trim()) ||
                                        (modal.type === 'reprogramar' && (!newDate || !newTime))
                                    }
                                    className={`flex-1 text-white py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50 ${modal.type === 'cancelar' ? 'bg-red-500 hover:bg-red-600' :
                                        modal.type === 'confirmar' ? 'bg-green-600 hover:bg-green-700' :
                                            modal.type === 'reprogramar' ? 'bg-blue-600 hover:bg-blue-700' :
                                                'bg-gray-600 hover:bg-gray-700'
                                        }`}
                                >
                                    {actionLoading ? 'Procesando...' :
                                        modal.type === 'confirmar' ? 'Confirmar' :
                                            modal.type === 'cancelar' ? 'Cancelar cita' :
                                                modal.type === 'reprogramar' ? 'Reprogramar' :
                                                    'Completar'}
                                </button>
                            </div>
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
