import { useState } from 'react'
import { Menu, MessageCircle, X } from 'lucide-react'
import logo from '../assets/logo-principal.png'
import { NEGOCIO } from '../data/negocio'

const ENLACES = [
  { texto: 'Inicio', destino: '#inicio' },
  { texto: 'Conócenos', destino: '#conocenos' },
  { texto: 'Piezas', destino: '#piezas' },
  { texto: 'Ubicación', destino: '#ubicacion' },
]

export default function Header() {
  const [abierto, setAbierto] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-dorado/30 bg-marfil/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2">
        <a href="#inicio" className="flex items-center gap-3">
          <img src={logo} alt="" className="h-11 w-auto object-contain" />
          <span className="leading-tight">
            <span className="block font-titulo text-lg tracking-wide">LAURA'S STORE</span>
            <span className="hidden text-[10px] uppercase tracking-[0.2em] text-taupe sm:block">
              Ropa · Calzado · Gorras · Accesorios
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {ENLACES.map((e) => (
            <a
              key={e.destino}
              href={e.destino}
              className="text-sm tracking-wide text-negro-calido transition hover:text-dorado"
            >
              {e.texto}
            </a>
          ))}
          <a
            href={`https://wa.me/${NEGOCIO.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-negro-calido px-4 py-2 text-sm text-marfil transition hover:bg-dorado"
          >
            <MessageCircle size={16} />
            Escríbenos
          </a>
        </nav>

        <button
          onClick={() => setAbierto(!abierto)}
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierto}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-arena md:hidden"
        >
          {abierto ? <X size={20} /> : <Menu size={20} />}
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
          <a
            href={`https://wa.me/${NEGOCIO.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-negro-calido py-3 text-marfil"
          >
            <MessageCircle size={16} />
            Escríbenos por WhatsApp
          </a>
        </nav>
      )}
    </header>
  )
}