import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'

const DAYS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']

export default function ManageDoctors() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [data, setData] = useState({ doctors: [], specialties: [] })
    const [loading, setLoading] = useState(true)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [modal, setModal] = useState(null)
    const [scheduleModal, setScheduleModal] = useState(null)
    const [actionLoading, setActionLoading] = useState(false)
    const [note, setNote] = useState('')
    const [newDoctor, setNewDoctor] = useState({ name: '', specialty_id: '' })
    const [schedules, setSchedules] = useState({})
    const [filterSpecialty, setFilterSpecialty] = useState('todas')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const { data: res } = await api.get('/doctors/admin/all')
            setData(res)
        } catch {
        } finally {
            setLoading(false)
        }
    }

    const fetchSchedule = async (doctor_id) => {
        try {
            const { data: res } = await api.get(`/doctors/${doctor_id}/schedule`)
            const map = {}
            for (const day of DAYS) {
                const found = res.find(r => r.day_of_week === day)
                map[day] = {
                    is_available: found ? found.is_available === 1 : false,
                    start_time: found?.start_time?.slice(0, 5) || '08:00',
                    end_time: found?.end_time?.slice(0, 5) || '15:00',
                    max_patients: found?.max_patients || 10,
                }
            }
            console.log('Schedule cargado:', map)
            setSchedules(map)
        } catch { }
    }

    const handleToggleStatus = async () => {
        if (!modal) return
        if (modal.doctor.is_active && !note.trim()) return
        setActionLoading(true)
        try {
            await api.patch(`/doctors/admin/${modal.doctor.id}/status`, {
                is_active: !modal.doctor.is_active,
                note: note.trim() || null,
            })
            setModal(null)
            setNote('')
            fetchData()
        } catch (err) {
            alert(err.response?.data?.message || 'Error al cambiar estado.')
        } finally {
            setActionLoading(false)
        }
    }

    const handleAddDoctor = async () => {
        if (!newDoctor.name.trim() || !newDoctor.specialty_id) return
        setActionLoading(true)
        try {
            await api.post('/doctors/admin/add', newDoctor)
            setModal(null)
            setNewDoctor({ name: '', specialty_id: '' })
            fetchData()
        } catch (err) {
            alert(err.response?.data?.message || 'Error al agregar doctor.')
        } finally {
            setActionLoading(false)
        }
    }

    const handleSaveSchedule = async () => {
        if (!scheduleModal) return
        setActionLoading(true)
        try {
            const schedulesArr = DAYS.map(day => ({
                day_of_week: day,
                start_time: (schedules[day]?.start_time || '08:00') + ':00',
                end_time: (schedules[day]?.end_time || '15:00') + ':00',
                max_patients: schedules[day]?.max_patients || 10,
                is_available: schedules[day]?.is_available === true ? 1 : 0,
            }))
            console.log('Enviando schedules:', schedulesArr)
            await api.put(`/doctors/admin/${scheduleModal.id}/schedule`, { schedules: schedulesArr })
            setScheduleModal(null)
            fetchData()
        } catch (err) {
            alert(err.response?.data?.message || 'Error al guardar horario.')
        } finally {
            setActionLoading(false)
        }
    }

    const toggleDay = (day) => {
        setSchedules(prev => ({
            ...prev,
            [day]: { ...prev[day], is_available: !prev[day]?.is_available }
        }))
    }

    const updateScheduleField = (day, field, value) => {
        setSchedules(prev => ({
            ...prev,
            [day]: { ...prev[day], [field]: value }
        }))
    }

    const handleLogout = () => {
        logout()
        navigate('/')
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

    const filteredDoctors = filterSpecialty === 'todas'
        ? data.doctors
        : data.doctors.filter(d => d.specialty_id === parseInt(filterSpecialty))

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
                            <Link key={l.to} to={l.to} className={`hover:text-teal-600 transition ${l.to === '/admin/doctores' ? 'text-teal-600 font-medium' : ''}`}>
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
                        <h1 className="text-2xl font-bold text-gray-800">Gestion de Doctores</h1>
                        <p className="text-gray-500 text-sm mt-1">Administra doctores, horarios y especialidades</p>
                    </div>
                    <button
                        onClick={() => setModal({ type: 'add' })}
                        className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition"
                    >
                        + Agregar Doctor
                    </button>
                </motion.div>

                {/* FILTRO */}
                <div className="flex gap-2 flex-wrap mb-6">
                    <button
                        onClick={() => setFilterSpecialty('todas')}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${filterSpecialty === 'todas' ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}
                    >
                        Todas
                    </button>
                    {data.specialties.map(s => (
                        <button key={s.id} onClick={() => setFilterSpecialty(s.id.toString())}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${filterSpecialty === s.id.toString() ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}>
                            {s.name}
                        </button>
                    ))}
                </div>

                {/* LISTA */}
                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando doctores...</div>
                ) : (
                    <div className="space-y-3">
                        {filteredDoctors.map((doctor, i) => (
                            <motion.div key={doctor.id}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.05 }}>
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600 font-bold text-lg shrink-0">
                                        {doctor.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800 text-sm">{doctor.name}</p>
                                        <p className="text-gray-400 text-xs">{doctor.specialty_name}</p>
                                        {!doctor.is_active && doctor.status_note && (
                                            <p className="text-orange-500 text-xs mt-0.5 italic">"{doctor.status_note}"</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${doctor.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                                        {doctor.is_active ? 'Activo' : 'Inactivo'}
                                    </span>
                                    <button
                                        onClick={() => { setScheduleModal(doctor); fetchSchedule(doctor.id) }}
                                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700 transition">
                                        Horario
                                    </button>
                                    <button
                                        onClick={() => { setModal({ type: 'toggle', doctor }); setNote('') }}
                                        className={`text-xs text-white px-3 py-1 rounded-full transition ${doctor.is_active ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}`}>
                                        {doctor.is_active ? 'Desactivar' : 'Activar'}
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                        {filteredDoctors.length === 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                                <p className="text-gray-500 text-sm">No hay doctores en esta especialidad</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* MODAL TOGGLE STATUS */}
            <AnimatePresence>
                {modal?.type === 'toggle' && (
                    <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                            <h2 className="text-lg font-bold text-gray-800 mb-1">
                                {modal.doctor.is_active ? 'Desactivar doctor' : 'Activar doctor'}
                            </h2>
                            <p className="text-gray-500 text-sm mb-4">{modal.doctor.name} · {modal.doctor.specialty_name}</p>

                            {modal.doctor.is_active && (
                                <div className="mb-4">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                        Motivo o nota para los pacientes (obligatorio)
                                    </label>
                                    <textarea
                                        value={note}
                                        onChange={e => setNote(e.target.value)}
                                        rows={3}
                                        placeholder="Ej: El doctor no se encuentra hoy, regresa el lunes 27 de abril..."
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition resize-none"
                                    />
                                    {!note.trim() && (
                                        <p className="text-xs text-red-500 mt-1">La nota es obligatoria para desactivar</p>
                                    )}
                                    <p className="text-xs text-orange-500 mt-2">
                                        Se notificara por correo a todos los pacientes con citas pendientes o confirmadas de este doctor.
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button onClick={() => { setModal(null); setNote('') }}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleToggleStatus}
                                    disabled={actionLoading || (modal.doctor.is_active && !note.trim())}
                                    className={`flex-1 text-white py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50 ${modal.doctor.is_active ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}`}>
                                    {actionLoading ? 'Procesando...' : modal.doctor.is_active ? 'Desactivar' : 'Activar'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* MODAL AGREGAR DOCTOR */}
            <AnimatePresence>
                {modal?.type === 'add' && (
                    <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                            <h2 className="text-lg font-bold text-gray-800 mb-4">Agregar Doctor</h2>
                            <div className="space-y-3 mb-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Nombre completo</label>
                                    <input type="text" value={newDoctor.name}
                                        onChange={e => setNewDoctor({ ...newDoctor, name: e.target.value })}
                                        placeholder="Ej: Dr. Juan Perez"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Especialidad</label>
                                    <select value={newDoctor.specialty_id}
                                        onChange={e => setNewDoctor({ ...newDoctor, specialty_id: e.target.value })}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition">
                                        <option value="">Selecciona una especialidad</option>
                                        {data.specialties.map(s => (
                                            <option key={s.id} value={s.id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mb-4">El doctor se creara con horario inactivo. Edita su horario despues de crearlo.</p>
                            <div className="flex gap-3">
                                <button onClick={() => { setModal(null); setNewDoctor({ name: '', specialty_id: '' }) }}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                                    Cancelar
                                </button>
                                <button onClick={handleAddDoctor}
                                    disabled={actionLoading || !newDoctor.name.trim() || !newDoctor.specialty_id}
                                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition disabled:opacity-50">
                                    {actionLoading ? 'Agregando...' : 'Agregar'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* MODAL HORARIO */}
            <AnimatePresence>
                {scheduleModal && (
                    <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-screen overflow-y-auto"
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                            <h2 className="text-lg font-bold text-gray-800 mb-1">Horario de {scheduleModal.name}</h2>
                            <p className="text-gray-400 text-xs mb-4">{scheduleModal.specialty_name}</p>

                            <div className="space-y-3">
                                {DAYS.map(day => (
                                    <div key={day} className="bg-gray-50 rounded-xl p-3">

                                        {/* TOGGLE */}
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-medium text-gray-700 capitalize">{day}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-500">
                                                    {schedules[day]?.is_available ? 'Disponible' : 'No disponible'}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleDay(day)}
                                                    className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${schedules[day]?.is_available === true ? 'bg-teal-500' : 'bg-gray-300'}`}
                                                >
                                                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${schedules[day]?.is_available === true ? 'translate-x-5' : 'translate-x-0'}`} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* CAMPOS HORARIO */}
                                        {schedules[day]?.is_available && (
                                            <div className="grid grid-cols-3 gap-2">
                                                <div>
                                                    <label className="text-xs text-gray-500 mb-1 block">Inicio</label>
                                                    <input type="time"
                                                        value={schedules[day]?.start_time || '08:00'}
                                                        onChange={e => updateScheduleField(day, 'start_time', e.target.value)}
                                                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-teal-400" />
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 mb-1 block">Fin</label>
                                                    <input type="time"
                                                        value={schedules[day]?.end_time || '15:00'}
                                                        onChange={e => updateScheduleField(day, 'end_time', e.target.value)}
                                                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-teal-400" />
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 mb-1 block">Max pacientes</label>
                                                    <input type="number"
                                                        value={schedules[day]?.max_patients || 10}
                                                        min="1" max="50"
                                                        onChange={e => updateScheduleField(day, 'max_patients', parseInt(e.target.value))}
                                                        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-teal-400" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="flex gap-3 mt-5">
                                <button onClick={() => setScheduleModal(null)}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                                    Cancelar
                                </button>
                                <button onClick={handleSaveSchedule} disabled={actionLoading}
                                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition disabled:opacity-50">
                                    {actionLoading ? 'Guardando...' : 'Guardar Horario'}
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