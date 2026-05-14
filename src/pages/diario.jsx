import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './diario.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const BEBIDAS_KEYWORDS = [
  'water', 'juice', 'milk', 'coffee', 'tea', 'beer', 'wine',
  'soda', 'drink', 'beverage', 'smoothie', 'shake', 'lemonade',
  'cola', 'coca', 'pepsi', 'sprite', 'fanta', 'energy', 'sport',
  'broth', 'stock', 'cider', 'cocktail', 'liquor', 'vodka', 'rum',
  'whiskey', 'champagne', 'kombucha', 'kefir',
  'agua', 'jugo', 'leche', 'café', 'té', 'gaseosa', 'cerveza',
  'vino', 'licuado', 'batido', 'limonada', 'refresco', 'bebida', 'caldo',
]

function esBebida(nombre) {
  const lower = nombre.toLowerCase()
  return BEBIDAS_KEYWORDS.some(b => lower.includes(b))
}

function calcularPorCantidad(item, cantidad) {
  const factor = cantidad / 100
  return {
    ...item,
    kcal: Math.round(item.kcal * factor),
    proteinas: Math.round(item.proteinas * factor),
    carbohidratos: Math.round(item.carbohidratos * factor),
    grasas: Math.round(item.grasas * factor),
  }
}

export default function Diario({
  onComerAlimento,
  recientes = [],
  favoritos = [],
  customizados = [],
  onAgregarReciente,
  onToggleFavorito,
  onAgregarCustomizado,
  onEliminarCustomizado,
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState([])
  const [cargando, setCargando] = useState(false)
  const [bocaAbierta, setBocaAbierta] = useState(false)
  const [comidaArrastrada, setComidaArrastrada] = useState(null)
  const [sobreZona, setSobreZona] = useState(false)
  const [seleccionada, setSeleccionada] = useState(null)
  const [cantidad, setCantidad] = useState(100)
  const [reaccion, setReaccion] = useState(false)
  const [listaComidas, setListaComidas] = useState([])
  const [tab, setTab] = useState('buscar')
  const [mostrarFormCustom, setMostrarFormCustom] = useState(false)
  const [formCustom, setFormCustom] = useState({
    nombre: '',
    kcal: '',
    proteinas: '',
    carbohidratos: '',
    grasas: '',
    gramos: '',
  })

  const searchTimeout = useRef(null)
  const comiendoRef = useRef(false)

  useEffect(() => {
    if (query.length < 2) {
      setResultados([])
      return
    }
    clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => buscarComida(query), 600)
  }, [query])

  async function buscarComida(texto) {
    setCargando(true)
    try {
      const res = await fetch(
        `${API_URL}/api/foods/search?query=${encodeURIComponent(texto)}`
      )
      if (!res.ok) throw new Error('Error buscando alimentos')
      const data = await res.json()
      const items = (data.alimentos || []).map(alimento => ({
        id: alimento.id || `fdc_${alimento.fdcId}`,
        nombre: alimento.nombre,
        kcal: Math.round(alimento.calorias || 0),
        proteinas: Math.round(alimento.proteinas || 0),
        carbohidratos: Math.round(alimento.carbohidratos || 0),
        grasas: Math.round(alimento.grasas || 0),
        esCustom: false,
      }))
      setResultados(items.slice(0, 12))
    } catch (e) {
      console.error(e)
      setResultados([])
    }
    setCargando(false)
  }

  function seleccionarComida(item) {
    const esCustom =
      item.esCustom ||
      tab === 'custom' ||
      customizados.some(c => c.nombre === item.nombre)
    setSeleccionada({ ...item, esCustom })
    setCantidad(esCustom ? null : esBebida(item.nombre) ? 200 : 100)
  }

  function confirmarCantidad() {
    if (!seleccionada) return
    const conCantidad = seleccionada.esCustom
      ? { ...seleccionada }
      : calcularPorCantidad(seleccionada, cantidad)
    setListaComidas(prev => [...prev, conCantidad])
    setSeleccionada(null)
  }

  function onDragStart(e, alimento) {
    setComidaArrastrada(alimento)
    setBocaAbierta(true)
    e.dataTransfer.effectAllowed = 'move'
  }

  function onDragEnd() {
    setBocaAbierta(false)
    setComidaArrastrada(null)
    setSobreZona(false)
  }

  function onDragOver(e) {
    if (!comidaArrastrada) return
    e.preventDefault()
    setSobreZona(true)
  }

  function onDragLeave() {
    setSobreZona(false)
  }

  function onDrop(e) {
    e.preventDefault()
    setSobreZona(false)
    setBocaAbierta(false)
    if (comidaArrastrada) darDeComer(comidaArrastrada)
  }

  function darDeComer(alimento) {
    if (comiendoRef.current) return
    comiendoRef.current = true
    if (onComerAlimento) onComerAlimento(alimento)
    setListaComidas(prev => prev.filter(c => c !== alimento))
    setComidaArrastrada(null)
    setBocaAbierta(false)
    setSobreZona(false)
    setReaccion(true)
    setTimeout(() => {
      setReaccion(false)
      comiendoRef.current = false
    }, 800)
  }

  function guardarCustomizado() {
    if (!formCustom.nombre || !formCustom.kcal) return
    const nuevo = {
      nombre: formCustom.nombre,
      kcal: Number(formCustom.kcal) || 0,
      proteinas: Number(formCustom.proteinas) || 0,
      carbohidratos: Number(formCustom.carbohidratos) || 0,
      grasas: Number(formCustom.grasas) || 0,
      esCustom: true,
    }
    if (onAgregarCustomizado) onAgregarCustomizado(nuevo)
    setFormCustom({ nombre: '', kcal: '', proteinas: '', carbohidratos: '', grasas: '', gramos: '' })
    setMostrarFormCustom(false)
  }

  const esFavorito = seleccionada
    ? !!favoritos.find(f => f.nombre === seleccionada.nombre)
    : false

  const unidad =
    seleccionada && !seleccionada.esCustom
      ? esBebida(seleccionada.nombre) ? 'ml' : 'g'
      : 'g'

  const CANTIDADES =
    seleccionada && !seleccionada.esCustom && esBebida(seleccionada.nombre)
      ? [150, 200, 250, 330]
      : [50, 100, 150, 200]

  const getPancitaImg = () => {
    if (bocaAbierta) return '/img/comer2.png'
    if (reaccion) return '/img/comer3.png'
    return '/img/comer1.png'
  }

  const itemsActuales =
    tab === 'recientes' ? recientes
    : tab === 'favoritos' ? favoritos
    : tab === 'custom' ? customizados
    : resultados

  return (
    <div className="diario-screen">
      <img src="/img/fondodiario.png" alt="fondo" className="diario-bg" />
      <div className="diario-bg-fade" />

      <div className="diario-content">

        <div className="diario-header">
          <p className="diario-titulo">Diario</p>
          <p className="diario-subtitulo">Alimentar a Pancita</p>
        </div>

        <div
          className="pancita-zone"
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <div className={`drop-area ${sobreZona ? 'activa' : ''}`} />
          <img
            src={getPancitaImg()}
            alt="Pancita"
            className={`diario-pancita-img ${bocaAbierta ? 'pancita-acercando' : ''}`}
          />
        </div>

        <div className="food-panel">

          <div className="diario-tabs">
            <button
              className={`diario-tab ${tab === 'buscar' ? 'activa' : ''}`}
              onClick={() => { setTab('buscar'); setSeleccionada(null) }}
            >
              <img src="/img/lupa.png" alt="buscar" className="tab-icon" />
              Buscar
            </button>
            <button
              className={`diario-tab ${tab === 'recientes' ? 'activa' : ''}`}
              onClick={() => { setTab('recientes'); setSeleccionada(null) }}
            >
              <img src="/img/recientes.png" alt="recientes" className="tab-icon" />
              Recientes
            </button>
            <button
              className={`diario-tab ${tab === 'favoritos' ? 'activa' : ''}`}
              onClick={() => { setTab('favoritos'); setSeleccionada(null) }}
            >
              <img src="/img/favoritos.png" alt="favoritos" className="tab-icon" />
              Favoritos
            </button>
            <button
              className={`diario-tab ${tab === 'custom' ? 'activa' : ''}`}
              onClick={() => { setTab('custom'); setSeleccionada(null) }}
            >
              <img src="/img/mios.png" alt="míos" className="tab-icon" />
              Míos
            </button>
          </div>

          {tab === 'buscar' && (
            <div className="search-bar">
              <img src="/img/lupa.png" alt="buscar" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              <input
                type="text"
                placeholder="Buscar comida..."
                value={query}
                onChange={e => { setQuery(e.target.value); setSeleccionada(null) }}
                className="search-input"
              />
              {query.length > 0 && (
                <button
                  onClick={() => { setQuery(''); setSeleccionada(null) }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <img src="/img/cruz.png" alt="cerrar" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                </button>
              )}
            </div>
          )}

          {seleccionada && (
            <div className="cantidad-panel">
              <div className="cantidad-header">
                <div className="cantidad-header-left">
                  <button
                    className="cantidad-fav-btn"
                    onClick={() => onToggleFavorito && onToggleFavorito(seleccionada)}
                  >
                    <img
                      src="/img/favoritos.png"
                      alt="fav"
                      style={{ width: '22px', height: '22px', objectFit: 'contain', opacity: esFavorito ? 1 : 0.3 }}
                    />
                  </button>
                  <p className="cantidad-nombre">{seleccionada.nombre}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {seleccionada.esCustom && (
                    <button
                      onClick={() => { onEliminarCustomizado && onEliminarCustomizado(seleccionada.id); setSeleccionada(null) }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                    >
                      <img src="/img/basura.png" alt="eliminar" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                    </button>
                  )}
                  <button className="cantidad-cerrar" onClick={() => setSeleccionada(null)}>
                    <img src="/img/cruz.png" alt="cerrar" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                  </button>
                </div>
              </div>

              <div className="cantidad-macros">
                <span>
                  <img src="/img/calorias.png" alt="" style={{ width: '14px', height: '14px', objectFit: 'contain', verticalAlign: 'middle' }} />{' '}
                  {seleccionada.esCustom ? seleccionada.kcal : calcularPorCantidad(seleccionada, cantidad).kcal} kcal
                </span>
                <span>
                  <img src="/img/proteinas.png" alt="" style={{ width: '14px', height: '14px', objectFit: 'contain', verticalAlign: 'middle' }} />{' '}
                  {seleccionada.esCustom ? seleccionada.proteinas : calcularPorCantidad(seleccionada, cantidad).proteinas}g
                </span>
                <span>
                  <img src="/img/carbohidratos.png" alt="" style={{ width: '14px', height: '14px', objectFit: 'contain', verticalAlign: 'middle' }} />{' '}
                  {seleccionada.esCustom ? seleccionada.carbohidratos : calcularPorCantidad(seleccionada, cantidad).carbohidratos}g
                </span>
                <span>
                  <img src="/img/grasas.png" alt="" style={{ width: '14px', height: '14px', objectFit: 'contain', verticalAlign: 'middle' }} />{' '}
                  {seleccionada.esCustom ? seleccionada.grasas : calcularPorCantidad(seleccionada, cantidad).grasas}g
                </span>
              </div>

              {!seleccionada.esCustom && (
                <div className="cantidad-btns">
                  {CANTIDADES.map(c => (
                    <button
                      key={c}
                      className={`cantidad-btn ${cantidad === c ? 'activa' : ''}`}
                      onClick={() => setCantidad(c)}
                    >
                      {c}{unidad}
                    </button>
                  ))}
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="cantidad-input"
                    value={cantidad}
                    onChange={e => setCantidad(Number(e.target.value))}
                    placeholder={unidad}
                  />
                </div>
              )}

              <button className="btn-confirmar" onClick={confirmarCantidad}>
                <img src="/img/confirmar.png" alt="confirmar" style={{ width: '20px', height: '20px', objectFit: 'contain', verticalAlign: 'middle', marginRight: '6px' }} />
                Confirmar
              </button>
            </div>
          )}

          {listaComidas.length > 0 && (
            <div className="lista-comidas">
              <div className="lista-items">
                {listaComidas.map((item, i) => (
                  <div
                    key={`${item.id}-${i}`}
                    className="lista-item"
                    draggable
                    onDragStart={e => onDragStart(e, item)}
                    onDragEnd={onDragEnd}
                  >
                    <button
                      className="lista-item-remove"
                      onClick={() => setListaComidas(prev => prev.filter((_, idx) => idx !== i))}
                    >
                      <img src="/img/cruz.png" alt="cerrar" style={{ width: '12px', height: '12px', objectFit: 'contain' }} />
                    </button>
                    <img src="/img/platos.png" alt="comida" className="lista-item-img" />
                    <p className="lista-item-nombre">{item.nombre}</p>
                    <p className="lista-item-kcal">{item.kcal} kcal</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'custom' && !seleccionada && (
            <div style={{ marginBottom: '10px' }}>
              {mostrarFormCustom ? (
                <div className="custom-form">
                  <p className="custom-form-titulo">Nuevo alimento</p>
                  <input
                    className="custom-input"
                    placeholder="Nombre"
                    value={formCustom.nombre}
                    onChange={e => setFormCustom(p => ({ ...p, nombre: e.target.value }))}
                  />
                  <p style={{ fontSize: '11px', color: '#aaa', fontWeight: '600' }}>
                    Valores nutricionales por porción:
                  </p>
                  <div className="custom-macros-row">
                    <input className="custom-input-mini" type="text" inputMode="numeric" placeholder="g/ml" value={formCustom.gramos} onChange={e => setFormCustom(p => ({ ...p, gramos: e.target.value }))} />
                    <input className="custom-input-mini" type="text" inputMode="numeric" placeholder="kcal" value={formCustom.kcal} onChange={e => setFormCustom(p => ({ ...p, kcal: e.target.value }))} />
                    <input className="custom-input-mini" type="text" inputMode="numeric" placeholder="prot g" value={formCustom.proteinas} onChange={e => setFormCustom(p => ({ ...p, proteinas: e.target.value }))} />
                    <input className="custom-input-mini" type="text" inputMode="numeric" placeholder="carb g" value={formCustom.carbohidratos} onChange={e => setFormCustom(p => ({ ...p, carbohidratos: e.target.value }))} />
                    <input className="custom-input-mini" type="text" inputMode="numeric" placeholder="gras g" value={formCustom.grasas} onChange={e => setFormCustom(p => ({ ...p, grasas: e.target.value }))} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-confirmar" onClick={guardarCustomizado}>
                      <img src="/img/confirmar.png" alt="confirmar" style={{ width: '18px', height: '18px', objectFit: 'contain', verticalAlign: 'middle', marginRight: '4px' }} />
                      Guardar
                    </button>
                    <button className="btn-cancelar" onClick={() => setMostrarFormCustom(false)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button className="btn-nuevo-custom" onClick={() => setMostrarFormCustom(true)}>
                  <img src="/img/sumar.png" alt="crear" style={{ width: '18px', height: '18px', objectFit: 'contain', verticalAlign: 'middle', marginRight: '6px' }} />
                  Crear alimento propio
                </button>
              )}
            </div>
          )}

          {cargando && <p className="loading-text">Buscando...</p>}

          {!seleccionada && (
            <>
              {itemsActuales.length > 0 ? (
                <div className="food-grid">
                  {itemsActuales.map((item, i) => (
                    <div
                      key={item.id || i}
                      className={`food-item ${item.esCustom || customizados.some(c => c.nombre === item.nombre) ? 'food-item-custom' : ''}`}
                      draggable={false}
                      onDragStart={e => e.preventDefault()}
                      onClick={() => seleccionarComida(item)}
                    >
                      <img
                        src={item.esCustom || customizados.some(c => c.nombre === item.nombre) ? '/img/platosmios.png' : '/img/platos.png'}
                        alt="comida"
                        className="food-img"
                        draggable={false}
                      />
                      <p className="food-nombre" draggable={false}>{item.nombre}</p>
                    </div>
                  ))}
                </div>
              ) : (
                !cargando && (
                  <div className="empty-state">
                    <img src="/img/platos.png" alt="buscar" className="empty-img" />
                    <p className="empty-text">
                      {tab === 'buscar' && 'Buscá una comida para dársela a Pancita'}
                      {tab === 'recientes' && 'Todavía no comiste nada hoy'}
                      {tab === 'favoritos' && 'No tenés favoritos todavía'}
                      {tab === 'custom' && 'No tenés alimentos propios todavía'}
                    </p>
                  </div>
                )
              )}
            </>
          )}

        </div> {/* fin food-panel */}

        <div className="bottom-nav">
          <button className="nav-item" onClick={() => navigate('/home')}>
            <img src="/img/iconohome.png" alt="home" className="nav-icon" />
            <span>Home</span>
          </button>
          <button className="nav-item active">
            <img src="/img/iconodiario.png" alt="diario" className="nav-icon" />
            <span>Diario</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/personalizacion')}>
            <img src="/img/iconopersonalizacion.png" alt="personalización" className="nav-icon" />
            <span>Personalización</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/perfil')}>
            <img src="/img/iconoperfil.png" alt="perfil" className="nav-icon" />
            <span>Perfil</span>
          </button>
        </div>

      </div> {/* fin diario-content */}
    </div>   // fin diario-screen
  )
}