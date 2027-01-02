import { useEffect, useState } from "react";
import Header from "../components/Header";
import Hero from "../components/Hero";
import FiltroSecciones from "../components/FiltroSecciones";
import VisorPiezas from "../components/VisorPiezas";
import TarjetaPieza from "../components/TarjetaPieza";
import Visitanos from "../components/Visitanos";
import Footer from "../components/Footer";
import BotonWhatsApp from "../components/BotonWhatsApp";
import Conocenos from "../components/Conocenos";
import { obtenerVitrina } from "../data/api";
import type { Pieza } from "../data/piezas";

const SECCIONES = [
  "Todas",
  "Surtido nuevo",
  "Accesorios",
  "Gorras y destacados",
];

export default function Vitrina() {
  const [piezas, setPiezas] = useState<Pieza[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [seccion, setSeccion] = useState("Todas");
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    obtenerVitrina()
      .then(setPiezas)
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  }, []);

  const visibles =
    seccion === "Todas" ? piezas : piezas.filter((p) => p.seccion === seccion);

  function elegir(s: string) {
    setSeccion(s);
    setIndice(0);
  }

  return (
    <div>
      <Header />
      <Hero />
      <Conocenos />

      <section id="piezas" className="scroll-mt-16 bg-marfil pb-10 pt-14">
        <div className="mx-auto max-w-md md:max-w-5xl">
          <p className="text-center text-xs uppercase tracking-[0.3em] text-taupe">
            Vitrina
          </p>
          <h2 className="mt-2 text-center font-titulo text-3xl md:text-4xl">
            Nuestras piezas
          </h2>
          <div className="mx-auto mb-4 mt-4 h-0.5 w-16 bg-dorado" />
          <p className="mx-auto mb-6 max-w-md px-6 text-center text-sm text-taupe">
            Mira lo último que publicamos y escríbenos por WhatsApp si algo te
            gusta.
          </p>

          <FiltroSecciones
            secciones={SECCIONES}
            activa={seccion}
            alElegir={elegir}
          />

          {cargando ? (
            <p className="px-4 py-10 text-center text-taupe">
              Cargando piezas...
            </p>
          ) : error ? (
            <p className="px-4 py-10 text-center text-taupe">
              No pudimos cargar las piezas. Intenta de nuevo más tarde.
            </p>
          ) : visibles.length > 0 ? (
            <>
              <div className="md:hidden">
                <VisorPiezas
                  key={seccion}
                  piezas={visibles}
                  alCambiar={setIndice}
                />
                <div className="px-4">
                  <BotonWhatsApp
                    pieza={visibles[indice]?.nota ?? "una pieza de la vitrina"}
                  />
                </div>
              </div>

              <div className="hidden gap-5 px-6 md:grid md:grid-cols-3 lg:grid-cols-4">
                {visibles.map((p) => (
                  <TarjetaPieza key={p.id} pieza={p} />
                ))}
              </div>
            </>
          ) : (
            <p className="px-4 py-10 text-center text-taupe">
              Por ahora no hay piezas en esta sección.
            </p>
          )}
        </div>
      </section>

      <Visitanos />
      <Footer />
    </div>
  );
}
