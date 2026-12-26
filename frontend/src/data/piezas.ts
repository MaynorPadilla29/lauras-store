import foto1 from '../assets/logo-isotipo.png'
import foto2 from '../assets/logo-isotipo.png'
import foto3 from '../assets/logo-isotipo.png'

export interface Pieza {
  id: number
  foto: string
  nota: string
  seccion: 'Surtido nuevo' | 'Accesorios' | 'Gorras y destacados'
  fecha: string
}

export const piezas: Pieza[] = [
  { id: 1, foto: foto1, nota: 'Camisa de lino, talla M', seccion: 'Surtido nuevo', fecha: '26 dic 2026' },
  { id: 2, foto: foto2, nota: 'Tenis casuales blancos, talla 42', seccion: 'Surtido nuevo', fecha: '26 dic 2026' },
  { id: 3, foto: foto3, nota: 'Gorra de algodón', seccion: 'Gorras y destacados', fecha: '26 dic 2026' },
]