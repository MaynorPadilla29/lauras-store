const CLAVE = 'lauras-sesion'

export interface Sesion {
  token: string
  expira: string
  nombre: string
  roles: string[]
}

export function guardarSesion(sesion: Sesion) {
  localStorage.setItem(CLAVE, JSON.stringify(sesion))
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE)
}

export function obtenerSesion(): Sesion | null {
  const texto = localStorage.getItem(CLAVE)
  if (!texto) return null
  try {
    const sesion: Sesion = JSON.parse(texto)
    if (new Date(sesion.expira) <= new Date()) {
      cerrarSesion()
      return null
    }
    return sesion
  } catch {
    cerrarSesion()
    return null
  }
}

export function tieneRol(...roles: string[]) {
  const sesion = obtenerSesion()
  return !!sesion && sesion.roles.some((r) => roles.includes(r))
}