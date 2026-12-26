import { useState } from 'react'
import logo from '../assets/logo-principal.png'

const ENLACES = [
  { texto: 'Inicio', destino: '#inicio' },
  { texto: 'Conócenos', destino: '#conocenos' },
  { texto: 'Piezas', destino: '#piezas' },
  { texto: 'Ubicación', destino: '#ubicacion' },
]

export default function Header() {
  const [abierto, setAbierto] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-arena bg-marfil/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
        <a href="#inicio" className="flex items-center gap-3">
  <img src={logo} alt="" className="h-11 w-auto object-contain" />
  <span className="leading-tight">
    <span className="block font-titulo text-lg tracking-wide">LAURA'S STORE</span>
    <span className="hidden text-[10px] uppercase tracking-[0.2em] text-taupe sm:block">
      Ropa · Calzado · Gorras · Accesorios
    </span>
  </span>
</a>

        <nav className="hidden gap-8 md:flex">
          {ENLACES.map((e) => (
            <a
              key={e.destino}
              href={e.destino}
              className="text-sm tracking-wide text-negro-calido transition hover:text-dorado"
            >
              {e.texto}
            </a>
          ))}
        </nav>

        <button
          onClick={() => setAbierto(!abierto)}
          aria-label="Abrir menú"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-arena text-xl md:hidden"
        >
          {abierto ? '✕' : '☰'}
        </button>
      </div>

      {abierto && (
        <nav className="flex flex-col border-t border-arena bg-marfil px-4 pb-3 md:hidden">
          {ENLACES.map((e) => (
            <a
              key={e.destino}
              href={e.destino}
              onClick={() => setAbierto(false)}
              className="border-b border-arena/60 py-3 text-negro-calido"
            >
              {e.texto}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}