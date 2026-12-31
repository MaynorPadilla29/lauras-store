import type { TipoFardo } from './api'

export const TIPOS_FARDO: { valor: TipoFardo; texto: string }[] = [
  { valor: 'RopaHombre', texto: 'Ropa de hombre' },
  { valor: 'RopaMujer', texto: 'Ropa de mujer' },
  { valor: 'RopaMixta', texto: 'Ropa mixta' },
  { valor: 'RopaInfantil', texto: 'Ropa infantil' },
  { valor: 'Calcetines', texto: 'Calcetines' },
  { valor: 'Calzado', texto: 'Calzado' },
  { valor: 'Hogar', texto: 'Hogar (sábanas, cortinas, cobertores)' },
  { valor: 'Gorras', texto: 'Gorras' },
]

export function etiquetaTipo(tipo: TipoFardo) {
  return TIPOS_FARDO.find((t) => t.valor === tipo)?.texto ?? tipo
}