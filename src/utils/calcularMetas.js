export function calcularMetas(perfil) {
  const { edad, sexo, peso, actividad, objetivo } = perfil || {}
  if (!edad || !peso) return { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }

  const e = Number(edad)
  const p = Number(peso)

  // PASO 1 — MB según FAO/OMS 2001
  let tmb = 0
  if (sexo === 'masculino') {
    if (e < 3)       tmb = 59.5 * p - 30.4
    else if (e < 10) tmb = 22.7 * p + 504.3
    else if (e < 18) tmb = 17.7 * p + 658.2
    else if (e < 30) tmb = 15.1 * p + 692.2
    else if (e < 60) tmb = 11.5 * p + 873.1
    else             tmb = 11.7 * p + 587.7
  } else {
    if (e < 3)       tmb = 58.3 * p - 31.1
    else if (e < 10) tmb = 20.3 * p + 485.9
    else if (e < 18) tmb = 13.4 * p + 692.6
    else if (e < 30) tmb = 14.8 * p + 486.6
    else if (e < 60) tmb =  8.1 * p + 845.6
    else             tmb =  9.1 * p + 658.5
  }

  // PASO 2 — GET según actividad física
  const factores = {
    sedentario: 1.2,
    ligero:     1.375,
    moderado:   1.55,
    activo:     1.725,
    muyActivo:  1.9,
  }
  let get = tmb * (factores[actividad] || 1.55)

  if (objetivo === 'bajar') get -= 400
  if (objetivo === 'subir') get += 250

  const calorias = Math.round(get)

  // PASO 3 — Macros con porcentajes fijos (FAO/OMS punto medio)
  // Carbs: 60%, Proteínas: 15%, Grasas: 25% → suma 100%
  const carbohidratos = Math.round((calorias * 0.60) / 4)
  const proteinas     = Math.round((calorias * 0.15) / 4)
  const grasas        = Math.round((calorias * 0.25) / 9)

  return { calorias, proteinas, carbohidratos, grasas }
}