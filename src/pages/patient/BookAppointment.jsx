import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function BookAppointment() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [step, setStep] = useState(1)
    const [specialties, setSpecialties] = useState([])
    const [selectedSpecialty, setSelectedSpecialty] = useState(null)
    const [selectedDate, setSelectedDate] = useState(null)
    const [selectedTime, setSelectedTime] = useState(null)
    const [availableSlots, setAvailableSlots] = useState([])
    const [loadingSlots, setLoadingSlots] = useState(false)
    const [noService, setNoService] = useState(false)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')
    const [condiciones, setCondiciones] = useState([])
    const [otraCondicion, setOtraCondicion] = useState('')
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        api.get('/doctors/specialties').then(r => setSpecialties(r.data)).catch(() => { })
    }, [])

    useEffect(() => {
        if (selectedSpecialty && selectedDate) fetchSlots()
    }, [selectedSpecialty, selectedDate])

    const fetchSlots = async () => {
        setLoadingSlots(true)
        setNoService(false)
        setAvailableSlots([])
        setSelectedTime(null)
        try {
            const dateStr = formatDate(selectedDate)
            const res = await api.get(`/appointments/availability?specialty_id=${selectedSpecialty.id}&date=${dateStr}`)
            if (res.data.slots && res.data.slots.length === 0) setNoService(true)
            else setAvailableSlots(res.data.slots || [])
        } catch (err) {
            if (err.response?.status === 400) setNoService(true)
        } finally {
            setLoadingSlots(false)
        }
    }

    const formatDate = (date) => {
        const y = date.getFullYear()
        const m = String(date.getMonth() + 1).padStart(2, '0')
        const d = String(date.getDate()).padStart(2, '0')
        return `${y}-${m}-${d}`
    }

    const formatDateDisplay = (date) => {
        if (!date) return ''
        const days = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado']
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
        return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}. ${date.getFullYear()}`
    }

    const getDaysInMonth = (date) => {
        const year = date.getFullYear()
        const month = date.getMonth()
        const firstDay = new Date(year, month, 1).getDay()
        const daysInMonth = new Date(year, month + 1, 0).getDate()
        return { firstDay, daysInMonth }
    }

    // ← toggleCondicion AQUI AFUERA de handleConfirm
    const toggleCondicion = (id) => {
        setCondiciones(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        )
    }

    const handleConfirm = async () => {
        if (!selectedDate || !selectedTime) return
        setLoading(true)
        setError('')
        try {
            const notasCondiciones = condiciones.length > 0
                ? condiciones.map(c => {
                    if (c === 'otra') return otraCondicion || 'Otra condicion'
                    if (c === 'embarazada') return 'Embarazada'
                    if (c === 'hipertension') return 'Hipertension'
                    if (c === 'diabetes') return 'Diabetes'
                    return c
                }).join(', ')
                : null

            await api.post('/appointments', {
                specialty_id: selectedSpecialty.id,
                date: formatDate(selectedDate),
                time: selectedTime,
                notes: notasCondiciones,
            })
            setSuccess(true)
        } catch (err) {
            setError(err.response?.data?.message || 'Error al agendar cita')
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const morningSlots = availableSlots.filter(s => parseInt(s.split(':')[0]) < 12)
    const afternoonSlots = availableSlots.filter(s => parseInt(s.split(':')[0]) >= 12)

    const specialtyIcons = {
        'Consulta General': '🩺',
        'Dental': '🦷',
        'Nutriologia': '🥗',
    }

    const { firstDay, daysInMonth } = getDaysInMonth(currentMonth)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <motion.div
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 max-w-sm w-full text-center"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-green-600 text-3xl">✓</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Cita agendada</h2>
                    <p className="text-gray-500 text-sm mb-2">Tu cita fue registrada exitosamente.</p>
                    <p className="text-gray-600 text-sm font-medium mb-1">{selectedSpecialty?.name}</p>
                    <p className="text-gray-600 text-sm mb-1">{formatDateDisplay(selectedDate)}</p>
                    <p className="text-gray-600 text-sm mb-6">{selectedTime?.slice(0, 5)}</p>
                    <p className="text-xs text-gray-400 mb-6">Recibiras una confirmacion cuando la enfermera confirme tu cita.</p>
                    <div className="flex gap-3">
                        <Link to="/patient/historial" className="flex-1 border border-teal-600 text-teal-600 py-2.5 rounded-xl text-sm font-medium text-center hover:bg-teal-50 transition">
                            Ver mis citas
                        </Link>
                        <Link to="/patient" className="flex-1 bg-teal-700 text-white py-2.5 rounded-xl text-sm font-medium text-center hover:bg-teal-800 transition">
                            Inicio
                        </Link>
                    </div>
                </motion.div>
            </div>
        )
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
                        <button onClick={() => setProfileOpen(!profileOpen)}
                            className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm hover:bg-teal-700 transition">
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
                        <Link to="/patient/configuracion" className="text-gray-700 text-base font-medium" onClick={() => setMenuOpen(false)}>Configuracion</Link>
                        <hr className="border-gray-100" />
                        <button onClick={handleLogout} className="text-left text-red-500 text-sm font-medium">Cerrar sesion</button>
                    </div>
                )}
            </nav>

            {/* HERO */}
            <div className="bg-teal-800 px-6 py-10 md:py-14">
                <div className="max-w-6xl mx-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Reserva tu consulta medica</h1>
                        <p className="text-teal-200 text-sm md:text-base max-w-md">
                            Accede a la mejor atencion profesional en solo unos pasos. Tu bienestar es nuestra prioridad.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* STEPS */}
            <div className="max-w-6xl mx-auto px-4 py-6">
                <div className="flex items-center gap-4 mb-8">
                    <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 1 ? 'bg-teal-600 text-white' : 'bg-gray-200 text-gray-500'}`}>1</div>
                        <span className={`text-sm font-medium ${step >= 1 ? 'text-teal-600' : 'text-gray-400'}`}>Especialidad</span>
                    </div>
                    <div className={`flex-1 h-0.5 ${step >= 2 ? 'bg-teal-600' : 'bg-gray-200'}`}></div>
                    <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 2 ? 'bg-teal-600 text-white' : 'bg-gray-200 text-gray-500'}`}>2</div>
                        <span className={`text-sm font-medium ${step >= 2 ? 'text-teal-600' : 'text-gray-400'}`}>Fecha y Hora</span>
                    </div>
                </div>

                {/* STEP 1 */}
                {step === 1 && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
                        <h2 className="text-lg font-bold text-gray-800 mb-4">Selecciona la Especialidad</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {specialties.map(s => (
                                <motion.button
                                    key={s.id}
                                    onClick={() => { setSelectedSpecialty(s); setStep(2); setSelectedDate(null); setSelectedTime(null) }}
                                    className="bg-white rounded-2xl p-5 shadow-sm border-2 border-gray-100 hover:border-teal-400 hover:shadow-md transition text-left"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <span className="text-3xl mb-3 block">{specialtyIcons[s.name] || '+'}</span>
                                    <p className="font-semibold text-gray-800">{s.name}</p>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* STEP 2 */}
                {step === 2 && (
                    <motion.div
                        className="flex flex-col md:flex-row gap-6"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        {/* RESUMEN */}
                        <div className="md:w-64 shrink-0">
                            <div className="bg-teal-800 rounded-2xl p-5 text-white sticky top-24">
                                <p className="font-semibold text-base mb-4">Resumen de Seleccion</p>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <p className="text-teal-300 text-xs mb-1">Especialidad</p>
                                        <p className="font-medium">{selectedSpecialty?.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-teal-300 text-xs mb-1">Fecha seleccionada</p>
                                        <p className="font-medium">{selectedDate ? formatDateDisplay(selectedDate) : 'Sin seleccionar'}</p>
                                    </div>
                                    <div>
                                        <p className="text-teal-300 text-xs mb-1">Hora seleccionada</p>
                                        <p className="font-medium">{selectedTime ? selectedTime.slice(0, 5) : 'Sin seleccionar'}</p>
                                    </div>
                                </div>

                                {/* CONDICIONES DE SALUD */}
                                <div className="mt-4 border-t border-teal-700 pt-4">
                                    <p className="text-teal-300 text-xs mb-3 font-medium">¿Tienes alguna de estas condiciones?</p>
                                    <div className="space-y-2">
                                        {[
                                            { id: 'embarazada', label: 'Embarazada' },
                                            { id: 'hipertension', label: 'Hipertension' },
                                            { id: 'diabetes', label: 'Diabetes' },
                                            { id: 'otra', label: 'Otra condicion' },
                                        ].map(cond => (
                                            <div
                                                key={cond.id}
                                                onClick={() => toggleCondicion(cond.id)}
                                                className="flex items-center gap-2 cursor-pointer select-none"
                                            >
                                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition ${condiciones.includes(cond.id)
                                                    ? 'bg-teal-400 border-teal-400'
                                                    : 'border-teal-500 bg-teal-900'
                                                    }`}>
                                                    {condiciones.includes(cond.id) && (
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                                                            <polyline points="20 6 9 17 4 12" />
                                                        </svg>
                                                    )}
                                                </div>
                                                <span className="text-white text-xs">{cond.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {condiciones.includes('otra') && (
                                        <input
                                            type="text"
                                            value={otraCondicion}
                                            onChange={e => setOtraCondicion(e.target.value)}
                                            placeholder="Describe tu condicion..."
                                            className="w-full mt-2 px-3 py-2 rounded-xl text-xs bg-teal-900 border border-teal-600 text-white placeholder-teal-400 outline-none focus:border-teal-300"
                                        />
                                    )}
                                </div>

                                {error && (
                                    <div className="bg-red-500 bg-opacity-30 rounded-xl px-3 py-2 mt-4 text-xs text-red-200">{error}</div>
                                )}

                                <button
                                    onClick={handleConfirm}
                                    disabled={!selectedDate || !selectedTime || loading}
                                    className="w-full mt-5 bg-white text-teal-700 py-2.5 rounded-xl font-semibold text-sm hover:bg-teal-50 transition disabled:opacity-40"
                                >
                                    {loading ? 'Agendando...' : 'Confirmar Cita'}
                                </button>
                                <button onClick={() => setStep(1)} className="w-full mt-2 text-teal-300 text-xs hover:text-white transition">
                                    Cambiar especialidad
                                </button>
                            </div>
                        </div>

                        {/* CALENDARIO Y HORARIOS */}
                        <div className="flex-1">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-semibold text-gray-800">Seleccionar Fecha</h3>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                                            className="text-gray-400 hover:text-teal-600 transition text-lg font-bold">‹</button>
                                        <span className="text-sm font-medium text-gray-700">
                                            {currentMonth.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}
                                        </span>
                                        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                                            className="text-gray-400 hover:text-teal-600 transition text-lg font-bold">›</button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-7 gap-1 mb-2">
                                    {['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'].map(d => (
                                        <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7 gap-1">
                                    {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
                                    {Array(daysInMonth).fill(null).map((_, i) => {
                                        const day = i + 1
                                        const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
                                        const isPast = date < today
                                        const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString()
                                        const isToday = date.toDateString() === today.toDateString()
                                        return (
                                            <button
                                                key={day}
                                                onClick={() => !isPast && setSelectedDate(date)}
                                                disabled={isPast}
                                                className={`
                                                    aspect-square rounded-xl text-sm font-medium transition flex items-center justify-center
                                                    ${isSelected ? 'bg-teal-600 text-white' : ''}
                                                    ${isToday && !isSelected ? 'border-2 border-teal-400 text-teal-600' : ''}
                                                    ${!isSelected && !isToday && !isPast ? 'hover:bg-teal-50 text-gray-700' : ''}
                                                    ${isPast ? 'text-gray-300 cursor-not-allowed' : ''}
                                                `}
                                            >
                                                {day}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* HORARIOS */}
                            {selectedDate && (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                                    {loadingSlots ? (
                                        <div className="text-center py-8 text-gray-400 text-sm">Cargando horarios...</div>
                                    ) : noService ? (
                                        <div className="text-center py-8">
                                            <p className="text-red-500 font-medium text-sm">No hay servicio de {selectedSpecialty?.name} este dia</p>
                                            <p className="text-gray-400 text-xs mt-1">Selecciona otra fecha</p>
                                        </div>
                                    ) : (
                                        <>
                                            {morningSlots.length > 0 && (
                                                <div className="mb-5">
                                                    <p className="text-sm font-medium text-gray-600 mb-3">Manana</p>
                                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                                                        {morningSlots.map(slot => (
                                                            <button key={slot} onClick={() => setSelectedTime(slot)}
                                                                className={`py-2 rounded-xl text-xs font-medium transition ${selectedTime === slot ? 'bg-teal-600 text-white' : 'bg-gray-50 text-gray-700 hover:bg-teal-50 hover:text-teal-600 border border-gray-200'}`}>
                                                                {slot.slice(0, 5)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {afternoonSlots.length > 0 && (
                                                <div>
                                                    <p className="text-sm font-medium text-gray-600 mb-3">Tarde</p>
                                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                                                        {afternoonSlots.map(slot => (
                                                            <button key={slot} onClick={() => setSelectedTime(slot)}
                                                                className={`py-2 rounded-xl text-xs font-medium transition ${selectedTime === slot ? 'bg-teal-600 text-white' : 'bg-gray-50 text-gray-700 hover:bg-teal-50 hover:text-teal-600 border border-gray-200'}`}>
                                                                {slot.slice(0, 5)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {morningSlots.length === 0 && afternoonSlots.length === 0 && (
                                                <div className="text-center py-8">
                                                    <p className="text-gray-500 font-medium text-sm">No hay horarios disponibles este dia</p>
                                                    <p className="text-gray-400 text-xs mt-1">Selecciona otra fecha</p>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-8">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}