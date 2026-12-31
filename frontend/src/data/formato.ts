export const lempiras = (n: number) =>
  `L ${n.toLocaleString('es-HN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

export const lempirasTicket = (n: number) =>
  `L ${n.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function aUtc(iso: string) {
  return /(Z|[+-]\d{2}:\d{2})$/.test(iso) ? iso : iso + 'Z'
}

export function fechaHoraLocal(iso: string) {
  return new Date(aUtc(iso)).toLocaleString('es-HN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'America/Tegucigalpa',
  })
}

export function hoyIso() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Tegucigalpa' })
}

export function fechaCorta(iso: string) {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}