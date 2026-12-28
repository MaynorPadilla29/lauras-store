
export interface Pieza {
  id: number
  foto: string
  nota: string
  seccion: 'Surtido nuevo' | 'Accesorios' | 'Gorras y destacados'
  fecha: string
}

export const piezas: Pieza[] = [
  { id: 1, foto: "https://delency.com/cdn/shop/files/shirtlinen.jpg?v=1779474388", nota: 'Camisa de lino, talla M', seccion: 'Surtido nuevo', fecha: '26 dic 2026' },
  { id: 2, foto: "https://hn.kennethcolelatino.com/cdn/shop/files/MK2162LE_WHITE_4_384e89d9-d328-4828-b242-4a341bffc75f.jpg?v=1794600912", nota: 'Tenis casuales blancos, talla 42', seccion: 'Surtido nuevo', fecha: '26 dic 2026' },
  { id: 3, foto: "https://articulospromocionaleskw.com/wp-content/uploads/gep-003-n-gorra-de-algodon-color-negro.jpg", nota: 'Gorra de algodón', seccion: 'Gorras y destacados', fecha: '26 dic 2026' },
]