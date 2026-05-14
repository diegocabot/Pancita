import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import Login from './pages/login'
import Home from './pages/home'
import Diario from './pages/diario'
import Personalizacion from './pages/personalizacion'
import Perfil from './pages/perfil'
import { calcularMetas } from './utils/calcularMetas'

const API = import.meta.env.VITE_API_URL

function getHoy() { return new Date().toDateString() }
function getLunes() {
  const hoy = new Date()
  const dia = hoy.getDay()
  const lunes = new Date(hoy)
  lunes.setDate(hoy.getDate() - ((dia + 6) % 7))
  return lunes.toDateString()
}

const STATS_VACIO = { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }

function RutaProtegida({ children }) {
  const token = localStorage.getItem('pancita_token')
  if (!token) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('pancita_token') || null)
  const [diaStats, setDiaStats] = useState({ ...STATS_VACIO })
  const [semanaStats, setSemanaStats] = useState({ ...STATS_VACIO })
  const [estrellas, setEstrellas] = useState(0)
  const [comprados, setComprados] = useState([])
  const [equipado, setEquipado] = useState({})
  const [perfil, setPerfil] = useState(null)
  const [metas, setMetas] = useState(calcularMetas(null))
  const [recientes, setRecientes] = useState([])
  const [favoritos, setFavoritos] = useState([])
  const [customizados, setCustomizados] = useState([])
  const saveTimeout = useRef(null)

  useEffect(() => {
    if (!token) return
    fetch(`${API}/api/usuario/datos`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          localStorage.removeItem('pancita_token')
          setToken(null)
          return
        }
        const hoy = getHoy()
        const lunes = getLunes()

        setDiaStats(data.diaStats?.fecha === hoy ? {
          calorias: data.diaStats.calorias || 0,
          proteinas: data.diaStats.proteinas || 0,
          carbohidratos: data.diaStats.carbohidratos || 0,
          grasas: data.diaStats.grasas || 0,
        } : { ...STATS_VACIO })

        setSemanaStats(data.semanaStats?.inicio === lunes ? {
          calorias: data.semanaStats.calorias || 0,
          proteinas: data.semanaStats.proteinas || 0,
          carbohidratos: data.semanaStats.carbohidratos || 0,
          grasas: data.semanaStats.grasas || 0,
        } : { ...STATS_VACIO })

        setEstrellas(data.estrellas || 0)
        setComprados(data.comprados || [])
        setEquipado(data.equipado || {})
        setRecientes(data.recientes || [])
        setFavoritos(data.favoritos || [])
        setCustomizados(data.customizados || [])

        const perfilCompleto = {
          ...(data.perfil || {}),
          nombre: data.perfil?.nombre || data.nombre || '',
        }
        setPerfil(perfilCompleto)
        setMetas(calcularMetas(perfilCompleto))
      })
      .catch(() => {
        localStorage.removeItem('pancita_token')
        setToken(null)
      })
  }, [token])

  function guardarEnAtlas(nuevoDia, nuevaSemana, nuevasEstrellas, nuevosComprados, nuevoEquipado, nuevoPerfil, nuevosRecientes, nuevosFavoritos, nuevosCustomizados) {
    if (!token) return
    if (saveTimeout.current) clearTimeout(saveTimeout.current)
    saveTimeout.current = setTimeout(() => {
      fetch(`${API}/api/usuario/guardar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          diaStats: { ...nuevoDia, fecha: getHoy() },
          semanaStats: { ...nuevaSemana, inicio: getLunes() },
          estrellas: nuevasEstrellas,
          comprados: nuevosComprados,
          equipado: nuevoEquipado,
          perfil: nuevoPerfil,
          recientes: nuevosRecientes ?? recientes,
          favoritos: nuevosFavoritos ?? favoritos,
          customizados: nuevosCustomizados ?? customizados,
        })
      }).catch(console.error)
    }, 1000)
  }

  function handleLogin(data) {
    localStorage.setItem('pancita_token', data.token)
    setToken(data.token)
  }

  function comerAlimento(alimento) {
    const delta = {
      calorias: alimento.kcal || 0,
      proteinas: alimento.proteinas || 0,
      carbohidratos: alimento.carbohidratos || 0,
      grasas: alimento.grasas || 0,
    }

    const nuevoDia = {
      calorias: diaStats.calorias + delta.calorias,
      proteinas: diaStats.proteinas + delta.proteinas,
      carbohidratos: diaStats.carbohidratos + delta.carbohidratos,
      grasas: diaStats.grasas + delta.grasas,
    }

    const nuevaSemana = {
      calorias: semanaStats.calorias + delta.calorias,
      proteinas: semanaStats.proteinas + delta.proteinas,
      carbohidratos: semanaStats.carbohidratos + delta.carbohidratos,
      grasas: semanaStats.grasas + delta.grasas,
    }

    const nuevasEstrellas = estrellas + 15

    const nuevosRecientes = [
      alimento,
      ...recientes.filter(a => a.nombre !== alimento.nombre),
    ].slice(0, 10)

    setDiaStats(nuevoDia)
    setSemanaStats(nuevaSemana)
    setEstrellas(nuevasEstrellas)
    setRecientes(nuevosRecientes)

    guardarEnAtlas(
      nuevoDia,
      nuevaSemana,
      nuevasEstrellas,
      comprados,
      equipado,
      perfil,
      nuevosRecientes,
      favoritos,
      customizados
    )
  }
  function agregarReciente(alimento) {
    setRecientes(prev => {
      const filtrado = prev.filter(a => a.nombre !== alimento.nombre)
      return [alimento, ...filtrado].slice(0, 10)
    })
  }

  function toggleFavorito(alimento) {
    setFavoritos(prev => {
      const existe = prev.find(a => a.nombre === alimento.nombre)
      const nuevo = existe
        ? prev.filter(a => a.nombre !== alimento.nombre)
        : [...prev, alimento]
      guardarEnAtlas(diaStats, semanaStats, estrellas, comprados, equipado, perfil, recientes, nuevo, customizados)
      return nuevo
    })
  }

  function agregarCustomizado(alimento) {
    const nuevo = [...customizados, { ...alimento, id: `custom_${Date.now()}`, esCustom: true }]
    setCustomizados(nuevo)
    guardarEnAtlas(diaStats, semanaStats, estrellas, comprados, equipado, perfil, recientes, favoritos, nuevo)
  }

  function eliminarCustomizado(id) {
    const item = customizados.find(a => a.id === id)
    const nuevo = customizados.filter(a => a.id !== id)
    setCustomizados(nuevo)

    // Eliminar también de recientes y favoritos si existe
    const nuevosRecientes = item ? recientes.filter(a => a.nombre !== item.nombre) : recientes
    const nuevosFavoritos = item ? favoritos.filter(a => a.nombre !== item.nombre) : favoritos

    setRecientes(nuevosRecientes)
    setFavoritos(nuevosFavoritos)

    guardarEnAtlas(diaStats, semanaStats, estrellas, comprados, equipado, perfil, nuevosRecientes, nuevosFavoritos, nuevo)
  }
  function comprarAccesorio(item) {
    const nuevasEstrellas = estrellas - item.precio
    const nuevosComprados = [...comprados, item.id]
    setEstrellas(nuevasEstrellas)
    setComprados(nuevosComprados)
    guardarEnAtlas(diaStats, semanaStats, nuevasEstrellas, nuevosComprados, equipado, perfil)
  }

  function equiparAccesorio(categoria, id) {
    const nuevoEquipado = { ...equipado, [categoria]: id }
    setEquipado(nuevoEquipado)
    guardarEnAtlas(diaStats, semanaStats, estrellas, comprados, nuevoEquipado, perfil)
  }

  function guardarPerfil(nuevoPerfil) {
    setPerfil(nuevoPerfil)
    setMetas(calcularMetas(nuevoPerfil))
    guardarEnAtlas(diaStats, semanaStats, estrellas, comprados, equipado, nuevoPerfil)
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Login onLogin={handleLogin} />} />

          <Route path="/home" element={
            <RutaProtegida>
              <Home
                diaStats={diaStats}
                semanaStats={semanaStats}
                equipado={equipado}
                metas={metas}
                nombre={perfil?.nombre}
                perfil={perfil}
              />
            </RutaProtegida>
          } />

          <Route path="/diario" element={
            <RutaProtegida>
              <Diario
                onComerAlimento={comerAlimento}
                recientes={recientes}
                favoritos={favoritos}
                customizados={customizados}
                onAgregarReciente={agregarReciente}
                onToggleFavorito={toggleFavorito}
                onAgregarCustomizado={agregarCustomizado}
                onEliminarCustomizado={eliminarCustomizado}
              />
            </RutaProtegida>
          } />

          <Route path="/personalizacion" element={
            <RutaProtegida>
              <Personalizacion
                estrellas={estrellas}
                equipado={equipado}
                comprados={comprados}
                onEquipar={equiparAccesorio}
                onComprar={comprarAccesorio}
              />
            </RutaProtegida>
          } />

          <Route path="/perfil" element={
            <RutaProtegida>
              <Perfil perfil={perfil} onGuardar={guardarPerfil} />
            </RutaProtegida>
          } />
        </Routes>
      </div>
    </BrowserRouter>
  )
}