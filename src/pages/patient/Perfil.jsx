import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'
import api from '../../services/api'

export default function Perfil() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({
        name: '', phone: '', birth_date: '',
        curp: '', peso: '', estatura: '',
        numero_expediente: '', direccion: ''
    })
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')
    const [expedienteMode, setExpedienteMode] = useState('escribir')

    useEffect(() => {
        api.get(`/users/${user?.id}`).then(r => {
            const d = r.data
            setForm({
                name: d.name || '',
                phone: d.phone || '',
                birth_date: d.birth_date?.slice(0, 10) || '',
                curp: d.curp || '',
                peso: d.peso || '',
                estatura: d.estatura || '',
                numero_expediente: d.numero_expediente || '',
                direccion: d.direccion || '',
            })
            if (d.numero_expediente === 'NO_APLICA') setExpedienteMode('no_aplica')
            else if (d.numero_expediente === 'PREGUNTAR_ENFERMERA') setExpedienteMode('preguntar')
            else if (d.numero_expediente) setExpedienteMode('escribir')
        }).catch(() => { }).finally(() => setFetching(false))
    }, [user])

    const calcularIMC = () => {
        const peso = parseFloat(form.peso)
        const estatura = parseFloat(form.estatura)
        if (!peso || !estatura || estatura <= 0) return null
        return peso / (estatura * estatura)
    }

    const getIMCInfo = (imc) => {
        if (!imc) return null
        if (imc < 18.5) return { label: 'Bajo peso', color: 'bg-blue-100 text-blue-700', emoji: '📉' }
        if (imc < 25) return { label: 'Peso normal', color: 'bg-green-100 text-green-700', emoji: '✅' }
        if (imc < 30) return { label: 'Sobrepeso', color: 'bg-yellow-100 text-yellow-700', emoji: '⚠️' }
        return { label: 'Obesidad', color: 'bg-red-100 text-red-700', emoji: '🔴' }
    }

    const handleExpedienteMode = (mode) => {
        setExpedienteMode(mode)
        if (mode === 'no_aplica') setForm(f => ({ ...f, numero_expediente: 'NO_APLICA' }))
        else if (mode === 'preguntar') setForm(f => ({ ...f, numero_expediente: 'PREGUNTAR_ENFERMERA' }))
        else setForm(f => ({ ...f, numero_expediente: '' }))
    }

    const handleSubmit = async e => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess('')
        try {
            await api.put(`/users/${user?.id}`, form)
            setSuccess('Perfil actualizado correctamente.')
        } catch (err) {
            setError(err.response?.data?.message || 'Error al actualizar perfil.')
        } finally {
            setLoading(false)
        }
    }

    const imc = calcularIMC()
    const imcInfo = getIMCInfo(imc)

    if (fetching) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400 text-sm">Cargando...</div>

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <img src="/logo.png" alt="MedLink" className="h-10 w-10 object-contain" />
                        <span className="text-teal-600 font-extrabold text-2xl tracking-tight">MedLink</span>
                    </div>
                    <Link to="/patient/configuracion" className="text-sm text-teal-600 hover:underline flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        Configuracion
                    </Link>
                </div>
            </nav>

            <div className="max-w-2xl mx-auto px-4 py-10">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

                    <h1 className="text-2xl font-bold text-gray-800 mb-1">Mi Perfil</h1>
                    <p className="text-gray-500 text-sm mb-6">Mantén tu información actualizada para una mejor atención</p>

                    <div className="flex justify-center mb-6">
                        <div className="w-20 h-20 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-3xl">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                    </div>

                    {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}
                    {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 mb-4">{success}</div>}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* DATOS PERSONALES */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
                            <p className="font-semibold text-gray-700 text-sm">Datos personales</p>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Nombre completo</label>
                                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Correo electronico</label>
                                <input type="email" value={user?.email} disabled
                                    className="w-full border border-gray-100 rounded-xl px-3 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
                                <p className="text-xs text-gray-400 mt-1">El correo no se puede modificar</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Telefono</label>
                                    <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                                        placeholder="+52 55 1234 5678"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Fecha de nacimiento</label>
                                    <input type="date" value={form.birth_date} onChange={e => setForm({ ...form, birth_date: e.target.value })}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">CURP</label>
                                <input type="text" value={form.curp} onChange={e => setForm({ ...form, curp: e.target.value.toUpperCase() })}
                                    placeholder="XXXX000000XXXXXXXX00" maxLength={18}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition font-mono tracking-wider" />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Direccion</label>
                                <input type="text" value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })}
                                    placeholder="Calle, colonia, municipio, estado"
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                            </div>
                        </div>

                        {/* EXPEDIENTE */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
                            <p className="font-semibold text-gray-700 text-sm">Numero de expediente</p>
                            <p className="text-xs text-gray-400">Si tienes expediente en este centro de salud, ingrésalo aquí.</p>

                            <div className="flex gap-2 flex-wrap">
                                {[
                                    { id: 'escribir', label: 'Lo se y lo escribo' },
                                    { id: 'no_aplica', label: 'No tengo / No aplica' },
                                    { id: 'preguntar', label: 'Preguntar a la enfermera' },
                                ].map(opt => (
                                    <button key={opt.id} type="button" onClick={() => handleExpedienteMode(opt.id)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${expedienteMode === opt.id ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'}`}>
                                        {opt.label}
                                    </button>
                                ))}
                            </div>

                            {expedienteMode === 'escribir' && (
                                <input type="text" value={form.numero_expediente} onChange={e => setForm({ ...form, numero_expediente: e.target.value })}
                                    placeholder="Ej: EXP-00123"
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                            )}
                            {expedienteMode === 'no_aplica' && (
                                <div className="bg-gray-50 rounded-xl px-4 py-3 text-xs text-gray-500">No tienes expediente registrado en este centro.</div>
                            )}
                            {expedienteMode === 'preguntar' && (
                                <div className="bg-teal-50 rounded-xl px-4 py-3 text-xs text-teal-700">Se notificara a la enfermera que necesitas que te asignen tu numero de expediente.</div>
                            )}
                        </div>

                        {/* IMC */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
                            <p className="font-semibold text-gray-700 text-sm">Medidas corporales</p>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Peso (kg)</label>
                                    <input type="number" value={form.peso} onChange={e => setForm({ ...form, peso: e.target.value })}
                                        placeholder="Ej: 65.5" step="0.1" min="1" max="300"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Estatura (m)</label>
                                    <input type="number" value={form.estatura} onChange={e => setForm({ ...form, estatura: e.target.value })}
                                        placeholder="Ej: 1.65" step="0.01" min="0.5" max="2.5"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-400 transition" />
                                </div>
                            </div>

                            {imc && imcInfo && (
                                <motion.div
                                    className={`rounded-xl px-4 py-3 flex items-center justify-between ${imcInfo.color}`}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                >
                                    <div>
                                        <p className="text-xs font-medium mb-0.5">Indice de Masa Corporal (IMC)</p>
                                        <p className="text-2xl font-bold">{imc.toFixed(1)}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-2xl">{imcInfo.emoji}</span>
                                        <p className="text-xs font-semibold mt-1">{imcInfo.label}</p>
                                    </div>
                                </motion.div>
                            )}

                            {(!form.peso || !form.estatura) && (
                                <p className="text-xs text-gray-400">Ingresa tu peso y estatura para calcular tu IMC automaticamente.</p>
                            )}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Link to="/patient/configuracion"
                                className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl text-sm font-medium text-center hover:bg-gray-50 transition">
                                Regresar
                            </Link>
                            <button type="submit" disabled={loading}
                                className="flex-1 bg-teal-700 text-white py-3 rounded-xl text-sm font-semibold hover:bg-teal-800 transition disabled:opacity-60">
                                {loading ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>

            <footer className="text-center text-gray-400 text-xs py-6">
                2026 MedLink. Centro de Salud Landa de Matamoros.
            </footer>
        </div>
    )
}