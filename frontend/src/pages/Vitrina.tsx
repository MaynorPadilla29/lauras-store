import { useState } from "react";
import Header from "../components/Header";
import Hero from "../components/Hero";
import FiltroSecciones from "../components/FiltroSecciones";
import VisorPiezas from "../components/VisorPiezas";
import Visitanos from "../components/Visitanos";
import Footer from "../components/Footer";
import BotonWhatsApp from "../components/BotonWhatsApp";
import { piezas } from "../data/piezas";
import Conocenos from "../components/Conocenos";

const SECCIONES = [
  "Todas",
  "Surtido nuevo",
  "Accesorios",
  "Gorras y destacados",
];

export default function Vitrina() {
  const [seccion, setSeccion] = useState("Todas");
  const [indice, setIndice] = useState(0);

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

      <section id="piezas" className="scroll-mt-16 bg-marfil pb-4 pt-8">
        <div className="mx-auto max-w-md">
          <h2 className="text-center font-titulo text-3xl">Nuestras piezas</h2>
          <div className="mx-auto mb-4 mt-3 h-px w-16 bg-dorado" />
          <FiltroSecciones
            secciones={SECCIONES}
            activa={seccion}
            alElegir={elegir}
          />

          {visibles.length > 0 ? (
            <VisorPiezas
              key={seccion}
              piezas={visibles}
              alCambiar={setIndice}
            />
          ) : (
            <p className="px-4 py-10 text-center text-taupe">
              Por ahora no hay piezas en esta sección.
            </p>
          )}

          <div className="px-4">
            <BotonWhatsApp
              pieza={visibles[indice]?.nota ?? "una pieza de la vitrina"}
            />
          </div>
        </div>
      </section>

      <Visitanos />
      <Footer />
    </div>
  );
}
