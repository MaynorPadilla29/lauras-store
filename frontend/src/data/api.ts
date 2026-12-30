import type { Pieza } from './piezas'
import { obtenerSesion, cerrarSesion } from './sesion'

interface PiezaApi {
  id: number
  fotoUrl: string
  nota: string | null
  fechaPublicacion: string
}

interface SeccionApi {
  id: number
  nombre: string
  piezas: PiezaApi[]
}

function formatearFecha(iso: string) {
  const utc = /(Z|[+-]\d{2}:\d{2})$/.test(iso) ? iso : iso + 'Z'
  return new Date(utc).toLocaleDateString('es-HN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Tegucigalpa',
  })
}

export async function obtenerVitrina(): Promise<Pieza[]> {
  const respuesta = await fetch('/api/vitrina')
  if (!respuesta.ok) throw new Error('No se pudo cargar la vitrina')

  const secciones: SeccionApi[] = await respuesta.json()
  return secciones.flatMap((s) =>
    s.piezas.map((p) => ({
      id: p.id,
      foto: p.fotoUrl,
      nota: p.nota ?? '',
      seccion: s.nombre as Pieza['seccion'],
      fecha: formatearFecha(p.fechaPublicacion),
    })),
  )
}

export interface SeccionVitrina {
  id: number
  nombre: string
}

export async function obtenerSecciones(): Promise<SeccionVitrina[]> {
  const respuesta = await fetch('/api/vitrina')
  if (!respuesta.ok) throw new Error('No se pudieron cargar las secciones')
  const secciones: SeccionApi[] = await respuesta.json()
  return secciones.map((s) => ({ id: s.id, nombre: s.nombre }))
}

export class SesionVencidaError extends Error {
  constructor() {
    super('Tu sesión venció. Ingresa de nuevo.')
    this.name = 'SesionVencidaError'
  }
}

function obtenerToken(): string {
  const sesion = obtenerSesion()
  if (!sesion) throw new SesionVencidaError()
  return sesion.token
}

function sesionRechazada(): never {
  cerrarSesion()
  throw new SesionVencidaError()
}

export async function publicarPieza(datos: {
  seccionId: number
  nota: string
  foto: File
}): Promise<void> {
  const token = obtenerToken()

  const formulario = new FormData()
  formulario.append('SeccionId', String(datos.seccionId))
  formulario.append('Nota', datos.nota)
  formulario.append('Foto', datos.foto)

  const respuesta = await fetch('/api/vitrina', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formulario,
  })

  if (respuesta.status === 401) sesionRechazada()
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    throw new Error(cuerpo?.mensaje ?? 'No se pudo publicar la pieza.')
  }
}

export async function retirarPieza(id: number): Promise<void> {
  const token = obtenerToken()

  const respuesta = await fetch(`/api/vitrina/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (respuesta.status === 401) sesionRechazada()
  if (!respuesta.ok && respuesta.status !== 404) {
    throw new Error('No se pudo retirar la pieza.')
  }
}