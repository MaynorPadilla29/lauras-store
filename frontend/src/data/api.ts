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

// ---------- POS ----------

async function llamar<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = obtenerToken()

  const cabeceras = new Headers(opciones.headers)
  cabeceras.set('Authorization', `Bearer ${token}`)

  const respuesta = await fetch(ruta, { ...opciones, headers: cabeceras })

  if (respuesta.status === 401) sesionRechazada()
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    throw new Error(cuerpo?.error ?? 'No se pudo completar la operación.')
  }
  if (respuesta.status === 204) return undefined as T
  return respuesta.json()
}

export type TipoArticulo = 'Pieza' | 'Accesorio'
export type MetodoPago = 'Efectivo' | 'Pos' | 'Mixto'

export interface PrecioRapido {
  id: number
  monto: number
  activo: boolean
}

export interface LineaVentaEnvio {
  tipo: TipoArticulo
  cantidad: number
  precioUnitario: number
}

export interface NuevaVenta {
  lineas: LineaVentaEnvio[]
  metodoPago: MetodoPago
  montoPos: number
  efectivoRecibido: number
}

export interface LineaVenta extends LineaVentaEnvio {
  subtotal: number
  esPrecioLibre: boolean
}

export interface VentaCreada {
  id: number
  numeroTicket: string
  fechaHora: string
  total: number
  metodoPago: MetodoPago
  montoEfectivo: number
  montoPos: number
  efectivoRecibido: number
  cambio: number
  lineas: LineaVenta[]
}

export function obtenerPreciosRapidos(): Promise<PrecioRapido[]> {
  return llamar<PrecioRapido[]>('/api/precios-rapidos')
}

export function crearVenta(venta: NuevaVenta): Promise<VentaCreada> {
  return llamar<VentaCreada>('/api/ventas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(venta),
  })
}

export type EstadoVenta = 'Emitida' | 'Anulada'

export interface VentaDelDia extends VentaCreada {
  estado: EstadoVenta
  motivoAnulacion: string | null
}

export function obtenerVentasHoy(): Promise<VentaDelDia[]> {
  return llamar<VentaDelDia[]>('/api/ventas/hoy')
}

export function anularVenta(id: number, motivo: string): Promise<void> {
  return llamar<void>(`/api/ventas/${id}/anular`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ motivo }),
  })
}


// ---------- Caja ----------

export interface CajaResumen {
  id: number
  fecha: string
  montoApertura: number
  estado: 'Abierto' | 'Cerrado'
  cantidadVentas: number
  cantidadAnuladas: number
  totalVendido: number
  totalEfectivo: number
  totalPos: number
  efectivoEsperado: number
  efectivoContado: number | null
  diferencia: number | null
  cerradoEn: string | null
}

const JSON_CABECERA = { 'Content-Type': 'application/json' }

export function obtenerCajaHoy(): Promise<CajaResumen> {
  return llamar<CajaResumen>('/api/caja/hoy')
}

export function cambiarApertura(montoApertura: number): Promise<CajaResumen> {
  return llamar<CajaResumen>('/api/caja/apertura', {
    method: 'PUT',
    headers: JSON_CABECERA,
    body: JSON.stringify({ montoApertura }),
  })
}

export function cerrarCaja(efectivoContado: number): Promise<CajaResumen> {
  return llamar<CajaResumen>('/api/caja/cerrar', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify({ efectivoContado }),
  })
}

export function reabrirCaja(motivo: string): Promise<CajaResumen> {
  return llamar<CajaResumen>('/api/caja/reabrir', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify({ motivo }),
  })
}

export interface UsuarioAdmin {
  id: number
  nombre: string
  nombreUsuario: string
  activo: boolean
  ultimoAcceso: string | null
  creadoEn: string
  roles: string[]
}

export function obtenerUsuarios(): Promise<UsuarioAdmin[]> {
  return llamar<UsuarioAdmin[]>('/api/usuarios')
}

export function crearUsuario(datos: {
  nombre: string
  nombreUsuario: string
  password: string
  roles: string[]
}): Promise<UsuarioAdmin> {
  return llamar<UsuarioAdmin>('/api/usuarios', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify(datos),
  })
}

export function actualizarUsuario(
  id: number,
  datos: { nombre: string; activo: boolean; roles: string[] },
): Promise<UsuarioAdmin> {
  return llamar<UsuarioAdmin>(`/api/usuarios/${id}`, {
    method: 'PUT',
    headers: JSON_CABECERA,
    body: JSON.stringify(datos),
  })
}

export function restablecerPassword(id: number, nuevaPassword: string): Promise<void> {
  return llamar<void>(`/api/usuarios/${id}/password`, {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify({ nuevaPassword }),
  })
}

export function cambiarMiPassword(
  passwordActual: string,
  nuevaPassword: string,
): Promise<void> {
  return llamar<void>('/api/auth/cambiar-password', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify({ passwordActual, nuevaPassword }),
  })
}

export type TipoFardo =
  | 'RopaHombre'
  | 'RopaMujer'
  | 'RopaMixta'
  | 'RopaInfantil'
  | 'Calcetines'
  | 'Calzado'
  | 'Hogar'
  | 'Gorras'

export interface FardoPiezaApi {
  precio: number
  cantidad: number
  subtotal: number
}

export interface FardoApi {
  id: number
  gastoId: number
  fecha: string
  tipo: TipoFardo
  costo: number
  piezasMerma: number
  totalPiezas: number
  valorProyectado: number
  utilidadProyectada: number
  nota: string | null
  fechaClasificacion: string | null
  estadoGasto: 'Activo' | 'Anulado'
  numeroFactura: string | null
  rtn: string | null
  fotoUrl: string | null
  piezas: FardoPiezaApi[]
}

export interface ListaFardos {
  desde: string
  hasta: string
  totalCosto: number
  totalValorProyectado: number
  fardos: FardoApi[]
}

export interface PiezaDatos {
  precio: number
  cantidad: number
}

export interface DatosNuevoFardo {
  fecha: string
  tipo: TipoFardo
  costoTotal: number
  piezasMerma: number
  fechaClasificacion: string | null
  nota: string | null
  numeroFactura: string | null
  rtn: string | null
  piezas: PiezaDatos[]
}

export interface DatosEdicionFardo {
  tipo: TipoFardo
  piezasMerma: number
  fechaClasificacion: string | null
  nota: string | null
  piezas: PiezaDatos[]
}

export function obtenerFardos(desde?: string, hasta?: string): Promise<ListaFardos> {
  const q = new URLSearchParams()
  if (desde) q.set('desde', desde)
  if (hasta) q.set('hasta', hasta)
  const texto = q.toString()
  return llamar<ListaFardos>(`/api/fardos${texto ? `?${texto}` : ''}`)
}

export function crearFardo(
  datos: DatosNuevoFardo,
): Promise<{ id: number; gastoId: number }> {
  return llamar<{ id: number; gastoId: number }>('/api/fardos', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify(datos),
  })
}

export function editarFardo(id: number, datos: DatosEdicionFardo): Promise<FardoApi> {
  return llamar<FardoApi>(`/api/fardos/${id}`, {
    method: 'PUT',
    headers: JSON_CABECERA,
    body: JSON.stringify(datos),
  })
}

export function anularGasto(id: number, motivo: string): Promise<void> {
  return llamar<void>(`/api/gastos/${id}/anular`, {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify({ motivo }),
  })
}

export function subirFotoGasto(id: number, foto: File): Promise<{ fotoUrl: string }> {
  const datos = new FormData()
  datos.append('Foto', foto)
  return llamar<{ fotoUrl: string }>(`/api/gastos/${id}/foto`, {
    method: 'PUT',
    body: datos,
  })
}

export type CategoriaGasto =
  | 'Fardo'
  | 'Accesorios'
  | 'Alquiler'
  | 'Energia'
  | 'Agua'
  | 'Planilla'
  | 'Insumos'
  | 'Otros'

export interface GastoApi {
  id: number
  fecha: string
  categoria: CategoriaGasto
  monto: number
  descripcion: string | null
  numeroFactura: string | null
  rtn: string | null
  fotoUrl: string | null
  estado: 'Activo' | 'Anulado'
  creadoPor: string
  creadoEn: string
  fardoId: number | null
}

export interface ListaGastos {
  desde: string
  hasta: string
  totalActivo: number
  gastos: GastoApi[]
}

export interface DatosNuevoGasto {
  fecha: string
  categoria: CategoriaGasto
  monto: number
  descripcion: string | null
  numeroFactura: string | null
  rtn: string | null
}

export function obtenerGastos(
  desde?: string,
  hasta?: string,
  categoria?: CategoriaGasto,
): Promise<ListaGastos> {
  const q = new URLSearchParams()
  if (desde) q.set('desde', desde)
  if (hasta) q.set('hasta', hasta)
  if (categoria) q.set('categoria', categoria)
  const texto = q.toString()
  return llamar<ListaGastos>(`/api/gastos${texto ? `?${texto}` : ''}`)
}

export function crearGasto(datos: DatosNuevoGasto): Promise<{ id: number }> {
  return llamar<{ id: number }>('/api/gastos', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify(datos),
  })
}

export type MetodoPagoReporte = 'Efectivo' | 'Pos' | 'Mixto'

export interface CajaDia {
  fecha: string
  ventasEmitidas: number
  montoApertura: number
  efectivoCobrado: number
  posCobrado: number
  efectivoEsperado: number
  efectivoContado: number | null
  diferencia: number | null
  estado: string
  cerradoPor: string | null
  cerradoEn: string | null
}

export interface HistorialCajas {
  mes: string
  totalDias: number
  diasAbiertos: number
  totalSobrante: number
  totalFaltante: number
  cajas: CajaDia[]
}

export interface VentaMesFila {
  id: number
  numeroTicket: string | null
  fechaHora: string
  cajero: string
  metodoPago: MetodoPagoReporte
  total: number
  montoEfectivo: number
  montoPos: number
  estado: 'Emitida' | 'Anulada'
}

export interface VentasMes {
  mes: string
  cantidadEmitidas: number
  cantidadAnuladas: number
  totalVendido: number
  totalEfectivo: number
  totalPos: number
  ventas: VentaMesFila[]
}

export interface DiaVentas {
  fecha: string
  efectivo: number
  pos: number
  total: number
  cantidad: number
}

export interface ResumenVentas {
  mes: string
  cantidadVentas: number
  cantidadAnuladas: number
  totalVendido: number
  totalEfectivo: number
  totalPos: number
  ticketPromedio: number
  dias: DiaVentas[]
}

export interface GastoCategoriaFila {
  categoria: CategoriaGasto
  total: number
  cantidad: number
  porcentaje: number
}

export interface GastosCategoria {
  mes: string
  totalGeneral: number
  categorias: GastoCategoriaFila[]
}

export interface VentaAnulada {
  numeroTicket: string | null
  fechaVenta: string
  total: number
  metodoPago: MetodoPagoReporte
  anuladaPor: string
  anuladaEn: string | null
  motivo: string | null
}

export interface AccionAuditoria {
  fecha: string
  usuario: string
  accion: string
  entidad: string
  detalle: string | null
}

export interface Anulaciones {
  mes: string
  ventasAnuladas: VentaAnulada[]
  acciones: AccionAuditoria[]
}

const consultaMes = (mes: string) => `?mes=${encodeURIComponent(mes)}`

export function obtenerHistorialCajas(mes: string): Promise<HistorialCajas> {
  return llamar<HistorialCajas>(`/api/reportes/historial-cajas${consultaMes(mes)}`)
}

export function obtenerVentasMes(mes: string): Promise<VentasMes> {
  return llamar<VentasMes>(`/api/reportes/ventas-mes${consultaMes(mes)}`)
}

export function obtenerResumenVentas(mes: string): Promise<ResumenVentas> {
  return llamar<ResumenVentas>(`/api/reportes/resumen-ventas${consultaMes(mes)}`)
}

export function obtenerGastosCategoria(mes: string): Promise<GastosCategoria> {
  return llamar<GastosCategoria>(`/api/reportes/gastos-categoria${consultaMes(mes)}`)
}

export function obtenerAnulaciones(mes: string): Promise<Anulaciones> {
  return llamar<Anulaciones>(`/api/reportes/anulaciones${consultaMes(mes)}`)
}

export function obtenerCajasPendientes(): Promise<CajaResumen[]> {
  return llamar<CajaResumen[]>('/api/caja/pendientes')
}

export function cerrarCajaPendiente(
  fecha: string,
  efectivoContado: number,
): Promise<CajaResumen> {
  return llamar<CajaResumen>('/api/caja/cerrar-pendiente', {
    method: 'POST',
    headers: JSON_CABECERA,
    body: JSON.stringify({ fecha, efectivoContado }),
  })
}