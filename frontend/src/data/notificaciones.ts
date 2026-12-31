import { createContext, useContext } from 'react'

export type TipoNotificacion = 'exito' | 'error' | 'aviso' | 'info'

export interface OpcionesConfirmar {
  titulo: string
  mensaje?: string
  textoConfirmar?: string
  textoCancelar?: string
  tono?: 'normal' | 'peligro'
}

export interface Notificador {
  exito: (titulo: string, detalle?: string) => void
  error: (titulo: string, detalle?: string) => void
  aviso: (titulo: string, detalle?: string) => void
  info: (titulo: string, detalle?: string) => void
  confirmar: (opciones: OpcionesConfirmar) => Promise<boolean>
}

export const ContextoNotificaciones = createContext<Notificador | null>(null)

export function useNotificaciones(): Notificador {
  const contexto = useContext(ContextoNotificaciones)
  if (!contexto) {
    throw new Error('useNotificaciones debe usarse dentro de ProveedorNotificaciones')
  }
  return contexto
}