import { Link } from 'react-router-dom'
import { NEGOCIO } from '../data/negocio'

export default function Footer() {
  return (
    <footer className="bg-negro-calido text-marfil/70">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 px-6 py-6 text-center text-xs md:flex-row md:justify-between md:text-left">
        <p>
          <span className="font-titulo text-sm text-marfil">{NEGOCIO.nombre}</span>
          <span className="mx-2">·</span>
          Choloma, Cortés
        </p>
        <Link to="/acceso" className="opacity-50 transition hover:opacity-100">
          Acceso del personal
        </Link>
      </div>
    </footer>
  )
}