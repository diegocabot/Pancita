import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './personalizacion.css'

const GORROS = [
  { id: 'gorro1', nombre: 'Gorro demonio', img: '/img/gorro1.png', precio: 300, categoria: 'gorros' },
  { id: 'gorro2', nombre: 'Gorro dino', img: '/img/gorro2.png', precio: 250, categoria: 'gorros' },
  { id: 'gorro3', nombre: 'Gorro estrella', img: '/img/gorro3.png', precio: 200, categoria: 'gorros' },
  { id: 'gorro4', nombre: 'Gorro osito', img: '/img/gorro4.png', precio: 350, categoria: 'gorros' },
  { id: 'gorro5', nombre: 'Gorro gatito', img: '/img/gorro5.png', precio: 300, categoria: 'gorros' },
  { id: 'gorro6', nombre: 'Gorro luna', img: '/img/gorro6.png', precio: 400, categoria: 'gorros' },
]

const LENTES = [
  { id: 'lentes1', nombre: 'Lentes relámpago', img: '/img/lentes1.png', precio: 350, categoria: 'lentes' },
  { id: 'lentes2', nombre: 'Lentes estrella', img: '/img/lentes2.png', precio: 400, categoria: 'lentes' },
  { id: 'lentes3', nombre: 'Lentes mágicos', img: '/img/lentes3.png', precio: 300, categoria: 'lentes' },
  { id: 'lentes4', nombre: 'Lentes corazón', img: '/img/lentes4.png', precio: 450, categoria: 'lentes' },
  { id: 'lentes5', nombre: 'Lentes estrella neon', img: '/img/lentes5.png', precio: 350, categoria: 'lentes' },
  { id: 'lentes6', nombre: 'Lentes nube', img: '/img/lentes6.png', precio: 300, categoria: 'lentes' },
]

const ZAPATOS = [
  { id: 'zapatos1', nombre: 'Pantuflas demonio', img: '/img/zapatos1.png', precio: 300, categoria: 'zapatos' },
  { id: 'zapatos2', nombre: 'Pantuflas rana', img: '/img/zapatos2.png', precio: 250, categoria: 'zapatos' },
  { id: 'zapatos3', nombre: 'Pantuflas conejita', img: '/img/zapatos3.png', precio: 350, categoria: 'zapatos' },
  { id: 'zapatos4', nombre: 'Pantuflas rayo', img: '/img/zapatos4.png', precio: 400, categoria: 'zapatos' },
  { id: 'zapatos5', nombre: 'Pantuflas patito', img: '/img/zapatos5.png', precio: 300, categoria: 'zapatos' },
  { id: 'zapatos6', nombre: 'Pantuflas panda', img: '/img/zapatos6.png', precio: 450, categoria: 'zapatos' },
]

const FILAS = GORROS.map((gorro, i) => [gorro, LENTES[i], ZAPATOS[i]])
const TODOS_ACCESORIOS = [...GORROS, ...LENTES, ...ZAPATOS]

export default function Personalizacion({
  estrellas = 0,
  equipado = { gorros: null, lentes: null, zapatos: null },
  comprados = [],
  onEquipar,
  onComprar,
}) {
  const navigate = useNavigate()

  const [preview, setPreview] = useState({
    gorros: null,
    lentes: null,
    zapatos: null,
  })

  const [pendiente, setPendiente] = useState({
    gorros: null,
    lentes: null,
    zapatos: null,
  })

  function buscarAccesorioPorId(id) {
    return TODOS_ACCESORIOS.find(item => item.id === id)
  }

  function getAccesorioVisible(categoria) {
    const previewId = preview[categoria]
    const equipadoId = equipado[categoria]

    return buscarAccesorioPorId(previewId || equipadoId)
  }

  function handleAccesorioClick(item) {
    const comprado = comprados.includes(item.id)
    const puedeComprar = estrellas >= item.precio
    const yaPendiente = pendiente[item.categoria] === item.id
    const yaEquipado = equipado[item.categoria] === item.id

    // Si ya está equipado y lo tocás, se desequipa
    if (yaEquipado && !yaPendiente) {
      onEquipar(item.categoria, null)

      setPreview(prev => ({
        ...prev,
        [item.categoria]: null,
      }))

      setPendiente(prev => ({
        ...prev,
        [item.categoria]: null,
      }))

      return
    }

    // Segundo tap sobre un accesorio previsualizado
    if (yaPendiente) {
      // Si no está comprado y no hay puntos, se cancela la previsualización
      if (!comprado && !puedeComprar) {
        setPreview(prev => ({
          ...prev,
          [item.categoria]: equipado[item.categoria] || null,
        }))

        setPendiente(prev => ({
          ...prev,
          [item.categoria]: null,
        }))

        return
      }

      // Si puede comprar o ya está comprado, confirma
      if (!comprado) {
        onComprar(item)
      }

      onEquipar(item.categoria, item.id)

      setPreview(prev => ({
        ...prev,
        [item.categoria]: item.id,
      }))

      setPendiente(prev => ({
        ...prev,
        [item.categoria]: null,
      }))

      return
    }

    // Primer tap: previsualizar
    setPreview(prev => ({
      ...prev,
      [item.categoria]: item.id,
    }))

    setPendiente(prev => ({
      ...prev,
      [item.categoria]: item.id,
    }))
  }

  function renderAccesoriosSobrePancita() {
    const gorro = getAccesorioVisible('gorros')
    const lentes = getAccesorioVisible('lentes')
    const zapatos = getAccesorioVisible('zapatos')

    return (
      <>
        {gorro && (
          <img
            src={gorro.img}
            alt={gorro.nombre}
            className="accesorio-gorro"
          />
        )}

        {lentes && (
          <img
            src={lentes.img}
            alt={lentes.nombre}
            className="accesorio-lentes"
          />
        )}

        {zapatos && (
          <img
            src={zapatos.img}
            alt={zapatos.nombre}
            className="accesorio-zapatos"
          />
        )}
      </>
    )
  }

  function renderEstadoItem(item) {
    const comprado = comprados.includes(item.id)
    const equipadoAhora = equipado[item.categoria] === item.id
    const pendienteAhora = pendiente[item.categoria] === item.id
    const sinSaldo = !comprado && estrellas < item.precio

    if (equipadoAhora) {
      return (
        <span className="pers-comprado">
          <img
            src="/img/confirmar.png"
            alt="✓"
            className="pers-check-mini"
          />
          Equipado
        </span>
      )
    }

    if (pendienteAhora) {
      if (sinSaldo) {
        return <span className="pers-sin-puntos">Sin puntos</span>
      }

      return <span className="pers-confirmar">Confirmar</span>
    }

    if (comprado) {
      return <span className="pers-preview-text">Previsualizar</span>
    }

    return (
      <>
        <img src="/img/estrellas.png" alt="★" className="pers-estrella-mini" />
        <span>{item.precio}</span>
      </>
    )
  }

  function renderItem(item) {
    const comprado = comprados.includes(item.id)
    const equipadoAhora = equipado[item.categoria] === item.id
    const pendienteAhora = pendiente[item.categoria] === item.id
    const sinSaldo = !comprado && estrellas < item.precio

    return (
      <div
        key={item.id}
        className={`
          pers-item
          ${equipadoAhora ? 'equipado' : ''}
          ${pendienteAhora && !equipadoAhora ? 'preview' : ''}
          ${sinSaldo ? 'bloqueado' : ''}
        `}
        onClick={() => handleAccesorioClick(item)}
      >
        <img src={item.img} alt={item.nombre} className="pers-item-img" />

        <p className="pers-item-nombre">{item.nombre}</p>

        <div className="pers-item-precio">
          {renderEstadoItem(item)}
        </div>
      </div>
    )
  }

  return (
    <div className="pers-screen">
      <img src="/img/fondopersonalizar.png" alt="fondo" className="pers-bg" />

      <div className="pers-content">
        <div className="pers-header">
          <div>
            <p className="pers-titulo">Personalización</p>
            <p className="pers-subtitulo">Hacé única a tu Pancita</p>
          </div>

          <div className="estrellas-badge">
            <img src="/img/estrellas.png" alt="estrellas" className="estrella-icon" />
            <div>
              <p className="estrellas-valor">{estrellas.toLocaleString()}</p>
              <p className="estrellas-label">puntos</p>
            </div>
          </div>
        </div>

        <div className="pers-mascot">
          <div className="pancita-wrapper">
            <img
              src="/img/personalizacion.png"
              alt="Pancita"
              className="pers-pancita-img"
            />

            {renderAccesoriosSobrePancita()}
          </div>
        </div>

        <div className="pers-panel">
          <p className="pers-section-title">Accesorios</p>

          <div className="pers-column-titles">
            <img src="/img/iconogorros.png" alt="Gorros" />
            <img src="/img/iconolentes.png" alt="Lentes" />
            <img src="/img/iconozapatos.png" alt="Zapatos" />
          </div>

          <div className="pers-grid">
            {FILAS.map((fila, i) => (
              <div key={i} className="pers-fila">
                {fila.map(item => renderItem(item))}
              </div>
            ))}
          </div>
        </div>

        <div className="bottom-nav">
          <button className="nav-item" onClick={() => navigate('/home')}>
            <img src="/img/iconohome.png" alt="home" className="nav-icon" />
            <span>Home</span>
          </button>

          <button className="nav-item" onClick={() => navigate('/diario')}>
            <img src="/img/iconodiario.png" alt="diario" className="nav-icon" />
            <span>Diario</span>
          </button>

          <button className="nav-item active">
            <img src="/img/iconopersonalizacion.png" alt="personalización" className="nav-icon" />
            <span>Personalización</span>
          </button>

          <button className="nav-item" onClick={() => navigate('/perfil')}>
            <img src="/img/iconoperfil.png" alt="perfil" className="nav-icon" />
            <span>Perfil</span>
          </button>
        </div>
      </div>
    </div>
  )
}