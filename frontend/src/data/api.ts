import type { Pieza } from './piezas'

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