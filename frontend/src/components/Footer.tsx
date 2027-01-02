import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { NEGOCIO } from '../data/negocio'

export default function Footer() {
  return (
    <footer className="border-t border-dorado/30 bg-negro-calido text-marfil/70">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5 text-xs">
        <p>
          <span className="font-titulo text-sm text-marfil">{NEGOCIO.nombre}</span>
          <span className="mx-2">·</span>
          Choloma, Cortés
        </p>
        <Link
          to="/acceso"
          aria-label="Acceso del personal"
          title="Acceso del personal"
          className="flex h-10 w-10 items-center justify-center rounded-full text-marfil/25 transition hover:bg-marfil/10 hover:text-marfil"
        >
          <Lock size={14} />
        </Link>
      </div>
    </footer>
  )
}