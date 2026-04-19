import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'

export default function ManageCampaigns() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [campaigns, setCampaigns] = useState([])
    const [loading, setLoading] = useState(true)
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const [modal, setModal] = useState(null)
    const [actionLoading, setActionLoading] = useState(false)
    const [error, setError] = useState('')
    const [form, setForm] = useState({
        title: '', description: '', start_date: '', end_date: '', type: 'mes'
    })

    useEffect(() => {
        fetchCampaigns()
    }, [])

    const fetchCampaigns = async () => {
        setLoading(true)
        try {
            const { data } = await api.get('/campaigns')
            setCampaigns(data)
        } catch {
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!form.title.trim() || !form.description.trim() || !form.start_date || !form.end_date) {
            setError('Todos los campos son obligatorios.')
            return
        }
        setActionLoading(true)
        setError('')
        try {
            if (modal.type === 'create') {
                await api.post('/campaigns', form)
            } else {
                await api.put(`/campaigns/${modal.campaign.id}`, form)
            }
            setModal(null)
            setForm({ title: '', description: '', start_date: '', end_date: '', type: 'mes' })
            fetchCampaigns()
        } catch (err) {
            setError(err.response?.data?.message || 'Error al guardar campaña.')
        } finally {
            setActionLoading(false)
        }
    }

    const handleDelete = async () => {
        setActionLoading(true)
        try {
            await api.delete(`/campaigns/${modal.campaign.id}`)
            setModal(null)
            fetchCampaigns()
        } catch (err) {
            setError(err.response?.data?.message || 'Error al eliminar campaña.')
        } finally {
            setActionLoading(false)
        }
    }

    const openEdit = (campaign) => {
        setForm({
            title: campaign.title,
            description: campaign.description,
            start_date: campaign.start_date?.slice(0, 10),
            end_date: campaign.end_date?.slice(0, 10),
            type: campaign.type || 'mes',
        })
        setModal({ type: 'edit', campaign })
        setError('')
    }

    const openCreate = () => {
        setForm({ title: '', description: '', start_date: '', end_date: '', type: 'mes' })
        setModal({ type: 'create' })
        setError('')
    }

    const getStatus = (campaign) => {
        const today = new Date()
        const start = new Date(campaign.start_date)
        const end = new Date(campaign.end_date)
        if (today < start) return { label: 'Proxima', bg: 'bg-blue-100', text: 'text-blue-700' }
        if (today > end) return { label: 'Expirada', bg: 'bg-gray-100', text: 'text-gray-500' }
        return { label: 'Activa', bg: 'bg-green-100', text: 'text-green-700' }
    }

    const typeConfig = {
        mes: { label: 'Mensual', bg: 'bg-blue-100', text: 'text-blue-600' },
        semana: { label: 'Semanal', bg: 'bg-yellow-100', text: 'text-yellow-600' },
        dia: { label: 'Dia especial', bg: 'bg-teal-100', text: 'text-teal-600' },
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
                            <Link key={l.to} to={l.to} className={`hover:text-teal-600 transition ${l.to === '/admin/campanas' ? 'text-teal-600 font-medium' : ''}`}>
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
                        <h1 className="text-2xl font-bold text-gray-800">Campañas de Salud</h1>
                        <p className="text-gray-500 text-sm mt-1">Crea y administra campañas para los pacientes</p>
                    </div>
                    <button onClick={openCreate}
                        className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition">
                        + Nueva Campaña
                    </button>
                </motion.div>

                {/* LISTA */}
                {loading ? (
                    <div className="text-center py-16 text-gray-400 text-sm">Cargando campañas...</div>
                ) : campaigns.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                        <span className="text-4xl mb-4 block">📋</span>
                        <p className="text-gray-500 font-medium mb-1">No hay campañas registradas</p>
                        <p className="text-gray-400 text-sm mb-5">Crea la primera campaña de salud</p>
                        <button onClick={openCreate}
                            className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition">
                            + Nueva Campaña
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {campaigns.map((campaign, i) => {
                            const status = getStatus(campaign)
                            const tc = typeConfig[campaign.type] || typeConfig.mes
                            return (
                                <motion.div key={campaign.id}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                                    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.05 }}>
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-xl shrink-0">
                                            📢
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800 text-sm">{campaign.title}</p>
                                            <p className="text-gray-400 text-xs mt-0.5 max-w-md">{campaign.description}</p>
                                            <p className="text-gray-400 text-xs mt-1">
                                                {new Date(campaign.start_date).toLocaleDateString('es-MX')} — {new Date(campaign.end_date).toLocaleDateString('es-MX')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                        <span className={`text-xs font-medium px-3 py-1 rounded-full ${status.bg} ${status.text}`}>
                                            {status.label}
                                        </span>
                                        <span className={`text-xs font-medium px-3 py-1 rounded-full ${tc.bg} ${tc.text}`}>
                                            {tc.label}
                                        </span>
                                        <button onClick={() => openEdit(campaign)}
                                            className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700 transition">
                                            Editar
                                        </button>
                                        <button onClick={() => { setModal({ type: 'delete', campaign }); setError('') }}
                                            className="text-xs bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600 transition">
                                            Eliminar
                                        </button>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* MODAL CREAR / EDITAR */}
            <AnimatePresence>
                {(modal?.type === 'create' || modal?.type === 'edit') && (
                    <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                            <h2 className="text-lg font-bold text-gray-800 mb-4">
                                {modal.type === 'create' ? 'Nueva Campaña' : 'Editar Campaña'}
                            </h2>

                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Titulo</label>
                                    <input type="text" value={form.title}
                                        onChange={e => setForm({ ...form, title: e.target.value })}
                                        placeholder="Ej: Campana de vacunacion"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Descripcion</label>
                                    <textarea value={form.description}
                                        onChange={e => setForm({ ...form, description: e.target.value })}
                                        rows={3}
                                        placeholder="Describe la campana..."
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition resize-none" />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">Fecha de inicio</label>
                                        <input type="date" value={form.start_date}
                                            onChange={e => setForm({ ...form, start_date: e.target.value })}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">Fecha de fin</label>
                                        <input type="date" value={form.end_date}
                                            onChange={e => setForm({ ...form, end_date: e.target.value })}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
                                    <select value={form.type}
                                        onChange={e => setForm({ ...form, type: e.target.value })}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-400 transition">
                                        <option value="mes">Mensual</option>
                                        <option value="semana">Semanal</option>
                                        <option value="dia">Dia especial</option>
                                    </select>
                                </div>

                                {modal.type === 'create' && (
                                    <div className="bg-teal-50 rounded-xl px-4 py-3">
                                        <p className="text-xs text-teal-700">
                                            Se enviara una notificacion por correo a todos los pacientes registrados avisando de esta nueva campaña.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 mt-5">
                                <button onClick={() => setModal(null)}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                                    Cancelar
                                </button>
                                <button onClick={handleSave} disabled={actionLoading}
                                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700 transition disabled:opacity-50">
                                    {actionLoading ? 'Guardando...' : modal.type === 'create' ? 'Crear y Notificar' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* MODAL ELIMINAR */}
            <AnimatePresence>
                {modal?.type === 'delete' && (
                    <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6"
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                            <h2 className="text-lg font-bold text-gray-800 mb-2">Eliminar campaña</h2>
                            <p className="text-gray-500 text-sm mb-5">
                                ¿Seguro que deseas eliminar <span className="font-medium text-gray-700">"{modal.campaign.title}"</span>? Esta accion no se puede deshacer.
                            </p>
                            <div className="flex gap-3">
                                <button onClick={() => setModal(null)}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                                    Cancelar
                                </button>
                                <button onClick={handleDelete} disabled={actionLoading}
                                    className="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 transition disabled:opacity-50">
                                    {actionLoading ? 'Eliminando...' : 'Eliminar'}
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