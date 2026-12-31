import type { CategoriaGasto } from './api'

export const TH =
  'border-b-2 border-negro-calido px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-taupe'

export const THN = TH.replace('text-left', 'text-right')

export const TD = 'border-b border-arena px-2 py-1.5 text-xs'

export const TDN = `${TD} text-right tabular-nums`

export const TD_TOTAL =
  'border-t-2 border-negro-calido px-2 py-2 text-xs font-semibold'

export const COLOR_CATEGORIA: Record<CategoriaGasto, string> = {
  Fardo: '#29251F',
  Accesorios: '#B49A5A',
  Alquiler: '#8C5A3C',
  Energia: '#D9A441',
  Agua: '#5B7F95',
  Planilla: '#6E6355',
  Insumos: '#A8B08A',
  Otros: '#C9B79C',
}