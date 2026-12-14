import { describe, expect, it } from 'vitest'
import { fechaDeHoy, mismoHueco, validarReserva, type HuecoOcupado } from '../reservas'

// Fecha fija para que los tests no dependan del día en que se ejecutan.
// 2027-03-10 es miércoles; 2027-03-14, domingo.
const contexto = { hoy: '2027-03-10', modelos: ['a110', 'a110-gts'] }
const valida = { modelo: 'a110-gts', fecha: '2027-03-11', hora: '10:00', nombre: 'Ana', email: 'ana@ejemplo.com' }

function errores(cuerpo: unknown) {
  const resultado = validarReserva(cuerpo, contexto)
  if (resultado.ok) throw new Error('Se esperaba que la reserva no fuera válida')
  return resultado.errores
}

describe('validarReserva', () => {
  it('acepta una reserva correcta y quita espacios sobrantes', () => {
    const resultado = validarReserva({ ...valida, nombre: '  Ana  ', email: ' ana@ejemplo.com ' }, contexto)
    expect(resultado).toEqual({ ok: true, datos: valida })
  })

  it('mañana es el primer día válido: hoy y ayer no', () => {
    expect(validarReserva({ ...valida, fecha: '2027-03-11' }, contexto).ok).toBe(true)
    expect(errores({ ...valida, fecha: '2027-03-10' }).fecha).toMatch(/a partir de mañana/)
    expect(errores({ ...valida, fecha: '2027-03-09' }).fecha).toMatch(/a partir de mañana/)
  })

  it('compara bien fechas de distinto mes y año', () => {
    expect(validarReserva({ ...valida, fecha: '2028-01-04' }, contexto).ok).toBe(true)
    expect(errores({ ...valida, fecha: '2026-12-31' }).fecha).toMatch(/a partir de mañana/)
  })

  it('rechaza los domingos y acepta los sábados', () => {
    expect(errores({ ...valida, fecha: '2027-03-14' }).fecha).toMatch(/domingos/)
    expect(validarReserva({ ...valida, fecha: '2027-03-13' }, contexto).ok).toBe(true)
  })

  it('rechaza fechas que no existen', () => {
    expect(errores({ ...valida, fecha: '2027-02-30' }).fecha).toMatch(/no existe/)
    expect(errores({ ...valida, fecha: '2027-13-01' }).fecha).toMatch(/no existe/)
  })

  it('rechaza fechas con otro formato', () => {
    expect(errores({ ...valida, fecha: '11/03/2027' }).fecha).toBe('Elige una fecha')
    expect(errores({ ...valida, fecha: '' }).fecha).toBe('Elige una fecha')
  })

  it('solo acepta las horas de la lista', () => {
    expect(errores({ ...valida, hora: '14:00' }).hora).toMatch(/horas disponibles/)
    expect(errores({ ...valida, hora: '10:30' }).hora).toMatch(/horas disponibles/)
  })

  it('rechaza un modelo que no está en la gama', () => {
    expect(errores({ ...valida, modelo: 'a120' }).modelo).toMatch(/no está en la gama/)
  })

  it('el nombre necesita al menos 2 letras sin contar espacios', () => {
    expect(errores({ ...valida, nombre: ' A ' }).nombre).toBe('Escribe tu nombre')
    expect(errores({ ...valida, nombre: 'x'.repeat(61) }).nombre).toMatch(/60/)
  })

  it('rechaza correos mal escritos', () => {
    expect(errores({ ...valida, email: 'ana@' }).email).toBe('Escribe un correo válido')
    expect(errores({ ...valida, email: 'ana.ejemplo.com' }).email).toBe('Escribe un correo válido')
  })

  it('devuelve un error por cada campo que falla, no solo el primero', () => {
    expect(Object.keys(errores({ modelo: 'a120', fecha: '', hora: '', nombre: '', email: '' })).sort()).toEqual([
      'email',
      'fecha',
      'hora',
      'modelo',
      'nombre',
    ])
  })

  it('no revienta si el cuerpo no es un objeto', () => {
    expect(validarReserva(null, contexto).ok).toBe(false)
    expect(validarReserva('reserva', contexto).ok).toBe(false)
    expect(validarReserva([], contexto).ok).toBe(false)
  })
})

describe('fechaDeHoy', () => {
  it('usa la hora de España, no la UTC del servidor', () => {
    // 23:30 UTC del 31 de diciembre ya es 1 de enero en Madrid (UTC+1 en invierno)
    expect(fechaDeHoy(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01')
    expect(fechaDeHoy(new Date('2026-12-31T22:30:00Z'))).toBe('2026-12-31')
  })

  it('tiene en cuenta el horario de verano (UTC+2)', () => {
    expect(fechaDeHoy(new Date('2027-07-14T22:30:00Z'))).toBe('2027-07-15')
  })
})

describe('mismoHueco', () => {
  const hueco: HuecoOcupado = { modelo: 'a110', fecha: '2027-03-11', hora: '10:00' }

  it('coincide solo si modelo, fecha y hora son iguales', () => {
    expect(mismoHueco(hueco, { ...hueco })).toBe(true)
    expect(mismoHueco(hueco, { ...hueco, modelo: 'a110-gts' })).toBe(false)
    expect(mismoHueco(hueco, { ...hueco, fecha: '2027-03-12' })).toBe(false)
    expect(mismoHueco(hueco, { ...hueco, hora: '11:00' })).toBe(false)
  })
})
