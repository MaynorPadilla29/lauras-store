import { NEGOCIO } from '../data/negocio'

const DATOS = [
  { numero: '13+', texto: 'años en Choloma' },
  { numero: '6', texto: 'personas en la familia' },
]

export default function Conocenos() {
  return (
    <section id="conocenos" className="scroll-mt-16 bg-arena">
      <div className="mx-auto max-w-3xl px-6 pb-10 pt-12 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-taupe">Conócenos</p>
        <h2 className="mt-2 font-titulo text-3xl">Un negocio de familia</h2>
        <div className="mx-auto my-5 h-px w-16 bg-dorado" />
        <p className="text-taupe">
          Laura's Store es una tienda familiar unisex. Desde hace más de 13 años
          seleccionamos con cariño cada pieza para que encuentres algo que te
          guste a un precio accesible.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          {DATOS.map((d) => (
            <div key={d.texto}>
              <p className="font-titulo text-3xl text-dorado">{d.numero}</p>
              <p className="mt-1 text-xs text-negro-calido">{d.texto}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-4 text-left md:grid-cols-2">
          <div className="rounded-2xl bg-marfil p-5">
            <h3 className="font-semibold">Horario de atención</h3>
            <ul className="mt-2 space-y-1 text-sm text-taupe">
              <li className="flex justify-between gap-4">
                <span>Lunes a sábado</span>
                <span>8:00 a. m. – 6:00 p. m.</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>Domingo</span>
                <span>8:30 a. m. – 5:00 p. m.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-marfil p-5">
            <h3 className="font-semibold">Teléfono y WhatsApp</h3>
            <p className="mt-2 font-titulo text-2xl">{NEGOCIO.telefono}</p>
            <p className="mt-1 text-sm text-taupe">Llámanos o escríbenos.</p>
          </div>
        </div>
      </div>
    </section>
  )
}