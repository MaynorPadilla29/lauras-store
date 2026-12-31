import type { CategoriaGasto } from './api'

export const CATEGORIAS: { valor: CategoriaGasto; texto: string }[] = [
  { valor: 'Fardo', texto: 'Fardo' },
  { valor: 'Accesorios', texto: 'Accesorios' },
  { valor: 'Alquiler', texto: 'Alquiler' },
  { valor: 'Energia', texto: 'Energía' },
  { valor: 'Agua', texto: 'Agua' },
  { valor: 'Planilla', texto: 'Planilla' },
  { valor: 'Insumos', texto: 'Insumos' },
  { valor: 'Otros', texto: 'Otros' },
]

export const CATEGORIAS_MANUALES = CATEGORIAS.filter((c) => c.valor !== 'Fardo')

export function etiquetaCategoria(categoria: CategoriaGasto) {
  return CATEGORIAS.find((c) => c.valor === categoria)?.texto ?? categoria
}