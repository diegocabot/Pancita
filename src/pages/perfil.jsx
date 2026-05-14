import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './perfil.css'
import { calcularMetas } from '../utils/calcularMetas'

export default function Perfil({ perfil, onGuardar }) {
  const navigate = useNavigate()
  const fileRef = useRef()
  const [form, setForm] = useState(perfil || {
    nombre: '', edad: '', sexo: 'masculino',
    altura: '', peso: '', actividad: 'moderado',
    objetivo: 'mantener', foto: null,
  })
  const [editando, setEditando] = useState(false)
  const metas = calcularMetas(form)

  function handleChange(campo, valor) {
    if (['edad', 'altura', 'peso'].includes(campo)) {
      if (valor !== '' && Number(valor) < 0) return
    }
    setForm(prev => ({ ...prev, [campo]: valor }))
  }

  function handleFoto(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setForm(prev => ({ ...prev, foto: ev.target.result }))
    reader.readAsDataURL(file)
  }

  function guardar() {
    onGuardar(form, metas)
    setEditando(false)
  }

  const ACTIVIDAD_LABELS = { sedentario: 'Sedentario', ligero: 'Ligero', moderado: 'Moderado', activo: 'Activo', muyActivo: 'Muy activo' }
  const OBJETIVO_LABELS = { bajar: 'Bajar de peso', mantener: 'Mantener peso', subir: 'Subir de peso' }

  const SEXO_OPTS = ['masculino', 'femenino']
  const ACTIVIDAD_OPTS = [
    { value: 'sedentario', label: 'Sedentario' },
    { value: 'ligero', label: 'Ligero' },
    { value: 'moderado', label: 'Moderado' },
    { value: 'activo', label: 'Activo' },
    { value: 'muyActivo', label: 'Muy activo' },
  ]
  const OBJETIVO_OPTS = [
    { value: 'bajar', label: 'Bajar peso' },
    { value: 'mantener', label: 'Mantener' },
    { value: 'subir', label: 'Subir peso' },
  ]

  return (
    <div className="perfil-screen">
      <div className="perfil-content">

        {/* HEADER */}
        <div className="perfil-header">
          <p className="perfil-titulo">Mi perfil</p>
          {editando
            ? <button className="perfil-edit-btn" onClick={guardar}>
              <img src="/img/confirmar.png" alt="guardar" className="editar-icon" />
            </button>
            : <button className="perfil-edit-btn" onClick={() => setEditando(true)}>
              <img src="/img/editar.png" alt="editar" className="editar-icon" />
            </button>
          }
        </div>

        {/* BODY */}
        <div className="perfil-body">

          {/* FOTO — fuera del scroll para que el marco no se corte */}
          <div className="perfil-foto-wrap">
            <div className="perfil-foto" onClick={() => editando && fileRef.current.click()}>
              {form.foto
                ? <img src={form.foto} alt="perfil" className="perfil-foto-img" />
                : <img src="/img/iniciarsesion.png" alt="perfil" className="perfil-foto-placeholder" />
              }
              {editando && (
                <div className="perfil-foto-overlay">
                  <img src="/img/camara.png" alt="cámara" style={{ width: '28px', height: '28px', objectFit: 'contain', zIndex: 4, position: 'relative' }} />
                </div>
              )}
              <img src="/img/foto.png" alt="marco" className="perfil-foto-marco" />
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFoto} />
          </div>

          {/* SECCIONES */}
          <div className="perfil-scroll">

            {/* DATOS */}
            <div className="perfil-section">
              <p className="perfil-section-title">Datos personales</p>

              <div className="perfil-field">
                <img src="/img/nombre.png" alt="nombre" className="perfil-icon" />
                <div className="perfil-field-full">
                  <p className="perfil-label">Nombre</p>
                  {editando
                    ? <input className="perfil-input" value={form.nombre} onChange={e => handleChange('nombre', e.target.value)} placeholder="Tu nombre" />
                    : <p className="perfil-value">{form.nombre || '-'}</p>
                  }
                </div>
              </div>

              <div className="perfil-row">
                <div className="perfil-field half">
                  <img src="/img/edad.png" alt="edad" className="perfil-icon" />
                  <div>
                    <p className="perfil-label">Edad</p>
                    {editando
                      ? <input className="perfil-input small" type="text" inputMode="numeric" pattern="[0-9]*" value={form.edad} onChange={e => handleChange('edad', e.target.value)} placeholder="años" />
                      : <p className="perfil-value">{form.edad ? `${form.edad} años` : '-'}</p>
                    }
                  </div>
                </div>
                <div className="perfil-field half">
                  <img src="/img/sexo.png" alt="sexo" className="perfil-icon" />
                  <div style={{ flex: 1 }}>
                    <p className="perfil-label">Sexo</p>
                    {editando
                      ? <div className="opciones-row">
                        {SEXO_OPTS.map(op => (
                          <button key={op}
                            className={`opcion-btn ${form.sexo === op ? 'activa' : ''}`}
                            onClick={() => handleChange('sexo', op)}>
                            {op === 'masculino' ? 'Masc.' : 'Fem.'}
                          </button>
                        ))}
                      </div>
                      : <p className="perfil-value">{form.sexo === 'masculino' ? 'Masculino' : 'Femenino'}</p>
                    }
                  </div>
                </div>
              </div>

              <div className="perfil-row">
                <div className="perfil-field half">
                  <img src="/img/altura.png" alt="altura" className="perfil-icon" />
                  <div>
                    <p className="perfil-label">Altura</p>
                    {editando
                      ? <input className="perfil-input small" type="text" inputMode="numeric" pattern="[0-9]*" value={form.altura} onChange={e => handleChange('altura', e.target.value)} placeholder="cm" />
                      : <p className="perfil-value">{form.altura ? `${form.altura} cm` : '-'}</p>
                    }
                  </div>
                </div>
                <div className="perfil-field half">
                  <img src="/img/peso.png" alt="peso" className="perfil-icon" />
                  <div>
                    <p className="perfil-label">Peso actual</p>
                    {editando
                      ? <input className="perfil-input small" type="text" inputMode="numeric" pattern="[0-9]*" value={form.peso} onChange={e => handleChange('peso', e.target.value)} placeholder="kg" />
                      : <p className="perfil-value">{form.peso ? `${form.peso} kg` : '-'}</p>
                    }
                  </div>
                </div>
              </div>

              <div className="perfil-field">
                <img src="/img/actividadfisica.png" alt="actividad" className="perfil-icon" />
                <div className="perfil-field-full">
                  <p className="perfil-label">Nivel de actividad física</p>
                  {editando
                    ? <div className="opciones-row">
                      {ACTIVIDAD_OPTS.map(op => (
                        <button key={op.value}
                          className={`opcion-btn ${form.actividad === op.value ? 'activa' : ''}`}
                          onClick={() => handleChange('actividad', op.value)}>
                          {op.label}
                        </button>
                      ))}
                    </div>
                    : <p className="perfil-value">{ACTIVIDAD_LABELS[form.actividad]}</p>
                  }
                </div>
              </div>

              <div className="perfil-field">
                <img src="/img/objetivo.png" alt="objetivo" className="perfil-icon" />
                <div className="perfil-field-full">
                  <p className="perfil-label">Objetivo</p>
                  {editando
                    ? <div className="opciones-row">
                      {OBJETIVO_OPTS.map(op => (
                        <button key={op.value}
                          className={`opcion-btn ${form.objetivo === op.value ? 'activa' : ''}`}
                          onClick={() => handleChange('objetivo', op.value)}>
                          {op.label}
                        </button>
                      ))}
                    </div>
                    : <p className="perfil-value">{OBJETIVO_LABELS[form.objetivo]}</p>
                  }
                </div>
              </div>
            </div>

            {/* METAS */}
            <div className="perfil-section">
              <p className="perfil-section-title">Tu meta diaria estimada</p>
              <div className="metas-grid">
                <div className="meta-card">
                  <img src="/img/calorias.png" alt="kcal" className="meta-icon" />
                  <p className="meta-valor">{metas.calorias.toLocaleString()}</p>
                  <p className="meta-label">kcal</p>
                </div>
                <div className="meta-card">
                  <img src="/img/proteinas.png" alt="proteínas" className="meta-icon" />
                  <p className="meta-valor">{metas.proteinas}</p>
                  <p className="meta-label">g proteínas</p>
                </div>
                <div className="meta-card">
                  <img src="/img/carbohidratos.png" alt="carbos" className="meta-icon" />
                  <p className="meta-valor">{metas.carbohidratos}</p>
                  <p className="meta-label">g carbos</p>
                </div>
                <div className="meta-card">
                  <img src="/img/grasas.png" alt="grasas" className="meta-icon" />
                  <p className="meta-valor">{metas.grasas}</p>
                  <p className="meta-label">g grasas</p>
                </div>
              </div>
              <div className="perfil-info-note">
                <img src="/img/info.png" alt="info" className="info-icon" />
                <p>Estos valores se ajustarán a medida que registres avances.</p>
              </div>
            </div>

          </div>{/* fin perfil-scroll */}

          {/* CERRAR SESIÓN */}
          {!editando && (
            <img
              src="/img/cerrarsesion.png"
              alt="cerrar sesión"
              className="cerrar-sesion-img"
              onClick={() => {
                localStorage.clear()
                window.location.href = '/'
              }}
            />
          )}

        </div>{/* fin perfil-body */}


        {/* NAV */}
        <div className="bottom-nav">
          <button className="nav-item" onClick={() => navigate('/home')}>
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
          <button className="nav-item active">
            <img src="/img/iconoperfil.png" alt="perfil" className="nav-icon" />
            <span>Perfil</span>
          </button>
        </div>

      </div>
    </div>
  )
}