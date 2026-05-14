import { useNavigate } from 'react-router-dom'
import './home.css'

const today = new Date()
const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const fechaHoy = `${dias[today.getDay()]}, ${today.getDate()} de ${meses[today.getMonth()]}`

const METAS_DEFAULT = { calorias: 2000, proteinas: 80, carbohidratos: 250, grasas: 70 }
const STATS_VACIO = { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }

function getPancitaEstado(calorias, meta) {
  if (calorias === 0) return { img: '/img/hambriento.png' }
  if (calorias > meta) return { img: '/img/sobrecargado.png' }
  return { img: '/img/satisfecho.png' }
}

function BarraMacro({ valor, meta, color }) {
  const pct = Math.min((valor / meta) * 100, 100)
  return (
    <div className="barra-bg">
      <div className="barra-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export default function Home({ diaStats, semanaStats, equipado, metas: metasPerfil, nombre: nombreProp, perfil }) {
  const navigate = useNavigate()
  const nombre = nombreProp || 'Amigo'
  const METAS_USAR = metasPerfil || METAS_DEFAULT
  const metaSemana = {
    proteinas: METAS_USAR.proteinas * 7,
    carbohidratos: METAS_USAR.carbohidratos * 7,
    grasas: METAS_USAR.grasas * 7
  }
  const dia = diaStats || { ...STATS_VACIO }
  const totalSemana = semanaStats || { proteinas: 0, carbohidratos: 0, grasas: 0 }
  const promedioKcal = Math.round((semanaStats?.calorias || 0) / 7)
  const pancita = getPancitaEstado(dia.calorias, METAS_USAR.calorias)

  return (
    <div className="home-screen">
      <img src="/img/fondohome.png" alt="fondo" className="home-bg" />
      <div className="home-bg-fade" />

      <div className="home-content">

        {/* HEADER */}
        <div className="home-header">
          <div className="home-user">
            {perfil?.foto
              ? <img src={perfil.foto} alt="perfil" className="home-avatar" />
              : <div className="home-avatar-placeholder">
                  <img src="/img/iniciarsesion.png" alt="perfil" style={{ width: '70%', height: '70%', objectFit: 'contain' }} />
                </div>
            }
            <div>
              <p className="home-saludo">
                ¡Hola, {nombre}!
                <img src="/img/hola.png" alt="👋" className="hola-icon" />
              </p>
              <p className="home-fecha">{fechaHoy}</p>
            </div>
          </div>
        </div>

        {/* PANCITA */}
        <div className="home-mascot">
          <div className="home-pancita-wrapper">
            {equipado?.gorros && (
              <img src={`/img/${equipado.gorros}.png`} alt="gorro" className="home-acc-gorro" />
            )}
            <img src={pancita.img} alt="Pancita" className="home-pancita-img" />
            {equipado?.lentes && (
              <img src={`/img/${equipado.lentes}.png`} alt="lentes" className="home-acc-lentes" />
            )}
            {equipado?.zapatos && (
              <img src={`/img/${equipado.zapatos}.png`} alt="zapatos" className="home-acc-zapatos" />
            )}
          </div>
        </div>

        {/* CARDS */}
        <div className="home-cards">

          <div className="dia-card">
            <p className="card-title">Resumen del día</p>
            <div className="macros-grid">
              <div className="macro-card">
                <img src="/img/calorias.png" alt="calorías" className="macro-icon" />
                <p className="macro-valor">{dia.calorias}</p>
                <p className="macro-unidad">kcal</p>
                <p className="macro-meta">de {METAS_USAR.calorias.toLocaleString()}</p>
                <BarraMacro valor={dia.calorias} meta={METAS_USAR.calorias} color="#f97316" />
              </div>
              <div className="macro-card">
                <img src="/img/proteinas.png" alt="proteínas" className="macro-icon" />
                <p className="macro-valor">{dia.proteinas}</p>
                <p className="macro-unidad">g proteínas</p>
                <p className="macro-meta">de {METAS_USAR.proteinas} g</p>
                <BarraMacro valor={dia.proteinas} meta={METAS_USAR.proteinas} color="#ef4444" />
              </div>
              <div className="macro-card">
                <img src="/img/carbohidratos.png" alt="carbohidratos" className="macro-icon" />
                <p className="macro-valor">{dia.carbohidratos}</p>
                <p className="macro-unidad">g carbohidratos</p>
                <p className="macro-meta">de {METAS_USAR.carbohidratos} g</p>
                <BarraMacro valor={dia.carbohidratos} meta={METAS_USAR.carbohidratos} color="#eab308" />
              </div>
              <div className="macro-card">
                <img src="/img/grasas.png" alt="grasas" className="macro-icon" />
                <p className="macro-valor">{dia.grasas}</p>
                <p className="macro-unidad">g grasas</p>
                <p className="macro-meta">de {METAS_USAR.grasas} g</p>
                <BarraMacro valor={dia.grasas} meta={METAS_USAR.grasas} color="#22c55e" />
              </div>
            </div>
          </div>

          <div className="semana-card">
            <p className="card-title">Resumen de la semana</p>
            <div className="semana-body">
              <div className="semana-circle">
                <svg viewBox="0 0 100 100" className="donut">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#f0ebe4" strokeWidth="10" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke="url(#grad)" strokeWidth="10"
                    strokeDasharray={`${(promedioKcal / METAS_USAR.calorias) * 251} 251`}
                    strokeLinecap="round" transform="rotate(-90 50 50)" />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#eab308" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="donut-center">
                  <p className="donut-label">Promedio diario</p>
                  <p className="donut-valor">{promedioKcal}</p>
                  <p className="donut-unidad">kcal</p>
                </div>
              </div>
              <div className="semana-macros">
                <div className="semana-macro-row">
                  <div className="semana-macro-header">
                    <p className="semana-macro-nombre">Proteínas</p>
                    <p className="semana-macro-val-inline">{totalSemana.proteinas} g / {metaSemana.proteinas} g</p>
                  </div>
                  <div className="semana-barra-wrap">
                    <div className="semana-barra-fill" style={{ width: `${Math.min((totalSemana.proteinas / metaSemana.proteinas) * 100, 100)}%`, background: '#ef4444' }} />
                  </div>
                </div>
                <div className="semana-macro-row">
                  <div className="semana-macro-header">
                    <p className="semana-macro-nombre">Carbohidratos</p>
                    <p className="semana-macro-val-inline">{totalSemana.carbohidratos} g / {metaSemana.carbohidratos} g</p>
                  </div>
                  <div className="semana-barra-wrap">
                    <div className="semana-barra-fill" style={{ width: `${Math.min((totalSemana.carbohidratos / metaSemana.carbohidratos) * 100, 100)}%`, background: '#eab308' }} />
                  </div>
                </div>
                <div className="semana-macro-row">
                  <div className="semana-macro-header">
                    <p className="semana-macro-nombre">Grasas</p>
                    <p className="semana-macro-val-inline">{totalSemana.grasas} g / {metaSemana.grasas} g</p>
                  </div>
                  <div className="semana-barra-wrap">
                    <div className="semana-barra-fill" style={{ width: `${Math.min((totalSemana.grasas / metaSemana.grasas) * 100, 100)}%`, background: '#22c55e' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* NAV */}
        <div className="bottom-nav">
          <button className="nav-item active">
            <img src="/img/iconohome.png" alt="home" className="nav-icon" />
            <span>Home</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/diario')}>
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

      </div>
    </div>
  )
}