import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

const ITEMS_PER_PAGE = 10

export default function Reports() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [stats, setStats] = useState(null)
    const [citas, setCitas] = useState([])
    const [filterSpecialty, setFilterSpecialty] = useState('todas')
    const [page, setPage] = useState(1)
    const [dateFrom, setDateFrom] = useState(() => {
        const d = new Date()
        d.setDate(1)
        return d.toISOString().split('T')[0]
    })
    const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0])

    useEffect(() => {
        fetchReports()
    }, [dateFrom, dateTo])

    const fetchReports = async () => {
        setLoading(true)
        try {
            const { data } = await api.get(`/reports?from=${dateFrom}&to=${dateTo}`)
            setStats(data)
            setCitas(data.citas || [])
            setPage(1)
        } catch {
        } finally {
            setLoading(false)
        }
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

    const statusConfig = {
        pendiente: { label: 'Pendiente', bg: 'bg-yellow-100 text-yellow-700' },
        confirmada: { label: 'Confirmada', bg: 'bg-green-100 text-green-700' },
        cancelada: { label: 'Cancelada', bg: 'bg-red-100 text-red-600' },
        completada: { label: 'Completada', bg: 'bg-gray-100 text-gray-600' },
    }

    const specialtyIcons = {
        'Consulta General': '🩺',
        'Dental': '🦷',
        'Nutriologia': '🥗',
    }

    const filteredCitas = filterSpecialty === 'todas'
        ? citas
        : citas.filter(c => c.specialty === filterSpecialty)

    const totalPages = Math.ceil(filteredCitas.length / ITEMS_PER_PAGE)
    const paginated = filteredCitas.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

    const formatDate = (dateStr) => {
        if (!dateStr) return ''
        const [y, m, d] = dateStr.split('T')[0].split('-')
        const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d))
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
        return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
    }

    const specialties = [...new Set(citas.map(c => c.specialty))]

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
                            <Link key={l.to} to={l.to} className={`hover:text-teal-600 transition ${l.to === '/admin/reportes' ? 'text-teal-600 font-medium' : ''}`}>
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
                <motion.div className="mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-2xl font-bold text-gray-800">Panel de Administracion — Historial</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Gestione y revise el registro completo de atenciones medicas. Filtre por especialidad para un analisis detallado.
                    </p>
                </motion.div>

                {/* FILTRO FECHAS */}
                <motion.div
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 mb-6 flex flex-wrap gap-4 items-end"
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                >
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Desde</label>
                        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Hasta</label>
                        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                    </div>
                    <button onClick={fetchReports}
                        className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition">
                        Aplicar filtro
                    </button>
                </motion.div>

                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando reportes...</div>
                ) : (
                    <>
                        {/* STATS */}
                        <motion.div
                            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        >
                            {/* TOTAL GRANDE */}
                            <div className="bg-teal-700 rounded-2xl p-5 text-white md:col-span-1">
                                <p className="text-teal-200 text-xs mb-1">Total Consultas Periodo</p>
                                <p className="text-5xl font-bold mb-1">{stats?.total || 0}</p>
                                <p className="text-teal-300 text-xs">{dateFrom} al {dateTo}</p>
                            </div>

                            {/* POR ESPECIALIDAD */}
                            {stats?.por_especialidad?.map((esp, i) => (
                                <div key={esp.specialty} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xl">{specialtyIcons[esp.specialty] || '🏥'}</span>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{esp.specialty}</p>
                                    </div>
                                    <p className="text-3xl font-bold text-gray-800 mb-2">{esp.total}</p>
                                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                                        <div className="bg-teal-500 h-1.5 rounded-full"
                                            style={{ width: `${stats.total ? (esp.total / stats.total) * 100 : 0}%` }} />
                                    </div>
                                </div>
                            ))}

                            {/* PACIENTES */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xl">👥</span>
                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Pacientes</p>
                                </div>
                                <p className="text-3xl font-bold text-gray-800 mb-2">{stats?.total_pacientes || 0}</p>
                                <p className="text-xs text-gray-400">Registrados en el sistema</p>
                            </div>
                        </motion.div>

                        {/* TABLA */}
                        <motion.div
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                        >
                            {/* FILTROS ESPECIALIDAD */}
                            <div className="px-5 py-4 border-b border-gray-50 flex gap-2 flex-wrap">
                                <button onClick={() => { setFilterSpecialty('todas'); setPage(1) }}
                                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${filterSpecialty === 'todas' ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                    Todas
                                </button>
                                {specialties.map(s => (
                                    <button key={s} onClick={() => { setFilterSpecialty(s); setPage(1) }}
                                        className={`px-4 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1 ${filterSpecialty === s ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                        {specialtyIcons[s]} {s}
                                    </button>
                                ))}
                            </div>

                            {/* HEADER TABLA */}
                            <div className="grid grid-cols-4 px-5 py-3 bg-gray-50 border-b border-gray-100">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Paciente</p>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha y Hora</p>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Especialidad</p>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</p>
                            </div>

                            {/* FILAS */}
                            {paginated.length === 0 ? (
                                <div className="text-center py-12 text-gray-400 text-sm">
                                    No hay citas en este periodo
                                </div>
                            ) : (
                                paginated.map((cita, i) => {
                                    const st = statusConfig[cita.status] || statusConfig.pendiente
                                    return (
                                        <div key={cita.id}
                                            className={`grid grid-cols-4 px-5 py-4 items-center ${i !== paginated.length - 1 ? 'border-b border-gray-50' : ''}`}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                                                    {cita.patient_name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{cita.patient_name}</p>
                                                    <p className="text-xs text-gray-400">{cita.patient_email}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-700">{formatDate(cita.date)}</p>
                                                <p className="text-xs text-gray-400">{cita.time?.slice(0, 5)}</p>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span>{specialtyIcons[cita.specialty] || '🏥'}</span>
                                                <span className="text-sm text-gray-600">{cita.specialty}</span>
                                            </div>
                                            <span className={`text-xs font-medium px-3 py-1 rounded-full w-fit ${st.bg}`}>
                                                {st.label}
                                            </span>
                                        </div>
                                    )
                                })
                            )}

                            {/* PAGINACION */}
                            {totalPages > 1 && (
                                <div className="px-5 py-4 border-t border-gray-50 flex items-center justify-between">
                                    <p className="text-xs text-gray-400">
                                        Mostrando {((page - 1) * ITEMS_PER_PAGE) + 1} a {Math.min(page * ITEMS_PER_PAGE, filteredCitas.length)} de {filteredCitas.length} citas
                                    </p>
                                    <div className="flex gap-1">
                                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                            className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 disabled:opacity-40 transition">
                                            ‹
                                        </button>
                                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                                            <button key={p} onClick={() => setPage(p)}
                                                className={`w-8 h-8 rounded-lg text-sm transition ${page === p ? 'bg-teal-600 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                                {p}
                                            </button>
                                        ))}
                                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                            className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 disabled:opacity-40 transition">
                                            ›
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </div>

            <footer className="text-center text-gray-400 text-xs py-6 mt-4">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}