import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './login.css'

const API = import.meta.env.VITE_API_URL

export default function Login({ onLogin }) {
  const [mode, setMode] = useState(null)
  const [form, setForm] = useState({ email: '', password: '', nombre: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  async function handleEntrar() {
    setError('')

    if (mode === 'register') {
      if (!form.nombre.trim()) return setError('El nombre es obligatorio')
      if (!form.email.includes('@') || !form.email.includes('.')) return setError('El email no es válido')
      if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres')
    }
    if (mode === 'login') {
      if (!form.email.includes('@')) return setError('El email no es válido')
      if (!form.password) return setError('La contraseña es obligatoria')
    }

    setCargando(true)
    try {
      const url = mode === 'register'
        ? `${API}/api/auth/register`
        : `${API}/api/auth/login`

      const body = mode === 'register'
        ? { nombre: form.nombre, email: form.email, password: form.password }
        : { email: form.email, password: form.password }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Error al procesar')
        setCargando(false)
        return
      }

      onLogin(data)
      navigate('/home')
    } catch (err) {
      setError('No se pudo conectar al servidor')
    }
    setCargando(false)
  }

  if (mode === null) {
    return (
      <div className="login-screen">
        <img src="/img/fondoiniciarsesion.png" alt="fondo" className="bg-img" />
        <div className="login-content">
          <div className="login-top">
            <img src="/img/logo.png" alt="Pancita" className="logo-img" />
            <p className="pancita-subtitle">
              Tu compañero para alimentarte <br />
              mejor cada día
            </p>
          </div>
          <div className="login-mascot">
            <img src="/img/iniciarsesion.png" alt="Pancita" className="mascot-img" />
          </div>
          <div className="login-buttons">
            <button className="btn-primary" onClick={() => setMode('login')}>
              <img src="/img/iconoiniciarsesion.png" alt="" className="btn-icon" />
              Iniciar sesión
            </button>
            <button className="btn-secondary" onClick={() => setMode('register')}>
              <img src="/img/iconocrearcuenta.png" alt="" className="btn-icon-green" />
              Crear cuenta
            </button>
            <div className="security-note">
              <img src="/img/iconoseguridad.png" alt="" className="security-icon" />
              <span>Tu información está segura con nosotros</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="login-screen">
      <img src="/img/fondoiniciarsesion.png" alt="fondo" className="bg-img" />
      <div className="login-content form-mode">
        <div className="login-top">
          <img src="/img/logo.png" alt="Pancita" className="logo-img" />
        </div>
        <div className="form-card">
          <h2 className="form-title">
            {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
          </h2>
          {mode === 'register' && (
            <input className="input-field" type="text" name="nombre"
              placeholder="Tu nombre" value={form.nombre} onChange={handleChange} />
          )}
          <input className="input-field" type="email" name="email"
            placeholder="Correo electrónico" value={form.email} onChange={handleChange} />
          <input className="input-field" type="password" name="password"
            placeholder="Contraseña" value={form.password} onChange={handleChange} />
          {error && <p className="login-error">{error}</p>}
          <button className="btn-primary" onClick={handleEntrar} disabled={cargando}>
            {cargando ? 'Cargando...' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
          <button className="btn-link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? '¿No tenés cuenta? Crear una' : '¿Ya tenés cuenta? Iniciá sesión'}
          </button>
          <button className="btn-link gray" onClick={() => setMode(null)}>
            <img src="/img/atras.png" alt="volver" style={{ width: '18px', height: '18px', objectFit: 'contain', verticalAlign: 'middle', marginRight: '4px', position: 'relative', top: '-1px' }} />
            Volver
          </button>
        </div>
      </div>
    </div>
  )
}